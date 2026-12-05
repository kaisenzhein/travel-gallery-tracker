-- Additive upgrade: keeps all existing destinations, trips and reviews.
CREATE TABLE IF NOT EXISTS destination_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  visitor_id CHAR(36) NOT NULL,
  display_name VARCHAR(60) NOT NULL,
  name VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  region VARCHAR(30) NOT NULL,
  reason VARCHAR(2000) NOT NULL,
  status ENUM('pending','approved','declined') NOT NULL DEFAULT 'pending',
  admin_note VARCHAR(500) NOT NULL DEFAULT '',
  destination_id INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_request_visitor_place (visitor_id, name, province),
  INDEX idx_request_status (status, created_at),
  CONSTRAINT fk_request_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS review_photos (
  id CHAR(36) PRIMARY KEY,
  review_id INT UNSIGNED NOT NULL,
  image_data MEDIUMBLOB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_photo_review (review_id),
  CONSTRAINT fk_photo_review FOREIGN KEY (review_id) REFERENCES destination_reviews(id) ON DELETE CASCADE
);

-- Serializes submissions from one browser to enforce the daily request limit.
CREATE TABLE IF NOT EXISTS community_limits (
  visitor_id CHAR(36) PRIMARY KEY,
  request_day DATE NOT NULL,
  request_count INT UNSIGNED NOT NULL DEFAULT 0
);

