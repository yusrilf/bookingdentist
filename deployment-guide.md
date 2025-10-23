# Panduan Deployment Dashboard Booking Dentist ke cPanel

## Persiapan Sebelum Deploy

### 1. Build Frontend (✅ Selesai)
Frontend sudah berhasil di-build dan menghasilkan folder `dist/` dengan file:
- `index.html` (0.51 kB)
- `assets/index-CvwgiuHx.css` (7.88 kB)
- `assets/index-DKGEfI-p.js` (291.14 kB)

## Langkah-langkah Deployment ke cPanel

### STEP 1: Persiapan Environment Variables

#### A. Server Environment (.env)
Buat file `.env` untuk production dengan konfigurasi berikut:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_cpanel_db_user
DB_PASSWORD=your_cpanel_db_password
DB_NAME=your_database_name

# Server Configuration
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# n8n Integration
N8N_WEBHOOK_URL=your_n8n_webhook_url
N8N_TOKEN=your_n8n_token

# Timezone
TZ=Asia/Jakarta

# Security
JWT_SECRET=your_jwt_secret_key
API_KEY=your_api_key
```

#### B. Client Environment (.env)
Update file `client/.env` untuk production:
```env
VITE_API_BASE_URL=https://yourdomain.com/api
```

### STEP 2: Setup Database MySQL di cPanel

#### A. Buat Database MySQL
1. Login ke cPanel
2. Buka "MySQL Databases"
3. Buat database baru: `dentist_booking`
4. Buat user database dengan password yang kuat
5. Assign user ke database dengan semua privileges

#### B. Import Database Schema
Jalankan SQL berikut di phpMyAdmin atau MySQL interface:

```sql
-- Tabel doctors
CREATE TABLE doctors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255) NOT NULL,
  description TEXT,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel doctor_work_hours
CREATE TABLE doctor_work_hours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  doctor_id INT NOT NULL,
  day_of_week ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Tabel bookings
CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(20) NOT NULL,
  service VARCHAR(255) NOT NULL,
  notes TEXT,
  start DATETIME NOT NULL,
  end DATETIME NOT NULL,
  status ENUM('pending','approved','declined') DEFAULT 'pending',
  doctor_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- Insert sample doctors
INSERT INTO doctors (name, specialization, description) VALUES
('Drg. Sari', 'Umum', 'Dokter gigi umum dengan pengalaman 5 tahun'),
('Drg. Bunga', 'Bedah Mulut', 'Spesialis bedah mulut dan maksilofasial'),
('Drg Asep', 'Bedah Gigi', 'Spesialis bedah gigi dan implant');

-- Insert sample work hours
INSERT INTO doctor_work_hours (doctor_id, day_of_week, start_time, end_time) VALUES
(1, 'monday', '08:00:00', '17:00:00'),
(1, 'tuesday', '08:00:00', '17:00:00'),
(1, 'wednesday', '08:00:00', '17:00:00'),
(1, 'thursday', '08:00:00', '17:00:00'),
(1, 'friday', '08:00:00', '17:00:00'),
(2, 'monday', '09:00:00', '16:00:00'),
(2, 'wednesday', '09:00:00', '16:00:00'),
(2, 'friday', '09:00:00', '16:00:00'),
(3, 'tuesday', '10:00:00', '15:00:00'),
(3, 'thursday', '10:00:00', '15:00:00'),
(3, 'saturday', '08:00:00', '12:00:00');
```

### STEP 3: Upload Backend ke cPanel

#### A. Persiapan File Backend
1. Buat folder `api` di public_html atau subdomain
2. Upload semua file dari folder `server/` kecuali:
   - `node_modules/`
   - `.env` (akan dibuat manual)
   - `data/` (jika menggunakan file storage)

#### B. Install Dependencies
Via cPanel Terminal atau SSH:
```bash
cd public_html/api
npm install --production
```

#### C. Setup Environment
Buat file `.env` di folder `api/` dengan konfigurasi production

#### D. Setup Node.js App (jika cPanel mendukung)
1. Buka "Node.js Apps" di cPanel
2. Create New App:
   - Node.js Version: 18.x atau terbaru
   - Application Mode: Production
   - Application Root: api
   - Application URL: yourdomain.com/api
   - Application Startup File: src/index.js

### STEP 4: Upload Frontend ke cPanel

#### A. Upload File Build
1. Upload semua file dari folder `client/dist/` ke:
   - `public_html/` (untuk domain utama)
   - atau `public_html/subdomain/` (untuk subdomain)

#### B. Setup .htaccess untuk SPA
Buat file `.htaccess` di folder frontend:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Security Headers
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options nosniff
  Header always set X-Frame-Options DENY
  Header always set X-XSS-Protection "1; mode=block"
</IfModule>

# Gzip Compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/plain
  AddOutputFilterByType DEFLATE text/html
  AddOutputFilterByType DEFLATE text/xml
  AddOutputFilterByType DEFLATE text/css
  AddOutputFilterByType DEFLATE application/xml
  AddOutputFilterByType DEFLATE application/xhtml+xml
  AddOutputFilterByType DEFLATE application/rss+xml
  AddOutputFilterByType DEFLATE application/javascript
  AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache Control
<IfModule mod_expires.c>
  ExpiresActive on
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
</IfModule>
```

### STEP 5: Konfigurasi Domain dan SSL

#### A. Setup Subdomain (Opsional)
Jika ingin menggunakan subdomain:
1. Buka "Subdomains" di cPanel
2. Buat subdomain: `booking.yourdomain.com`
3. Document Root: `public_html/booking`

#### B. Setup SSL Certificate
1. Buka "SSL/TLS" di cPanel
2. Install SSL Certificate (Let's Encrypt gratis)
3. Force HTTPS Redirect

### STEP 6: Testing dan Verifikasi

#### A. Test Backend API
```bash
# Test health check
curl https://yourdomain.com/api/health

# Test doctors endpoint
curl https://yourdomain.com/api/doctors

# Test bookings endpoint
curl https://yourdomain.com/api/bookings
```

#### B. Test Frontend
1. Buka https://yourdomain.com
2. Verifikasi semua halaman dapat diakses
3. Test form booking
4. Test appointments page

### STEP 7: Monitoring dan Maintenance

#### A. Setup Error Logging
Tambahkan di `server/src/index.js`:
```javascript
// Error logging
app.use((err, req, res, next) => {
  console.error('Error:', err);
  // Log to file in production
  if (process.env.NODE_ENV === 'production') {
    fs.appendFileSync('error.log', `${new Date().toISOString()} - ${err.stack}\n`);
  }
  res.status(500).json({ error: 'Internal server error' });
});
```

#### B. Setup Cron Jobs (Opsional)
Untuk maintenance tasks:
1. Buka "Cron Jobs" di cPanel
2. Setup cleanup tasks jika diperlukan

## Troubleshooting Common Issues

### 1. Node.js App Tidak Start
- Periksa versi Node.js yang didukung cPanel
- Pastikan `package.json` memiliki start script yang benar
- Cek error logs di cPanel

### 2. Database Connection Error
- Verifikasi credentials database
- Pastikan host database benar (biasanya `localhost`)
- Cek firewall rules

### 3. CORS Issues
- Update `CORS_ORIGIN` di environment variables
- Pastikan domain frontend dan backend sesuai

### 4. Frontend Tidak Load
- Periksa path di `.htaccess`
- Verifikasi `VITE_API_BASE_URL` di environment
- Cek browser console untuk errors

### 5. SSL Certificate Issues
- Pastikan domain sudah propagasi
- Verifikasi SSL certificate valid
- Force HTTPS redirect

## Checklist Deployment

- [ ] Build frontend berhasil
- [ ] Environment variables dikonfigurasi
- [ ] Database MySQL dibuat dan schema diimport
- [ ] Backend diupload dan dependencies diinstall
- [ ] Node.js app dikonfigurasi di cPanel
- [ ] Frontend diupload dengan .htaccess
- [ ] SSL certificate diinstall
- [ ] API endpoints dapat diakses
- [ ] Frontend dapat diakses dan berfungsi
- [ ] Test end-to-end booking flow
- [ ] Error logging dikonfigurasi
- [ ] Monitoring setup (opsional)

## Kontak Support
- cPanel Support: Hubungi hosting provider
- Technical Issues: Tim IT PT Konsulta Semen Gresik