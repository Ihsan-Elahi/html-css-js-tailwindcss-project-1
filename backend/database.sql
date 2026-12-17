CREATE DATABASE IF NOT EXISTS ecommerce_admin
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE ecommerce_admin;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(60) NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_username (username),
  UNIQUE KEY uq_admins_email (email),
  UNIQUE KEY uq_admins_phone (phone)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  old_price DECIMAL(12,2) NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 0,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0,
  image_path VARCHAR(255) NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category (category_id),
  KEY idx_products_quantity (quantity),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT chk_products_quantity CHECK (quantity >= 0),
  CONSTRAINT chk_products_rating CHECK (rating >= 0 AND rating <= 5)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL DEFAULT '',
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_customers_email (email),
  KEY idx_customers_name (name),
  KEY idx_customers_city (city)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(40) NOT NULL,
  customer_id INT UNSIGNED NOT NULL,
  order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pending', 'processing', 'shipped', 'delivered') NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'Cash on delivery',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_number (order_number),
  KEY idx_orders_status_date (status, order_date),
  KEY idx_orders_customer (customer_id),
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
    REFERENCES customers (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_orders_total CHECK (total_amount >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  product_name VARCHAR(160) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  KEY idx_order_items_product (product_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
  CONSTRAINT chk_order_items_price CHECK (unit_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id INT UNSIGNED NULL,
  product_id INT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL DEFAULT '',
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  status ENUM('pending', 'approved', 'hidden') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_status_created (status, created_at),
  CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id)
    REFERENCES customers (id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

INSERT INTO admins (id, username, name, email, phone, password_hash)
VALUES (
  1,
  'admin',
  'Mission Admin',
  'admin@shop.com',
  '03001234567',
  '$2y$10$tJ0KTUE9toVO2r3KP6TbruIZduZlEEL0.NeH.2Zit7SXcalAKLdpq'
)
ON DUPLICATE KEY UPDATE
  username = VALUES(username),
  name = VALUES(name),
  email = VALUES(email),
  phone = VALUES(phone),
  password_hash = VALUES(password_hash);

INSERT IGNORE INTO categories (id, name, description) VALUES
  (1, 'Fertilizers', 'Nutrient products for balanced crop growth.'),
  (2, 'Plant Growth', 'Plant growth and soil conditioning products.'),
  (3, 'Seeds', 'Certified and hybrid seeds for growers.'),
  (4, 'Crop Protection', 'Products for crop pest and disease management.');

INSERT IGNORE INTO products
  (id, category_id, name, description, price, old_price, quantity, rating, image_path, featured)
VALUES
  (1, 1, 'NPK Balanced Fertilizer 20-20-20', 'A balanced water-soluble fertilizer for strong roots, healthy leaves, and reliable flowering across a range of crops.', 4200, 4900, 24, 4.8, 'https://images.unsplash.com/photo-1719532520316-4cc0d8886ab7?w=900&auto=format&fit=crop&q=80', 1),
  (2, 1, 'Urea Nitrogen Fertilizer 50 kg', 'Granular nitrogen fertilizer for vegetative growth in field crops. Apply according to soil test and crop guidance.', 4600, NULL, 38, 4.6, 'https://images.unsplash.com/photo-1593999094742-4f5280054b23?w=900&auto=format&fit=crop&q=80', 0),
  (3, 1, 'DAP Phosphate Fertilizer 50 kg', 'Phosphorus-rich fertilizer to support early root establishment and healthy crop development.', 12800, 13500, 16, 4.9, 'https://images.unsplash.com/photo-1602867741746-6df80f40b3f6?w=900&auto=format&fit=crop&q=80', 1),
  (4, 1, 'Potash Sulphate 25 kg', 'A potassium and sulphur source for fruit quality, plant strength, and balanced crop nutrition.', 7900, NULL, 12, 4.5, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&auto=format&fit=crop&q=80', 0),
  (5, 2, 'Organic Humic Soil Conditioner 1 L', 'Concentrated humic solution for improving soil structure and supporting nutrient availability.', 1850, 2200, 31, 4.7, 'https://images.unsplash.com/photo-1590415024718-798cdaab96dd?w=900&auto=format&fit=crop&q=80', 1),
  (6, 3, 'Hybrid Maize Seeds 5 kg', 'Selected hybrid maize seed for uniform establishment and dependable performance in suitable growing conditions.', 5600, NULL, 20, 4.8, 'https://images.unsplash.com/photo-1563760836797-bf5d5f9d2243?w=900&auto=format&fit=crop&q=80', 1),
  (7, 3, 'Hybrid Tomato Seeds 100 g', 'Hybrid tomato seed for home gardens and commercial growers, packed for careful storage and sowing.', 1250, 1450, 42, 4.6, 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=900&auto=format&fit=crop&q=80', 0),
  (8, 3, 'Hybrid Cucumber Seeds 50 g', 'Hybrid cucumber seed selected for vigorous vines and consistent fruit development in suitable conditions.', 890, NULL, 27, 4.4, 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=900&auto=format&fit=crop&q=80', 0),
  (9, 4, 'Neem-Based Bio Insecticide 1 L', 'Neem-based crop protection concentrate for integrated pest management. Follow label directions before use.', 2150, 2450, 18, 4.5, 'https://images.unsplash.com/photo-1627920769842-6887c6df05ca?w=900&auto=format&fit=crop&q=80', 0),
  (10, 4, 'Copper Crop Fungicide 500 g', 'Copper-based fungicide for preventive crop disease programs. Use only as directed on the product label.', 1750, NULL, 9, 4.3, 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=900&auto=format&fit=crop&q=80', 0),
  (11, 2, 'Plant Growth Seaweed Extract 1 L', 'Seaweed extract for foliar or soil application as part of a balanced crop nutrition program.', 2650, 2950, 22, 4.8, 'https://plus.unsplash.com/premium_photo-1678371210267-44e0aeee4b72?w=900&auto=format&fit=crop&q=80', 1),
  (12, 4, 'Crop Protection Spray 500 ml', 'Ready-to-use garden crop care spray. Read product directions and observe safety precautions before application.', 1380, NULL, 0, 4.2, 'https://images.unsplash.com/photo-1719532520316-4cc0d8886ab7?w=900&auto=format&fit=crop&q=80', 0);

INSERT IGNORE INTO customers (id, name, city, email, phone) VALUES
  (1, 'Ali Raza', 'Punjab', 'ali.raza@example.com', '03001230001'),
  (2, 'Samina Noor', 'Lahore', 'samina.noor@example.com', '03001230002'),
  (3, 'Hassan Mahmood', 'Faisalabad', 'hassan.mahmood@example.com', '03001230003');

INSERT IGNORE INTO orders (id, order_number, customer_id, order_date, status, total_amount, payment_method) VALUES
  (1, 'ORD-2026-001', 1, '2026-10-12 10:30:00', 'processing', 8400.00, 'Cash on delivery'),
  (2, 'ORD-2026-002', 2, '2026-10-20 14:15:00', 'shipped', 5600.00, 'Cash on delivery'),
  (3, 'ORD-2026-003', 3, '2026-11-02 09:00:00', 'delivered', 12800.00, 'Cash on delivery');

INSERT IGNORE INTO order_items (id, order_id, product_id, product_name, quantity, unit_price) VALUES
  (1, 1, 1, 'NPK Balanced Fertilizer 20-20-20', 2, 4200.00),
  (2, 2, 6, 'Hybrid Maize Seeds 5 kg', 1, 5600.00),
  (3, 3, 3, 'DAP Phosphate Fertilizer 50 kg', 1, 12800.00);

INSERT IGNORE INTO reviews
  (id, customer_id, product_id, customer_name, location, rating, comment, status, created_at)
VALUES
  (1, 1, 1, 'Ali Raza', 'Grower, Punjab', 5, 'The team helped us choose a nutrition plan that suited our soil and our crop. We have a dependable partner through every season.', 'approved', '2026-08-10 12:00:00'),
  (2, 2, 6, 'Samina Noor', 'Farm owner, Lahore', 5, 'Their certified seeds and practical advice made a real difference to our planning. The service is thoughtful and reliable.', 'approved', '2026-08-22 12:00:00'),
  (3, 3, 9, 'Hassan Mahmood', 'Dealer, Faisalabad', 5, 'We appreciate getting clear recommendations and quality crop protection products from one trusted local team.', 'pending', '2026-09-04 12:00:00');
