"""
EduStore Connect AI - Phase 6, step 2.

ETL pipeline: MariaDB (operational data) -> SQLite data warehouse (analytics).

  EXTRACT   read joined sales facts from MariaDB with PyMySQL
  TRANSFORM clean, type-fix, validate, and build dimensions + marts with pandas
  LOAD      write tables into data_warehouse/edustore.sqlite

Usage:  python .\\ai\\02_build_warehouse.py
"""

from __future__ import annotations

import sqlite3
from typing import Dict, List, Tuple

import pandas as pd
import pymysql

from config import DB_CONFIG, WAREHOUSE_DIR, WAREHOUSE_PATH

FACT_SQL = """
    SELECT
        sh.sale_id,
        sh.sale_date,
        sh.quantity,
        sh.unit_price,
        sh.listing_id,
        sp.store_id,
        sp.product_id,
        sp.stock_quantity,
        p.product_name,
        p.category_id,
        c.category_name,
        s.store_name
    FROM sales_history sh
    JOIN store_products sp ON sp.listing_id  = sh.listing_id
    JOIN products        p ON p.product_id   = sp.product_id
    JOIN categories      c ON c.category_id  = p.category_id
    JOIN stores          s ON s.store_id     = sp.store_id
    ORDER BY sh.sale_date, sh.sale_id
"""

DIM_STORE_SQL = """
    SELECT
        store_id,
        store_name,
        address,
        city,
        latitude,
        longitude
    FROM stores
    ORDER BY store_id
"""

REQUIRED_COLUMNS = [
    "sale_id", "sale_date", "quantity", "unit_price",
    "listing_id", "store_id", "product_id",
    "product_name", "category_name", "store_name",
]


def banner(title: str) -> None:
    print("\n" + "=" * 68)
    print(title)
    print("=" * 68)


def extract_raw() -> Tuple[pd.DataFrame, pd.DataFrame]:
    connection = pymysql.connect(**DB_CONFIG)
    try:
        with connection.cursor(pymysql.cursors.DictCursor) as cursor:
            cursor.execute(FACT_SQL)
            fact_rows = list(cursor.fetchall())
            cursor.execute(DIM_STORE_SQL)
            store_rows = list(cursor.fetchall())
    finally:
        connection.close()

    return pd.DataFrame(fact_rows), pd.DataFrame(store_rows)


def transform(
    raw_fact: pd.DataFrame, raw_stores: pd.DataFrame
) -> Tuple[Dict[str, pd.DataFrame], Dict[str, int]]:
    missing = [column for column in REQUIRED_COLUMNS if column not in raw_fact.columns]
    if missing:
        raise SystemExit(f"Extracted data is missing columns: {missing}")

    source_rows = len(raw_fact)
    quality = {"source_rows": source_rows}

    fact = raw_fact.copy()
    fact["sale_date"] = pd.to_datetime(fact["sale_date"], errors="coerce")
    fact["quantity"] = pd.to_numeric(fact["quantity"], errors="coerce")
    fact["unit_price"] = pd.to_numeric(fact["unit_price"], errors="coerce")

    for column in ["product_id", "store_id", "listing_id"]:
        fact[column] = pd.to_numeric(fact[column], errors="coerce").astype("Int64")
    if "category_id" in fact.columns:
        fact["category_id"] = pd.to_numeric(fact["category_id"], errors="coerce").astype("Int64")

    for column in ["product_name", "category_name", "store_name"]:
        if column in fact.columns:
            fact[column] = fact[column].fillna("").astype("string").str.strip()
        else:
            fact[column] = ""

    bad_dates = int(fact["sale_date"].isna().sum())
    bad_numbers = int((fact["quantity"].isna() | fact["unit_price"].isna()).sum())
    non_positive = int(((fact["quantity"] <= 0) | (fact["unit_price"] <= 0)).sum())

    fact = fact.dropna(subset=["sale_date", "quantity", "unit_price", "product_id", "store_id"])
    fact = fact[(fact["quantity"] > 0) & (fact["unit_price"] > 0)].copy()
    fact["quantity"] = fact["quantity"].astype(int)
    fact["unit_price"] = fact["unit_price"].round(2).astype(float)

    quality.update(
        {
            "dropped_bad_dates": bad_dates,
            "dropped_missing_numbers": bad_numbers,
            "dropped_non_positive": non_positive,
            "clean_rows": len(fact),
        }
    )

    fact["gross_revenue"] = (fact["quantity"] * fact["unit_price"]).round(2)
    fact["day_of_week"] = fact["sale_date"].dt.day_name()
    iso = fact["sale_date"].dt.isocalendar()
    fact["iso_week"] = iso.week.astype(int)
    fact["period_key"] = (
        fact["sale_date"].dt.year.astype(str) + "-W" + iso.week.astype(str).str.zfill(2)
    )

    dim_product = (
        fact[["product_id", "product_name"]]
        .drop_duplicates(subset=["product_id"])
        .sort_values("product_id")
        .reset_index(drop=True)
    )
    dim_category = (
        fact[["category_name"]]
        .drop_duplicates()
        .assign(category_id=range(1, len(fact[["category_name"]].drop_duplicates()) + 1))
        .sort_values("category_id")
        .reset_index(drop=True)
    )

    if raw_stores.empty:
        dim_store = (
            fact[["store_id", "store_name"]]
            .drop_duplicates(subset=["store_id"])
            .assign(address=None, city=None, latitude=None, longitude=None)
            .sort_values("store_id")
            .reset_index(drop=True)
        )
        quality["store_dimension_used_fallback"] = 1
    else:
        # MariaDB DECIMAL coordinates arrive as decimal.Decimal, which sqlite3
        # cannot save. Convert latitude/longitude to plain floats first.
        stores_fixed = raw_stores.copy()
        for column in ["latitude", "longitude"]:
            if column in stores_fixed.columns:
                stores_fixed[column] = pd.to_numeric(
                    stores_fixed[column], errors="coerce"
                ).astype("float64")
        dim_store = stores_fixed.sort_values("store_id").reset_index(drop=True)
        quality["store_dimension_used_fallback"] = 0

    fact_sales = fact[
        [
            "sale_id", "sale_date", "listing_id", "store_id", "product_id",
            "product_name", "category_name", "store_name",
            "quantity", "unit_price", "gross_revenue",
            "day_of_week", "iso_week", "period_key",
        ]
    ].copy()
    fact_sales["sale_date"] = fact_sales["sale_date"].dt.strftime("%Y-%m-%d")

    daily = (
        fact.groupby(fact["sale_date"].dt.strftime("%Y-%m-%d"))
        .agg(units_sold=("quantity", "sum"), revenue=("gross_revenue", "sum"), orders=("sale_id", "count"))
        .reset_index()
        .sort_values("sale_date")
        .reset_index(drop=True)
    )
    daily["revenue"] = daily["revenue"].round(2)

    weekly_product = (
        fact.groupby(["product_id", "product_name", "period_key"])
        .agg(
            units_sold=("quantity", "sum"),
            revenue=("gross_revenue", "sum"),
            avg_unit_price=("unit_price", "mean"),
        )
        .reset_index()
        .sort_values(["period_key", "product_id"])
        .reset_index(drop=True)
    )
    weekly_product["avg_unit_price"] = weekly_product["avg_unit_price"].round(2)
    weekly_product["revenue"] = weekly_product["revenue"].round(2)

    store_summary = (
        fact.groupby(["store_id", "store_name"])
        .agg(units_sold=("quantity", "sum"), revenue=("gross_revenue", "sum"), listings=("listing_id", "nunique"))
        .reset_index()
        .sort_values("revenue", ascending=False)
        .reset_index(drop=True)
    )
    store_summary["revenue"] = store_summary["revenue"].round(2)
    store_summary.insert(0, "revenue_rank", range(1, len(store_summary) + 1))

    tables = {
        "dim_category": dim_category,
        "dim_product": dim_product,
        "dim_store": dim_store,
        "fact_sales": fact_sales,
        "mart_daily_sales": daily,
        "mart_product_weekly": weekly_product,
        "mart_store_summary": store_summary,
    }
    return tables, quality


def load(tables: Dict[str, pd.DataFrame]) -> Dict[str, int]:
    WAREHOUSE_DIR.mkdir(parents=True, exist_ok=True)
    if WAREHOUSE_PATH.exists():
        WAREHOUSE_PATH.unlink()  # rebuild from scratch each run

    connection = sqlite3.connect(WAREHOUSE_PATH)
    try:
        for name, frame in tables.items():
            frame.to_sql(name, connection, if_exists="replace", index=False)

        connection.execute("CREATE INDEX idx_fact_sales_date ON fact_sales (sale_date)")
        connection.execute("CREATE INDEX idx_fact_sales_product ON fact_sales (product_id)")
        connection.execute("CREATE INDEX idx_fact_sales_store ON fact_sales (store_id)")
        connection.commit()

        counts = {}
        for name in tables:
            counts[name] = int(connection.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0])
        return counts
    finally:
        connection.close()


def validate(tables: Dict[str, pd.DataFrame], counts: Dict[str, int], quality: Dict[str, int]) -> None:
    problems: List[str] = []

    if counts["fact_sales"] != len(tables["fact_sales"]):
        problems.append("fact_sales row count differs after load")
    if quality["clean_rows"] != counts["fact_sales"]:
        problems.append("transform row count does not match loaded rows")

    expected_revenue = round(float(tables["fact_sales"]["gross_revenue"].sum()), 2)
    daily_revenue = round(float(tables["mart_daily_sales"]["revenue"].sum()), 2)
    if abs(expected_revenue - daily_revenue) > 0.05:
        problems.append("daily mart revenue does not reconcile with fact table")

    banner("VALIDATION")
    print(f"  Fact rows loaded        : {counts['fact_sales']:,}")
    print(f"  Clean rows after checks : {quality['clean_rows']:,}")
    print(f"  Expected revenue        : PHP {expected_revenue:,.2f}")
    print(f"  Daily mart revenue      : PHP {daily_revenue:,.2f}")

    if problems:
        print("\n  RESULT: FAILED")
        for problem in problems:
            print(f"   - {problem}")
        raise SystemExit(1)

    print("\n  RESULT: PASSED - warehouse is internally consistent")


def main() -> None:
    banner("PHASE 6 - ETL: MariaDB -> SQLite data warehouse")

    raw_fact, raw_stores = extract_raw()
    print(f"[EXTRACT]   sales facts read : {len(raw_fact):,} rows")
    print(f"[EXTRACT]   store dim read   : {len(raw_stores):,} rows")

    if raw_fact.empty:
        raise SystemExit("No sales rows found. Run 01_generate_sales.py first.")

    tables, quality = transform(raw_fact, raw_stores)
    print(
        "[TRANSFORM] "
        f"kept {quality['clean_rows']:,} of {quality['source_rows']:,} rows "
        f"(bad dates {quality['dropped_bad_dates']}, "
        f"missing numbers {quality['dropped_missing_numbers']}, "
        f"non-positive {quality['dropped_non_positive']})"
    )
    print(f"[TRANSFORM] built {len(tables)} warehouse tables")

    counts = load(tables)
    print(f"[LOAD]      wrote SQLite file : {WAREHOUSE_PATH}")
    for name, count in counts.items():
        print(f"              {name:<22} {count:>7,} rows")

    validate(tables, counts, quality)

    banner("DONE")
    print("Next: python .\\ai\\inspect_warehouse.py")


if __name__ == "__main__":
    main()