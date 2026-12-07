"""
EduStore Connect AI - Phase 6, step 3 (demand forecasting).
Usage:  python .\\ai\\03_forecast_demand.py
Output: ai/reports/forecast.json
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime

import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from config import REPORTS_DIR, WAREHOUSE_PATH

WEEKLY_SQL = """
    SELECT product_id, product_name, period_key, units_sold, avg_unit_price
    FROM mart_product_weekly
    ORDER BY period_key, product_id
"""

DAYS_SQL = """
    SELECT period_key, COUNT(DISTINCT sale_date) AS days
    FROM fact_sales
    GROUP BY period_key
"""

MIN_PERIODS = 7


def main() -> None:
    if not WAREHOUSE_PATH.exists():
        raise SystemExit(f"Warehouse not found: {WAREHOUSE_PATH}. Run 02_build_warehouse.py first.")

    connection = sqlite3.connect(WAREHOUSE_PATH)
    try:
        weekly = pd.read_sql(WEEKLY_SQL, connection)
        day_counts = pd.read_sql(DAYS_SQL, connection)
    finally:
        connection.close()

    if weekly.empty:
        raise SystemExit("mart_product_weekly is empty. Run 02_build_warehouse.py first.")

    periods = sorted(weekly["period_key"].unique().tolist())
    excluded_note = None

    last_period = periods[-1]
    days_in_last = int(day_counts.loc[day_counts["period_key"] == last_period, "days"].iloc[0])
    if days_in_last < 7:
        excluded_note = f"{last_period} excluded (only {days_in_last} day(s) of data - week still in progress)"
        periods = periods[:-1]

    if len(periods) < MIN_PERIODS:
        raise SystemExit(
            f"Only {len(periods)} complete weeks available - need at least {MIN_PERIODS}. "
            "Re-run 01_generate_sales.py to build more history."
        )

    names = weekly.drop_duplicates("product_id").set_index("product_id")["product_name"].to_dict()

    units_pivot = (
        weekly.pivot_table(index="product_id", columns="period_key",
                           values="units_sold", aggfunc="sum")
        .reindex(columns=periods)
        .astype(float)
    )
    prod_mean = units_pivot.mean(axis=1)
    for pid in units_pivot.index:
        units_pivot.loc[pid] = units_pivot.loc[pid].fillna(prod_mean[pid])

    last_price = weekly.sort_values("period_key").groupby("product_id")["avg_unit_price"].last()
    avg_price = weekly.groupby("product_id")["avg_unit_price"].mean()

    def price_for(pid) -> float:
        value = last_price.get(pid, avg_price.get(pid, 0.0))
        return float(value) if pd.notna(value) else 0.0

    def features_for(pid, i: int, units: np.ndarray) -> list:
        lag1 = units[i - 1] if i >= 1 else prod_mean[pid]
        lag2 = units[i - 2] if i >= 2 else prod_mean[pid]
        roll3 = units[max(0, i - 3):i].mean() if i > 0 else prod_mean[pid]
        return [i, lag1, lag2, roll3, prod_mean[pid], np.log1p(price_for(pid))]

    rows = []
    for pid in units_pivot.index:
        units = units_pivot.loc[pid].values
        for i in range(len(periods)):
            rows.append({
                "product_id": pid,
                "period": periods[i],
                "features": features_for(pid, i, units),
                "target": float(units[i]),
            })

    frame = pd.DataFrame(rows)
    holdout_period = periods[-1]
    train = frame[frame["period"] != holdout_period]
    holdout = frame[frame["period"] == holdout_period]

    X_train = np.array(train["features"].tolist())
    y_train = np.array(train["target"].tolist())
    X_hold = np.array(holdout["features"].tolist())
    y_hold = np.array(holdout["target"].tolist())

    model = Pipeline([
        ("scaler", StandardScaler()),
        ("ridge", Ridge(alpha=1.0)),
    ])
    model.fit(X_train, y_train)
    holdout_preds = np.clip(model.predict(X_hold), 0, None)
    mae = float(mean_absolute_error(y_hold, holdout_preds))

    X_all = np.array(frame["features"].tolist())
    y_all = np.array(frame["target"].tolist())
    model.fit(X_all, y_all)

    next_index = len(periods)
    forecasts = []
    for pid in units_pivot.index:
        units = units_pivot.loc[pid].values
        feats = features_for(pid, next_index, units)
        prediction = float(model.predict(np.array([feats]))[0])
        pred_units = max(0, int(round(prediction)))
        price = price_for(pid)
        forecasts.append({
            "product_id": int(pid),
            "product_name": names.get(pid, f"Product {pid}"),
            "forecast_units": pred_units,
            "avg_unit_price": round(price, 2),
            "forecast_revenue": round(pred_units * price, 2),
        })
    forecasts.sort(key=lambda item: item["forecast_revenue"], reverse=True)

    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "model": "Ridge regression (StandardScaler + Ridge, alpha=1.0)",
        "target": "weekly units sold per product",
        "training_periods": len(periods),
        "holdout_period": holdout_period,
        "mae_units": round(mae, 2),
        "forecast_period": f"next week (after {periods[-1]})",
        "excluded_incomplete_period": excluded_note,
        "forecasts": forecasts,
        "disclaimer": "Forecast based on synthetic demo data generated for this capstone project.",
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    out_path = REPORTS_DIR / "forecast.json"
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print("=" * 68)
    print("DEMAND FORECAST - Ridge regression on weekly units")
    print("=" * 68)
    print(f"  Trained on        : {len(periods)} complete weeks")
    print(f"  Validated on      : {holdout_period} (held out)")
    print(f"  MAE               : {mae:.2f} units per product per week")
    if excluded_note:
        print(f"  Note              : {excluded_note}")
    print(f"\n  Forecast for {payload['forecast_period']}:")
    for item in forecasts:
        print(
            f"    {item['product_name']:<32} "
            f"units={item['forecast_units']:>5}   "
            f"revenue=PHP {item['forecast_revenue']:>10,.2f}"
        )
    print("-" * 68)
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()