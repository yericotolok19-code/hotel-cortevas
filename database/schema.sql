CREATE DATABASE IF NOT EXISTS cortevas_hotel
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cortevas_hotel;

CREATE TABLE IF NOT EXISTS rooms (
  number VARCHAR(12) NOT NULL,
  floor VARCHAR(40) NOT NULL,
  name VARCHAR(80) NOT NULL,
  rate_num BIGINT UNSIGNED NOT NULL,
  size VARCHAR(32) NOT NULL,
  bed VARCHAR(80) NOT NULL,
  view VARCHAR(80) NOT NULL,
  max_guests TINYINT UNSIGNED NOT NULL,
  status ENUM('Available', 'Occupied', 'Reserved', 'Cleaning', 'Maintenance') NOT NULL DEFAULT 'Available',
  photo VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  perks JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (number),
  INDEX idx_rooms_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
  id VARCHAR(24) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NULL,
  room_number VARCHAR(12) NOT NULL,
  room_type VARCHAR(80) NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guest_count TINYINT UNSIGNED NOT NULL,
  amount_num BIGINT UNSIGNED NOT NULL,
  status ENUM('Confirmed', 'Checked in', 'Checked out', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  arrival VARCHAR(40) NOT NULL DEFAULT '02:00 PM',
  source ENUM('Direct booking', 'Booking.com', 'Agoda', 'Corporate') NOT NULL DEFAULT 'Direct booking',
  vip BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reservations_room_dates (room_number, check_in, check_out),
  INDEX idx_reservations_status_dates (status, check_in),
  CONSTRAINT fk_reservations_room
    FOREIGN KEY (room_number) REFERENCES rooms (number)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS housekeeping_tasks (
  id VARCHAR(24) NOT NULL,
  room_number VARCHAR(12) NOT NULL,
  room_name VARCHAR(80) NOT NULL,
  task VARCHAR(500) NOT NULL,
  assigned VARCHAR(120) NOT NULL,
  due_time VARCHAR(40) NOT NULL,
  priority ENUM('High', 'Normal', 'Attention') NOT NULL DEFAULT 'Normal',
  done BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_housekeeping_status (done, priority),
  INDEX idx_housekeeping_room (room_number),
  CONSTRAINT fk_housekeeping_room
    FOREIGN KEY (room_number) REFERENCES rooms (number)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS guests (
  id VARCHAR(24) NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  last_reservation VARCHAR(24) NOT NULL DEFAULT 'New',
  stays SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  lifetime_value_num BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_visit DATE NULL,
  tier ENUM('Platinum', 'Gold', 'Member') NOT NULL DEFAULT 'Member',
  preferences TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX idx_guests_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(24) NOT NULL,
  guest VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount_num BIGINT UNSIGNED NOT NULL,
  method ENUM('Card · Visa', 'Card · Mastercard', 'Bank transfer', 'QRIS', 'Cash') NOT NULL,
  status ENUM('Paid', 'Pending') NOT NULL DEFAULT 'Pending',
  recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_payments_status_created (status, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_events (
  id VARCHAR(24) NOT NULL,
  initials VARCHAR(8) NOT NULL,
  tone ENUM('wine', 'gold', 'green') NOT NULL,
  actor VARCHAR(120) NOT NULL,
  action VARCHAR(500) NOT NULL,
  tag VARCHAR(60) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_activity_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(24) NOT NULL,
  title VARCHAR(160) NOT NULL,
  detail VARCHAR(500) NOT NULL,
  unread BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_notifications_unread_created (unread, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS staff_users (
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(200) NOT NULL,
  role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (email)
) ENGINE=InnoDB;
