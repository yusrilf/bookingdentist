-- Migration script untuk MariaDB/MySQL - Perbaikan Database Schema
-- Script ini akan mengupdate database production untuk mengatasi error kolom 'bookingDateTime'

-- Step 1: Backup data existing (opsional, untuk keamanan)
-- CREATE TABLE bookings_backup_20240120 AS SELECT * FROM bookings;

-- Step 2: Cek struktur table saat ini
-- DESCRIBE bookings;

-- Step 3: Tambah kolom baru yang dibutuhkan aplikasi
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS patient VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS gender VARCHAR(20) DEFAULT 'Laki-laki',
ADD COLUMN IF NOT EXISTS nik VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS relation VARCHAR(50) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS familyHead VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS birthPlace VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS dob DATE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS maritalStatus VARCHAR(50) DEFAULT 'Belum Menikah',
ADD COLUMN IF NOT EXISTS job VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS education VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS bookingDateTime DATETIME DEFAULT NULL,
ADD COLUMN IF NOT EXISTS createdAt DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Step 4: Migrate data dari kolom lama ke kolom baru
UPDATE bookings SET 
  patient = COALESCE(NULLIF(name, ''), 'Unknown Patient'),
  bookingDateTime = COALESCE(start, NOW()),
  createdAt = COALESCE(created_at, NOW())
WHERE patient IS NULL OR patient = '';

-- Step 5: Update enum status untuk match dengan aplikasi
ALTER TABLE bookings MODIFY COLUMN status ENUM('pending','approved','rejected') DEFAULT 'pending';

-- Step 6: Set kolom wajib menjadi NOT NULL setelah data migration
UPDATE bookings SET patient = 'Unknown Patient' WHERE patient IS NULL OR patient = '';
UPDATE bookings SET bookingDateTime = NOW() WHERE bookingDateTime IS NULL;
UPDATE bookings SET createdAt = NOW() WHERE createdAt IS NULL;

ALTER TABLE bookings 
MODIFY COLUMN patient VARCHAR(100) NOT NULL,
MODIFY COLUMN bookingDateTime DATETIME NOT NULL,
MODIFY COLUMN createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Step 7: Drop dan recreate indexes dengan syntax MariaDB yang benar
-- Drop index dengan nama table
DROP INDEX IF EXISTS idx_bookings_datetime ON bookings;
DROP INDEX IF EXISTS idx_bookings_status_doctor ON bookings;

-- Create indexes baru
CREATE INDEX idx_bookings_datetime ON bookings(bookingDateTime);
CREATE INDEX idx_bookings_status_doctor ON bookings(status, doctor_id);
CREATE INDEX IF NOT EXISTS idx_bookings_patient ON bookings(patient);

-- Step 8: Drop view lama dan buat ulang
DROP VIEW IF EXISTS booking_details;

-- Step 9: Buat view baru dengan struktur yang benar
CREATE VIEW booking_details AS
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

-- Step 10: Verification queries
SELECT 'Migration completed successfully!' as status;
SELECT COUNT(*) as total_bookings FROM bookings;
SELECT COUNT(*) as bookings_with_patient FROM bookings WHERE patient IS NOT NULL AND patient != '';
SELECT COUNT(*) as bookings_with_datetime FROM bookings WHERE bookingDateTime IS NOT NULL;

-- Step 11: Show updated table structure
SHOW CREATE TABLE bookings;