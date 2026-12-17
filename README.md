# EduStore

EduStore Connect AI - A school supply store discovery and price comparison platform.

## Seller applications

Customers can submit a seller application from the login page or by opening `/seller/apply`.
Admins review applications from the Admin Dashboard. Approval creates the applicant's store
and grants seller access; rejection includes an optional decision note and allows the applicant
to apply again.

Configure `ADMIN_EMAILS` and `SELLER_EMAILS` as comma-separated email allowlists in the
repository-root `.env`. Only verified Google sign-in applies these configured roles to an
account. Regular registrations remain customer accounts.

For an existing database, run `database/05_seller_applications.sql` after the main schema
has created the `users` table. Fresh database installations also create this table from
`database/01_schema.sql`.

## Floating product assistant

The floating EduNex AI assistant is available throughout the web app. `POST /api/recommend`
uses the current product catalog, in-stock store listings, and recorded sales history when
available. Its ranking combines TF-IDF content matching with a budget-aware value score;
it does not claim to use trained collaborative filtering. Install the Python dependencies
from `ai/requirements.txt`. The backend uses `venv\Scripts\python.exe` on Windows or
`python3` elsewhere by default; set `PYTHON_EXECUTABLE` in `.env` to use another interpreter.

`GET /api/compare?product=...` compares current in-stock EduNex listings. Shipping and
ratings are not stored, so shipping is reported as unavailable and totals represent
in-store pickup prices only. The assistant does not scrape external marketplaces.
