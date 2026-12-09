# Pembagian Tugas Paralel (2 Anggota) — Sprint Pertemuan 13

Dokumen ini memecah [`sprint-pertemuan-13.md`](./sprint-pertemuan-13.md) menjadi **dua sub-sprint paralel** untuk tim **2 anggota** di direktori `week-13/dr-meow-laravel/` agar tidak terjadi konflik file saat *merge* Git dan kontribusi masing-masing anggota terlihat jelas.

---

## Peta Kerja Paralel (2 Anggota)

```text
Kontrak Bersama (Disepakati Sebelum Pisah Branch)
  Allowed Origins: http://localhost:5173, http://127.0.0.1:5173, http://localhost:3000
  API Base URL: VITE_API_BASE_URL (default http://127.0.0.1:8000/api/v1)
  Auth Header: Authorization: Bearer <access_token> (JWT via POST /api/login)
  CRUD Endpoints: GET/POST /api/v1/services | POST(_method=PUT)/DELETE /api/v1/services/{id}
          │
          ├───────────────────────────────────────────┐
          ▼                                           ▼
    Anggota 1                                   Anggota 2
  feat/week13-cors-backend-qa                 feat/week13-frontend-api-integration
  (CORS Config, Preflight/Error Handling,     (Frontend Fetch/Services, JWT Flow,
   CorsIntegrationTest PHPUnit &               CRUD + FormData UI Integration,
   Postman API Integration Suite)              Loading/Error States & Vite Build)
          │                                           │
          └─────────────────────┬─────────────────────┘
                                ▼
      Integrasi ke dev → Uji 8 Skenario & Verification Gate → Merge ke main
```

---

## Kontrak Bersama Antar Anggota

Sebelum memodifikasi file masing-masing, kedua anggota mengunci kontrak antarmuka berikut:
- **Origin & CORS:** Backend mengizinkan *origin* `http://localhost:5173`, `http://127.0.0.1:5173`, dan `http://localhost:3000` dengan `allowed_methods: ['*']`, `allowed_headers: ['*']`, dan `supports_credentials: true`.
- **Base URL & Endpoint:**
  - Login: `POST /api/login` → mengembalikan `{ access_token, token_type: "bearer", expires_in }`.
  - Health: `GET /api/v1/health` (publik).
  - Services CRUD (terproteksi `auth:api`): `GET /api/v1/services`, `POST /api/v1/services` (`FormData` dengan field `image`), `POST /api/v1/services/{id}` (`_method=PUT` untuk `FormData` atau `PUT` JSON), `DELETE /api/v1/services/{id}`.
- **Envelope JSON & Error Contract:** Mengikuti [`../specs/README.md`](../specs/README.md) (`{ success, message, data, errors }`), termasuk status `401 Unauthorized` untuk token kosong/tidak valid dan `422 Unprocessable Content` untuk kegagalan validasi.
- **Batasan Layer Frontend ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)):** Komponen di `resources/js/pages/` dan `resources/js/components/` dilarang memanggil `fetch()` secara langsung; seluruh request wajib melewati `resources/js/services/`.

---

## Sub-Sprint 1: Anggota 1 — *CORS Configuration, Backend Integration & Automated/Postman QA*

- **Branch Kerja:** `feat/week13-cors-backend-qa`
- **Fokus Rubrik:** Task 01 (Configure CORS), verifikasi respons lintas *origin* & JWT *protected API*, PHPUnit `CorsIntegrationTest`, & koleksi Postman Week 13.

### Kepemilikan File Eksklusif (`week-13/dr-meow-laravel/`)
- `config/cors.php`
- `bootstrap/app.php` *(hanya bila diperlukan penyesuaian CORS / exception handler `api/*`)*
- `routes/api.php` *(hanya untuk verifikasi/penyesuaian endpoint API)*
- `tests/Feature/CorsIntegrationTest.php`
- `postman/DrMeow-Week13-ApiIntegration.postman_collection.json` & `postman/DrMeow-Week13-ApiIntegration.postman_environment.json`

### Checklist Tugas Anggota 1
- [x] Siapkan direktori *snapshot* `week-13/dr-meow-laravel/` dari `week-12/dr-meow-laravel/` dan pastikan `php artisan storage:link` aktif.
- [x] Audit dan pastikan konfigurasi `config/cors.php` (`paths`, `allowed_origins`, `allowed_methods`, `allowed_headers`, `supports_credentials`) mengizinkan *origin* frontend yang digunakan dan menangani *preflight* `OPTIONS` tanpa error.
- [x] Pastikan `bootstrap/app.php` tetap mengembalikan respons JSON (`401`, `404`, `422`, `500`) pada rute `api/*` termasuk saat diakses lintas *origin*.
- [x] Buat `tests/Feature/CorsIntegrationTest.php` untuk menguji skenario: *preflight* `OPTIONS`, *allowed origin* (`Access-Control-Allow-Origin` hadir), *disallowed origin* (header tidak diberikan), serta integrasi alur `POST /api/login` → `GET`/`POST`/`PUT`/`DELETE /api/v1/services`.
- [x] Buat koleksi Postman `postman/DrMeow-Week13-ApiIntegration.postman_collection.json` (+ environment) yang mencakup skenario CORS, JWT login, dan CRUD end-to-end.
- [x] Jalankan `.\vendor\bin\phpunit -c phpunit.xml` dan `.\vendor\bin\pint --test` hingga lulus 0 error.
- [x] Commit & push ke branch `feat/week13-cors-backend-qa`.

---

## Sub-Sprint 2: Anggota 2 — *Frontend API Client, JWT Flow & Full CRUD UI Integration*

- **Branch Kerja:** `feat/week13-frontend-api-integration`
- **Fokus Rubrik:** Task 02 (Consume GET API), Task 03 (Connect CRUD & `FormData` to Frontend), integrasi token JWT di UI, & *loading/error state*.

### Kepemilikan File Eksklusif (`week-13/dr-meow-laravel/`)
- `resources/js/services/api.ts`, `authApi.ts`, `serviceApi.ts`, `reservationApi.ts`, `types.ts`
- `resources/js/features/auth/` *(komponen/hook autentikasi admin JWT bila diperbarui)*
- `resources/js/pages/dashboard/DashboardPage.tsx` & `resources/js/pages/dashboard/_components/ServiceUploadForm.tsx`
- `resources/js/pages/landing/_sections/Pricing/Pricing.tsx`

### Checklist Tugas Anggota 2
- [x] Pastikan seluruh pemanggilan HTTP di `resources/js/` terpusat melalui `apiRequest<T>` di `resources/js/services/api.ts` menggunakan `VITE_API_BASE_URL` (tanpa URL *hard-code* atau `fetch()` langsung di komponen).
- [x] Verifikasi dan lengkapi alur **Login JWT** (`authApi.ts` → `POST /api/login`) sehingga token tersimpan di sesi frontend dan otomatis dikirim melalui header `Authorization: Bearer <token>` pada operasi `GET`, `POST`, `PUT`, dan `DELETE`.
- [x] Pastikan `Pricing.tsx` dan `DashboardPage.tsx` mengonsumsi data `GET /api/v1/services` secara dinamis dengan indikator *loading state* dan tampilan *error state* yang jelas saat API gagal atau mengembalikan `401`.
- [x] Verifikasi alur penuh **Create, Update, dan Delete** layanan pada `DashboardPage.tsx` dan `ServiceUploadForm.tsx` (termasuk `FormData` upload gambar dan `_method=PUT`, tombol *disabled* saat submit untuk mencegah *double-submit*, serta pembaruan daftar UI setelah sukses).
- [x] Jalankan `npx tsc --noEmit` dan `npm run build` di `week-13/dr-meow-laravel/` hingga lulus 0 error dan menghasilkan `public/build/manifest.json`.
- [x] Commit & push ke branch `feat/week13-frontend-api-integration`.

---

## Daftar Cek Pemahaman Bersama (Sebelum Integrasi & Demo)

Sebelum *merge* final ke `dev`/`main` dan demo di depan dosen/asisten, **kedua anggota** wajib memahami:
1. Apa yang dimaksud **origin** (`protocol`, `host`, `port`), perbedaan *same-origin* vs *cross-origin*, dan mengapa `localhost:5173` ke `localhost:8000` memicu pemeriksaan CORS di *browser*.
2. Mengapa CORS bukan autentikasi dan tidak menggantikan middleware `auth:api` (JWT) di backend.
3. Bagaimana alur lengkap integrasi API dari frontend: `fetch()` → request dengan `Authorization: Bearer` / `FormData` → validasi & proses Laravel → *JSON response* → pembaruan UI + penanganan error (`401`, `422`).
4. Cara mendemonstrasikan ke-6 skenario inti secara *end-to-end* (`GET`, `CREATE`, `UPDATE`, `DELETE`, `JWT`, dan `CORS` lintas *origin* tanpa error di *DevTools Console/Network*).
