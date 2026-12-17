USE ecommerce_admin;

CREATE TABLE IF NOT EXISTS product_variants (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id INT UNSIGNED NOT NULL,
  type ENUM('size', 'color', 'other') NOT NULL DEFAULT 'other',
  value VARCHAR(120) NOT NULL,
  extra_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_product_variants_value (product_id, type, value),
  CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_product_variants_extra_price CHECK (extra_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_specs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id INT UNSIGNED NOT NULL,
  spec_key VARCHAR(120) NOT NULL,
  spec_value VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_product_specs_key (product_id, spec_key),
  CONSTRAINT fk_product_specs_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT IGNORE INTO product_variants (product_id, type, value, extra_price, stock) VALUES
  (1, 'size', '1 kg pack', 0.00, 12),
  (1, 'size', '5 kg pack', 16500.00, 8),
  (3, 'size', '25 kg bag', 0.00, 10),
  (3, 'size', '50 kg bag', 12400.00, 6),
  (6, 'size', '1 kg pack', 0.00, 14),
  (6, 'size', '5 kg pack', 21500.00, 6),
  (7, 'color', 'Red variety', 0.00, 18),
  (7, 'color', 'Yellow variety', 150.00, 10);

INSERT IGNORE INTO product_specs (product_id, spec_key, spec_value) VALUES
  (1, 'NPK ratio', '20-20-20'),
  (1, 'Application', 'Water-soluble; apply according to crop guidance.'),
  (1, 'Suitable crops', 'Vegetables, fruit crops, and ornamental plants.'),
  (3, 'Nutrient focus', 'Phosphorus-rich crop nutrition.'),
  (3, 'Package', '25 kg or 50 kg bag, subject to selected variant.'),
  (6, 'Crop', 'Maize'),
  (6, 'Package', '1 kg or 5 kg pack, subject to selected variant.'),
  (7, 'Crop', 'Tomato'),
  (7, 'Seed type', 'Hybrid');

SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN password_hash VARCHAR(255) NULL AFTER phone', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'password_hash'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN email_verified_at DATETIME NULL AFTER password_hash', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'email_verified_at'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN address_line1 VARCHAR(190) NOT NULL DEFAULT "" AFTER email_verified_at', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'address_line1'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN address_line2 VARCHAR(190) NOT NULL DEFAULT "" AFTER address_line1', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'address_line2'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN state VARCHAR(100) NOT NULL DEFAULT "" AFTER city', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'state'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN postal_code VARCHAR(20) NOT NULL DEFAULT "" AFTER state', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'postal_code'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN country VARCHAR(100) NOT NULL DEFAULT "Pakistan" AFTER postal_code', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'country'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN gender VARCHAR(20) NULL AFTER country', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'gender'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE customers ADD COLUMN date_of_birth DATE NULL AFTER gender', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'date_of_birth'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS email_otps (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id INT UNSIGNED NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_email_otps_customer (customer_id, id),
  CONSTRAINT fk_email_otps_customer FOREIGN KEY (customer_id)
    REFERENCES customers (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id INT UNSIGNED NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_password_resets_customer (customer_id, id),
  CONSTRAINT fk_password_resets_customer FOREIGN KEY (customer_id)
    REFERENCES customers (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS promo_codes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL,
  type ENUM('percent', 'fixed') NOT NULL,
  value DECIMAL(12,2) UNSIGNED NOT NULL,
  min_order DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  usage_limit INT UNSIGNED NULL,
  used_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_promo_codes_code (code),
  CONSTRAINT chk_promo_codes_value CHECK (value >= 0),
  CONSTRAINT chk_promo_codes_min_order CHECK (min_order >= 0)
) ENGINE=InnoDB;

INSERT IGNORE INTO promo_codes
  (code, type, value, min_order, expires_at, active, usage_limit)
VALUES
  ('WELCOME10', 'percent', 10.00, 1000.00, '2027-12-31 23:59:59', 1, NULL),
  ('SAVE500', 'fixed', 500.00, 3000.00, '2027-12-31 23:59:59', 1, 100);

SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN shipping_address TEXT NULL AFTER payment_method', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'shipping_address'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN billing_address TEXT NULL AFTER shipping_address', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'billing_address'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN discount DECIMAL(12,2) NOT NULL DEFAULT 0 AFTER billing_address', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'discount'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN promo_code VARCHAR(50) NULL AFTER discount', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'promo_code'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN estimated_delivery DATE NULL AFTER promo_code', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'estimated_delivery'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE orders ADD COLUMN tracking_number VARCHAR(100) NULL AFTER estimated_delivery', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'tracking_number'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE order_items ADD COLUMN variant_id INT UNSIGNED NULL AFTER product_id', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'order_items' AND COLUMN_NAME = 'variant_id'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE order_items ADD COLUMN variant_name VARCHAR(120) NOT NULL DEFAULT "" AFTER variant_id', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'ecommerce_admin' AND TABLE_NAME = 'order_items' AND COLUMN_NAME = 'variant_name'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
