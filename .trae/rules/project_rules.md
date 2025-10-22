# Project Rules — Dashboard Booking Dentist

Dokumen ini menetapkan aturan, standar, dan alur kerja untuk pengembangan dashboard booking dentist yang terintegrasi dengan n8n (triggers dari WhatsApp), termasuk pengelolaan order (approve/decline), kalender, cek ketersediaan, dan ekspor jadwal ke n8n.

**Scope & Tujuan**
- Menerima booking dari n8n via `POST` (payload JSON).
- Menampilkan daftar order pending dan melakukan approve/decline.
- Menampilkan jadwal approved di kalender (seperti Google Calendar).
- Mengecek ketersediaan slot waktu (availability) dan mengirim daftar jadwal ke n8n.

**Teknologi**
- Backend: `Node.js (Express)` — REST API, validasi payload, keamanan.
- Frontend: `React 18 (Vite)` — halaman Orders & Calendar.
- Kalender: `FullCalendar` untuk tampilan grid month/week/day.
- Storage (MVP): File JSON. Migrasi ke database (SQLite/Postgres) saat diperlukan.

**Struktur Direktori**
```
server/
  src/
    index.js            # bootstrap express & CORS
    routes/
      bookings.js       # GET/POST /bookings, PATCH /bookings/:id
      schedules.js      # GET /schedules (list jadwal)
      availability.js   # GET /availability (cek slot)
      export.js         # POST /export/schedules (push ke n8n)
    services/
      bookingsService.js# logic approve/decline, cek overlap
    lib/
      db.js             # storage JSON (MVP)
      time.js           # helper datetime & timezone
      validation.js     # validasi payload
  data/
    bookings.json       # file data booking
  .env                  # N8N_WEBHOOK_URL, N8N_TOKEN, CORS_ORIGIN, PORT, TZ

client/
  src/
    components/TopNav.jsx
    pages/Orders.jsx
    pages/Calendar.jsx
    services/api.js     # wrapper fetch ke server API
    App.jsx
    main.jsx
    styles/index.css
  public/index.html
  .env                  # BASE_API_URL

docs/
  api.md                # daftar endpoint & contoh payload
  n8n-webhooks.md       # panduan konfigurasi n8n
```

**Standar Kode & Linting**
- Bahasa: JavaScript (ES2020+). TypeScript opsional saat diperlukan.
- Gunakan `ESLint` + `Prettier` untuk konsistensi penulisan kode.
- Penamaan variabel dan fungsi harus deskriptif, hindari singkatan kabur.
- Hindari komentar berlebihan; utamakan kode yang jelas. Tambahkan komentar untuk bagian non-trivial.

**Git Workflow**
- Branch utama: `main` (stabil).
- Branch fitur: `feature/<deskripsi-singkat>` (contoh: `feature/availability-api`).
- Branch perbaikan: `fix/<deskripsi-singkat>`.
- Commit message: gunakan format ringkas dan bermakna.
  - Contoh: `feat(server): tambah endpoint GET /availability`
  - Prefix: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.
- Pull Request wajib melalui review minimal 1 orang sebelum merge.

**Konfigurasi Lingkungan**
- `server/.env`:
  - `PORT=3001` (default)
  - `CORS_ORIGIN=http://localhost:5173` (alamat UI saat dev)
  - `N8N_WEBHOOK_URL=<url-webhook-n8n>`
  - `N8N_TOKEN=<opsional-bearer-token>`
  - `TZ=Asia/Jakarta`
- `client/.env`:
  - `BASE_API_URL=http://localhost:3001`
- Jangan commit file `.env` ke repo. Simpan secrets aman.

**Keamanan API**
- Gunakan `Authorization: Bearer <token>` untuk panggilan dari n8n dan dashboard (opsional dapat diganti IP allowlist).
- Terapkan CORS ketat: hanya izinkan origin dashboard.
- Rate limiting pada endpoint publik untuk mencegah abuse.
- Validasi payload: wajib field `name`, `address`, `phone`, `service`, `start`, `end` sesuai format ISO.
- Audit log minimal: simpan `createdAt`, `status`, dan perubahan status.

**Waktu & Jadwal**
- Semua timestamp dalam format `ISO-8601` dengan offset yang jelas (contoh: `2025-10-16T09:00:00+07:00`).
- Zona waktu default: `Asia/Jakarta (UTC+7)`.
- Deteksi overlap slot: `(reqStart < bookingEnd) && (reqEnd > bookingStart)`.
- Validasi `end > start`. Minimum durasi slot disarankan `>= 15 menit`.

**Kontrak API (Ringkasan)**
- `POST /bookings` — menerima booking dari n8n.
  - Body: `{ name, address, phone, service, notes?, start, end }`
  - Respon: objek booking (status default `pending`).
- `GET /bookings?status=<pending|approved|declined>` — list booking.
- `PATCH /bookings/:id` — ubah status (`approved`/`declined`/`pending`).
- `GET /schedules?status=approved&startDate&endDate` — daftar jadwal untuk n8n.
- `GET /availability?start=<ISO>&end=<ISO>` — cek ketersediaan slot.
- `POST /export/schedules?status&startDate&endDate` — push jadwal ke n8n.

**Frontend Guidelines**
- Gunakan `fetch` melalui `client/src/services/api.js` agar konsisten base URL dan headers.
- Halaman `Orders`: tampilkan pending booking, aksi approve/decline, feedback jelas.
- Halaman `Calendar`: render data approved, dukung export ke n8n dan cek availability.
- Input tanggal: pakai `datetime-local`, convert ke `ISO` saat kirim.
- Tampilkan error/network state (loading, empty, error) dengan jelas.

**Backend Guidelines**
- Struktur rute terpisah per area (bookings, schedules, availability, export).
- `services/bookingsService.js` menampung logika bisnis (status, overlap, dsb.).
- `lib/validation.js` untuk validasi input; hindari duplikasi logika di rute.
- Gunakan status HTTP yang tepat: `200`, `201`, `400`, `404`, `429`, `500`.
- Tangani error terpusat dan balas JSON yang konsisten (ada `error` dan `message`).

**Testing & QA**
- Unit test disarankan:
  - Server: `Jest` atau `Vitest` untuk services dan rute.
  - Client: `Vitest` + `@testing-library/react` untuk komponen utama.
- Buat test untuk overlap logic, validasi payload, dan status perubahan.
- Gunakan data dummy dan cleanup terkontrol untuk file storage saat test.

**Logging & Monitoring**
- Logging minimal: request masuk ke endpoint penting (`POST /bookings`, `PATCH /bookings/:id`).
- Hindari log data sensitif (`token`, `phone` penuh); mask jika perlu.
- Pertimbangkan integrasi ke log aggregator (opsional) saat produksi.

**Deployment**
- Dev: jalankan server (`PORT=3001`) dan client (Vite di `5173`).
- Prod: gunakan reverse proxy (Nginx) dan environment terpisah untuk API & UI.
- Pastikan `TZ`, `CORS_ORIGIN`, dan secrets diset dengan benar.

**Performance & Reliability**
- Timeout request wajar (`<= 30s`), retry untuk export ke n8n dengan backoff (opsional).
- Hindari blocking I/O; gunakan async untuk file db.
- File storage tidak cocok untuk multi-user skala besar → migrasi saat beban naik.

**PR Checklist**
- Sudah mengikuti struktur direktori dan standar kode.
- Menambah/mengubah dokumentasi jika ada endpoint/fitur baru.
- Semua payload ter-validasi dan error ditangani.
- Lint pass dan build sukses.
- Tidak ada secrets di commit.

**Konvensi Penamaan**
- File: `kebab-case` (contoh: `bookingsService.js`).
- Variabel/fungsi: `camelCase`.
- Komponen React: `PascalCase` (contoh: `TopNav.jsx`).

**Kepemilikan & Kontak**
- Product Owner: PT Konsulta Semen Gresik.
- Maintainer teknis: Tim IT (server & client).
- Kanal komunikasi: internal chat/email tim.

**Catatan Akhir**
- Dokumentasi ini akan diperbarui seiring bertambahnya fitur (misalnya auth terpusat, migrasi database, integrasi kalender eksternal). Prioritaskan keamanan, kejelasan UI, dan konsistensi data waktu.