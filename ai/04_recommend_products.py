"""
EduStore Connect AI - Phase 6, step 4 (related-product recommendations).
Usage:  python .\\ai\\04_recommend_products.py
Output: ai/reports/recommendations.json
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

from config import REPORTS_DIR, WAREHOUSE_PATH

BASKET_SQL = """
    SELECT store_id, sale_date, product_id, product_name
    FROM fact_sales
"""

MIN_BASKETS = 10
TOP_N = 3


def main() -> None:
    if not WAREHOUSE_PATH.exists():
        raise SystemExit(f"Warehouse not found: {WAREHOUSE_PATH}. Run 02_build_warehouse.py first.")

    connection = sqlite3.connect(WAREHOUSE_PATH)
    try:
        sales = pd.read_sql(BASKET_SQL, connection)
    finally:
        connection.close()

    if sales.empty:
        raise SystemExit("fact_sales is empty. Run the pipeline scripts first.")

    sales["basket"] = sales["store_id"].astype(str) + "@" + sales["sale_date"]
    names = sales.drop_duplicates("product_id").set_index("product_id")["product_name"].to_dict()

    indicator = (
        sales.assign(one=1.0)
        .pivot_table(index="basket", columns="product_id", values="one", aggfunc="max")
        .fillna(0.0)
    )

    if len(indicator) < MIN_BASKETS:
        raise SystemExit(f"Only {len(indicator)} baskets - need at least {MIN_BASKETS}.")

    similarity = cosine_similarity(indicator.values.T)
    product_ids = indicator.columns.tolist()

    recommendations = []
    for i, pid in enumerate(product_ids):
        order = np.argsort(similarity[i])[::-1]
        similar = []
        for j in order:
            if j == i:
                continue
            other = product_ids[j]
            similar.append({
                "product_id": int(other),
                "product_name": names.get(other, f"Product {other}"),
                "score": round(float(similarity[i][j]), 3),
            })
            if len(similar) == TOP_N:
                break

        recommendations.append({
            "product_id": int(pid),
            "product_name": names.get(pid, f"Product {pid}"),
            "similar": similar,
        })

    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "method": f"Cosine similarity on {len(indicator)} co-purchase baskets (same store, same day)",
        "baskets_analyzed": int(len(indicator)),
        "note": (
            "Similarity is computed from synthetic co-occurrence data. "
            "The algorithm is the same one used with real transaction data."
        ),
        "recommendations": recommendations,
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    out_path = REPORTS_DIR / "recommendations.json"
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print("=" * 68)
    print("RELATED PRODUCTS - cosine similarity on co-purchase baskets")
    print("=" * 68)
    print(f"  Baskets analyzed : {len(indicator):,}")
    print(f"  Products         : {len(product_ids)}")
    print("\n  Sample:")
    for rec in recommendations[:3]:
        tops = ", ".join(f"{item['product_name']} ({item['score']:.2f})" for item in rec["similar"])
        print(f"    {rec['product_name']:<32} -> {tops}")
    print("-" * 68)
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()