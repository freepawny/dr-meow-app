# 02 — Lean SRS, Web Accessibility & Keamanan (`DR. MEOWW Web`)

> **Status:** Spesifikasi Kebutuhan Perangkat Lunak Web & API — DR. MEOWW (Laravel 13 + JWT Auth + React 19/Tailwind v4/Vite).

---

## 1. Web View & API Inventory

| ID | Nama Komponen / Modul | Lokasi Aktual (`week-11/dr-meow-laravel/`) | Tujuan Utama |
| :--- | :--- | :--- | :--- |
| `WEB-01` | **Landing Page** | `resources/js/pages/landing/Landing.tsx` | Halaman publik responsif: `NavBar`, `Hero`, `Features`, `Pricing`, `DeliveryMethods`, `BeforeAfter`, `Branch`, dan `FAQ`. |
| `MOD-01` | **Reservation Modal** | `resources/js/features/reservation/ReservationModal.tsx` | Form reservasi interaktif: pilih pelanggan baru/lama, profil & data klinis kucing, paket & metode layanan, ringkasan biaya, & konfirmasi WhatsApp. |
| `WEB-02` | **Dashboard Admin** *(Tahap Lanjutan)* | `resources/js/pages/dashboard/` | Area antarmuka manajemen internal untuk mengonsumsi endpoint API terproteksi JWT. |
| `API-01` | **Secured RESTful API v1** | `routes/api.php` & `app/Http/Controllers/Api/` | Layanan HTTP JSON untuk autentikasi JWT (`login`, `me`, `logout`), `health`, serta CRUD `services`, `customers`, `cats`, & `reservations`. |

---

## 2. Functional Requirements (FR)

| ID | Kebutuhan Fungsional | Sumber / Modul |
| :--- | :--- | :--- |
| `FR-01` | Menyajikan informasi layanan, paket harga per ukuran bobot, metode layanan, cabang, dan FAQ pada landing page responsif. | `WEB-01` |
| `FR-02` | Menyediakan modal reservasi interaktif yang mendukung pemilihan pelanggan lama maupun pendaftaran pelanggan serta kucing baru. | `MOD-01`, `services/*Api.ts` |
| `FR-03` | Menyediakan endpoint pemeriksaan kesehatan sistem publik (`GET /api/v1/health`) dengan respons HTTP `200`. | `HealthController` |
| `FR-04` | Menyediakan operasi CRUD lengkap (`index`, `show`, `store`, `update`, `destroy`) untuk entitas `services`, `customers`, `cats`, dan `reservations`. | `ServiceController`, `CustomerController`, `CatController`, `ReservationController` |
| `FR-05` | Menyediakan endpoint relasional pelanggan: daftar kucing milik pelanggan (`GET /api/v1/customers/{customerId}/cats`) dan daftar reservasi milik pelanggan (`GET /api/v1/customers/{customerId}/reservations`). | `CustomerController` |
| `FR-06` | Memvalidasi seluruh request `store`/`update` menggunakan `FormRequest` (`ServiceRequest`, `CustomerRequest`, `CatRequest`, `ReservationRequest`) dan mengembalikan HTTP `422` beserta peta `errors` bila tidak valid. | `app/Http/Requests/` |
| `FR-07` | Mengautentikasi pengguna melalui `POST /api/login` (`email` & `password`) dan mengembalikan `access_token`, `token_type: "bearer"`, serta `expires_in` (`200`), atau `401` jika kredensial salah. | `AuthController::login` |
| `FR-08` | Melindungi seluruh rute `/api/v1/me`, `/api/v1/logout`, `services`, `customers`, `cats`, dan `reservations` dengan middleware `auth:api`. | `routes/api.php` |
| `FR-09` | Mengembalikan respons JSON `401 Unauthorized` (`success: false`) untuk setiap request API tanpa token atau dengan token tidak valid, tanpa *redirect* ke halaman login HTML. | `bootstrap/app.php` |
| `FR-10` | Menyediakan endpoint `GET /api/v1/me` untuk membaca profil pengguna terautentikasi dan `POST /api/v1/logout` untuk menginvalidasi token JWT aktif. | `AuthController::me`, `AuthController::logout` |

---

## 3. Non-Functional Requirements (NFR)

- **`NFR-01` (Responsivitas Web):** Tata letak `WEB-01` dan `MOD-01` harus tampil rapi pada perangkat mobile (`>= 360px`) maupun desktop (`max-w-container: 1140px`) tanpa *horizontal overflow* (`overflow-x-clip`).
- **`NFR-02` (Feedback & Anti-Double-Submit):** Setiap operasi asinkron di frontend wajib menampilkan status *loading* dan menonaktifkan tombol aksi (`disabled` + `aria-disabled`) selama request berjalan.
- **`NFR-03` (Konsistensi Envelope & HTTP Status):** Seluruh endpoint resource API wajib mengikuti format JSON seragam (`success`, `message`, `data`, `errors`) dengan status code presisi (`200`, `201`, `401`, `404`, `422`, `500`).
- **`NFR-04` (Keamanan Stateless API):** API berjalan secara *stateless* via header `Authorization: Bearer <token>` tanpa bergantung pada *session cookie*.
- **`NFR-05` (Pemisahan Asset & Build):** Seluruh aset CSS/TS/React di-bundle melalui Vite (`public/build/manifest.json`) dan dapat diverifikasi dengan `npx tsc --noEmit` serta `npm run build`.

---

## 4. Standar Design Token & Web Accessibility (WCAG 2.1 AA)

### 4.1 Design System Tokens (`resources/js/index.css`)
Frontend menggunakan token Tailwind CSS v4 dalam blok `@theme`:
- **Warna Utama & Permukaan:** `--color-primary-400` (`#61c3fe`), `--color-primary-500` (`#3ab4fe`), `--color-primary-700` (`#236c98`), `--color-surface-white` (`#ffffff`), `--color-surface-grey` (`var(--color-grey-50)`).
- **Status Semantik:** `--color-green-500` (`#43b75d`), `--color-yellow-500` (`#ffaa00`), `--color-red-500` (`#ee443f`), `--color-blue-500` (`#0095ff`).
- **Tipografi:** `--font-quicksand` untuk heading/tombol, `--font-nunito` untuk body text, `--font-dynapuff` untuk aksen display.

### 4.2 Checklist Aksesibilitas Web
- Gunakan HTML5 semantik (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<button type="button">`, `<a href>`, `<label htmlFor>`).
- Setiap elemen interaktif wajib memiliki indikator fokus keyboard yang jelas (`focus-visible:ring-2 focus-visible:ring-offset-2`).
- Tombol dan input wajib mendukung `disabled` + `aria-disabled`, status validasi `aria-invalid`, serta pesan error dengan `role="alert"` dan isyarat visual (*ikon + teks*, bukan warna saja).
- Dialog modal (`Modal.tsx` / `ReservationModal.tsx`) wajib mendukung penutupan via tombol close maupun tombol keyboard `Escape`.

---

## 5. Arsitektur Autentikasi JWT & Keamanan Server

1. **Alur Autentikasi JWT (`PHPOpenSourceSaver\JWTAuth`):**
   - Klien mengirim `POST /api/login` (`email`, `password`).
   - `AuthController` memvalidasi input lalu memanggil `auth('api')->attempt($credentials)`.
   - Jika valid, server menandatangani token JWT (`Header.Payload.Signature` dengan `JWT_SECRET` di `.env`) dan mengembalikan `access_token`, `token_type: 'bearer'`, serta `expires_in`.
   - Klien menyertakan `Authorization: Bearer <token>` pada setiap request ke rute terproteksi di grup `Route::middleware('auth:api')`.
   - Jika token tidak ada, kedaluwarsa, atau rusak, `bootstrap/app.php` menangkap `AuthenticationException` untuk `api/*` dan mengembalikan HTTP `401` JSON.
2. **Keamanan Data & Backend:**
   - Password disimpan dalam bentuk hash (`'password' => 'hashed'` pada `User::casts()`, menggunakan `Hash::make()` pada `UserSeeder`).
   - Atribut sensitif disembunyikan dari serialisasi JSON dengan `#[Hidden(['password', 'remember_token'])]`.
   - Seluruh model Eloquent membatasi kolom tulis melalui `$fillable` (*mass-assignment protection*), dan query menggunakan Eloquent/parameter binding untuk mencegah SQL Injection.
   - File `.env` (berisi `APP_KEY`, `JWT_SECRET`, kredensial DB) **dilarang** di-commit ke Git.
