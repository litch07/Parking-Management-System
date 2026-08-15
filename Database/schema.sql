-- =============================================================
-- BRAC University Parking Management System — Database Schema
-- MySQL 8.0+  |  InnoDB  |  utf8mb4
-- =============================================================
-- Run this file FIRST, then seed.sql.
-- Target database: brac_parking
-- =============================================================

-- Safety: create and select database
CREATE DATABASE IF NOT EXISTS brac_parking;
USE brac_parking;

-- Safety: drop tables in reverse-dependency order if re-running
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Notifications;
DROP TABLE IF EXISTS Payments;
DROP TABLE IF EXISTS Fines;
DROP TABLE IF EXISTS Parking_Records;
DROP TABLE IF EXISTS Reservations;
DROP TABLE IF EXISTS Permits;
DROP TABLE IF EXISTS Parking_Slots;
DROP TABLE IF EXISTS Parking_Zones;
DROP TABLE IF EXISTS Vehicles;
DROP TABLE IF EXISTS Users;
SET FOREIGN_KEY_CHECKS = 1;


-- -----------------------------------------------------------
-- 1. Users
-- -----------------------------------------------------------
CREATE TABLE Users (
    user_id     INT             NOT NULL AUTO_INCREMENT,
    name        VARCHAR(100)    NOT NULL,
    email       VARCHAR(150)    NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    role        ENUM('student','faculty','staff','visitor','admin')
                                NOT NULL DEFAULT 'student',
    status      ENUM('active','banned','restricted')
                                NOT NULL DEFAULT 'active',
    phone       VARCHAR(20)    DEFAULT NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 2. Vehicles
-- -----------------------------------------------------------
CREATE TABLE Vehicles (
    vehicle_id      INT             NOT NULL AUTO_INCREMENT,
    user_id         INT             NOT NULL,
    license_plate   VARCHAR(30)     NOT NULL,
    model           VARCHAR(100)    DEFAULT NULL,
    color           VARCHAR(30)     DEFAULT NULL,

    PRIMARY KEY (vehicle_id),
    UNIQUE KEY uq_vehicles_plate (license_plate),

    CONSTRAINT fk_vehicles_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 3. Parking_Zones
-- -----------------------------------------------------------
CREATE TABLE Parking_Zones (
    zone_id     INT             NOT NULL AUTO_INCREMENT,
    zone_name   VARCHAR(100)    NOT NULL,
    capacity    INT             NOT NULL DEFAULT 0,
    zone_type   ENUM('student','faculty','vip','visitor')
                                NOT NULL,

    PRIMARY KEY (zone_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 4. Parking_Slots
-- -----------------------------------------------------------
CREATE TABLE Parking_Slots (
    slot_id     INT             NOT NULL AUTO_INCREMENT,
    zone_id     INT             NOT NULL,
    slot_number VARCHAR(20)     NOT NULL,
    status      ENUM('available','occupied','reserved','maintenance')
                                NOT NULL DEFAULT 'available',

    PRIMARY KEY (slot_id),

    CONSTRAINT fk_slots_zone
        FOREIGN KEY (zone_id) REFERENCES Parking_Zones(zone_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 5. Permits
-- -----------------------------------------------------------
CREATE TABLE Permits (
    permit_id   INT             NOT NULL AUTO_INCREMENT,
    vehicle_id  INT             NOT NULL,
    permit_type VARCHAR(50)     NOT NULL,
    issue_date  DATE            NOT NULL,
    expiry_date DATE            NOT NULL,
    status      ENUM('active','expired','revoked')
                                NOT NULL DEFAULT 'active',

    PRIMARY KEY (permit_id),

    CONSTRAINT fk_permits_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 6. Reservations
-- -----------------------------------------------------------
-- ON DELETE RESTRICT on slot_id: don't allow deleting a slot that
-- has reservations (active or historical).
-- -----------------------------------------------------------
CREATE TABLE Reservations (
    reservation_id  INT         NOT NULL AUTO_INCREMENT,
    vehicle_id      INT         NOT NULL,
    slot_id         INT         NOT NULL,
    reservation_date DATE       NOT NULL,
    start_time      TIME        NOT NULL,
    end_time        TIME        NOT NULL,
    status          ENUM('active','completed','cancelled')
                                NOT NULL DEFAULT 'active',
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (reservation_id),

    CONSTRAINT fk_reservations_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_reservations_slot
        FOREIGN KEY (slot_id) REFERENCES Parking_Slots(slot_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 7. Parking_Records
-- -----------------------------------------------------------
-- ON DELETE RESTRICT on slot_id: don't allow deleting a slot that
-- has parking records (especially open ones).
-- check_out and fee are NULL while vehicle is still checked in.
-- -----------------------------------------------------------
CREATE TABLE Parking_Records (
    record_id   INT             NOT NULL AUTO_INCREMENT,
    vehicle_id  INT             NOT NULL,
    slot_id     INT             NOT NULL,
    check_in    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_out   DATETIME        DEFAULT NULL,
    fee         DECIMAL(10,2)   DEFAULT NULL,
    payment_status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (record_id),

    CONSTRAINT fk_records_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_records_slot
        FOREIGN KEY (slot_id) REFERENCES Parking_Slots(slot_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 8. Fines
-- -----------------------------------------------------------
CREATE TABLE Fines (
    fine_id         INT             NOT NULL AUTO_INCREMENT,
    record_id       INT             DEFAULT NULL,
    vehicle_id      INT             NOT NULL,
    violation_type  VARCHAR(100)    NOT NULL,
    amount          DECIMAL(10,2)   NOT NULL,
    issue_date      DATE            NOT NULL,
    payment_status  ENUM('unpaid','paid')
                                    NOT NULL DEFAULT 'unpaid',

    PRIMARY KEY (fine_id),

    CONSTRAINT fk_fines_record
        FOREIGN KEY (record_id) REFERENCES Parking_Records(record_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    CONSTRAINT fk_fines_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 9. Payments
-- -----------------------------------------------------------
-- record_id and fine_id are both nullable.
-- CHECK constraint: exactly one of record_id / fine_id must be set.
--
-- NOTE: MySQL 8.0.16+ enforces CHECK constraints. Earlier versions
-- parse but silently ignore them — if you're on an older MySQL the
-- "exactly one is set" rule must be enforced at the application layer.
-- -----------------------------------------------------------
CREATE TABLE Payments (
    payment_id  INT             NOT NULL AUTO_INCREMENT,
    user_id     INT             NOT NULL,
    record_id   INT             DEFAULT NULL,
    fine_id     INT             DEFAULT NULL,
    amount      DECIMAL(10,2)   NOT NULL,
    pay_method  VARCHAR(50)     NOT NULL,
    receipt_no  VARCHAR(100)    NOT NULL,
    payment_date DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (payment_id),
    UNIQUE KEY uq_payments_receipt (receipt_no),

    CONSTRAINT fk_payments_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_payments_record
        FOREIGN KEY (record_id) REFERENCES Parking_Records(record_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    CONSTRAINT fk_payments_fine
        FOREIGN KEY (fine_id) REFERENCES Fines(fine_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    -- Exactly one of record_id or fine_id must be non-NULL
    CONSTRAINT chk_payments_target
        CHECK (
            (record_id IS NOT NULL AND fine_id IS NULL)
            OR
            (record_id IS NULL AND fine_id IS NOT NULL)
        )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------
-- 10. Notifications
-- -----------------------------------------------------------
CREATE TABLE Notifications (
    noti_id     INT             NOT NULL AUTO_INCREMENT,
    user_id     INT             NOT NULL,
    title       VARCHAR(200)    NOT NULL,
    message     TEXT            NOT NULL,
    is_read     TINYINT(1)      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (noti_id),

    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
