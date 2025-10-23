# Deployment Checklist - Dashboard Booking Dentist

## Pre-Deployment Preparation

### ✅ Development Environment
- [x] Frontend build berhasil (`npm run build`)
- [x] Backend berjalan tanpa error
- [x] Database schema sudah final
- [x] API endpoints sudah ditest
- [x] Environment files sudah disiapkan

### 📋 Files Ready for Upload
- [x] `client/dist/` - Frontend build files
- [x] `server/` - Backend source code (tanpa node_modules)
- [x] `.env.production` - Production environment template
- [x] `.htaccess` - Apache configuration
- [x] `database-schema.sql` - Database schema
- [x] `deployment-guide.md` - Deployment documentation

## cPanel Setup

### 🗄️ Database Setup
- [ ] Login ke cPanel
- [ ] Buka "MySQL Databases"
- [ ] Buat database baru: `[prefix]_dentist_booking`
- [ ] Buat user database dengan password kuat
- [ ] Assign user ke database dengan ALL PRIVILEGES
- [ ] Catat credentials:
  - Database Name: `_________________`
  - Username: `_____________________`
  - Password: `_____________________`
  - Host: `localhost` (biasanya)

### 📊 Import Database Schema
- [ ] Buka phpMyAdmin dari cPanel
- [ ] Pilih database yang sudah dibuat
- [ ] Import file `database-schema.sql`
- [ ] Verifikasi tabel berhasil dibuat:
  - [ ] `doctors` (5 sample records)
  - [ ] `doctor_work_hours` (work schedules)
  - [ ] `bookings` (5 sample records)

## Backend Deployment

### 📁 Upload Backend Files
- [ ] Buat folder `api` di `public_html/`
- [ ] Upload semua file dari `server/` folder kecuali:
  - [ ] ❌ `node_modules/`
  - [ ] ❌ `.env` (akan dibuat manual)
  - [ ] ❌ `data/` (jika ada)
  - [ ] ❌ `*.log` files

### 🔧 Backend Configuration
- [ ] Buat file `.env` di folder `api/`
- [ ] Copy dari `.env.production` dan update values:
  ```env
  MYSQL_HOST=localhost
  MYSQL_USER=[your_db_user]
  MYSQL_PASSWORD=[your_db_password]
  MYSQL_DATABASE=[your_db_name]
  CORS_ORIGIN=https://[your_domain]
  PORT=3001
  NODE_ENV=production
  ```

### 🚀 Node.js App Setup (jika cPanel mendukung)
- [ ] Buka "Node.js Apps" di cPanel
- [ ] Create New App:
  - [ ] Node.js Version: `18.x` atau terbaru
  - [ ] Application Mode: `Production`
  - [ ] Application Root: `api`
  - [ ] Application URL: `[your_domain]/api`
  - [ ] Application Startup File: `src/index.js`
- [ ] Install dependencies: `npm install --production`
- [ ] Start application

### 🧪 Test Backend API
- [ ] Test health endpoint: `curl https://[domain]/api/health`
- [ ] Test doctors: `curl https://[domain]/api/doctors`
- [ ] Test bookings: `curl https://[domain]/api/bookings`
- [ ] Cek error logs jika ada masalah

## Frontend Deployment

### 📁 Upload Frontend Files
- [ ] Upload semua file dari `client/dist/` ke:
  - [ ] `public_html/` (untuk domain utama)
  - [ ] atau `public_html/[subdomain]/` (untuk subdomain)

### ⚙️ Frontend Configuration
- [ ] Upload file `.htaccess` ke folder frontend
- [ ] Verifikasi .htaccess rules:
  - [ ] SPA routing (React Router)
  - [ ] Gzip compression
  - [ ] Browser caching
  - [ ] Security headers

### 🌐 Domain & SSL Setup
- [ ] Setup subdomain (jika diperlukan):
  - [ ] Buka "Subdomains" di cPanel
  - [ ] Buat: `booking.[domain].com`
- [ ] Install SSL Certificate:
  - [ ] Buka "SSL/TLS" di cPanel
  - [ ] Install Let's Encrypt (gratis)
  - [ ] Force HTTPS redirect
- [ ] Update DNS jika diperlukan

## Testing & Verification

### 🔍 Frontend Testing
- [ ] Buka `https://[your_domain]`
- [ ] Verifikasi halaman load tanpa error
- [ ] Test navigasi antar halaman:
  - [ ] Dashboard/Home
  - [ ] Orders/Bookings
  - [ ] Calendar/Appointments
  - [ ] Doctors (jika ada)
- [ ] Cek browser console untuk errors
- [ ] Test responsive design (mobile/tablet)

### 🔍 Backend API Testing
- [ ] Test semua endpoints:
  - [ ] `GET /doctors` - List doctors
  - [ ] `GET /doctors/:id` - Get doctor detail
  - [ ] `POST /bookings` - Create booking
  - [ ] `GET /bookings` - List bookings
  - [ ] `GET /bookings/:id` - Get booking detail
  - [ ] `PATCH /bookings/:id` - Update booking status
  - [ ] `GET /schedules` - Get schedules
  - [ ] `GET /availability` - Check availability

### 🔄 End-to-End Testing
- [ ] Test booking flow:
  - [ ] Buat booking via API/form
  - [ ] Verifikasi data tersimpan di database
  - [ ] Cek tampilan di frontend
  - [ ] Test approve/decline booking
  - [ ] Verifikasi status update
- [ ] Test calendar integration:
  - [ ] Booking approved muncul di calendar
  - [ ] Filter by doctor working
  - [ ] Date range filtering working

### 🔗 Integration Testing
- [ ] Test n8n webhook (jika sudah setup):
  - [ ] Webhook URL accessible
  - [ ] Payload format correct
  - [ ] Response handling working
- [ ] Test CORS policy:
  - [ ] Frontend dapat akses API
  - [ ] No CORS errors di browser console

## Security & Performance

### 🔒 Security Checklist
- [ ] Environment variables tidak ter-commit
- [ ] Database credentials aman
- [ ] SSL certificate aktif dan valid
- [ ] Security headers di .htaccess aktif
- [ ] Sensitive files tidak accessible (`.env`, `.log`)
- [ ] API rate limiting (jika diimplementasi)

### ⚡ Performance Checklist
- [ ] Gzip compression aktif
- [ ] Browser caching configured
- [ ] Static assets cached properly
- [ ] Database queries optimized
- [ ] No console.log di production
- [ ] Error logging configured

## Monitoring & Maintenance

### 📊 Logging Setup
- [ ] Error logging aktif di backend
- [ ] Log files location noted
- [ ] Log rotation configured (opsional)

### 🔄 Backup Strategy
- [ ] Database backup schedule
- [ ] File backup strategy
- [ ] Recovery procedure documented

### 📈 Monitoring Setup (Opsional)
- [ ] Uptime monitoring
- [ ] Performance monitoring
- [ ] Error tracking
- [ ] Usage analytics

## Post-Deployment

### 📝 Documentation Update
- [ ] Update API documentation dengan production URLs
- [ ] Update user manual jika ada
- [ ] Document any deployment-specific configurations

### 👥 Team Handover
- [ ] Share production credentials dengan tim (secure)
- [ ] Training untuk admin/operator
- [ ] Support contact information updated

### 🎯 Go-Live Checklist
- [ ] All tests passed
- [ ] Stakeholder approval
- [ ] User training completed
- [ ] Support team ready
- [ ] Rollback plan prepared

## Troubleshooting Common Issues

### ❌ Node.js App Won't Start
- [ ] Check Node.js version compatibility
- [ ] Verify package.json start script
- [ ] Check cPanel error logs
- [ ] Verify file permissions

### ❌ Database Connection Failed
- [ ] Verify database credentials
- [ ] Check database host (usually localhost)
- [ ] Verify user privileges
- [ ] Test connection from cPanel

### ❌ CORS Errors
- [ ] Update CORS_ORIGIN in .env
- [ ] Verify domain spelling
- [ ] Check protocol (http vs https)
- [ ] Clear browser cache

### ❌ Frontend Not Loading
- [ ] Check .htaccess syntax
- [ ] Verify file upload complete
- [ ] Check browser console errors
- [ ] Verify API URL in environment

### ❌ SSL Issues
- [ ] Verify domain propagation
- [ ] Check SSL certificate validity
- [ ] Force HTTPS redirect
- [ ] Clear browser SSL cache

## Contact Information

**Technical Support:**
- cPanel Provider: `[hosting_provider_support]`
- Internal IT Team: `[internal_contact]`
- Developer: `[developer_contact]`

**Emergency Contacts:**
- On-call Developer: `[phone_number]`
- System Admin: `[phone_number]`

---

**Deployment Date:** `_______________`
**Deployed By:** `_______________`
**Verified By:** `_______________`
**Production URL:** `_______________`