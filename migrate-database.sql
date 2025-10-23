-- Migration script to fix database schema issues
-- This script will update the existing database to match the application code

-- First, backup existing data
CREATE TABLE IF NOT EXISTS bookings_backup AS SELECT * FROM bookings;

-- Drop existing views that depend on the table
DROP VIEW IF EXISTS booking_details;

-- Add new columns to existing bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS patient VARCHAR(100),
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS nik VARCHAR(20),
ADD COLUMN IF NOT EXISTS relation VARCHAR(50),
ADD COLUMN IF NOT EXISTS familyHead VARCHAR(100),
ADD COLUMN IF NOT EXISTS birthPlace VARCHAR(100),
ADD COLUMN IF NOT EXISTS dob DATE,
ADD COLUMN IF NOT EXISTS maritalStatus VARCHAR(50),
ADD COLUMN IF NOT EXISTS job VARCHAR(100),
ADD COLUMN IF NOT EXISTS education VARCHAR(20),
ADD COLUMN IF NOT EXISTS bookingDateTime DATETIME,
ADD COLUMN IF NOT EXISTS createdAt DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Migrate data from old columns to new columns
UPDATE bookings SET 
  patient = COALESCE(name, 'Unknown Patient'),
  gender = 'Laki-laki',
  bookingDateTime = COALESCE(start, NOW()),
  createdAt = COALESCE(created_at, NOW())
WHERE patient IS NULL;

-- Update status enum to match application code
ALTER TABLE bookings MODIFY COLUMN status ENUM('pending','approved','rejected') DEFAULT 'pending';

-- Drop old columns after data migration
-- ALTER TABLE bookings DROP COLUMN IF EXISTS name;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS start;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS end;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS notes;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS created_at;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS updated_at;

-- Make required columns NOT NULL
ALTER TABLE bookings 
MODIFY COLUMN patient VARCHAR(100) NOT NULL,
MODIFY COLUMN bookingDateTime DATETIME NOT NULL,
MODIFY COLUMN createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Recreate indexes
DROP INDEX IF EXISTS idx_bookings_datetime;
CREATE INDEX idx_bookings_datetime ON bookings(bookingDateTime);
CREATE INDEX IF NOT EXISTS idx_bookings_status_doctor ON bookings(status, doctor_id);

-- Recreate the booking_details view with new structure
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

-- Verify migration
SELECT 'Migration completed successfully' as status;
SELECT COUNT(*) as total_bookings FROM bookings;
SELECT COUNT(*) as bookings_with_datetime FROM bookings WHERE bookingDateTime IS NOT NULL;