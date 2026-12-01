# Pembagian Tugas Paralel (2 Anggota) — Sprint Pertemuan 12

Dokumen ini memecah [`sprint-pertemuan-12.md`](./sprint-pertemuan-12.md) menjadi **dua sub-sprint paralel** untuk tim **2 anggota** di direktori `week-12/dr-meow-laravel/` agar tidak terjadi konflik file saat *merge* Git dan kontribusi masing-masing anggota terlihat jelas.

---

## Peta Kerja Paralel (2 Anggota)

```text
Kontrak Bersama (Disepakati Sebelum Pisah Branch)
  Tabel/Model: services.image (nullable) | Disk: public (services/<hash>.<ext>)
  Field Upload: image (multipart/form-data) | Validasi: required|image|max:2048
  Respons API: { ..., "image": "services/...", "image_url": "/storage/services/..." }
          │
          ├───────────────────────────────────────────┐
          ▼                                           ▼
    Anggota 1                                   Anggota 2
  feat/week12-file-storage-backend            feat/week12-file-ui-testing
  (Migration image, Model Service,            (Frontend FormData Upload & Display,
   ServiceRequest Validation &                 Postman Collection & PHPUnit
   ServiceController Storage)                  File Upload / Regression Tests)
          │                                           │
          └─────────────────────┬─────────────────────┘
                                ▼
      Integrasi ke dev → Uji 8 Skenario & Verification Gate → Merge ke main
```

---

## Kontrak Bersama Antar Anggota

Sebelum memodifikasi file masing-masing, kedua anggota mengunci kontrak antarmuka berikut:
- **Kolom Database & Path:** Tabel `services` memiliki kolom `image` (`string`, `nullable`) yang menyimpan path relatif terhadap disk `public`, contoh: `services/abc123.jpg` (bukan binary file dan bukan path absolut OS).
- **Akses Publik Storage:** Menggunakan disk `public` (`storage/app/public/services/`) dengan *symbolic link* `php artisan storage:link` sehingga URL publik berbentuk `/storage/services/abc123.jpg`.
- **Format Request Upload:** Endpoint `POST /api/v1/services` (dan update via `POST /api/v1/services/{service}` dengan `_method=PUT`) menerima `multipart/form-data` dengan nama input file **`image`** serta header `Authorization: Bearer <token>` dan `Accept: application/json`.
- **Aturan Validasi File:**
  - Create (`POST`): `'image' => 'required|image|max:2048'`
  - Update (`PUT`/`PATCH`): `'image' => 'nullable|image|max:2048'`
- **Format Respons `Service`:** Mengikuti envelope standar [`../specs/03-api-and-database-contract.md`](../specs/03-api-and-database-contract.md) dengan tambahan atribut pada object `Service`:
  - `"image": "services/abc123.jpg"` (atau `null` bila belum ada gambar)
  - `"image_url": "http://127.0.0.1:8000/storage/services/abc123.jpg"` (atau `null` bila `image` kosong)

---

## Sub-Sprint 1: Anggota 1 — *Database Migration, Storage & Backend Upload/Validation*

- **Branch Kerja:** `feat/week12-file-storage-backend`
- **Fokus Rubrik:** Task 01 (Add Image Field), Task 02 (Controller & Storage), Task 03 (File Validation), & konfigurasi `storage:link`.

### Kepemilikan File Eksklusif (`week-12/dr-meow-laravel/`)
- `database/migrations/*_add_image_to_services_table.php`
- `app/Models/Service.php`
- `app/Http/Requests/ServiceRequest.php`
- `app/Http/Controllers/Api/ServiceController.php`
- `config/filesystems.php` *(hanya bila perlu penyesuaian konfigurasi disk `public`)*

### Checklist Tugas Anggota 1
- [ ] Siapkan ringkasan konsep untuk demo: alur *file upload* (`User → Select File → Upload → Laravel Request → Storage`), perbedaan tanggung jawab **Database vs File Storage**, serta fungsi `file()`, `store()`, dan `storage:link`.
- [ ] Buat migration `add_image_to_services_table` dengan `$table->string('image')->nullable();` dan jalankan `php artisan migrate`.
- [ ] Perbarui `app/Models/Service.php`: tambahkan `'image'` ke `$fillable` serta tambahkan accessor/appends `image_url` yang mengembalikan `asset('storage/' . $this->image)` bila `image` tidak kosong.
- [ ] Perbarui `app/Http/Requests/ServiceRequest.php` dengan aturan validasi `image` (`required|image|max:2048` saat `POST`, `nullable|image|max:2048` saat `PUT`/`PATCH`).
- [ ] Perbarui `app/Http/Controllers/Api/ServiceController.php`: terima file lewat `$request->file('image')`, simpan ke disk `public` dengan `->store('services', 'public')`, simpan path ke kolom `image`, dan hapus file lama via `Storage::disk('public')->delete(...)` saat update gambar baru atau `destroy()`.
- [ ] Jalankan `php artisan storage:link` dan pastikan `.gitignore` tidak melacak file upload lokal di `storage/app/public/services/`.
- [ ] Commit & push ke branch `feat/week12-file-storage-backend`.

---

## Sub-Sprint 2: Anggota 2 — *Frontend Upload & Display UI, Postman Suite & Automated QA*

- **Branch Kerja:** `feat/week12-file-ui-testing`
- **Fokus Rubrik:** Task 02 (Form `multipart/form-data`), Task 04 (Display Uploaded Image), pengujian 8 skenario di Postman, & suite `tests/Feature/`.

### Kepemilikan File Eksklusif (`week-12/dr-meow-laravel/`)
- `resources/js/services/types.ts`
- `resources/js/services/api.ts` & `resources/js/services/serviceApi.ts`
- `resources/js/pages/landing/_sections/Pricing/PricingCard.tsx` *(serta komponen form upload & preview gambar layanan di `resources/js/pages/`)*
- `postman/DrMeow-Week12-FileUpload.postman_collection.json` & `postman/DrMeow-Week12-FileUpload.postman_environment.json`
- `tests/Feature/ServiceFileUploadTest.php` & pembaruan `tests/Feature/MasterDataValidationTest.php`

### Checklist Tugas Anggota 2
- [ ] Perbarui tipe `Service` di `resources/js/services/types.ts` dengan properti opsional `image?: string | null` dan `image_url?: string | null`.
- [ ] Perbarui `resources/js/services/api.ts` dan `serviceApi.ts` agar mendukung pengiriman `FormData` (`multipart/form-data`) tanpa menimpa header `Content-Type` secara manual.
- [ ] Bangun / lengkapi input upload gambar (`<input type="file" accept="image/*" />`) dengan tampilan pesan error validasi (`422`) serta tampilkan gambar layanan (`<img src={service.image_url} alt={service.name} />`) pada UI halaman layanan (`PricingCard.tsx` / halaman manajemen layanan).
- [ ] Buat `tests/Feature/ServiceFileUploadTest.php` menggunakan `Storage::fake('public')` & `UploadedFile::fake()` untuk menguji skenario upload valid (`201`), tanpa file (`422`), non-gambar (`422`), ukuran > 2048 KB (`422`), update gambar, dan hapus layanan beserta file fisiknya.
- [ ] Pastikan `tests/Feature/MasterDataValidationTest.php` tetap selaras dengan aturan baru sehingga seluruh test regresi CRUD & JWT lulus 100%.
- [ ] Buat & verifikasi ke-8 skenario uji pada `postman/DrMeow-Week12-FileUpload.postman_collection.json` serta jalankan seluruh *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) (`phpunit`, `pint`, `tsc --noEmit`, `npm run build`).
- [ ] Commit & push ke branch `feat/week12-file-ui-testing`.

---

## Daftar Cek Pemahaman Bersama (Sebelum Integrasi & Demo)

Sebelum *merge* final ke `dev`/`main` dan demo di depan dosen/asisten, **kedua anggota** wajib memahami:
1. Mengapa file fisik disimpan di **storage** (`storage/app/public/services/...`), sedangkan **database** hanya menyimpan *path* relatifnya (`services/...`).
2. Peran `multipart/form-data`, `$request->file('image')`, `->store('services', 'public')`, dan aturan validasi `required|image|max:2048`.
3. Fungsi `php artisan storage:link` dan `asset('storage/' . $service->image)` agar gambar dapat diakses browser, serta penyebab umum gambar gagal tampil (path salah, disk tidak cocok, atau symlink belum dibuat).
4. Alur demo *end-to-end*: pilih file → kirim request → uji skenario valid & ditolak (`422`) → tunjukkan file fisik di storage + path di DB → tampilkan gambar di halaman tanpa merusak CRUD lama.
