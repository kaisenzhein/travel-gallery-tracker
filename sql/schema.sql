-- Travel Gallery Tracker | MySQL 8 / MariaDB | Non-destructive schema
CREATE DATABASE IF NOT EXISTS travel_gallery_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_gallery_tracker;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS destinations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  region VARCHAR(30) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(2000) NOT NULL,
  image_credit VARCHAR(150) NOT NULL DEFAULT '',
  image_source VARCHAR(2000) NOT NULL DEFAULT '',
  highlights TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_destination_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_destination_region (region)
);

CREATE TABLE IF NOT EXISTS travel_records (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  visitor_id CHAR(36) NOT NULL,
  destination_id INT UNSIGNED NOT NULL,
  status ENUM('want_to_visit', 'visited') NOT NULL,
  visited_on DATE NULL,
  notes VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_visitor_destination (visitor_id, destination_id),
  CONSTRAINT fk_record_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

-- Public writing is separate from private travel_records.notes.
-- One review per browser visitor and destination; it can be edited later.
CREATE TABLE IF NOT EXISTS destination_reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  destination_id INT UNSIGNED NOT NULL,
  visitor_id CHAR(36) NOT NULL,
  display_name VARCHAR(60) NOT NULL,
  rating TINYINT UNSIGNED NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review_visitor_destination (visitor_id, destination_id),
  INDEX idx_reviews_destination (destination_id, created_at),
  CONSTRAINT chk_review_rating CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  CONSTRAINT fk_review_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

INSERT IGNORE INTO categories (id, name) VALUES (1, 'Beaches'), (2, 'Culture'), (3, 'Nature'), (4, 'Cities');
