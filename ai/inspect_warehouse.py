"""Quick look at the SQLite warehouse. Usage: python .\\ai\\inspect_warehouse.py"""

from __future__ import annotations

import sqlite3

from config import WAREHOUSE_PATH

TABLES = [
    "dim_category",
    "dim_product",
    "dim_store",
    "fact_sales",
    "mart_daily_sales",
    "mart_product_weekly",
    "mart_store_summary",
]


def main() -> None:
    if not WAREHOUSE_PATH.exists():
        raise SystemExit(f"Warehouse file not found: {WAREHOUSE_PATH}. Run 02_build_warehouse.py first.")

    connection = sqlite3.connect(WAREHOUSE_PATH)
    try:
        print("=" * 68)
        print("Warehouse tables and row counts")
        print("=" * 68)
        for table in TABLES:
            count = connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
            print(f"  {table:<22} {count:>7,} rows")

        total_units, total_revenue, first_day, last_day = connection.execute(
            """
            SELECT COALESCE(SUM(quantity), 0),
                   COALESCE(SUM(gross_revenue), 0),
                   MIN(sale_date),
                   MAX(sale_date)
            FROM fact_sales
            """
        ).fetchone()

        print("\nTotals")
        print("-" * 68)
        print(f"  Units sold   : {total_units:,}")
        print(f"  Revenue      : PHP {total_revenue:,.2f}")
        print(f"  Date range   : {first_day} to {last_day}")

        print("\nLast 7 days of sales (mart_daily_sales)")
        print("-" * 68)
        for row in connection.execute(
            "SELECT sale_date, units_sold, revenue, orders FROM mart_daily_sales ORDER BY sale_date DESC LIMIT 7"
        ):
            print(f"  {row[0]}   units={row[1]:<5} revenue=PHP {row[2]:>9,.2f}   orders={row[3]}")

        print("\nTop 5 products by units sold")
        print("-" * 68)
        for row in connection.execute(
            """
            SELECT product_name, SUM(quantity) AS units, ROUND(SUM(gross_revenue), 2) AS revenue
            FROM fact_sales
            GROUP BY product_id, product_name
            ORDER BY units DESC
            LIMIT 5
            """
        ):
            print(f"  {row[0]:<32} units={row[1]:<6} revenue=PHP {row[2]:>9,.2f}")

        print("\nStore ranking by revenue")
        print("-" * 68)
        for row in connection.execute(
            "SELECT revenue_rank, store_name, units_sold, revenue FROM mart_store_summary ORDER BY revenue_rank"
        ):
            print(f"  #{row[0]} {row[1]:<32} units={row[2]:<6} revenue=PHP {row[3]:>9,.2f}")
    finally:
        connection.close()


if __name__ == "__main__":
    main()