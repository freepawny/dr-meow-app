# Arsitektur Proyek — DR. MEOWW Web Application

Dokumen ini mendefinisikan **arsitektur dua sisi (Laravel 13 Backend + React 19/Tailwind v4 Frontend), batas layer, dan standar kode atomik** agar basis kode tetap konsisten, aman, dan mudah ditelusuri oleh kedua anggota tim maupun AI agent.

> **Pemisahan Tanggung Jawab Dokumen (SoC):**
> - Perintah CLI, *Verification Gate*, protokol agent, & konvensi Git dikelola tunggal di [`../AGENTS.md`](../AGENTS.md).
> - Kontrak endpoint REST API, envelope JSON, HTTP status code, skema tabel DB, kolom historis, & aturan `FormRequest` dikelola tunggal di [`specs/03-api-and-database-contract.md`](./specs/03-api-and-database-contract.md).
> - Template kode *contextless* per layer dikelola tunggal di [`blueprint/README.md`](./blueprint/README.md).
> - Status sprint mingguan, direktori `<active-week>` aktif, & pembagian 2 anggota dikelola tunggal di [`sprint/README.md`](./sprint/README.md).
> - Silabus target per pertemuan dikelola tunggal di [`target-per-pertemuan.md`](./target-per-pertemuan.md).

---

## 1. Enam Prinsip Inti

### 1.1 Separation of Concerns (SoC) & Alur Dependensi Satu Arah

**A. Sisi Backend (Laravel 13 — `<active-week>/dr-meow-laravel/`):**

```text
routes/api.php + bootstrap/app.php (Routing, auth:api JWT Guard, JSON Exception Handler)
    │
    ▼
app/Http/Requests/*Request.php (Validasi Input & Respon Error Tervalidasi)
    │
    ▼
app/Http/Controllers/Api/*Controller.php (Orkestrasi Tipis & HTTP Status Code)
    │
    ▼
app/Models/*.php + app/Traits/ApiResponse.php (Eloquent ORM, $fillable, $casts, Relasi, JWTSubject)
    │
    ▼
database/migrations/ & database/seeders/ (Skema SQLite / MySQL)
```

**B. Sisi Frontend (React 19 + TypeScript + Tailwind CSS v4 — `resources/js/`):**

```text
pages/<halaman>/ (Komposisi Halaman & _sections/ + _components/)
    │
    ├──► features/<domain>/ (Modul Fitur, Modal Orkestrator, Feature Hooks & Sub-Komponen)
    │
    ├──► components/ (UI Primitives Reusable Berbasis Token & cn())
    │        │
    │        └──► lib/utils.ts (Pure Utility Helpers)
    │
    └──► services/ (api.ts, *Api.ts, types.ts — Komunikasi REST API Murni)
```

**Aturan Keras:**
- **Backend:** `Controller` **dilarang** menelan `$request->all()` mentah pada `store`/`update`; seluruh input wajib divalidasi lewat `FormRequest` (`$request->validated()`) atau `$request->validate()`. Logika validasi tidak ditaruh berulang di controller.
- **Frontend:** File di `resources/js/pages/` dan `resources/js/components/` **dilarang** memanggil `fetch()` langsung atau me-hardcode URL API; seluruh pemanggilan HTTP wajib lewat `resources/js/services/` (`apiRequest<T>`).
- File di `resources/js/services/` dan `resources/js/lib/` adalah **TypeScript murni** tanpa dependensi komponen React/JSX.

### 1.2 Single Responsibility Principle (SRP)
- **Backend:** Satu `*Controller.php` hanya mengelola satu resource API beserta relasi langsungnya; aturan validasi diisolasi ke `*Request.php`.
- **Frontend:** Jika file halaman di `pages/` atau orkestrator di `features/` melampaui **~200–250 baris**, pecah menjadi `_sections/`, `features/<domain>/components/`, dan custom hook di `features/<domain>/hooks/`.

### 1.3 Explicit Contracts (Envelope JSON & TypeScript Strict)
- Seluruh endpoint API wajib mematuhi kontrak envelope JSON dan skema DTO pada [`specs/03-api-and-database-contract.md`](./specs/03-api-and-database-contract.md), serta dikembalikan melalui `Controller::success()` / `Controller::error()` atau `App\Traits\ApiResponse`.
- Di frontend, kontrak DTO di `resources/js/services/types.ts` wajib sinkron dengan kontrak backend dan **dilarang memakai `any`**.
- Di PHP, seluruh method controller, request, dan model wajib memiliki *return type* eksplisit (`JsonResponse`, `array`, `bool`, `void`, `HasMany`, `BelongsTo`).

### 1.4 Fail Fast, Konsistensi HTTP Status & Security-Safe Error Handling
- Gunakan HTTP status code secara disiplin sesuai pemetaan pada [`specs/03-api-and-database-contract.md`](./specs/03-api-and-database-contract.md).
- `bootstrap/app.php` wajib memastikan seluruh rute `api/*` merender JSON (tidak pernah *redirect* ke halaman login HTML saat `AuthenticationException` terjadi).
- **Keamanan Log:** Dilarang mencetak `access_token`, password plaintext, `APP_KEY`, atau `JWT_SECRET` ke log, pesan error UI, maupun respons JSON.

### 1.5 KISS & Principle of Least Astonishment (POLA)
- Penamaan file wajib jujur dan prediktif: `*Controller.php`, `*Request.php`, `*Seeder.php`, `*Test.php`, `use*.ts`, `*Api.ts`.
- Ikuti nama kolom dan tipe primary key aktual pada [`specs/03-api-and-database-contract.md`](./specs/03-api-and-database-contract.md) tanpa mengubah penamaan kolom secara sepihak di satu layer saja.

### 1.6 Resource Hygiene & Database Safety
- **Frontend:** Aktifkan state `disabled` / loading saat form disubmit untuk mencegah *double-submit*, bersihkan efek asinkron dengan `AbortController` / flag cleanup pada `useEffect`, dan hindari mutasi langsung state React.
- **Backend:** Definisikan `$fillable` secara eksplisit pada Eloquent Model (mencegah *mass-assignment*), sembunyikan kredensial dengan `#[Hidden(['password', 'remember_token'])]`, dan gunakan *eager loading* (`with(...)`) bila mengakses relasi berulang untuk mencegah query N+1.

---

## 2. Peta Folder Aplikasi Aktif (`<active-week>/dr-meow-laravel/`)

### 2.1 Backend Laravel & Dokumentasi Uji
| Folder / File | Tanggung Jawab | Contoh Isi |
| :--- | :--- | :--- |
| `routes/` | Definisi endpoint web SPA & REST API + middleware `auth:api`. | `api.php`, `web.php` |
| `bootstrap/` | Konfigurasi aplikasi & handler exception JSON `api/*`. | `app.php` |
| `config/` | Konfigurasi guard JWT dan parameter autentikasi token. | `auth.php`, `jwt.php` |
| `app/Http/Controllers/Api/` | Controller API tipis pewaris `App\Http\Controllers\Controller`. | `AuthController.php`, `ServiceController.php`, `CustomerController.php`, `CatController.php`, `ReservationController.php`, `HealthController.php` |
| `app/Http/Requests/` | Validasi request & pembentukan respons gagal validasi. | `ServiceRequest.php`, `CustomerRequest.php`, `CatRequest.php`, `ReservationRequest.php` |
| `app/Models/` | Model Eloquent (`$fillable`, `$casts`, relasi, `JWTSubject`). | `User.php`, `Service.php`, `Customer.php`, `Cat.php`, `Reservation.php` |
| `app/Traits/` | Helper statis format respons JSON seragam. | `ApiResponse.php` |
| `database/migrations/` & `seeders/` | Skema relasional & data seed awal. | `create_*_table.php`, `UserSeeder.php` |
| `tests/Feature/` | Pengujian otomatis HTTP status, validasi, & proteksi JWT. | `*Test.php` |
| `postman/` | Koleksi & environment Postman/Insomnia untuk uji & demo API. | `*.postman_collection.json` |

### 2.2 Frontend Web (`resources/js/` & `resources/views/`)
| Folder / File | Tanggung Jawab | Contoh Isi |
| :--- | :--- | :--- |
| `resources/views/app.blade.php` | Shell HTML Laravel yang me-mount bundle Vite React. | `app.blade.php` |
| `resources/js/index.css` | Design tokens Tailwind CSS v4 (`@theme`) & font global. | `index.css` |
| `resources/js/App.tsx` & `main.tsx` | Entry point & konfigurasi `react-router-dom`. | `App.tsx`, `main.tsx` |
| `resources/js/components/` | Komponen UI primitif reusable (HTML semantik + ARIA + Tailwind). | `Button.tsx`, `Modal.tsx`, `TextField.tsx`, `Badge.tsx` |
| `resources/js/pages/` | Halaman aplikasi & section lokal (`_sections/`, `_components/`). | `landing/Landing.tsx`, `dashboard/` |
| `resources/js/features/` | Modul domain kompleks (modal, form hook, sub-komponen, konstanta). | `reservation/ReservationModal.tsx`, `reservation/hooks/` |
| `resources/js/services/` | Klien HTTP `fetch` terpusat (`apiRequest<T>`), API modul, & kontrak DTO. | `api.ts`, `serviceApi.ts`, `reservationApi.ts`, `types.ts` |
| `resources/js/lib/` | Fungsi utility murni lintas komponen. | `utils.ts` (`cn`) |

---

## 3. Panduan Cepat Tim

### "Mau Nambah / Ubah Sesuatu → Buka Mana?"
| Kebutuhan | Lokasi Target |
| :--- | :--- |
| Tambah/ubah endpoint API atau middleware `auth:api` | `routes/api.php` → `app/Http/Controllers/Api/` |
| Ubah aturan validasi payload atau pesan error validasi | `app/Http/Requests/*Request.php` |
| Tambah kolom tabel atau ubah `$fillable`/`$casts`/relasi | `database/migrations/` → `app/Models/` |
| Ubah format respons JSON global atau penanganan exception `api/*` | `app/Http/Controllers/Controller.php`, `app/Traits/ApiResponse.php`, `bootstrap/app.php` |
| Tambah halaman atau section tampilan baru | `resources/js/App.tsx` → `resources/js/pages/` |
| Tambah komponen tombol/input/modal reusable | `resources/js/components/` |
| Tambah/ubah pemanggilan API atau kontrak DTO frontend | `resources/js/services/types.ts` → `resources/js/services/*Api.ts` |
| Ubah warna, font, shadow, atau spacing design system | `resources/js/index.css` (`@theme`) |

### "Ada Error / Bug → Lacak di Mana?"
| Gejala Error | Sumber yang Dicek Pertama |
| :--- | :--- |
| Endpoint protected me-redirect HTML atau error `Route [login] not defined` | `bootstrap/app.php` (`shouldRenderJsonWhen` + `AuthenticationException`) & header `Accept: application/json` |
| Token ditolak (`401`) padahal header `Authorization` sudah dikirim | `config/auth.php` (guard `api` → driver `jwt`), `User` implements `JWTSubject`, & `.env` (`JWT_SECRET`) |
| Validasi gagal padahal field di frontend sudah diisi | Cek kecocokan nama field antara `FormRequest`, mapper Controller, & `resources/js/services/types.ts` |
| `ViteManifestNotFoundException` saat buka `/` atau menjalankan test web | Jalankan build frontend sesuai *Verification Gate* pada [`../AGENTS.md`](../AGENTS.md) |
| Error TypeScript atau alias `@/` gagal resolve | `tsconfig.json` & `resources/js/services/types.ts` |

---

## 4. Standar Kode Level Atomik

1. **Larangan Input Mentah & *Hardcoded Secrets***
   - Dilarang memakai `$request->all()` langsung untuk `Model::create(...)` / `$model->update(...)`; wajib lewat `$request->validated()`.
   - Konfigurasi database, `APP_KEY`, `JWT_SECRET`, dan `VITE_API_BASE_URL` hanya ditaruh di `.env` (referensi di `.env.example`), tidak pernah di-*hardcode* di kode sumber.
2. **Pemisahan Validasi Create vs Update**
   - Pisahkan aturan validasi `POST` vs `PUT`/`PATCH` di `FormRequest` menggunakan `$isUpdate = $this->isMethod('put') || $this->isMethod('patch')` bila ada field *immutable* saat update.
3. **Standar Styling Tailwind v4 & Web Accessibility (WCAG 2.1 AA)**
   - Gunakan token `@theme` dari `resources/js/index.css` (`--color-primary-*`, `--color-surface-*`, `--color-text-*`, font `Quicksand`/`Nunito`) dan gabungkan class dengan `cn(...)` dari `@/lib/utils`.
   - Jaga responsivitas mobile hingga desktop tanpa *horizontal overflow* (`overflow-x-clip`).
   - Gunakan HTML5 semantik (`<header>`, `<nav>`, `<main>`, `<section>`, `<button type="button">`, `<label htmlFor>`), atribut ARIA (`aria-disabled`, `aria-invalid`, `role="alert"`), isyarat non-warna (*ikon + teks*), indikator fokus keyboard (`focus-visible:ring-2`), serta dukungan tutup modal via tombol `Escape`.
4. **Standar Dokumentasi Kode (JSDoc & PHPDoc)**
   - File TypeScript di `resources/js/` wajib memiliki header bagian (`/* === ... === */`) atau JSDoc pada symbol yang di-`export`.
   - Class & method PHP yang memiliki logika non-trivial atau return type khusus wajib diberi PHPDoc ringkas bila diperlukan.
5. **Verifikasi Wajib Sebelum Selesai**
   - Seluruh perubahan wajib lulus *Verification Gate* yang tercantum di [`../AGENTS.md`](../AGENTS.md).

---

## 5. Checklist Sebelum Commit

- [ ] Seluruh pemeriksaan pada *Verification Gate* di [`../AGENTS.md`](../AGENTS.md) lulus 100%.
- [ ] Tidak ada `$request->all()` mentah di controller; semua validasi melewati `FormRequest` atau `$request->validate()`.
- [ ] Tidak ada `fetch()` langsung di dalam `resources/js/pages/` atau `resources/js/components/`.
- [ ] Tidak ada token JWT, password plaintext, atau `.env` yang tercetak ke log maupun ter-commit ke Git.
- [ ] Koleksi Postman di `postman/` sudah diperbarui bila ada perubahan rute, header auth, atau payload endpoint.
- [ ] Perubahan hanya berada di direktori `<active-week>` aktif dan sesuai kepemilikan file anggota pada `docs/sprint/pembagian-pertemuan-<N>.md`.
