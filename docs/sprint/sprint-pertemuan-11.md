# Sprint Pertemuan 11 (Sprint 09): Build Secure DR. MEOWW API (JWT Authentication)

- **Status:** Aktif (`week-11/dr-meow-laravel/`)
- **Sumber Peta General:** [`../target-per-pertemuan.md`](../target-per-pertemuan.md) (Pertemuan 11: Sprint 09)
- **Panduan Langkah Detail Lokal:** [`../../week-11/dr-meow-laravel/LANGKAH-PERTEMUAN-11.md`](../../week-11/dr-meow-laravel/LANGKAH-PERTEMUAN-11.md)
- **Prasyarat Wajib:** Baca [`../../AGENTS.md`](../../AGENTS.md), [`../ARCHITECTURE.md`](../ARCHITECTURE.md), [`../blueprint/README.md`](../blueprint/README.md), dan [`../specs/03-api-and-database-contract.md`](../specs/03-api-and-database-contract.md) sebelum mengubah kode di `week-11/dr-meow-laravel/`.

---

## 1. Pemetaan Rubrik Pertemuan 11 ke Implementasi `week-11/dr-meow-laravel`

| Target Pertemuan 11 (`target-per-pertemuan.md`) | Poin Pemahaman / Demo | Implementasi Target di `week-11/dr-meow-laravel/` |
| :--- | :--- | :--- |
| **Konsep Auth & Struktur JWT** | Perbedaan *Session-based* vs *Token-based (JWT)* & bagian `Header.Payload.Signature`. | Paket `php-open-source-saver/jwt-auth` (`composer.json`), `config/jwt.php`, `config/auth.php` (`api` guard → `jwt`). |
| **Endpoint Login `POST /api/login`** | Verifikasi `email` & `password`, mengembalikan `access_token` & `token_type: bearer`. | `database/migrations/*_create_users_table.php`, `database/seeders/UserSeeder.php`, `app/Models/User.php` (`JWTSubject`), `app/Http/Controllers/Api/AuthController.php`. |
| **JWT Middleware & Protected Routes** | Verifikasi header `Authorization: Bearer <token>` pada resource API. | `routes/api.php` (`Route::middleware('auth:api')->group(...)` melindungi `/v1/me`, `/v1/logout`, `services`, `customers`, `cats`, `reservations`). |
| **Penanganan `401 Unauthorized`** | Request tanpa token / token salah ditolak JSON `401` (tanpa redirect HTML). | `bootstrap/app.php` (`shouldRenderJsonWhen` + `AuthenticationException` handler). |
| **Pengujian Menyeluruh & Demo** | Uji login valid/gagal, *valid token*, *no token*, & *invalid token*. | `postman/DrMeow-Week11-JWT.postman_collection.json`, `DrMeow-Week11-JWT.postman_environment.json`, & `tests/Feature/`. |
| **Riwayat Git Tim** | Jejak kontribusi kedua anggota terbaca jelas di repositori. | Branch `feat/week11-jwt-core` & `feat/week11-jwt-routes-testing` → merge ke `dev` / `main`. |

---

## 2. Audit Status Terkini di `week-11/dr-meow-laravel/`

Berdasarkan inspeksi langsung terhadap isi `week-11/dr-meow-laravel/`:

### Sudah Terimplementasi
- [x] Package `php-open-source-saver/jwt-auth` terpasang di `composer.json` dan guard `'api' => ['driver' => 'jwt', 'provider' => 'users']` aktif di `config/auth.php`.
- [x] Migration `create_users_table.php`, `UserSeeder.php` (`admin@drmeow.test` / `password123`), dan `App\Models\User` (`implements JWTSubject`) sudah tersedia.
- [x] `AuthController` (`login`, `me`, `logout`) sudah diimplementasikan dan terdaftar di `routes/api.php` bersama proteksi `auth:api` untuk `/api/v1/*` (kecuali `/api/v1/health` publik).
- [x] Penanganan JSON `401 Unauthorized` untuk `AuthenticationException` di `bootstrap/app.php` sudah terpasang.
- [x] Koleksi & environment Postman `DrMeow-Week11-JWT.postman_*` sudah tersedia di `postman/`.

### Perlu Diselesaikan / Diverifikasi Sebelum Merge Final
- [ ] **Perbarui Suite Feature Test (`tests/Feature/`):** `MasterDataValidationTest.php` saat ini masih memanggil `/api/v1/services`, `customers`, `cats`, `reservations` tanpa header JWT sehingga menerima `401 Unauthorized` saat suite PHPUnit dijalankan. Tambahkan autentikasi JWT pada test CRUD yang terproteksi serta tambahkan Feature Test khusus skenario JWT (`login` `200`/`401`/`422`, `me`, `logout`, `no token` `401`, `invalid token` `401`).
- [ ] **Build Aset Frontend Vite:** `ExampleTest::test_the_application_returns_a_successful_response` pada route `/` gagal dengan `ViteManifestNotFoundException` jika `public/build/manifest.json` belum dibangun. Jalankan build frontend sesuai *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) sebelum verifikasi akhir.
- [ ] **Verifikasi Akhir & Demo Postman:** Pastikan seluruh 8 skenario Postman berjalan lancar dan seluruh pemeriksaan pada *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) lulus 100%.

---

## 3. Peta Layer & File Target (`week-11/dr-meow-laravel/`)

| Layer | File Target | Peran di Sprint 09 |
| :--- | :--- | :--- |
| **Config & Auth** | `composer.json`, `config/auth.php`, `config/jwt.php` | Driver JWT pada guard `api` dan konfigurasi TTL/secret token. |
| **Database & Model** | `database/migrations/*_create_users_table.php`, `database/seeders/UserSeeder.php`, `app/Models/User.php` | Tabel `users`, akun uji coba, dan implementasi `JWTSubject`. |
| **Routing & Exception** | `routes/api.php`, `bootstrap/app.php` | Pemisahan rute publik vs `auth:api` serta respons JSON `401`. |
| **Controller** | `app/Http/Controllers/Api/AuthController.php` | Endpoint `POST /api/login`, `GET /api/v1/me`, dan `POST /api/v1/logout`. |
| **QA & Dokumentasi Uji** | `tests/Feature/*Test.php`, `postman/DrMeow-Week11-JWT.*` | Bukti uji otomatis PHPUnit dan koleksi skenario demo Postman. |

---

## 4. Delapan Skenario Uji Wajib (Postman & PHPUnit)

1. `POST /api/login` dengan kredensial valid (`admin@drmeow.test` / `password123`) → `200 OK` + `access_token` & `token_type: "bearer"`.
2. `POST /api/login` dengan kredensial salah → `401 Unauthorized` (`success: false`).
3. `POST /api/login` dengan payload kosong / format email salah → `422 Unprocessable Content`.
4. `GET /api/v1/services` tanpa header `Authorization` → `401 Unauthorized` JSON.
5. `GET /api/v1/services` dengan token palsu (`Bearer invalid_token`) → `401 Unauthorized` JSON.
6. `GET /api/v1/services` (dan `/api/v1/me`) dengan token valid → `200 OK`.
7. Operasi mutasi (`POST`, `PUT`/`PATCH`, `DELETE`) pada salah satu resource (`services`/`customers`/`cats`/`reservations`) dengan token valid → `201` / `200`.
8. `GET /api/v1/health` tanpa token → `200 OK` (endpoint publik tetap terbuka).

---

## 5. Checklist Sebelum Commit Pertemuan 11

- [ ] Seluruh pemeriksaan pada *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) lulus 100% (0 failure / 0 error).
- [ ] Ke-8 skenario Postman di atas terverifikasi dan file koleksi di `postman/` mutakhir.
- [ ] `.env` dan file rahasia (`JWT_SECRET`, `APP_KEY`) tidak ikut ter-commit ke Git.
- [ ] Seluruh prinsip di [`../ARCHITECTURE.md`](../ARCHITECTURE.md) terpenuhi dan kontribusi kedua anggota tercatat rapi di Git.
