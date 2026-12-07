"""
EduStore Connect AI - Phase 6, step 1.

Writes SYNTHETIC (fictional) daily sales rows into MariaDB `sales_history`.
There are no real transactions anywhere in this project.

Safe to re-run: the table is cleared first, so counts never pile up.
Usage:  python .\\ai\\01_generate_sales.py
"""

from __future__ import annotations

from collections import defaultdict
from datetime import date, timedelta
from typing import Dict, Iterable, List, Sequence, Tuple

import numpy as np
import pymysql

from config import DAYS_OF_HISTORY, DB_CONFIG, RANDOM_SEED

CLEAR_SQL = "TRUNCATE TABLE sales_history"

LISTINGS_SQL = """
    SELECT
        sp.listing_id,
        sp.store_id,
        sp.product_id,
        sp.price,
        sp.stock_quantity,
        sp.is_available,
        p.product_name,
        s.store_name
    FROM store_products sp
    JOIN products p ON p.product_id = sp.product_id
    JOIN stores   s ON s.store_id  = sp.store_id
    ORDER BY sp.listing_id
"""

INSERT_SQL = """
    INSERT INTO sales_history (listing_id, quantity, unit_price, sale_date)
    VALUES (%s, %s, %s, %s)
"""

# Average units/day driven by price point (students buy cheap items often).
WEEKDAY_FACTOR = [1.15, 1.05, 0.95, 1.00, 1.10, 1.35, 0.55]  # Mon .. Sun
GROWTH_TOTAL = 0.35           # +35% demand across the whole window
SEASONAL_AMPLITUDE = 0.12     # gentle 30-day cycle
PRICE_DRIFT_RANGE = (0.004, 0.018)   # monthly inflation per listing
PROMO_CHANCE = 0.03           # occasional discounted day
STOCKOUT_GAP_DAYS = 4
STOCKOUT_CHANCE = 0.12
MAX_QTY = 25
CHUNK_SIZE = 500


def baseline_demand(unit_price: float) -> float:
    if unit_price < 15:
        return 2.60
    if unit_price < 40:
        return 1.80
    if unit_price < 120:
        return 1.10
    if unit_price < 400:
        return 0.50
    return 0.25


def fetch_listings(connection) -> List[Dict]:
    with connection.cursor(pymysql.cursors.DictCursor) as cursor:
        cursor.execute(LISTINGS_SQL)
        return list(cursor.fetchall())


def chunks(items: Sequence, size: int) -> Iterable[Sequence]:
    for start in range(0, len(items), size):
        yield items[start:start + size]


def build_rows(listings: Sequence[Dict], end_date: date) -> Tuple[List[Tuple], Dict]:
    rng = np.random.default_rng(RANDOM_SEED)
    start_date = end_date - timedelta(days=DAYS_OF_HISTORY - 1)

    rows: List[Tuple[int, int, float, str]] = []
    skipped_unavailable = 0
    zero_demand_days = 0

    for listing in listings:
        price = float(listing["price"])
        listing_id = int(listing["listing_id"])

        if not int(listing["is_available"] or 0):
            skipped_unavailable += 1
            continue

        lam_base = baseline_demand(price) * float(rng.uniform(0.70, 1.30))
        drift_per_month = float(rng.uniform(*PRICE_DRIFT_RANGE))
        stockout_start = (
            int(rng.integers(1, DAYS_OF_HISTORY - STOCKOUT_GAP_DAYS - 1))
            if float(rng.random()) < STOCKOUT_CHANCE
            else None
        )

        for offset in range(DAYS_OF_HISTORY):
            day = start_date + timedelta(days=offset)

            # Simulated temporary stock-out: no sales recorded those days.
            if stockout_start is not None and stockout_start <= offset < stockout_start + STOCKOUT_GAP_DAYS:
                continue

            lam = (
                lam_base
                * WEEKDAY_FACTOR[day.weekday()]
                * (1.0 + GROWTH_TOTAL * offset / max(1, DAYS_OF_HISTORY - 1))
                * (1.0 + SEASONAL_AMPLITUDE * float(np.sin(2 * np.pi * offset / 30)))
            )

            quantity = int(rng.poisson(max(lam, 0.05)))
            if quantity <= 0:
                zero_demand_days += 1
                continue

            months_back = offset / 30.0
            unit_price = price / ((1.0 + drift_per_month) ** months_back)

            if float(rng.random()) < PROMO_CHANCE:
                unit_price *= 0.90

            unit_price = max(1.00, round(unit_price, 2))
            rows.append((listing_id, min(quantity, MAX_QTY), unit_price, day.isoformat()))

    stats = {
        "start_date": start_date,
        "end_date": end_date,
        "skipped_unavailable": skipped_unavailable,
        "zero_demand_days": zero_demand_days,
    }
    return rows, stats


def summarize(rows: Sequence[Tuple], listings: Sequence[Dict]) -> None:
    labels = {int(item["listing_id"]): f'{item["product_name"]} @ {item["store_name"]}' for item in listings}
    units: Dict[int, int] = defaultdict(int)
    revenue: Dict[int, float] = defaultdict(float)

    for listing_id, quantity, unit_price, _day in rows:
        units[listing_id] += quantity
        revenue[listing_id] += quantity * unit_price

    print("\nTop 3 listings by revenue:")
    for listing_id in sorted(revenue, key=revenue.get, reverse=True)[:3]:
        print(f"  - {labels.get(listing_id, listing_id)}")
        print(f"      units sold: {units[listing_id]}   revenue: PHP {revenue[listing_id]:,.2f}")


def main() -> None:
    end_date = date.today()
    print("=" * 68)
    print("EduStore Connect AI - synthetic sales generator")
    print("NOTE: All sales figures produced here are FICTIONAL demo data.")
    print("=" * 68)

    connection = pymysql.connect(**DB_CONFIG)
    try:
        with connection.cursor() as cursor:
            cursor.execute(CLEAR_SQL)
        print("[1/4] Cleared existing sales_history rows.")

        listings = fetch_listings(connection)
        if not listings:
            raise SystemExit("No listings found in store_products. Seed the database first.")
        print(f"[2/4] Found {len(listings)} store-product listings.")

        rows, stats = build_rows(listings, end_date)
        if not rows:
            raise SystemExit("Generator produced 0 rows - nothing to insert.")
        print(f"[3/4] Built {len(rows):,} daily sales rows.")

        with connection.cursor() as cursor:
            for chunk in chunks(rows, CHUNK_SIZE):
                cursor.executemany(INSERT_SQL, list(chunk))
        connection.commit()
        print(f"[4/4] Committed inserts to MariaDB ({DB_CONFIG['database']}).")
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()

    print("\nSummary")
    print("-" * 68)
    print(f"  Date range        : {stats['start_date']} to {stats['end_date']} ({DAYS_OF_HISTORY} days)")
    print(f"  Rows inserted     : {len(rows):,}")
    print(f"  Listings used     : {len(listings) - stats['skipped_unavailable']} of {len(listings)}")
    print(f"  Unavailable skips : {stats['skipped_unavailable']}")
    print(f"  Zero-demand days  : {stats['zero_demand_days']}")
    print(f"  Total units       : {sum(row[1] for row in rows):,}")
    print(f"  Total revenue     : PHP {sum(row[1] * row[2] for row in rows):,.2f}")
    summarize(rows, listings)
    print("-" * 68)
    print("Done. Next: python .\\ai\\02_build_warehouse.py")


if __name__ == "__main__":
    main()