# AI / Analytics Pipeline (Phase 6)

Runs locally against `edustore_db` only. All sales data is **synthetic and fictional**.

## Run order
| Order | Command | Purpose |
|---|---|---|
| 1 | `python .\ai\01_generate_sales.py` | Generate synthetic daily sales into MariaDB |
| 2 | `python .\ai\02_build_warehouse.py` | ETL MariaDB -> SQLite warehouse |
| 3 | `python .\ai\03_forecast_demand.py` | Ridge regression weekly demand forecast |
| 4 | `python .\ai\04_recommend_products.py` | Cosine-similarity related products |
| 5 | `python .\ai\05_build_analytics.py` | Combine everything into analytics.json |
| - | `python .\ai\inspect_warehouse.py` | Print warehouse totals and rankings |

## Models
- **Forecasting:** Ridge regression (StandardScaler pipeline) on weekly units per product.
- **Recommendations:** cosine similarity on co-purchase baskets (same store, same day).

## Reproducibility
`config.py` fixes `RANDOM_SEED = 42` and refuses to run against any database other than `edustore_db`.
