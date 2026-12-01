# AGENTS.md — DR. MEOWW Web Application (`dr-meow-app`)

Proyek ini adalah aplikasi **Fullstack Web DR. MEOWW** (*Cat Grooming, Daycare & Health Care Services*) berbasis **Laravel 13 (PHP 8.3, Eloquent, JWT Auth)** dan **React 19 + TypeScript 5.8 + Tailwind CSS v4 + Vite 8** di dalam `resources/js/`, dikerjakan oleh **tim 2 anggota** menggunakan struktur *snapshot* mingguan (`week-*`).

---

## Single Source of Truth (Peta Dokumentasi)

Setiap jenis aturan hanya dikelola di **satu** dokumen otoritatif agar tidak ada duplikasi antar-file:

- **Arsitektur, Batas Layer & Standar Kode Atomik:** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Template Kode *Contextless* (Backend & Frontend):** [`docs/blueprint/README.md`](./docs/blueprint/README.md)
- **Sprint Aktif, Folder `<active-week>` Aktif & Pembagian 2 Anggota:** [`docs/sprint/README.md`](./docs/sprint/README.md)
- **Kontrak REST API, HTTP Status, Envelope JSON & Skema Database:** [`docs/specs/03-api-and-database-contract.md`](./docs/specs/03-api-and-database-contract.md)
- **Silabus & Target Resmi Per Pertemuan (Statis):** [`docs/target-per-pertemuan.md`](./docs/target-per-pertemuan.md)

> **Relasi dengan `AGENTS.md` Lokal di `<active-week>/dr-meow-laravel/`:**  
> File `dr-meow-app/AGENTS.md` ini adalah **sumber otoritatif utama** protokol tim, perintah verifikasi, dan peta dokumentasi proyek. File `AGENTS.md` bawaan *Laravel Boost* di dalam `<active-week>/dr-meow-laravel/` hanya pelengkap bootstrap framework Laravel.

---

## Protokol Wajib AI Agent (Pre-Work & Post-Work)

1. **Identifikasi Sprint & Folder Kerja Aktif:** Selalu baca [`docs/sprint/README.md`](./docs/sprint/README.md) terlebih dahulu untuk mengetahui pertemuan berstatus **`[ ] AKTIF`** dan direktori `<active-week>/dr-meow-laravel/` yang sedang aktif, lalu baca pasangan `docs/sprint/sprint-pertemuan-<N>.md` dan `docs/sprint/pembagian-pertemuan-<N>.md`. **DILARANG** memodifikasi folder *snapshot* minggu lama kecuali diminta eksplisit oleh user.
2. **Abaikan Folder Arsip:** **DILARANG** membaca, mengutip, atau merujuk file di dalam `docs/specs/_archived/` (atau folder `_archived/` mana pun) kecuali user meminta secara eksplisit.
3. **Tanyakan Peran Anggota Terlebih Dahulu (Tim 2 Anggota):** Sebelum mengimplementasikan fitur pada sprint aktif, **tanyakan kepada user** peran mana yang sedang dikerjakan (**Anggota 1** atau **Anggota 2**) berdasarkan `pembagian-pertemuan-<N>.md`, dan hanya ubah file yang menjadi kepemilikan eksklusif peran tersebut agar bebas konflik *merge*.
4. **Ikuti Arsitektur & Blueprint:** Baca [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) dan cocokkan pola kode atomik dari [`docs/blueprint/README.md`](./docs/blueprint/README.md) serta kontrak teknis di [`docs/specs/03-api-and-database-contract.md`](./docs/specs/03-api-and-database-contract.md) sebelum menulis kode.
5. **Mandatory Verification Gate:** Sebelum menyatakan tugas selesai, jalankan pemeriksaan berikut dari dalam direktori aplikasi aktif (`<active-week>/dr-meow-laravel/`):
   - **Backend PHP/Laravel:** `.\vendor\bin\phpunit -c phpunit.xml` (dan `.\vendor\bin\pint --test` bila mengubah kode PHP).
   - **Frontend TypeScript/Vite:** `npx tsc --noEmit` dan `npm run build` (wajib dijalankan bila menyentuh `resources/` atau menguji route web `/` agar `public/build/manifest.json` tersedia).

---

## Catatan Penting Path Windows (`=` pada Nama Direktori)

Folder induk workspace ini mengandung karakter `=` (`-+=INFORMATIKA=+-`). Pada Windows, runner `php artisan test` dapat gagal mem-parsing argumen path XML dan menampilkan error `Could not read XML from file "D:\KULIAH\-+"`.  
**Solusi wajib:** Jalankan PHPUnit secara langsung dari folder `<active-week>/dr-meow-laravel/` menggunakan flag eksplisit:

```powershell
.\vendor\bin\phpunit -c phpunit.xml
```

---

## Perintah Kerja Utama (`<active-week>/dr-meow-laravel/`)

```powershell
# Backend (Laravel 13 / PHP 8.3)
composer install
php artisan migrate
php artisan db:seed --class=UserSeeder
php artisan serve --host=127.0.0.1 --port=8000
.\vendor\bin\phpunit -c phpunit.xml
.\vendor\bin\pint --test

# Frontend (React 19 / TypeScript 5.8 / Tailwind CSS v4 / Vite 8)
npm install
npx tsc --noEmit
npm run build
npm run dev
```

---

## Ringkasan Stack & Konvensi Git

- **Backend & Web SPA:** API Laravel menggunakan guard JWT `auth:api` (`php-open-source-saver/jwt-auth`) dengan kontrak endpoint & skema database di [`docs/specs/03-api-and-database-contract.md`](./docs/specs/03-api-and-database-contract.md). Web SPA di-mount lewat `routes/web.php` → `resources/views/app.blade.php` → `resources/js/main.tsx` (`react-router-dom`, alias `@/*` → `./resources/js/*`).
- **Branches:** `main` (rilis stabil), `dev` (integrasi), `feat/week<N>-<short-name>` (branch fitur per anggota).
- **Commits:** *Conventional Commits* (`feat(week-<N>): ...`, `fix(...)`, `test(...)`, `refactor(...)`, `docs(...)`).
- **Merge Strategy:** Gunakan *merge commit* (hindari *squash merge* lintas anggota agar riwayat kontribusi Git ke-2 anggota tetap terbaca jelas saat evaluasi).
