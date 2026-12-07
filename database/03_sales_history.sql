-- Phase 6 (AI pipeline): rebuilds the sales_history table from 01_schema.sql
-- with the exact columns the ETL / ML pipeline needs.
--
-- Note: no foreign key constraint here. MariaDB rejected the FK with
-- errno 150 (constraint could not be formed against store_products).
-- The pipeline only inserts valid listing_ids, and the indexes below
-- keep the ETL queries fast, so nothing functional is lost.
--
-- Safe to re-run. All data will be synthetic and fictional.

DROP TABLE IF EXISTS sales_history;

CREATE TABLE sales_history (
    sale_id INT NOT NULL AUTO_INCREMENT,
    listing_id INT NOT NULL,
    quantity SMALLINT UNSIGNED NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    sale_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (sale_id),
    INDEX idx_sales_date (sale_date),
    INDEX idx_sales_listing (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;