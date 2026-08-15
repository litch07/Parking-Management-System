-- =============================================================
-- BRAC University Parking Management System — Seed Data
-- =============================================================
-- Safety: select database
CREATE DATABASE IF NOT EXISTS brac_parking;
USE brac_parking;

-- Clear existing data from all tables before inserting seed data
SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM Notifications;
DELETE FROM Payments;
DELETE FROM Fines;
DELETE FROM Parking_Records;
DELETE FROM Reservations;
DELETE FROM Permits;
DELETE FROM Parking_Slots;
DELETE FROM Parking_Zones;
DELETE FROM Vehicles;
DELETE FROM Users;

-- Reset AUTO_INCREMENT counters to ensure predictable ID associations
ALTER TABLE Users AUTO_INCREMENT = 1;
ALTER TABLE Vehicles AUTO_INCREMENT = 1;
ALTER TABLE Parking_Zones AUTO_INCREMENT = 1;
ALTER TABLE Parking_Slots AUTO_INCREMENT = 1;
ALTER TABLE Permits AUTO_INCREMENT = 1;
ALTER TABLE Reservations AUTO_INCREMENT = 1;
ALTER TABLE Parking_Records AUTO_INCREMENT = 1;
ALTER TABLE Fines AUTO_INCREMENT = 1;
ALTER TABLE Payments AUTO_INCREMENT = 1;
ALTER TABLE Notifications AUTO_INCREMENT = 1;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------
-- 1. Users (6 users: 2 students, 1 faculty, 1 staff, 1 visitor, 1 admin)
-- -----------------------------------------------------------
-- NOTE: The password_hash values below are PLACEHOLDERS, not real bcrypt
-- hashes. They are formatted to resemble bcrypt output ($2b$10$...) so
-- the column looks realistic, but actual hashing must be done at the
-- application layer during registration/login. Each placeholder
-- represents the password "Password123!" for all seed users.
-- -----------------------------------------------------------
INSERT INTO Users (name, email, password_hash, role, phone) VALUES
('Rahim Uddin',     'rahim.uddin@g.bracu.ac.bd',    '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'student',  '01712345678'),
('Fatima Akter',    'fatima.akter@g.bracu.ac.bd',    '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'student',  '01812345678'),
('Dr. Kamal Hossain','kamal.hossain@bracu.ac.bd',    '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'faculty',  '01912345678'),
('Nasima Begum',    'nasima.begum@bracu.ac.bd',      '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'staff',    '01612345678'),
('Arif Rahman',     'arif.rahman@gmail.com',         '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'visitor',  '01512345678'),
('Admin User',      'admin@bracu.ac.bd',             '$2b$10$0QabeDEKybeKpQosBKt3VumaVWpN3eHc/.4P7CP.bVobQ2B52t4M6',  'admin',    '01412345678');


-- -----------------------------------------------------------
-- 2. Vehicles (1–2 per non-admin user)
-- -----------------------------------------------------------
INSERT INTO Vehicles (user_id, license_plate, model, color) VALUES
(1, 'DHAKA-KA-11-2234',  'Toyota Corolla 2019',  'White'),
(1, 'DHAKA-GA-15-7890',  'Honda Dio Scooter',    'Black'),
(2, 'DHAKA-KHA-22-5566', 'Suzuki Swift 2021',    'Silver'),
(3, 'DHAKA-CHA-33-9988', 'Toyota Allion 2020',   'Dark Blue'),
(3, 'DHAKA-DA-44-1122',  'Honda CBR 150',        'Red'),
(4, 'DHAKA-MA-55-3344',  'Nissan Sunny 2018',    'Grey'),
(5, 'DHAKA-THA-66-5566', 'Hyundai i20 2022',     'White');


-- -----------------------------------------------------------
-- 3. Parking_Zones (4 zones: student, faculty, vip, visitor)
-- -----------------------------------------------------------
INSERT INTO Parking_Zones (zone_name, capacity, zone_type) VALUES
('Zone A — Student Parking',   30, 'student'),
('Zone B — Faculty Parking',   20, 'faculty'),
('Zone C — VIP Parking',       10, 'vip'),
('Zone D — Visitor Parking',   15, 'visitor');


-- -----------------------------------------------------------
-- 4. Parking_Slots (a handful per zone, mixed statuses)
-- -----------------------------------------------------------
-- Zone A (student) — 6 slots
INSERT INTO Parking_Slots (zone_id, slot_number, status) VALUES
(1, 'A-01', 'available'),
(1, 'A-02', 'available'),
(1, 'A-03', 'occupied'),
(1, 'A-04', 'available'),
(1, 'A-05', 'reserved'),
(1, 'A-06', 'available');

-- Zone B (faculty) — 5 slots
INSERT INTO Parking_Slots (zone_id, slot_number, status) VALUES
(2, 'B-01', 'available'),
(2, 'B-02', 'occupied'),
(2, 'B-03', 'available'),
(2, 'B-04', 'available'),
(2, 'B-05', 'maintenance');

-- Zone C (vip) — 4 slots
INSERT INTO Parking_Slots (zone_id, slot_number, status) VALUES
(3, 'C-01', 'available'),
(3, 'C-02', 'available'),
(3, 'C-03', 'reserved'),
(3, 'C-04', 'available');

-- Zone D (visitor) — 5 slots
INSERT INTO Parking_Slots (zone_id, slot_number, status) VALUES
(4, 'D-01', 'available'),
(4, 'D-02', 'available'),
(4, 'D-03', 'occupied'),
(4, 'D-04', 'available'),
(4, 'D-05', 'available');


-- -----------------------------------------------------------
-- 5. Permits (2: one active, one expired)
-- -----------------------------------------------------------
INSERT INTO Permits (vehicle_id, permit_type, issue_date, expiry_date, status) VALUES
(1, 'Semester',  '2026-01-15', '2026-06-30', 'expired'),   -- Rahim's car, past semester
(4, 'Annual',    '2026-07-01', '2027-06-30', 'active');     -- Dr. Kamal's car, current year


-- -----------------------------------------------------------
-- 6. Reservations (one active/future, one past/completed)
-- -----------------------------------------------------------
INSERT INTO Reservations (vehicle_id, slot_id, reservation_date, start_time, end_time, status) VALUES
-- Active reservation: Fatima's car, slot A-05 (reserved), today
(3, 5,  '2026-08-15', '14:00:00', '17:00:00', 'active'),
-- Past/completed reservation: Dr. Kamal's car, slot C-03, yesterday
(4, 13, '2026-08-14', '09:00:00', '12:00:00', 'completed');


-- -----------------------------------------------------------
-- 7. Parking_Records
--    Record 1: Rahim's car currently checked in (check_out NULL, fee NULL)
--    Record 2: Dr. Kamal's car checked out with calculated fee
-- -----------------------------------------------------------
INSERT INTO Parking_Records (vehicle_id, slot_id, check_in, check_out, fee) VALUES
-- Currently checked in at slot A-03 (occupied)
(1, 3,  '2026-08-15 10:30:00', NULL, NULL),
-- Checked out — was parked for 3 hours at slot B-02, fee = 3 × 30 = 90 BDT
(4, 8,  '2026-08-14 09:00:00', '2026-08-14 12:00:00', 90.00);


-- -----------------------------------------------------------
-- 8. Fines (1 unpaid, linked to the checked-out record)
-- -----------------------------------------------------------
INSERT INTO Fines (record_id, vehicle_id, violation_type, amount, issue_date, payment_status) VALUES
(2, 4, 'Overtime Parking — exceeded reserved window by 30 min', 200.00, '2026-08-14', 'unpaid');


-- -----------------------------------------------------------
-- 9. Payments (1 completed, paying off the checked-out record's fee)
--    record_id = 2 (Dr. Kamal's checkout fee), fine_id = NULL
-- -----------------------------------------------------------
INSERT INTO Payments (user_id, record_id, fine_id, amount, pay_method, receipt_no, payment_date) VALUES
(3, 2, NULL, 90.00, 'bKash', 'RCP-20260814-001', '2026-08-14 12:15:00');


-- -----------------------------------------------------------
-- 10. Notifications (3 realistic ones for different users)
-- -----------------------------------------------------------
INSERT INTO Notifications (user_id, title, message, is_read) VALUES
(2, 'Reservation Confirmed',
    'Your reservation for slot A-05 on 2026-08-15 from 14:00 to 17:00 has been confirmed.',
    0),
(3, 'Fine Issued',
    'A fine of 200.00 BDT has been issued for overtime parking (Record #2). Please pay at your earliest convenience.',
    0),
(1, 'Permit Expiring Soon',
    'Your Semester parking permit (Permit #1) expired on 2026-06-30. Please renew your permit to continue using reserved parking.',
    1);
