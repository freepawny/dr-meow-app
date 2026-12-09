# Arsitektur Proyek — DR. MEOWW Web Application

Dokumen ini mendefinisikan struktur arsitektur dua sisi (Laravel 13 Backend + React 19/Tailwind CSS v4 Frontend), batasan dependensi antar-layer, dan standar kode level atomik untuk menjaga konsistensi, keamanan, keterpeliharaan, serta ketertelusuran basis kode.

> **Korelasi Langsung Antar-Dokumen:**
> - Template kode *contextless* yang dipetakan 1-ke-1 ke setiap direktori sumber atau layer dikelola di [`./blueprint/README.md`](./blueprint/README.md).
> - Kontrak antarmuka REST API, skema data, envelope JSON, dan pemetaan error dikelola di [`./specs/README.md`](./specs/README.md).

---

## 1. Enam Prinsip Inti Arsitektur

### 1.1 Separation of Concerns (SoC) dan Batas Dependensi Satu Arah

Setiap layer memiliki satu tanggung jawab yang jelas dengan alur dependensi **satu arah** dari layer luar menuju layer inti:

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
- **Backend:** `Controller` **dilarang** memproses `$request->all()` mentah pada operasi `store`/`update`; seluruh input wajib divalidasi melalui `FormRequest` (`$request->validated()`) atau `$request->validate()`. Logika validasi tidak boleh diduplikasi di controller.
- **Frontend:** Berkas di `resources/js/pages/` dan `resources/js/components/` **dilarang** memanggil `fetch()` secara langsung atau menulis URL API secara statis (*hardcode*); seluruh pemanggilan HTTP wajib melalui `resources/js/services/` (`apiRequest<T>`).
- Berkas di `resources/js/services/` dan `resources/js/lib/` harus berupa **TypeScript murni** tanpa ketergantungan pada komponen React/JSX ataupun manajemen *view-state*.

### 1.2 Single Responsibility Principle (SRP)
- Setiap berkas wajib menangani satu tanggung jawab yang terdefinisi secara jelas.
- **Backend:** Satu `*Controller.php` hanya mengelola satu resource API beserta relasi langsungnya; aturan validasi diisolasi ke `*Request.php`.
- **Frontend:** Apabila berkas halaman di `pages/` atau orkestrator di `features/` melampaui batas kompleksitas wajar (~200–250 baris), pecah menjadi fungsi pembantu murni, custom hook di `features/<domain>/hooks/`, dan sub-komponen di `_sections/` atau `features/<domain>/components/`.

### 1.3 Kontrak Eksplisit (Definisi Data Terpusat & TypeScript Strict)
- Seluruh endpoint API wajib mematuhi kontrak envelope JSON dan skema DTO pada [`./specs/README.md`](./specs/README.md), serta dikembalikan melalui `Controller::success()` / `Controller::error()` atau `App\Traits\ApiResponse`.
- Di frontend, definisi DTO dan skema pada `resources/js/services/types.ts` wajib sinkron dengan kontrak backend dan **dilarang menggunakan tipe longgar (`any`)** atau memproses payload eksternal tanpa validasi.
- Di PHP, seluruh method publik pada controller, request, dan model wajib mendeklarasikan tipe parameter dan *return type* secara eksplisit (`JsonResponse`, `array`, `bool`, `void`, `HasMany`, `BelongsTo`).

### 1.4 Fail Fast, Konsistensi HTTP Status & Pencatatan Error yang Aman
- Validasi seluruh data yang berasal dari jaringan, berkas, penyimpanan lokal, atau input pengguna segera sebelum diproses lebih lanjut, serta terapkan HTTP status code secara disiplin sesuai [`./specs/README.md`](./specs/README.md).
- `bootstrap/app.php` wajib memastikan seluruh rute `api/*` merender respons JSON (tidak pernah melakukan *redirect* ke halaman login HTML saat `AuthenticationException` terjadi).
- Dilarang menulis blok penanganan error kosong (seperti `catch {}` atau menelan error secara diam-diam) pada operasi I/O.
- Setiap pencatatan log error wajib menyertakan nama modul dan fungsi asal dengan format awalan seragam:
  ```text
  [ModuleName.functionName] <ringkasan error>
  ```
- **Keamanan Log dan Respons:** Dilarang mencetak `access_token`, header `Authorization`, password *plaintext*, `APP_KEY`, atau `JWT_SECRET` ke log konsol, pesan error UI, maupun payload respons JSON.

### 1.5 KISS dan Principle of Least Astonishment (POLA)
- Pilih implementasi paling sederhana yang jelas dan gunakan pola *early return* alih-alih blok kondisional bersarang dalam.
- Penamaan direktori, berkas, dan simbol harus mencerminkan layer arsitekturnya secara jujur dan prediktif:
  - Backend: `*Controller.php`, `*Request.php`, `*Seeder.php`, `*Test.php`, serta nama model tunggal (`Service.php`, `Customer.php`, `Cat.php`, `Reservation.php`).
  - Frontend: `use*.ts` untuk hooks, `*Api.ts` untuk modul layanan HTTP, `types.ts` untuk kontrak DTO, dan `PascalCase.tsx` untuk komponen/halaman.
- Ikuti nama kolom dan tipe primary key aktual pada [`./specs/README.md`](./specs/README.md) tanpa mengubah penamaan secara sepihak pada satu layer saja.

### 1.6 Kebersihan Resource, Imutabilitas & Keamanan Runtime
- **Kebersihan Siklus Hidup & Resource:** Bersihkan seluruh listener, subscription, stream, koneksi, dan timer saat *teardown* siklus hidup komponen/efek untuk mencegah kebocoran memori.
- **Operasi Asinkron Terkendali:** Lindungi operasi jaringan dan I/O asinkron menggunakan pembatalan eksplisit (`AbortController` / flag cleanup pada `useEffect`) serta aktifkan state `disabled` / loading saat form disubmit untuk mencegah *double-submit*.
- **Integritas Data & Keamanan Persistensi:** Hindari mutasi langsung pada state React maupun argumen fungsi di luar batas yang disengaja; definisikan `$fillable` secara eksplisit pada Eloquent Model (mencegah *mass-assignment*), sembunyikan atribut sensitif dengan `#[Hidden(['password', 'remember_token'])]`, dan gunakan *eager loading* (`with(...)`) saat mengakses relasi berulang untuk mencegah query *N+1*.

---

## 2. Peta Struktur Direktori dan Tanggung Jawab Layer (`<active-week>/dr-meow-laravel/`)

### 2.1 Backend Laravel & Dokumentasi Uji
| Direktori / Berkas | Tanggung Jawab Utama | Konvensi Penamaan | Batas Dependensi |
| :--- | :--- | :--- | :--- |
| `routes/` | Definisi endpoint web SPA & REST API + middleware `auth:api`. | `api.php`, `web.php` | Mengarahkan request ke `Controller`; tanpa logika bisnis. |
| `bootstrap/` | Konfigurasi aplikasi & handler exception JSON `api/*`. | `app.php` | Terpisah dari logika domain fitur. |
| `config/` | Konfigurasi guard JWT dan parameter autentikasi token. | `auth.php`, `jwt.php` | Nilai rahasia bersumber dari `.env`. |
| `app/Http/Controllers/Api/` | Orkestrasi HTTP tipis pewaris `App\Http\Controllers\Controller`. | `*Controller.php` | Hanya memanggil `FormRequest`, `Model`, & `ApiResponse`. |
| `app/Http/Requests/` | Validasi request & pembentukan respons error validasi `422`. | `*Request.php` | Independen dari controller dan tampilan. |
| `app/Models/` | Model Eloquent (`$fillable`, `$casts`, relasi, `JWTSubject`). | `PascalCase.php` (tunggal) | Tidak bergantung pada layer HTTP/Controller. |
| `app/Traits/` | Helper statis format respons JSON seragam. | `ApiResponse.php` | Pure response formatter sesuai kontrak JSON. |
| `database/migrations/` & `seeders/` | Skema tabel relasional & data seed awal. | `*_table.php`, `*Seeder.php` | Lapisan persistensi paling dasar. |
| `tests/Feature/` | Pengujian otomatis HTTP status, validasi, & proteksi JWT. | `*Test.php` | Menguji kontrak endpoint end-to-end. |
| `postman/` | Koleksi & environment Postman/Insomnia untuk uji & demo API. | `*.postman_*.json` | Mengikuti kontrak endpoint aktif. |

### 2.2 Frontend Web (`resources/js/` & `resources/views/`)
| Direktori / Berkas | Tanggung Jawab Utama | Konvensi Penamaan | Batas Dependensi |
| :--- | :--- | :--- | :--- |
| `resources/views/app.blade.php` | Shell HTML Laravel yang me-mount bundle Vite React. | `app.blade.php` | Entry shell HTML saja. |
| `resources/js/index.css` | Design tokens Tailwind CSS v4 (`@theme`) & font global. | `index.css` | Token visual terpusat. |
| `resources/js/App.tsx` & `main.tsx` | Entry point & konfigurasi routing `react-router-dom`. | `App.tsx`, `main.tsx` | Mengorkestrasi `pages/` dan router. |
| `resources/js/components/` | Komponen UI primitif reusable (HTML semantik + ARIA + Tailwind). | `PascalCase.tsx` | Bergantung hanya pada `lib/` dan `index.css`; dilarang memanggil `services/`. |
| `resources/js/pages/` | Halaman aplikasi & section lokal (`_sections/`, `_components/`). | `PascalCase.tsx` | Mengorkestrasi `features/`, `components/`, dan `services/` tanpa `fetch()` langsung. |
| `resources/js/features/` | Modul domain kompleks (modal, hook fitur, sub-komponen, konstanta). | `features/<domain>/` | Terisolasi per domain; I/O HTTP hanya melalui `services/`. |
| `resources/js/services/` | Klien HTTP `fetch` terpusat (`apiRequest<T>`), API modul, & kontrak DTO. | `api.ts`, `*Api.ts`, `types.ts` | TypeScript murni; dilarang bergantung pada React/JSX atau komponen UI. |
| `resources/js/lib/` | Fungsi utility murni lintas komponen. | `utils.ts` (`cn`) | TypeScript murni, deterministik, tanpa I/O atau efek samping. |

---

## 3. Standar Kode Level Atomik (Berkas, Fungsi, dan Baris)

Standar berikut berlaku ketat pada level berkas, fungsi, dan baris kode:

1. **Larangan Hardcode Konfigurasi, Rahasia, dan Magic Numbers**
   - Tempatkan kunci penyimpanan, konstanta aturan domain, batas validasi, durasi timeout, dan URL layanan pada modul konfigurasi atau konstanta terpusat.
   - Simpan kredensial database, `APP_KEY`, `JWT_SECRET`, dan `VITE_API_BASE_URL` secara eksklusif pada variabel lingkungan (`.env` dengan templat referensi `.env.example`), tidak pernah di-*hardcode* pada kode sumber maupun di-commit ke Git.

2. **DRY, Imutabilitas, dan Batas Modularitas Berkas**
   - Dilarang menduplikasi formula bisnis, aturan validasi, atau transformasi data antar-berkas; konsolidasikan logika murni yang dapat digunakan ulang ke modul utilitas bersama.
   - Hasilkan salinan baru saat memperbarui state React atau struktur data alih-alih memutasi referensi sumber secara langsung.
   - Pecah setiap berkas yang melampaui **~200–250 baris** menjadi unit yang lebih kecil dengan satu tanggung jawab jelas.

3. **Idempotensi, Pemisahan Validasi Create vs Update, dan Anti-Double-Submit**
   - Batasi percobaan ulang (*retry*) otomatis hanya pada operasi yang bersifat idempoten; jangan melakukan *auto-retry* pada operasi mutasi state tanpa jaminan idempotensi.
   - Pisahkan aturan validasi `POST` vs `PUT`/`PATCH` di `FormRequest` menggunakan `$isUpdate = $this->isMethod('put') || $this->isMethod('patch')` apabila terdapat field wajib saat pembuatan atau field *immutable* saat pembaruan.
   - Kontrol form dan tombol mutasi wajib menegakkan state `disabled` / indikator loading selama request asinkron berlangsung untuk mencegah *double-submission*.

4. **Modularitas UI, Design Tokens, dan Aksesibilitas (WCAG 2.1 AA)**
   - Gunakan token `@theme` dari `resources/js/index.css` (`--color-primary-*`, `--color-surface-*`, `--color-text-*`, font `Quicksand`/`Nunito`) dan gabungkan class dengan `cn(...)` dari `@/lib/utils`, tanpa menumpuk stylesheet monolitik.
   - Jaga tata letak responsif dari perangkat mobile hingga desktop tanpa *horizontal overflow* (`overflow-x-clip`).
   - Gunakan HTML5 semantik (`<header>`, `<nav>`, `<main>`, `<section>`, `<button type="button">`, `<label htmlFor>`), atribut ARIA (`aria-disabled`, `aria-invalid`, `role="alert"`), isyarat status non-warna (*ikon + teks*), indikator fokus keyboard (`focus-visible:ring-2`), serta dukungan penutupan modal melalui tombol `Escape`.

5. **Dokumentasi Kode Wajib (JSDoc & PHPDoc)**
   - Awali berkas sumber dengan header dokumentasi standar (`/* === ... === */` pada TypeScript di `resources/js/`) yang merangkum tanggung jawab dan layer arsitekturnya.
   - Dokumentasikan setiap komponen, fungsi, method, tipe, class, dan grup konstanta yang diekspor atau memiliki logika non-trivial menggunakan JSDoc/PHPDoc ringkas (termasuk `@param`, `@returns`, dan catatan error bila relevan).

6. **Pemrograman Defensif dan Sanitasi Data**
   - Arahkan seluruh data yang berasal dari input pengguna, penyimpanan lokal browser, maupun respons eksternal melalui validator eksplisit (`FormRequest` di backend; type guard / fungsi sanitasi di frontend) sebelum digunakan agar data korup atau tidak valid tidak menyebabkan kegagalan aplikasi.
   - Simpan token sesi dan kredensial secara aman tanpa mencetak atau membocorkannya ke media penyimpanan yang tidak semestinya maupun ke keluaran error.

7. **Kepatuhan Verification Gate**
   - Seluruh perubahan kode wajib lulus pemeriksaan statis, pemeriksaan gaya/lint kode, dan rangkaian pengujian otomatis proyek sesuai prosedur verifikasi sebelum integrasi branch.

---

## 4. Checklist Kepatuhan Arsitektur Sebelum Commit

- [ ] Dependensi antar-berkas mematuhi alur satu arah tanpa pelanggaran batas layer (tidak ada `$request->all()` mentah di controller; tidak ada `fetch()` langsung di `pages/` atau `components/`).
- [ ] Tidak ada berkas yang melampaui ambang batas modularitas (~200–250 baris) tanpa dekomposisi tanggung jawab.
- [ ] Seluruh tipe domain, DTO, parameter, dan *return type* dideklarasikan secara eksplisit tanpa tipe longgar (`any`).
- [ ] Tidak ada blok penanganan error kosong; setiap log error mengikuti format `[ModuleName.functionName]` dan tidak mengekspos token JWT, password *plaintext*, maupun kredensial.
- [ ] Tidak ada nilai konfigurasi, magic numbers, atau rahasia yang di-*hardcode* pada kode sumber, dan berkas `.env` tidak ikut ter-commit.
- [ ] Pembaruan state bersifat imutabel, dan seluruh listener, subscription, `AbortController`, maupun timer dibersihkan saat *teardown*.
- [ ] Payload eksternal dan data penyimpanan melewati sanitasi/validasi, serta kontrol mutasi memiliki proteksi *anti-double-submit*.
- [ ] Berkas sumber dan simbol yang diekspor dilengkapi header dokumentasi JSDoc/PHPDoc yang sesuai, serta koleksi `postman/` diperbarui apabila ada perubahan rute, header auth, atau payload.
- [ ] Seluruh pemeriksaan Verification Gate proyek lulus dengan nol error dan perubahan hanya dilakukan pada direktori kerja aktif serta kepemilikan berkas anggota yang sesuai.
