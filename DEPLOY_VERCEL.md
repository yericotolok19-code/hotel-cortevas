# Panduan Deploy Cortevas ke Vercel

## 1. Siapkan Database MySQL Cloud
Vercel berjalan serverless sehingga tidak dapat mengakses MySQL lokal (`localhost` / Laragon). Gunakan layanan MySQL/TiDB Cloud (misalnya TiDB Cloud Serverless, Aiven, Railway, atau PlanetScale/VPS MySQL), lalu jalankan file SQL berikut di database cloud tersebut:
1. [database/schema.sql](database/schema.sql)
2. [database/seed.sql](database/seed.sql)

Jika ingin membuat akun admin atau manager langsung di database cloud, isi koneksi database pada `.env.local` lalu jalankan:
```bash
npm run admin:setup
npm run manager:setup
```

## 2. Import Project ke Vercel
1. Push repository ini ke GitHub/GitLab/Bitbucket.
2. Buka dashboard Vercel -> **Add New Project** -> pilih repository `hotel-cortevas`.
3. Konfigurasi build otomatis terbaca dari [vercel.json](vercel.json) (Next.js, region `sin1` Singapura).

## 3. Isi Environment Variables di Vercel
Buka **Project Settings -> Environment Variables** dan tambahkan variabel berikut (mengacu pada [.env.example](.env.example)) untuk **Production** (dan Preview jika diperlukan):

| Variabel | Keterangan |
| --- | --- |
| `SESSION_SECRET` | String acak minimal 32 karakter |
| `DB_HOST` | Hostname database MySQL/TiDB Cloud |
| `DB_PORT` | Port database (misal `4000` untuk TiDB Cloud atau `3306` untuk MySQL) |
| `DB_NAME` | Nama database (misal `hotel_cortevas`) |
| `DB_USER` | Username database |
| `DB_PASSWORD` | Password database |
| `DB_SSL` | Isi `true` jika database cloud mewajibkan TLS/SSL |
| `DB_SSL_CA` | Opsional, isi sertifikat CA PEM bila diperlukan (`\n` untuk baris baru) |
| `STAFF_EMAIL` / `STAFF_PASSWORD_HASH` | Opsional fallback akun staff |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` | Opsional fallback akun admin |

## 4. Deploy & Verifikasi
1. Klik **Deploy** (atau **Redeploy** setelah mengubah Environment Variables).
2. Verifikasi route utama `/`, halaman `/manager`, `/admin`, serta login & operasi CRUD berjalan normal terhubung ke database cloud.
