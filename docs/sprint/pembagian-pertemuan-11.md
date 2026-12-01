# Pembagian Tugas Paralel (2 Anggota) — Sprint Pertemuan 11

Dokumen ini memecah [`sprint-pertemuan-11.md`](./sprint-pertemuan-11.md) menjadi **dua sub-sprint paralel** untuk tim **2 anggota** di direktori aktif `week-11/dr-meow-laravel/` agar tidak terjadi konflik file saat *merge* Git dan kontribusi masing-masing anggota terlihat jelas.

*(Selaras dengan panduan lokal [`../../week-11/dr-meow-laravel/PEMBAGIAN-TUGAS-PERTEMUAN-11.md`](../../week-11/dr-meow-laravel/PEMBAGIAN-TUGAS-PERTEMUAN-11.md).)*

---

## Peta Kerja Paralel (2 Anggota)

```text
Kontrak Bersama (Disepakati Sebelum Pisah Branch)
  Controller: App\Http\Controllers\Api\AuthController (login, me, logout)
  Guard: auth:api | Login: POST /api/login | Envelope: success, message, data, errors
          │
          ├──────────────────────────────────────┐
          ▼                                      ▼
    Anggota 1                              Anggota 2
  feat/week11-jwt-core              feat/week11-jwt-routes-testing
  (JWT Core, DB Users &             (Route Security, 401 JSON Handler,
   AuthController)                   Postman Suite & Feature Tests)
          │                                      │
          └──────────────────┬───────────────────┘
                             ▼
      Integrasi ke dev → Uji 8 Skenario & PHPUnit Gate → Merge ke main
```

---

## Kontrak Bersama Antar Anggota

Sebelum memodifikasi file masing-masing, kedua anggota mengunci kontrak antarmuka berikut:
- **Class & Method Autentikasi:** `App\Http\Controllers\Api\AuthController` (`login`, `me`, `logout`).
- **Nama Guard Middleware:** `auth:api` (dikonfigurasi pada `config/auth.php` dengan driver `jwt`).
- **Endpoint Login:** `POST /api/login` menerima `{ "email": "...", "password": "..." }` dan mengembalikan `{ "success": true, "message": "...", "access_token": "...", "token_type": "bearer", "expires_in": ... }`.
- **Akun Uji Seeder:** `admin@drmeow.test` / `password123` (`UserSeeder`).
- **Format Error `401`:** `{ "success": false, "message": "Unauthorized", "data": null, "errors": [] }`.

---

## Sub-Sprint 1: Anggota 1 — *Auth Core, Database `users` & `AuthController`*

- **Branch Kerja:** `feat/week11-jwt-core`
- **Fokus Rubrik:** Setup `jwt-auth`, tabel `users`, model `User` (`JWTSubject`), seeder uji coba, & endpoint login/me/logout.

### Kepemilikan File Eksklusif (`week-11/dr-meow-laravel/`)
- `composer.json` & `composer.lock`
- `config/auth.php` & `config/jwt.php`
- `database/migrations/*_create_users_table.php`
- `database/seeders/UserSeeder.php`
- `app/Models/User.php`
- `app/Http/Controllers/Api/AuthController.php`

### Checklist Tugas Anggota 1
- [ ] Siapkan ringkasan konsep untuk demo: perbedaan *Session-based* vs *Token-based (JWT)* dan struktur `Header.Payload.Signature`.
- [ ] Verifikasi migration `create_users_table` dan jalankan `UserSeeder` (`admin@drmeow.test` / `password123`).
- [ ] Verifikasi konfigurasi `php-open-source-saver/jwt-auth` (`config/jwt.php`, `JWT_SECRET` di `.env` lokal, guard `api` di `config/auth.php`).
- [ ] Verifikasi `User` mengimplementasikan `JWTSubject` (`getJWTIdentifier`, `getJWTCustomClaims`) serta `#[Hidden(['password', 'remember_token'])]`.
- [ ] Pastikan `AuthController` (`login`, `me`, `logout`) sesuai blueprint & kontrak (`200` valid, `401` kredensial salah, `422` validasi input).
- [ ] Commit & push ke branch `feat/week11-jwt-core`.

---

## Sub-Sprint 2: Anggota 2 — *Route Security, `401` Handler, Postman & Automated QA*

- **Branch Kerja:** `feat/week11-jwt-routes-testing`
- **Fokus Rubrik:** Proteksi rute `auth:api`, penanganan exception `401` JSON, koleksi Postman/Insomnia, & suite `tests/Feature/`.

### Kepemilikan File Eksklusif (`week-11/dr-meow-laravel/`)
- `routes/api.php`
- `bootstrap/app.php`
- `postman/DrMeow-Week11-JWT.postman_collection.json` & `postman/DrMeow-Week11-JWT.postman_environment.json`
- `tests/Feature/*` (termasuk pembaruan `MasterDataValidationTest.php` & penambahan test JWT)

### Checklist Tugas Anggota 2
- [ ] Pastikan `routes/api.php` menjaga `POST /api/login` & `GET /api/v1/health` sebagai endpoint publik, serta membungkus `/v1/me`, `/v1/logout`, `services`, `customers`, `cats`, dan `reservations` di dalam `Route::middleware('auth:api')`.
- [ ] Pastikan `bootstrap/app.php` merender JSON `401` (`success: false, message: 'Unauthorized'`) untuk `AuthenticationException` pada `api/*`.
- [ ] Perbarui `tests/Feature/MasterDataValidationTest.php` agar menyertakan header JWT (`auth('api')->login($user)`) dan tambahkan skenario uji JWT lengkap (`200`, `401` no/invalid token, `422`).
- [ ] Jalankan seluruh pemeriksaan *Verification Gate* pada [`../../AGENTS.md`](../../AGENTS.md) (build frontend, typecheck, & PHPUnit) hingga lulus 100%.
- [ ] Verifikasi ke-8 skenario uji pada `postman/DrMeow-Week11-JWT.postman_collection.json`.
- [ ] Commit & push ke branch `feat/week11-jwt-routes-testing`.

---

## Daftar Cek Pemahaman Bersama (Sebelum Integrasi & Demo)

Sebelum *merge* final ke `dev`/`main` dan demo di depan dosen/asisten, **kedua anggota** wajib memahami:
1. Perbedaan *stateless JWT* vs *stateful session* dan cara kerja `Authorization: Bearer <token>`.
2. Mengapa `bootstrap/app.php` wajib menangani `AuthenticationException` untuk `api/*` agar tidak terjadi error `Route [login] not defined`.
3. Alur lengkap 8 skenario demo di Postman beserta arti tiap kode HTTP (`200`, `201`, `401`, `404`, `422`).
