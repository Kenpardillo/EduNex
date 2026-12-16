"""
EduStore Connect AI - Phase 6, step 4 (related-product recommendations).
Usage:  python .\\ai\\04_recommend_products.py
Output: ai/reports/recommendations.json
"""
from __future__ import annotations

import json
import sqlite3
import sys
from datetime import datetime

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from config import REPORTS_DIR, WAREHOUSE_PATH

BASKET_SQL = """
    SELECT store_id, sale_date, product_id, product_name
    FROM fact_sales
"""

MIN_BASKETS = 10
TOP_N = 3


def _category_matches(category: str, product_category: str) -> bool:
    value = (product_category or "").strip().casefold()
    if category == "School Supplies":
        return any(term in value for term in ("writing", "notebook", "paper", "art", "classroom", "school"))
    if category == "Electronics":
        return "electronic" in value
    if category == "Bags & Accessories":
        return "bag" in value or "accessor" in value
    if category == "Books & Notebooks":
        return any(term in value for term in ("book", "notebook", "paper"))
    known_terms = ("writing", "notebook", "paper", "art", "classroom", "school", "electronic", "bag", "accessor", "book")
    return not any(term in value for term in known_terms)


def recommend_from_catalog(payload: dict) -> dict:
    """Rank current catalog entries without treating missing ratings as known quality."""
    query = str(payload["product_name"]).strip()
    budget = float(payload["budget"])
    category = str(payload["category"])
    products = [
        product for product in payload.get("products", [])
        if _category_matches(category, str(product.get("category_name") or ""))
        and product.get("price") is not None
        and product.get("available_stores")
    ]

    if not products:
        return {
            "recommendations": [],
            "method": "TF-IDF content matching + budget-aware value score",
            "popularity_available": False,
            "note": "No priced, available products matched the selected category.",
        }

    documents = [
        " ".join(
            str(product.get(field) or "")
            for field in ("product_name", "brand", "category_name", "description")
        )
        for product in products
    ]
    try:
        word_matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform(
            [query, *documents]
        )
        word_similarity = cosine_similarity(word_matrix[0:1], word_matrix[1:]).ravel()
    except ValueError:
        word_similarity = np.zeros(len(products))

    try:
        char_matrix = TfidfVectorizer(
            analyzer="char_wb", ngram_range=(2, 4), min_df=1
        ).fit_transform([query, *documents])
        char_similarity = cosine_similarity(char_matrix[0:1], char_matrix[1:]).ravel()
    except ValueError:
        char_similarity = np.zeros(len(products))

    relevance = 0.75 * word_similarity + 0.25 * char_similarity
    if not np.any(relevance >= 0.08):
        return {
            "recommendations": [],
            "method": "TF-IDF content matching with catalog sales popularity",
            "popularity_available": any(int(item.get("popularity") or 0) > 0 for item in products),
            "note": "No close product-name or description matches were found.",
        }

    max_popularity = max((max(0, int(item.get("popularity") or 0)) for item in products), default=0)
    ranked = []
    for index, product in enumerate(products):
        if relevance[index] < 0.08:
            continue

        price = float(product["price"])
        popularity = max(0, int(product.get("popularity") or 0))
        within_budget = price <= budget
        budget_score = 1.0 if within_budget else (budget / price if price > 0 else 0.0)
        popularity_score = (
            float(np.log1p(popularity) / np.log1p(max_popularity))
            if max_popularity > 0
            else 0.0
        )
        score = 0.60 * float(relevance[index]) + 0.25 * budget_score + 0.15 * popularity_score

        if within_budget and relevance[index] >= 0.25:
            reason = "Strong match for your search and within your budget."
        elif within_budget and popularity > 0:
            reason = "A frequently purchased match that fits your budget."
        elif within_budget:
            reason = "A relevant catalog match within your budget."
        elif popularity > 0:
            reason = "A relevant and frequently purchased option; it is over your budget."
        else:
            reason = "A relevant option, but its listed price is over your budget."

        ranked.append({
            "product_id": product["product_id"],
            "product_name": product["product_name"],
            "brand": product.get("brand"),
            "category": product.get("category_name") or "Other",
            "description": product.get("description"),
            "image_url": product.get("image_url"),
            "price": price,
            "rating": None,
            "value_score": int(round(max(0.0, min(1.0, score)) * 100)),
            "recommendation_reason": reason,
            "available_stores": product.get("available_stores", []),
            "within_budget": within_budget,
            "_relevance": float(relevance[index]),
            "_popularity": popularity,
        })

    ranked.sort(
        key=lambda item: (
            not item["within_budget"],
            -item["value_score"],
            -item["_relevance"],
            -item["_popularity"],
            item["price"],
            item["product_name"].casefold(),
        )
    )
    recommendations = ranked[:TOP_N]
    for item in recommendations:
        item.pop("_relevance")
        item.pop("_popularity")

    popularity_available = max_popularity > 0
    method = (
        "TF-IDF content matching + sales-history popularity + budget-aware value score"
        if popularity_available
        else "TF-IDF content matching + budget-aware value score"
    )
    return {
        "recommendations": recommendations,
        "method": method,
        "popularity_available": popularity_available,
        "note": (
            "Popularity uses recorded sales quantities; recommendations use content matching and budget scoring, not collaborative filtering."
            if popularity_available
            else "No sales-history data is available; recommendations use content matching and budget scoring only."
        ),
    }


def run_api_mode() -> None:
    try:
        payload = json.load(sys.stdin)
        result = recommend_from_catalog(payload)
        print(json.dumps(result, ensure_ascii=False))
    except (KeyError, TypeError, ValueError) as error:
        print(json.dumps({"error": f"Invalid recommendation input: {error}"}))
        raise SystemExit(2) from error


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
    if sys.argv[1:] == ["--api"]:
        run_api_mode()
    else:
        main()