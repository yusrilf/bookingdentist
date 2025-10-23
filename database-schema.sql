-- Database Schema for Dashboard Booking Dentist
-- Import this file to your cPanel MySQL database

-- Create database (if needed)
-- CREATE DATABASE konsulta_dentist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE konsulta_dentist;

-- Table: doctors
CREATE TABLE IF NOT EXISTS doctors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255) NOT NULL,
  description TEXT,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (active),
  INDEX idx_specialization (specialization)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: doctor_work_hours
CREATE TABLE IF NOT EXISTS doctor_work_hours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  doctor_id INT NOT NULL,
  day_of_week ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  INDEX idx_doctor_day (doctor_id, day_of_week),
  INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient VARCHAR(100) NOT NULL,
  gender VARCHAR(20) NOT NULL,
  nik VARCHAR(20),
  relation VARCHAR(50),
  familyHead VARCHAR(100),
  address TEXT,
  birthPlace VARCHAR(100),
  dob DATE NULL,
  maritalStatus VARCHAR(50),
  job VARCHAR(100),
  education VARCHAR(20),
  phone VARCHAR(20) NOT NULL,
  service VARCHAR(50) NOT NULL,
  doctor_id INT NULL,
  bookingDateTime DATETIME NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_doctor_id (doctor_id),
  INDEX idx_booking_datetime (bookingDateTime),
  INDEX idx_phone (phone),
  INDEX idx_created_at (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample doctors
INSERT INTO doctors (name, specialization, description, active) VALUES
('Drg. Sari', 'Umum', 'Dokter gigi umum dengan pengalaman 5 tahun dalam perawatan gigi komprehensif', 1),
('Drg. Bunga', 'Bedah Mulut', 'Spesialis bedah mulut dan maksilofasial dengan keahlian implant dan bedah kompleks', 1),
('Drg Asep', 'Bedah Gigi', 'Spesialis bedah gigi dan implant dengan pengalaman 8 tahun', 1),
('Drg. Maya', 'Ortodonti', 'Spesialis ortodonti untuk perawatan kawat gigi dan koreksi gigi', 1),
('Drg. Budi', 'Konservasi Gigi', 'Spesialis konservasi gigi untuk perawatan saluran akar dan restorasi', 1)
ON DUPLICATE KEY UPDATE 
  name = VALUES(name),
  specialization = VALUES(specialization),
  description = VALUES(description);

-- Insert sample work hours for doctors
INSERT INTO doctor_work_hours (doctor_id, day_of_week, start_time, end_time, active) VALUES
-- Drg. Sari (ID: 1) - Full time weekdays
(1, 'monday', '08:00:00', '17:00:00', 1),
(1, 'tuesday', '08:00:00', '17:00:00', 1),
(1, 'wednesday', '08:00:00', '17:00:00', 1),
(1, 'thursday', '08:00:00', '17:00:00', 1),
(1, 'friday', '08:00:00', '17:00:00', 1),
(1, 'saturday', '08:00:00', '12:00:00', 1),

-- Drg. Bunga (ID: 2) - Part time
(2, 'monday', '09:00:00', '16:00:00', 1),
(2, 'wednesday', '09:00:00', '16:00:00', 1),
(2, 'friday', '09:00:00', '16:00:00', 1),

-- Drg Asep (ID: 3) - Alternate days
(3, 'tuesday', '10:00:00', '15:00:00', 1),
(3, 'thursday', '10:00:00', '15:00:00', 1),
(3, 'saturday', '08:00:00', '12:00:00', 1),

-- Drg. Maya (ID: 4) - Weekdays morning
(4, 'monday', '08:00:00', '14:00:00', 1),
(4, 'tuesday', '08:00:00', '14:00:00', 1),
(4, 'wednesday', '08:00:00', '14:00:00', 1),
(4, 'thursday', '08:00:00', '14:00:00', 1),
(4, 'friday', '08:00:00', '14:00:00', 1),

-- Drg. Budi (ID: 5) - Afternoon shift
(5, 'monday', '13:00:00', '20:00:00', 1),
(5, 'tuesday', '13:00:00', '20:00:00', 1),
(5, 'wednesday', '13:00:00', '20:00:00', 1),
(5, 'thursday', '13:00:00', '20:00:00', 1),
(5, 'friday', '13:00:00', '20:00:00', 1)
ON DUPLICATE KEY UPDATE 
  start_time = VALUES(start_time),
  end_time = VALUES(end_time),
  active = VALUES(active);

-- Insert sample bookings for testing
INSERT INTO bookings (patient, gender, nik, relation, familyHead, address, birthPlace, dob, maritalStatus, job, education, phone, service, bookingDateTime, createdAt, status, doctor_id) VALUES
('John Doe', 'Laki-laki', '3515123456789012', 'Kepala Keluarga', 'John Doe', 'Jl. Merdeka No. 123, Surabaya', 'Surabaya', '1985-05-15', 'Menikah', 'Karyawan', 'S1', '081234567890', 'Konsultasi Umum', '2024-01-15 09:00:00', '2024-01-14 08:00:00', 'approved', 1),
('Jane Smith', 'Perempuan', '3515123456789013', 'Istri', 'John Doe', 'Jl. Pahlawan No. 456, Gresik', 'Gresik', '1990-03-20', 'Menikah', 'Ibu Rumah Tangga', 'SMA', '081234567891', 'Scaling', '2024-01-15 10:30:00', '2024-01-14 09:00:00', 'approved', 1),
('Ahmad Rahman', 'Laki-laki', '3515123456789014', 'Kepala Keluarga', 'Ahmad Rahman', 'Jl. Diponegoro No. 789, Sidoarjo', 'Sidoarjo', '1980-12-10', 'Menikah', 'PNS', 'S1', '081234567892', 'Cabut Gigi', '2024-01-16 14:00:00', '2024-01-15 10:00:00', 'pending', 3),
('Siti Nurhaliza', 'Perempuan', '3515123456789015', 'Anak', 'Ahmad Rahman', 'Jl. Sudirman No. 321, Surabaya', 'Surabaya', '2005-07-25', 'Belum Menikah', 'Pelajar', 'SMA', '081234567893', 'Pemasangan Kawat Gigi', '2024-01-17 09:00:00', '2024-01-16 08:00:00', 'approved', 4),
('Budi Santoso', 'Laki-laki', '3515123456789016', 'Kepala Keluarga', 'Budi Santoso', 'Jl. Gatot Subroto No. 654, Gresik', 'Gresik', '1975-09-30', 'Menikah', 'Wiraswasta', 'SMA', '081234567894', 'Perawatan Saluran Akar', '2024-01-17 15:00:00', '2024-01-16 14:00:00', 'pending', 5)
ON DUPLICATE KEY UPDATE 
  patient = VALUES(patient),
  phone = VALUES(phone),
  service = VALUES(service);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_datetime ON bookings(bookingDateTime);
CREATE INDEX IF NOT EXISTS idx_bookings_status_doctor ON bookings(status, doctor_id);
CREATE INDEX IF NOT EXISTS idx_doctor_work_hours_schedule ON doctor_work_hours(doctor_id, day_of_week, active);

-- Create views for common queries
CREATE OR REPLACE VIEW active_doctors AS
SELECT 
  d.id,
  d.name,
  d.specialization,
  d.description,
  d.created_at,
  d.updated_at
FROM doctors d
WHERE d.active = 1;

CREATE OR REPLACE VIEW booking_details AS
SELECT 
  b.id,
  b.patient,
  b.gender,
  b.nik,
  b.relation,
  b.familyHead,
  b.address,
  b.birthPlace,
  b.dob,
  b.maritalStatus,
  b.job,
  b.education,
  b.phone,
  b.service,
  b.bookingDateTime,
  b.createdAt,
  b.status,
  b.doctor_id,
  d.name as doctor_name,
  d.specialization as doctor_specialization
FROM bookings b
LEFT JOIN doctors d ON b.doctor_id = d.id;

-- Show table information
SELECT 'Database schema created successfully!' as message;
SELECT COUNT(*) as total_doctors FROM doctors;
SELECT COUNT(*) as total_work_hours FROM doctor_work_hours;
SELECT COUNT(*) as total_bookings FROM bookings;