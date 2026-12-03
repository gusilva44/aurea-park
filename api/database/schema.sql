-- Active: 1791569524182@@127.0.0.1@3306@aurea_park
CREATE DATABASE IF NOT EXISTS aurea_park
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aurea_park;

CREATE TABLE plans (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('cliente', 'operacao', 'atendimento', 'gestao') NOT NULL DEFAULT 'cliente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE memberships (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  plan_id BIGINT UNSIGNED NOT NULL,
  qr_code CHAR(36) NOT NULL UNIQUE,
  status ENUM('active', 'suspended', 'cancelled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (plan_id) REFERENCES plans (id)
);

CREATE TABLE subscriptions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  membership_id BIGINT UNSIGNED NOT NULL,
  plan_id BIGINT UNSIGNED NOT NULL,
  status ENUM('active', 'pending', 'cancelled') NOT NULL DEFAULT 'active',
  starts_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ends_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (membership_id) REFERENCES memberships (id),
  FOREIGN KEY (plan_id) REFERENCES plans (id)
);

CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(100),
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  icon VARCHAR(30),
  image_data LONGBLOB NULL,
  image_mime_type VARCHAR(100) NULL,
  image_url VARCHAR(500) NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attractions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  type VARCHAR(80),
  description TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Operando',
  opening_hours VARCHAR(100),
  image_data LONGBLOB NULL,
  image_mime_type VARCHAR(100) NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending', 'paid', 'cancelled', 'fulfilled') NOT NULL DEFAULT 'pending',
  total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  idempotency_key VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_order_idempotency (user_id, idempotency_key),
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
);

CREATE TABLE tickets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  ticket_type VARCHAR(80) NOT NULL,
  visit_date DATE NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  status ENUM('valid', 'used', 'cancelled') NOT NULL DEFAULT 'valid',
  qr_code CHAR(36) NOT NULL UNIQUE,
  barcode CHAR(36) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE reservations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  resource_type VARCHAR(80) NOT NULL,
  resource_id BIGINT UNSIGNED NOT NULL,
  reserved_for DATETIME NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'checked_in') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  details JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_notifications_user_created (user_id, created_at)
);

INSERT INTO plans (code, name, description, price)
VALUES ('jovem', 'Aurea Jovem', 'Plano para jovens aproveitarem o parque.', 49.90)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), price = VALUES(price);

INSERT INTO plans (code, name, description, price)
SELECT 'individual', 'Aurea Individual', 'Plano individual para aproveitar o parque.', 79.90
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'individual');

INSERT INTO plans (code, name, description, price)
SELECT 'familia', 'Aurea Família', 'Plano para o núcleo familiar, com gestão de dependentes.', 149.90
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'familia');

INSERT INTO plans (code, name, description, price)
SELECT 'premium-individual', 'Aurea Premium Individual', 'Experiência premium individual no parque.', 129.90
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'premium-individual');

INSERT INTO plans (code, name, description, price)
SELECT 'premium-familia', 'Aurea Premium Família', 'Experiência premium para toda a família.', 219.90
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'premium-familia');

INSERT INTO products (name, category, description, price, stock, icon, image_url)
SELECT 'Garrafa reutilizável', 'Acessórios', 'Garrafa térmica do Aurea Park.', 29.00, 80, 'Bottle', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Garrafa reutilizável');

INSERT INTO products (name, category, description, price, stock, icon, image_url)
SELECT 'Camiseta Aurea Park', 'Institucional', 'Camiseta oficial do parque.', 49.00, 60, 'Shirt', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Camiseta Aurea Park');

INSERT INTO products (name, category, description, price, stock, icon, image_url)
SELECT 'Lanche do parque', 'Alimentos', 'Combo de lanche para retirada no parque.', 24.00, 100, 'Sandwich', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Lanche do parque');

INSERT INTO products (name, category, description, price, stock, icon, image_url)
SELECT 'Suco natural', 'Bebidas', 'Suco natural gelado.', 12.00, 120, 'CupSoda', 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=900&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Suco natural');

INSERT INTO attractions (name, type, status, opening_hours)
SELECT 'Montanha-russa', 'Aventura', 'Operando', '10h às 18h'
WHERE NOT EXISTS (SELECT 1 FROM attractions WHERE name = 'Montanha-russa');

INSERT INTO attractions (name, type, status, opening_hours)
SELECT 'Parque aquático', 'Água', 'Operando', '9h às 17h'
WHERE NOT EXISTS (SELECT 1 FROM attractions WHERE name = 'Parque aquático');

INSERT INTO attractions (name, type, status, opening_hours)
SELECT 'Espaço natureza', 'Natureza', 'Operando', '8h às 18h'
WHERE NOT EXISTS (SELECT 1 FROM attractions WHERE name = 'Espaço natureza');

SELECT * from users;

update attractions set description = "Lugares de descanço dentro do parque destinado para todos os público, basta antes reservar um chalé no site" where id = 10;

select * from attractions;