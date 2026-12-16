-- Phase 2 expansion: Reach 5 stores x 20 products = 100 listings.
-- Safe to re-run: uses INSERT IGNORE so duplicates are skipped.

-- 1) Add the 5th store
INSERT IGNORE INTO stores (store_name, address, city, latitude, longitude) VALUES
('Digos Central School Hub', 'Rizal Avenue cor. Quezon St.', 'Digos City', 6.7490, 125.3570);

-- 2) Add 10 more products (product_id 11-20)
INSERT IGNORE INTO products (product_name, category_id, description) VALUES
('Correction Tape', 1, '6mm x 8m correction tape'),
('Highlighter Yellow', 1, 'Fluorescent yellow highlighter'),
('Marker Permanent Black', 1, 'Permanent marker black fine tip'),
('Scissors 6 Inch', 2, 'Stainless steel scissors 6 inch'),
('Glue Stick', 2, 'Washable glue stick 8g'),
('Clear Tape 1/2 Inch', 2, 'Clear adhesive tape 1/2 inch'),
('Sticky Notes 3x3', 3, 'Sticky notes pad 3x3 inches'),
('Index Cards Ruled', 3, 'Ruled index cards 100 pcs'),
('Calculator Basic', 4, 'Basic 8-digit calculator'),
('Desk Organizer Mesh', 5, 'Mesh desk organizer 3-tier');

-- 3) Fill store_products for every store x every product (5 x 20 = 100 listings)
-- Prices are randomized between PHP 5.00 and PHP 100.00.
-- About 90% are marked available; 10% are unavailable.
INSERT IGNORE INTO store_products (store_id, product_id, price, stock_quantity, is_available)
SELECT s.store_id, p.product_id,
       ROUND(5.00 + RAND() * 95.00, 2),
       FLOOR(1 + RAND() * 100),
       IF(RAND() > 0.10, 1, 0)
FROM stores s
CROSS JOIN products p
ORDER BY s.store_id, p.product_id;