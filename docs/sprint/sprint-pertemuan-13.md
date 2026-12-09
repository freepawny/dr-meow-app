# Sprint Pertemuan 13 (Sprint 11): CORS & API Integration

- **Status:** Selesai (`week-13/dr-meow-laravel/`)
- **Sumber Peta General:** [`../milestone/target-per-pertemuan.md`](../milestone/target-per-pertemuan.md) (Pertemuan 13: Sprint 11)
- **Sumber Modul Referensi:** [`../../modul/week13.html`](../../modul/week13.html) (Pertemuan 13 — CORS & API Integration)
- **Prasyarat Wajib:** Baca [`../../AGENTS.md`](../../AGENTS.md), [`../ARCHITECTURE.md`](../ARCHITECTURE.md), [`../blueprint/README.md`](../blueprint/README.md), dan [`../specs/README.md`](../specs/README.md) sebelum mengubah kode di `week-13/dr-meow-laravel/`.

---

## 1. Pemetaan Rubrik Pertemuan 13 ke Implementasi `week-13/dr-meow-laravel`

Untuk proyek **DR. MEOWW**, ketiga *task* Sprint 11 pada modul dijalankan secara **terintegrasi pada satu aplikasi full-stack** (Laravel 13 REST API + React 19 TypeScript SPA di `resources/js/`) dengan fokus utama pada fitur manajemen layanan (`Service` / `/api/v1/services`) serta dukungan penuh alur autentikasi JWT (`/api/login`) dan resource terkait.

| Target Pertemuan 13 (`target-per-pertemuan.md`) | Poin Pemahaman / Demo (`week13.html`) | Implementasi Target di `week-13/dr-meow-laravel/` |
| :--- | :--- | :--- |
| **Konsep CORS & Origin** | Memahami komponen *origin* (`protocol`, `host`, `port`), perbedaan *same-origin* vs *cross-origin*, serta fakta bahwa CORS adalah mekanisme *browser* berbasis *response header* (bukan pengganti autentikasi). | Verifikasi perbedaan *origin* antara Vite dev server (`http://localhost:5173` / `http://localhost:3000`) dan Laravel API (`http://127.0.0.1:8000`). |
| **Task 01 — Configure CORS** | Mengonfigurasi Laravel agar *origin* frontend diizinkan mengakses endpoint API tanpa *CORS error* (termasuk *preflight* `OPTIONS`). | `config/cors.php` (`paths`, `allowed_origins`, `allowed_methods`, `allowed_headers`) & penanganan CORS di `bootstrap/app.php`. |
| **Task 02 — Consume GET API** | Frontend menggunakan *Fetch API* untuk memanggil `GET /api/v1/services`, membaca JSON *response*, dan merender daftar layanan secara dinamis (tanpa data *hard-code*). | `resources/js/services/api.ts`, `serviceApi.ts` (`getServices`), `Pricing.tsx`, & `DashboardPage.tsx`. |
| **Task 03 — Connect CRUD & FormData to Frontend** | Menghubungkan operasi Create, Read, Update, dan Delete dari UI ke REST API Laravel, termasuk payload JSON, *upload* file via `FormData` (`_method=PUT` saat update), serta penanganan *loading*, *success*, dan *error state*. | `ServiceUploadForm.tsx`, `DashboardPage.tsx`, `serviceApi.ts` (`createService`, `updateService`, `deleteService`), & `reservationApi.ts`. |
| **JWT & API Integration** | Login (`POST /api/login`) menghasilkan token JWT, disimpan sementara di sesi frontend, dan dikirim pada header `Authorization: Bearer <token>` untuk mengakses *protected API* (menangani `401 Unauthorized`). | `resources/js/services/authApi.ts`, `features/auth/`, serta integrasi token ke `serviceApi.ts` & `DashboardPage.tsx`. |
| **End-to-End Testing, Verification Gate & Git Tim** | Uji alur utuh `GET`, `CREATE`, `UPDATE`, `DELETE`, `JWT`, dan `CORS` lintas *origin*, memenuhi *Verification Gate* `AGENTS.md`, serta commit & merge sesuai konvensi tim 2 anggota. | `tests/Feature/CorsIntegrationTest.php`, `postman/DrMeow-Week13-ApiIntegration.*`, & branch `feat/week13-*`. |

---

## 2. Audit Status Awal & Persiapan `week-13/dr-meow-laravel/`

Berdasarkan inspeksi terhadap kondisi akhir `week-12/dr-meow-laravel/` sebagai basis *snapshot*:

### Fondasi yang Sudah Tersedia dari Pertemuan 12
- [x] `config/cors.php` sudah tersedia dengan daftar `allowed_origins` (`http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:3000`).
- [x] Klien HTTP terpusat `resources/js/services/api.ts` (`apiRequest<T>`, `ApiError`), `authApi.ts`, `serviceApi.ts`, dan `reservationApi.ts` sudah mendukung JSON & `FormData`.
- [x] UI manajemen layanan (`DashboardPage.tsx`, `ServiceUploadForm.tsx`) dan katalog layanan (`Pricing.tsx`) sudah tersedia.
- [x] Backend CRUD (`ServiceController`, `CustomerController`, `CatController`, `ReservationController`) beserta proteksi JWT `auth:api` dan upload gambar (`storage:link`) sudah lulus 37 test PHPUnit.

### Perlu Dikerjakan & Diverifikasi pada Pertemuan 13
- [x] **Siapkan Direktori Snapshot:** Salin `week-12/dr-meow-laravel/` menjadi `week-13/dr-meow-laravel/` (tanpa mengubah folder `week-12/` lama), jalankan `php artisan storage:link`, dan pastikan `.env` serta `VITE_API_BASE_URL` terkonfigurasi.
- [x] **Audit & Uji CORS (`Task 01`):** Pastikan *preflight* `OPTIONS` dan request lintas *origin* dari frontend (`http://localhost:5173` / `http://localhost:3000`) ke `/api/login` dan `/api/v1/*` mengembalikan header `Access-Control-Allow-Origin` yang valid, sedangkan *origin* yang tidak diizinkan tidak mendapatkan izin akses.
- [x] **Integrasi Penuh GET, CRUD & Error Handling (`Task 02` & `Task 03`):** Pastikan seluruh alur UI di `DashboardPage.tsx` dan `Pricing.tsx` murni bersumber dari REST API Laravel (tanpa fallback/data *hard-code* yang menyembunyikan kegagalan API), menampilkan *loading state*, pesan error validasi `422` maupun `401 Unauthorized`, dan mematuhi larangan `fetch()` langsung di komponen UI (`ARCHITECTURE.md`).
- [x] **Automated QA & Koleksi Postman:** Tambahkan `tests/Feature/CorsIntegrationTest.php` untuk menguji header CORS (*allowed origin*, *disallowed origin*, *preflight* `OPTIONS`) dan buat koleksi `postman/DrMeow-Week13-ApiIntegration.postman_collection.json` untuk demo *end-to-end* (`GET`, `POST`, `PUT`, `DELETE`, `JWT`, `CORS`).

---

## 3. Peta Layer & File Target (`week-13/dr-meow-laravel/`)

| Layer | File Target | Peran di Sprint 11 |
| :--- | :--- | :--- |
| **CORS & Routing Backend** | `config/cors.php`, `bootstrap/app.php`, `routes/api.php` | Mengatur *allowed origins*, header CORS pada respons API/error JSON, serta routing *public* vs *protected* `auth:api`. |
| **Frontend API Client** | `resources/js/services/api.ts`, `authApi.ts`, `serviceApi.ts`, `types.ts` | Mengelola `VITE_API_BASE_URL`, header `Authorization: Bearer <token>`, `FormData` upload, dan pemetaan `ApiError` (`401`/`422`). |
| **Frontend UI Integration** | `resources/js/pages/dashboard/DashboardPage.tsx`, `ServiceUploadForm.tsx`, `resources/js/pages/landing/_sections/Pricing/Pricing.tsx`, `resources/js/features/auth/` | Menghubungkan interaksi pengguna (Login JWT, List `GET`, Create `POST`, Update `PUT`, Delete `DELETE`, serta *loading/error state*) ke REST API. |
| **QA & Dokumentasi Uji** | `tests/Feature/CorsIntegrationTest.php`, `postman/DrMeow-Week13-ApiIntegration.*` | Uji otomatis CORS & integrasi API di PHPUnit serta koleksi skenario demo Postman. |

---

## 4. Delapan Skenario Uji Wajib (Postman, Browser Cross-Origin & PHPUnit)

1. **CORS Allowed Origin & Preflight (`OPTIONS /api/v1/services`):** Request dengan header `Origin: http://localhost:5173` (atau `http://localhost:3000`) mengembalikan header `Access-Control-Allow-Origin` yang cocok dan status sukses tanpa error *preflight*.
2. **CORS Disallowed Origin (`GET /api/v1/health`):** Request dengan header `Origin: http://evil.example.com` tidak mengembalikan header `Access-Control-Allow-Origin` untuk *origin* tersebut.
3. **JWT Login (`POST /api/login`):** Frontend/Postman mengirim kredensial valid → `200 OK` dengan `access_token`; kredensial salah → `401 Unauthorized`.
4. **Consume GET API (`GET /api/v1/services`):** Frontend mengambil daftar layanan menggunakan token JWT yang valid → `200 OK`, data JSON dirender dinamis ke UI tanpa data *hard-code*.
5. **Create via Frontend (`POST /api/v1/services` — JSON / `FormData`):** Mengirim data layanan baru beserta gambar dari UI → `201 Created`, daftar layanan di UI otomatis diperbarui.
6. **Update via Frontend (`POST /api/v1/services/{id}` dengan `_method=PUT`):** Mengubah data layanan (dengan atau tanpa file gambar baru) → `200 OK`, perubahan langsung tampil di UI.
7. **Delete via Frontend (`DELETE /api/v1/services/{id}`):** Menghapus layanan dari UI → `200 OK`, item hilang dari daftar dan storage dibersihkan.
8. **Proteksi JWT & Regresi (`401 Unauthorized` & `422 Unprocessable Content`):** Mengakses endpoint terproteksi tanpa token ditolak `401` dan ditangani UI dengan pesan autentikasi; input tidak valid ditolak `422` dan error per-field ditampilkan di form.

---

## 5. Checklist Sebelum Commit Pertemuan 13 (*Definition of Done*)

- [x] Direktori *snapshot* `week-13/dr-meow-laravel/` aktif dengan `.env` dan `php artisan storage:link` terkonfigurasi.
- [x] `config/cors.php` mengizinkan *origin* frontend yang digunakan dan request lintas *origin* berjalan tanpa *CORS error*.
- [x] Frontend (`resources/js/`) berhasil menjalankan alur `GET`, `POST`, `PUT`, `DELETE` (termasuk `FormData`), dan autentikasi **JWT** (`Authorization: Bearer`) melalui `resources/js/services/` tanpa melanggar batasan layer di [`../ARCHITECTURE.md`](../ARCHITECTURE.md).
- [x] Seluruh pemeriksaan pada *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) lulus 100% (`.\vendor\bin\phpunit -c phpunit.xml`, `.\vendor\bin\pint --test`, `npx tsc --noEmit`, `npm run build`).
- [x] Ke-8 skenario uji Postman & PHPUnit (`CorsIntegrationTest.php` + tes regresi) terverifikasi lulus dan koleksi di `postman/` mutakhir.
- [x] `.env`, `public/storage`, dan file upload uji lokal tidak ikut ter-commit ke Git; kontribusi kedua anggota tercatat rapi melalui *merge commits* (tanpa *squash merge*).
