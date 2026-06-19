-- Hospital Waste Management System - Complete Database Script
-- Database: hospital_waste_management

CREATE DATABASE IF NOT EXISTS hospital_waste_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_waste_management;

-- =============================================
-- TABLE: users
-- =============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','staff') DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABLE: wards
-- =============================================
CREATE TABLE IF NOT EXISTS wards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ward_name VARCHAR(150) NOT NULL,
  floor_number INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABLE: staff
-- =============================================
CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_code VARCHAR(50) NOT NULL UNIQUE,
  staff_name VARCHAR(150) NOT NULL,
  assigned_bin_id INT DEFAULT NULL,
  last_cleaned_bin_id INT DEFAULT NULL,
  last_cleaning_date DATE DEFAULT NULL,
  last_cleaning_time TIME DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABLE: bins
-- =============================================
CREATE TABLE IF NOT EXISTS bins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bin_code VARCHAR(50) NOT NULL UNIQUE,
  waste_type ENUM('General','Infectious','Sharps','Pharmaceutical','Chemical','Radioactive','Pathological') NOT NULL,
  fill_level INT NOT NULL DEFAULT 0 CHECK (fill_level >= 0 AND fill_level <= 100),
  location VARCHAR(200) NOT NULL,
  bin_color VARCHAR(50) NOT NULL,
  ward_id INT DEFAULT NULL,
  assigned_staff_id INT DEFAULT NULL,
  status ENUM('Active','Full','Cleaned','Under Maintenance') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ward_id) REFERENCES wards(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_staff_id) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- TABLE: pickup_history
-- =============================================
CREATE TABLE IF NOT EXISTS pickup_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bin_id INT NOT NULL,
  staff_id INT NOT NULL,
  ward_id INT DEFAULT NULL,
  waste_type VARCHAR(100),
  pickup_date DATE NOT NULL,
  pickup_time TIME NOT NULL,
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bin_id) REFERENCES bins(id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
  FOREIGN KEY (ward_id) REFERENCES wards(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- TABLE: notifications
-- =============================================
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message TEXT NOT NULL,
  type ENUM('critical','warning','info') NOT NULL DEFAULT 'info',
  related_bin_id INT DEFAULT NULL,
  related_staff_id INT DEFAULT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (related_bin_id) REFERENCES bins(id) ON DELETE SET NULL,
  FOREIGN KEY (related_staff_id) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_bins_ward ON bins(ward_id);
CREATE INDEX idx_bins_staff ON bins(assigned_staff_id);
CREATE INDEX idx_bins_fill ON bins(fill_level);
CREATE INDEX idx_pickup_date ON pickup_history(pickup_date);
CREATE INDEX idx_pickup_bin ON pickup_history(bin_id);
CREATE INDEX idx_pickup_staff ON pickup_history(staff_id);
CREATE INDEX idx_notif_type ON notifications(type);
CREATE INDEX idx_notif_read ON notifications(is_read);

-- =============================================
-- SAMPLE DATA: users
-- =============================================
INSERT INTO users (username, password, role) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
-- Default password: "password" (bcrypt hash)

-- =============================================
-- SAMPLE DATA: wards
-- =============================================
INSERT INTO wards (ward_name, floor_number) VALUES
('Emergency Ward', 1),
('ICU', 2),
('Pediatrics Ward', 3),
('Maternity Ward', 2),
('Cardiology Ward', 4),
('Orthopedics Ward', 3),
('General Surgery Ward', 5),
('Oncology Ward', 4),
('Neurology Ward', 5),
('Nephrology Ward', 2);

-- =============================================
-- SAMPLE DATA: staff
-- =============================================
INSERT INTO staff (staff_code, staff_name) VALUES
('STF001', 'Rajesh Kumar'),
('STF002', 'Priya Sharma'),
('STF003', 'Anita Patel'),
('STF004', 'Suresh Nair'),
('STF005', 'Kavitha Reddy'),
('STF006', 'Mohammed Ashraf'),
('STF007', 'Deepa Menon'),
('STF008', 'Arjun Singh'),
('STF009', 'Lakshmi Devi'),
('STF010', 'Ravi Chandran'),
('STF011', 'Sunita Joshi'),
('STF012', 'Venkat Rao'),
('STF013', 'Meera Thomas'),
('STF014', 'Prakash Iyer'),
('STF015', 'Geetha Nambiar'),
('STF016', 'Sanjay Gupta'),
('STF017', 'Rekha Pillai'),
('STF018', 'Arun Krishnan'),
('STF019', 'Nisha Varghese'),
('STF020', 'Vijay Mohan');

-- =============================================
-- SAMPLE DATA: bins
-- =============================================
INSERT INTO bins (bin_code, waste_type, fill_level, location, bin_color, ward_id, assigned_staff_id, status) VALUES
('BIN001', 'General', 45, 'Emergency Ward - Corridor A', 'Black', 1, 1, 'Active'),
('BIN002', 'Infectious', 85, 'ICU - Room 201', 'Yellow', 2, 2, 'Full'),
('BIN003', 'Sharps', 60, 'Emergency Ward - Treatment Room', 'Red', 1, 3, 'Active'),
('BIN004', 'General', 30, 'Pediatrics Ward - Play Area', 'Black', 3, 4, 'Active'),
('BIN005', 'Pharmaceutical', 75, 'Maternity Ward - Nursing Station', 'Blue', 4, 5, 'Active'),
('BIN006', 'General', 90, 'Cardiology Ward - Room 401', 'Black', 5, 6, 'Full'),
('BIN007', 'Infectious', 55, 'Orthopedics Ward - OT Prep', 'Yellow', 6, 7, 'Active'),
('BIN008', 'Chemical', 20, 'General Surgery Ward - Lab', 'Brown', 7, 8, 'Active'),
('BIN009', 'General', 80, 'Oncology Ward - Chemo Suite', 'Black', 8, 9, 'Full'),
('BIN010', 'Sharps', 40, 'Neurology Ward - Room 501', 'Red', 9, 10, 'Active'),
('BIN011', 'General', 15, 'Nephrology Ward - Dialysis Unit', 'Black', 10, 11, 'Active'),
('BIN012', 'Infectious', 92, 'ICU - Isolation Room', 'Yellow', 2, 12, 'Full'),
('BIN013', 'Pharmaceutical', 65, 'Emergency Ward - Pharmacy', 'Blue', 1, 13, 'Active'),
('BIN014', 'General', 50, 'Pediatrics Ward - Neonatal Unit', 'Black', 3, 14, 'Active'),
('BIN015', 'Pathological', 35, 'Cardiology Ward - Cath Lab', 'Orange', 5, 15, 'Active'),
('BIN016', 'General', 88, 'Maternity Ward - Delivery Room', 'Black', 4, 16, 'Full'),
('BIN017', 'Chemical', 70, 'Orthopedics Ward - X-Ray Room', 'Brown', 6, 17, 'Active'),
('BIN018', 'Sharps', 25, 'General Surgery Ward - OT 1', 'Red', 7, 18, 'Active'),
('BIN019', 'Infectious', 77, 'Oncology Ward - Isolation', 'Yellow', 8, 19, 'Active'),
('BIN020', 'General', 42, 'Neurology Ward - Corridor B', 'Black', 9, 20, 'Active'),
('BIN021', 'General', 60, 'Emergency Ward - Triage Area', 'Black', 1, 1, 'Active'),
('BIN022', 'Radioactive', 10, 'Oncology Ward - Radiotherapy', 'Purple', 8, 2, 'Active'),
('BIN023', 'General', 95, 'ICU - Central Nursing Station', 'Black', 2, 3, 'Full'),
('BIN024', 'Pharmaceutical', 48, 'Nephrology Ward - Medicine Room', 'Blue', 10, 4, 'Active'),
('BIN025', 'Sharps', 82, 'Maternity Ward - OT 2', 'Red', 4, 5, 'Full'),
('BIN026', 'General', 33, 'Cardiology Ward - Waiting Area', 'Black', 5, 6, 'Active'),
('BIN027', 'Infectious', 68, 'Pediatrics Ward - Fever Ward', 'Yellow', 3, 7, 'Active'),
('BIN028', 'Chemical', 55, 'General Surgery Ward - OT 2', 'Brown', 7, 8, 'Active'),
('BIN029', 'General', 73, 'Orthopedics Ward - Physio Room', 'Black', 6, 9, 'Active'),
('BIN030', 'Pathological', 20, 'Neurology Ward - EEG Room', 'Orange', 9, 10, 'Active'),
('BIN031', 'General', 86, 'Emergency Ward - Resus Room', 'Black', 1, 11, 'Full'),
('BIN032', 'Sharps', 45, 'ICU - Room 205', 'Red', 2, 12, 'Active'),
('BIN033', 'Pharmaceutical', 58, 'Cardiology Ward - CCU', 'Blue', 5, 13, 'Active'),
('BIN034', 'General', 22, 'Maternity Ward - Postpartum', 'Black', 4, 14, 'Active'),
('BIN035', 'Infectious', 91, 'Oncology Ward - BMT Unit', 'Yellow', 8, 15, 'Full'),
('BIN036', 'General', 37, 'Nephrology Ward - CAPD Room', 'Black', 10, 16, 'Active'),
('BIN037', 'Chemical', 63, 'Orthopedics Ward - Cast Room', 'Brown', 6, 17, 'Active'),
('BIN038', 'Sharps', 79, 'Pediatrics Ward - Vaccination', 'Red', 3, 18, 'Active'),
('BIN039', 'General', 54, 'Neurology Ward - MRI Suite', 'Black', 9, 19, 'Active'),
('BIN040', 'Pathological', 18, 'General Surgery Ward - Biopsy', 'Orange', 7, 20, 'Active'),
('BIN041', 'General', 66, 'Emergency Ward - Obs Ward', 'Black', 1, 1, 'Active'),
('BIN042', 'Radioactive', 5, 'Neurology Ward - PET Scan', 'Purple', 9, 2, 'Active'),
('BIN043', 'General', 81, 'ICU - Step-Down Unit', 'Black', 2, 3, 'Full'),
('BIN044', 'Pharmaceutical', 41, 'Orthopedics Ward - Pharmacy', 'Blue', 6, 4, 'Active'),
('BIN045', 'Sharps', 53, 'General Surgery Ward - Pre-Op', 'Red', 7, 5, 'Active'),
('BIN046', 'General', 28, 'Cardiology Ward - Echocardiography', 'Black', 5, 6, 'Active'),
('BIN047', 'Infectious', 84, 'Maternity Ward - NICU', 'Yellow', 4, 7, 'Full'),
('BIN048', 'Chemical', 47, 'Nephrology Ward - Lab Area', 'Brown', 10, 8, 'Active'),
('BIN049', 'General', 71, 'Pediatrics Ward - General Ward', 'Black', 3, 9, 'Active'),
('BIN050', 'Pathological', 32, 'Oncology Ward - Histopathology', 'Orange', 8, 10, 'Active');

-- =============================================
-- Update staff assigned bins
-- =============================================
UPDATE staff SET assigned_bin_id = 1 WHERE id = 1;
UPDATE staff SET assigned_bin_id = 2 WHERE id = 2;
UPDATE staff SET assigned_bin_id = 3 WHERE id = 3;
UPDATE staff SET assigned_bin_id = 4 WHERE id = 4;
UPDATE staff SET assigned_bin_id = 5 WHERE id = 5;
UPDATE staff SET assigned_bin_id = 6 WHERE id = 6;
UPDATE staff SET assigned_bin_id = 7 WHERE id = 7;
UPDATE staff SET assigned_bin_id = 8 WHERE id = 8;
UPDATE staff SET assigned_bin_id = 9 WHERE id = 9;
UPDATE staff SET assigned_bin_id = 10 WHERE id = 10;
UPDATE staff SET assigned_bin_id = 11 WHERE id = 11;
UPDATE staff SET assigned_bin_id = 12 WHERE id = 12;
UPDATE staff SET assigned_bin_id = 13 WHERE id = 13;
UPDATE staff SET assigned_bin_id = 14 WHERE id = 14;
UPDATE staff SET assigned_bin_id = 15 WHERE id = 15;
UPDATE staff SET assigned_bin_id = 16 WHERE id = 16;
UPDATE staff SET assigned_bin_id = 17 WHERE id = 17;
UPDATE staff SET assigned_bin_id = 18 WHERE id = 18;
UPDATE staff SET assigned_bin_id = 19 WHERE id = 19;
UPDATE staff SET assigned_bin_id = 20 WHERE id = 20;

-- =============================================
-- SAMPLE DATA: pickup_history (100 records)
-- =============================================
INSERT INTO pickup_history (bin_id, staff_id, ward_id, waste_type, pickup_date, pickup_time, notes) VALUES
(1,1,1,'General','2025-01-01','08:15:00','Routine morning pickup'),
(2,2,2,'Infectious','2025-01-01','09:00:00','Emergency pickup - bin was full'),
(3,3,1,'Sharps','2025-01-01','10:30:00','Sharps container replaced'),
(4,4,3,'General','2025-01-02','08:00:00','Routine pickup'),
(5,5,4,'Pharmaceutical','2025-01-02','09:45:00','Expired medicines collected'),
(6,6,5,'General','2025-01-02','11:00:00','Overflow situation handled'),
(7,7,6,'Infectious','2025-01-03','08:30:00','Post-surgery waste collected'),
(8,8,7,'Chemical','2025-01-03','10:00:00','Lab chemical waste disposal'),
(9,9,8,'General','2025-01-03','12:00:00','Chemo waste collected with PPE'),
(10,10,9,'Sharps','2025-01-04','08:45:00','Regular sharps pickup'),
(11,11,10,'General','2025-01-04','09:30:00','Dialysis unit waste'),
(12,12,2,'Infectious','2025-01-04','11:15:00','Isolation room cleared'),
(13,13,1,'Pharmaceutical','2025-01-05','08:00:00','Pharmacy waste collected'),
(14,14,3,'General','2025-01-05','09:15:00','NICU adjacent area cleaned'),
(15,15,5,'Pathological','2025-01-05','10:45:00','Cath lab waste'),
(16,16,4,'General','2025-01-06','08:20:00','Delivery room post-cleanup'),
(17,17,6,'Chemical','2025-01-06','09:00:00','X-ray chemical waste'),
(18,18,7,'Sharps','2025-01-06','10:30:00','OT sharps replaced'),
(19,19,8,'Infectious','2025-01-07','08:15:00','BMT unit isolation waste'),
(20,20,9,'General','2025-01-07','09:30:00','MRI corridor cleaned'),
(1,1,1,'General','2025-01-07','11:00:00','Second pickup of the day'),
(2,2,2,'Infectious','2025-01-08','08:00:00','Morning ICU round'),
(3,3,1,'Sharps','2025-01-08','09:45:00','Regular sharps service'),
(4,4,3,'General','2025-01-08','11:30:00','Pediatric ward full service'),
(5,5,4,'Pharmaceutical','2025-01-09','08:30:00','Weekly pharmaceutical audit'),
(6,6,5,'General','2025-01-09','10:00:00','Cardiology waste handled'),
(7,7,6,'Infectious','2025-01-09','12:15:00','Post-op infectious waste'),
(8,8,7,'Chemical','2025-01-10','08:00:00','Chemical disposal protocol'),
(9,9,8,'General','2025-01-10','09:30:00','Oncology general waste'),
(10,10,9,'Sharps','2025-01-10','11:00:00','Neurology sharps service'),
(11,11,10,'General','2025-01-11','08:45:00','Nephrology daily pickup'),
(12,12,2,'Infectious','2025-01-11','10:15:00','ICU isolation clearance'),
(13,13,1,'Pharmaceutical','2025-01-11','12:00:00','Emergency pharmacy sweep'),
(14,14,3,'General','2025-01-12','08:00:00','Pediatrics morning round'),
(15,15,5,'Pathological','2025-01-12','09:30:00','Path lab waste bagged'),
(16,16,4,'General','2025-01-12','11:15:00','Maternity suite service'),
(17,17,6,'Chemical','2025-01-13','08:15:00','Ortho chem pickup'),
(18,18,7,'Sharps','2025-01-13','10:00:00','Surgery sharps closed'),
(19,19,8,'Infectious','2025-01-13','12:30:00','Chemo suite biohazard'),
(20,20,9,'General','2025-01-14','08:30:00','Neurology daily round'),
(1,2,1,'General','2025-01-14','10:15:00','Coverage pickup'),
(2,3,2,'Infectious','2025-01-14','12:00:00','Afternoon ICU round'),
(3,4,1,'Sharps','2025-01-15','08:00:00','Morning sharps check'),
(4,5,3,'General','2025-01-15','09:45:00','Pediatric morning pickup'),
(5,6,4,'Pharmaceutical','2025-01-15','11:30:00','Maternity pharma sweep'),
(6,7,5,'General','2025-01-16','08:15:00','Cardiology corridor done'),
(7,8,6,'Infectious','2025-01-16','10:00:00','Ortho post-op cleared'),
(8,9,7,'Chemical','2025-01-16','12:15:00','Surgical chem bagged'),
(9,10,8,'General','2025-01-17','08:45:00','Onco waste gathered'),
(10,11,9,'Sharps','2025-01-17','10:30:00','Neuro sharps done'),
(11,12,10,'General','2025-01-17','12:00:00','Nephrology AM round'),
(12,13,2,'Infectious','2025-01-18','08:00:00','ICU deep clean assist'),
(13,14,1,'Pharmaceutical','2025-01-18','09:30:00','Pharma regulatory sweep'),
(14,15,3,'General','2025-01-18','11:00:00','Peds routine done'),
(15,16,5,'Pathological','2025-01-19','08:30:00','Cardio path collected'),
(16,17,4,'General','2025-01-19','10:00:00','Maternity general pickup'),
(17,18,6,'Chemical','2025-01-19','12:15:00','X-ray suite chemical'),
(18,19,7,'Sharps','2025-01-20','08:00:00','OT sharps cycled'),
(19,20,8,'Infectious','2025-01-20','09:45:00','Onco isolation cleared'),
(20,1,9,'General','2025-01-20','11:30:00','Neuro round complete'),
(21,2,1,'General','2025-01-21','08:15:00','Triage area serviced'),
(22,3,8,'Radioactive','2025-01-21','10:00:00','Radioactive disposal specialist'),
(23,4,2,'General','2025-01-21','12:30:00','ICU central station'),
(24,5,10,'Pharmaceutical','2025-01-22','08:45:00','Nephrology pharma done'),
(25,6,4,'Sharps','2025-01-22','10:15:00','Maternity OT sharps'),
(26,7,5,'General','2025-01-22','12:00:00','Cardiology waiting done'),
(27,8,3,'Infectious','2025-01-23','08:00:00','Pediatric fever ward'),
(28,9,7,'Chemical','2025-01-23','09:30:00','Surgery OT2 chem'),
(29,10,6,'General','2025-01-23','11:15:00','Physio room cleaned'),
(30,11,9,'Pathological','2025-01-24','08:30:00','EEG room path done'),
(31,12,1,'General','2025-01-24','10:00:00','Resus room critical'),
(32,13,2,'Sharps','2025-01-24','12:15:00','ICU room 205 sharps'),
(33,14,5,'Pharmaceutical','2025-01-25','08:00:00','CCU pharma collected'),
(34,15,4,'General','2025-01-25','09:45:00','Postpartum wing done'),
(35,16,8,'Infectious','2025-01-25','11:30:00','BMT unit biohazard'),
(36,17,10,'General','2025-01-26','08:15:00','CAPD room serviced'),
(37,18,6,'Chemical','2025-01-26','10:00:00','Cast room chem waste'),
(38,19,3,'Sharps','2025-01-26','12:00:00','Vaccination clinic sharps'),
(39,20,9,'General','2025-01-27','08:45:00','MRI suite waste'),
(40,1,7,'Pathological','2025-01-27','10:30:00','Biopsy room collected'),
(41,2,1,'General','2025-01-27','12:15:00','Obs ward daily'),
(42,3,9,'Radioactive','2025-01-28','08:00:00','PET scan radioactive'),
(43,4,2,'General','2025-01-28','09:30:00','ICU step-down done'),
(44,5,6,'Pharmaceutical','2025-01-28','11:15:00','Ortho pharmacy'),
(45,6,7,'Sharps','2025-01-29','08:30:00','Pre-op sharps done'),
(46,7,5,'General','2025-01-29','10:00:00','Echo room cleaned'),
(47,8,4,'Infectious','2025-01-29','12:30:00','NICU biohazard'),
(48,9,10,'Chemical','2025-01-30','08:15:00','Nephrology lab chem'),
(49,10,3,'General','2025-01-30','10:00:00','Pediatric general'),
(50,11,8,'Pathological','2025-01-30','12:00:00','Histopathology done'),
(1,1,1,'General','2025-02-01','08:00:00','February start pickup'),
(2,2,2,'Infectious','2025-02-01','09:30:00','ICU Feb round 1'),
(3,3,1,'Sharps','2025-02-02','08:15:00','Sharps rotation'),
(4,4,3,'General','2025-02-03','10:00:00','Peds Feb service'),
(5,5,4,'Pharmaceutical','2025-02-04','08:45:00','Pharma audit Feb'),
(6,6,5,'General','2025-02-05','11:00:00','Cardio full pickup'),
(7,7,6,'Infectious','2025-02-06','09:15:00','Ortho infection control'),
(8,8,7,'Chemical','2025-02-07','08:30:00','Surgery lab chem Feb'),
(9,9,8,'General','2025-02-08','10:45:00','Onco morning round'),
(10,10,9,'Sharps','2025-02-09','08:00:00','Neuro sharps Feb');

-- =============================================
-- SAMPLE DATA: notifications
-- =============================================
INSERT INTO notifications (message, type, related_bin_id, is_read) VALUES
('CRITICAL: Bin BIN012 in ICU - Isolation Room has reached 92% fill level. Immediate pickup required!', 'critical', 12, 0),
('CRITICAL: Bin BIN023 in ICU - Central Nursing Station has reached 95% fill level. Immediate action needed!', 'critical', 23, 0),
('CRITICAL: Bin BIN035 in Oncology Ward - BMT Unit has reached 91% fill level. Urgent pickup required!', 'critical', 35, 0),
('CRITICAL: Bin BIN006 in Cardiology Ward has reached 90% fill level.', 'critical', 6, 0),
('CRITICAL: Bin BIN002 in ICU - Room 201 is at 85% fill level. Schedule pickup immediately.', 'critical', 2, 0),
('WARNING: Bin BIN009 in Oncology Ward - Chemo Suite is at 80% fill level. Schedule pickup soon.', 'warning', 9, 0),
('WARNING: Bin BIN017 in Orthopedics Ward - X-Ray Room is at 70% fill level. Monitor closely.', 'warning', 17, 0),
('WARNING: Bin BIN019 in Oncology Ward - Isolation is at 77% fill level.', 'warning', 19, 0),
('WARNING: Bin BIN025 in Maternity Ward - OT 2 is at 82% fill level.', 'warning', 25, 1),
('WARNING: Bin BIN038 in Pediatrics Ward - Vaccination Clinic is at 79% fill level.', 'warning', 38, 0),
('INFO: New bin BIN001 has been added to Emergency Ward - Corridor A.', 'info', 1, 1),
('INFO: Staff Rajesh Kumar (STF001) has been assigned to Bin BIN001.', 'info', 1, 1),
('INFO: Bin BIN003 status updated to Active. Fill level adjusted.', 'info', 3, 1),
('INFO: Pickup completed for Bin BIN002 in ICU by Priya Sharma.', 'info', 2, 1),
('INFO: Bin BIN010 has been successfully cleaned and reset by Ravi Chandran.', 'info', 10, 1),
('INFO: New staff member Vijay Mohan (STF020) has been added to the system.', 'info', NULL, 1),
('INFO: Pickup completed for Bin BIN005 in Maternity Ward by Kavitha Reddy.', 'info', 5, 0),
('INFO: Bin BIN022 (Radioactive) has been assigned to Priya Sharma for monitoring.', 'info', 22, 0),
('INFO: Ward Oncology Ward details have been updated.', 'info', NULL, 1),
('CRITICAL: Bin BIN047 in Maternity Ward - NICU is at 84% fill level. Urgent pickup required!', 'critical', 47, 0),
('INFO: Bin BIN031 has been cleaned successfully by Sunita Joshi.', 'info', 31, 0),
('WARNING: Bin BIN043 in ICU - Step-Down Unit is at 81% fill level.', 'warning', 43, 0),
('INFO: New ward Nephrology Ward has been added.', 'info', NULL, 1),
('INFO: Pickup history record created for Bin BIN049.', 'info', 49, 0),
('CRITICAL: Bin BIN016 in Maternity Ward - Delivery Room is at 88% fill level.', 'critical', 16, 0);
