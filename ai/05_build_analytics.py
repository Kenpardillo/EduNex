"""
EduStore Connect AI - Phase 6, step 5 (analytics export).
Usage:  python .\\ai\\05_build_analytics.py
Output: ai/reports/analytics.json
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime

from config import REPORTS_DIR, WAREHOUSE_PATH

KPI_SQL = """
    SELECT COUNT(*)                        AS orders,
           COALESCE(SUM(quantity), 0)      AS units,
           COALESCE(SUM(gross_revenue), 0) AS revenue,
           MIN(sale_date)                  AS date_from,
           MAX(sale_date)                  AS date_to
    FROM fact_sales
"""

RECENT_SQL = """
    SELECT sale_date, units_sold, revenue
    FROM mart_daily_sales
    ORDER BY sale_date ASC
"""

STORE_SQL = """
    SELECT revenue_rank, store_name, units_sold, revenue
    FROM mart_store_summary
    ORDER BY revenue_rank
"""

TOP_SQL = """
    SELECT product_name,
           SUM(quantity)                  AS units,
           ROUND(SUM(gross_revenue), 2)   AS revenue
    FROM fact_sales
    GROUP BY product_id, product_name
    ORDER BY units DESC
    LIMIT 5
"""


def read_json(name: str):
    path = REPORTS_DIR / name
    if not path.exists():
        raise SystemExit(f"{name} not found. Run 03_forecast_demand.py / 04_recommend_products.py first.")
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> None:
    if not WAREHOUSE_PATH.exists():
        raise SystemExit(f"Warehouse not found: {WAREHOUSE_PATH}. Run 02_build_warehouse.py first.")

    forecast = read_json("forecast.json")
    recommendations = read_json("recommendations.json")

    connection = sqlite3.connect(WAREHOUSE_PATH)
    try:
        kpi_row = connection.execute(KPI_SQL).fetchone()
        recent = connection.execute(RECENT_SQL).fetchall()
        stores = connection.execute("SELECT COUNT(*) FROM dim_store").fetchone()[0]
        products = connection.execute("SELECT COUNT(*) FROM dim_product").fetchone()[0]
        store_ranking = connection.execute(STORE_SQL).fetchall()
        top_products = connection.execute(TOP_SQL).fetchall()
    finally:
        connection.close()

    orders, units, revenue, date_from, date_to = kpi_row

    last14 = recent[-14:]
    growth_pct = None
    if len(last14) >= 14:
        prev7 = sum(row[2] for row in last14[:-7])
        last7 = sum(row[2] for row in last14[-7:])
        if prev7 > 0:
            growth_pct = round((last7 - prev7) / prev7 * 100, 1)

    chart_window = recent[-14:]

    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "disclaimer": "All figures come from synthetic demo data generated for this capstone project.",
        "kpis": {
            "total_revenue": round(float(revenue), 2),
            "total_units": int(units),
            "total_orders": int(orders),
            "avg_order_value": round(float(revenue) / orders, 2) if orders else 0,
            "stores": int(stores),
            "products": int(products),
            "date_from": date_from,
            "date_to": date_to,
            "revenue_growth_7d_pct": growth_pct,
        },
        "recent_daily": [
            {"sale_date": row[0], "units_sold": int(row[1]), "revenue": round(float(row[2]), 2)}
            for row in chart_window
        ],
        "store_ranking": [
            {"rank": row[0], "store_name": row[1], "units_sold": int(row[2]), "revenue": round(float(row[3]), 2)}
            for row in store_ranking
        ],
        "top_products": [
            {"product_name": row[0], "units": int(row[1]), "revenue": float(row[2])}
            for row in top_products
        ],
        "forecast": forecast,
        "recommendations": recommendations["recommendations"],
        "recommendation_note": recommendations["note"],
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    out_path = REPORTS_DIR / "analytics.json"
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print("=" * 68)
    print("ANALYTICS EXPORT")
    print("=" * 68)
    print(f"  Revenue          : PHP {float(revenue):,.2f}")
    print(f"  Units / Orders   : {int(units):,} / {int(orders):,}")
    if orders:
        print(f"  Avg order value  : PHP {float(revenue) / orders:,.2f}")
    print(f"  7-day growth     : {growth_pct if growth_pct is not None else 'n/a'}%")
    print(f"  Stores / Products: {stores} / {products}")
    print(f"  Forecast items   : {len(forecast['forecasts'])}")
    print(f"  Recommendation rows: {len(payload['recommendations'])}")
    print("-" * 68)
    print(f"Wrote {out_path}")
    print("Backend will serve this at GET /api/analytics/summary")


if __name__ == "__main__":
    main()