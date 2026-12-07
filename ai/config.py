"""Shared settings for the EduStore Connect AI analytics pipeline."""

from __future__ import annotations

import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]

# These scripts must only ever talk to the capstone database.
ALLOWED_DATABASE = "edustore_db"


def _load_env_file(path: Path) -> None:
    """Tiny .env reader so we reuse the same DB settings as the backend."""
    if not path.exists():
        return

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")

        if key and key not in os.environ:
            os.environ[key] = value


_load_env_file(PROJECT_ROOT / ".env")

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "127.0.0.1"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "") or "",
    "database": os.getenv("DB_NAME", "edustore_db"),
    "charset": "utf8mb4",
}

# Hard safety check: refuse to run against any other database.
if DB_CONFIG["database"] != ALLOWED_DATABASE:
    raise SystemExit(
        f"Refusing to run: configured database is '{DB_CONFIG['database']}'. "
        f"This pipeline is only allowed to use '{ALLOWED_DATABASE}'."
    )

RANDOM_SEED = 42        # fixed seed -> reproducible numbers between runs
DAYS_OF_HISTORY = 120   # about four months of synthetic daily sales

WAREHOUSE_DIR = PROJECT_ROOT / "data_warehouse"
WAREHOUSE_PATH = WAREHOUSE_DIR / "edustore.sqlite"
REPORTS_DIR = PROJECT_ROOT / "ai" / "reports"