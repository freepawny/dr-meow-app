# DR. MEOWW — Cat Grooming, Daycare & Health Care Services

Monorepo aplikasi **DR. MEOWW** yang sudah dipisahkan antara frontend SPA dan backend API agar siap di-deploy ke **Vercel** (frontend) dan **Railway / Render** (backend).

## Struktur Folder

```text
dr-meow-app/
├── frontend/       # React 19 + TypeScript + Vite 8 + Tailwind v4 SPA (Vercel)
├── backend/        # Laravel 13 REST API + JWT Auth + Dockerfile (Railway / Render)
├── docs/           # Arsitektur, spesifikasi API, blueprint, dan catatan sprint
├── postman/        # Koleksi Postman untuk pengujian endpoint API
├── AGENTS.md       # Protokol kerja dan command verifikasi
└── README.md
```

## Menjalankan Secara Lokal

### 1. Backend (`backend/`)
```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend dev server berjalan di `http://localhost:5173` dan otomatis terhubung ke `http://127.0.0.1:8000/api/v1`.

## Panduan Deploy

### A. Deploy Backend ke Railway / Render (Docker)
1. Buat project baru dari repo GitHub `freepawny/dr-meow-app` (branch `main`).
2. Atur **Root Directory** ke `backend` (otomatis menggunakan `backend/Dockerfile`).
3. Set Environment Variables minimal:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY=` (generate dengan `php artisan key:generate --show`)
   - `JWT_SECRET=` (generate acak 32+ karakter)
   - `APP_URL=https://<domain-backend-anda>`
   - `CORS_ALLOWED_ORIGINS=https://<domain-vercel-anda>`
4. Pastikan database SQLite/PostgreSQL/MySQL terhubung dan jalankan seeder bila butuh akun awal (`php artisan db:seed --class=BranchSeeder`, `UserSeeder`).

### B. Deploy Frontend ke Vercel
1. Di [vercel.com](https://vercel.com), klik **Add New → Project** dan pilih repo `freepawny/dr-meow-app` (branch `main`).
2. Atur konfigurasi build:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Tambahkan Environment Variable:
   - `VITE_API_BASE_URL=https://<domain-backend-anda>/api/v1`
4. Klik **Deploy**. File `frontend/vercel.json` sudah menangani rewrite SPA React Router (`/login`, `/register`, `/portal`, `/dashboard`).
