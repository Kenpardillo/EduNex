-- EduStore Connect AI - Phase 2 Seed Data
-- ALL stores, prices, and transactions here are FICTIONAL for capstone demo only.

INSERT IGNORE INTO users (user_id, full_name, email, password_hash, role, phone) VALUES
(1, 'Admin User', 'admin@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'admin', '09170000000'),
(2, 'Juan Seller', 'seller1@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'seller', '09170000001'),
(3, 'Maria Seller', 'seller2@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'seller', '09170000002'),
(4, 'Carlo Seller', 'seller3@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'seller', '09170000003'),
(5, 'Ana Seller', 'seller4@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'seller', '09170000004'),
(6, 'Customer One', 'customer1@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'customer', '09170000005'),
(7, 'Customer Two', 'customer2@edustore.local', 'PLACEHOLDER_HASH_CHANGE_LATER', 'customer', '09170000006');

INSERT IGNORE INTO categories (category_id, category_name, description) VALUES
(1, 'Writing Supplies', 'Ballpens, pencils, rulers'),
(2, 'Notebooks and Papers', 'Notebooks, yellow pad, bond paper'),
(3, 'Art Supplies', 'Watercolor and crayons'),
(4, 'Bags and Accessories', 'School bags'),
(5, 'Classroom Supplies', 'Classroom materials');

INSERT IGNORE INTO stores (store_id, owner_id, store_name, description, address, city, latitude, longitude, contact_number) VALUES
(1, 2, 'EduMart Digos', 'Fictional school supply store for capstone demo', 'Rizal Avenue, Digos City', 'Digos City', 6.7517000, 125.3560000, '09170000001'),
(2, 3, 'Rizal Avenue School Supplies', 'Fictional school supply store for capstone demo', 'Rizal Avenue, Digos City', 'Digos City', 6.7521000, 125.3568000, '09170000002'),
(3, 4, 'Mabini St Book and School Store', 'Fictional school supply store for capstone demo', 'Mabini Street, Digos City', 'Digos City', 6.7509000, 125.3549000, '09170000003'),
(4, 5, 'Trade Center School Depot', 'Fictional school supply store for capstone demo', 'Trade Center Area, Digos City', 'Digos City', 6.7498000, 125.3575000, '09170000004');

INSERT IGNORE INTO products (product_id, product_name, brand, category_id, description, unit) VALUES
(1, 'Ballpen Black 0.7mm', 'EduBasic', 1, 'Black ballpen', 'piece'),
(2, 'Ballpen Blue 0.7mm', 'EduBasic', 1, 'Blue ballpen', 'piece'),
(3, 'Wooden Pencil No.2', 'EduBasic', 1, 'Wooden pencil', 'piece'),
(4, 'Spiral Notebook 80 Leaves', 'EduBasic', 2, 'Spiral notebook', 'piece'),
(5, 'Yellow Pad Paper', 'EduBasic', 2, 'Yellow pad paper', 'pad'),
(6, 'Bond Paper A4 500 Sheets', 'EduBasic', 2, 'A4 bond paper', 'pack'),
(7, 'Watercolor Set 12 Colors', 'EduBasic', 3, 'Watercolor set', 'set'),
(8, 'Crayons 24 Colors', 'EduBasic', 3, 'Crayon box', 'box'),
(9, 'School Bag', 'EduBasic', 4, 'School bag', 'piece'),
(10, 'Ruler 12 Inches', 'EduBasic', 5, 'Plastic ruler', 'piece');

INSERT IGNORE INTO store_products (listing_id, store_id, product_id, price, stock_quantity, is_available) VALUES
(1,1,1,12.00,150,1),(2,2,1,10.00,80,1),(3,3,1,11.00,0,0),(4,4,1,13.00,200,1),
(5,1,2,12.00,120,1),(6,2,2,11.00,60,1),(7,4,2,12.50,90,1),
(8,1,3,8.00,300,1),(9,2,3,7.50,250,1),(10,3,3,8.50,180,1),
(11,1,4,55.00,90,1),(12,2,4,50.00,70,1),(13,3,4,58.00,40,1),(14,4,4,52.00,110,1),
(15,1,5,45.00,120,1),(16,2,5,48.00,85,1),(17,3,5,42.00,95,1),(18,4,5,46.00,100,1),
(19,1,6,180.00,60,1),(20,2,6,175.00,45,1),(21,3,6,185.00,30,1),
(22,1,7,120.00,35,1),(23,2,7,115.00,28,1),(24,4,7,125.00,20,1),
(25,1,8,85.00,75,1),(26,2,8,90.00,50,1),(27,3,8,82.00,65,1),
(28,1,9,350.00,25,1),(29,3,9,329.00,18,1),(30,4,9,375.00,22,1),
(31,1,10,15.00,200,1),(32,2,10,14.00,160,1),(33,4,10,16.00,140,1);

-- sales_history intentionally left empty. It will be filled in the Python ETL / warehouse phase.