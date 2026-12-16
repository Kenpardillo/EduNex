# AI / Analytics Pipeline (Phase 6)

Runs locally against `edustore_db` only. All sales data is **synthetic and fictional**.

## Run order
| Order | Command | Purpose |
|---|---|---|
| 1 | `python .\ai\01_generate_sales.py` | Generate synthetic daily sales into MariaDB |
| 2 | `python .\ai\02_build_warehouse.py` | ETL MariaDB -> SQLite warehouse |
| 3 | `python .\ai\03_forecast_demand.py` | Ridge regression weekly demand forecast |
| 4 | `python .\ai\04_recommend_products.py` | Offline cosine-similarity related-products report |
| 5 | `python .\ai\05_build_analytics.py` | Combine everything into analytics.json |
| - | `python .\ai\inspect_warehouse.py` | Print warehouse totals and rankings |

## Models
- **Forecasting:** Ridge regression (StandardScaler pipeline) on weekly units per product.
- **Recommendations:** cosine similarity on co-purchase baskets (same store, same day).

## Live product recommendations
The Express recommendation endpoints reuse the existing MySQL `products`,
`categories`, `store_products`, `stores`, and `sales_history` tables. For each
request, the backend passes current catalog data to
`python .\ai\04_recommend_products.py --api` over stdin. API mode ranks products
with TF-IDF content similarity, sales-history popularity when available, and a
budget-aware value score. It does not claim collaborative filtering has been
trained when interaction data is missing. Ratings and shipping are not present
in the current schema and are returned as unavailable rather than estimated.

Set `PYTHON_EXECUTABLE` if the Python command is not available as `python` to
the backend process.

## Reproducibility
`config.py` fixes `RANDOM_SEED = 42` and refuses to run against any database other than `edustore_db`.
