# Sprint Pertemuan 12 (Sprint 10): File Management (File Storage & File Upload)

- **Status:** Disiapkan (`week-12/dr-meow-laravel/` — siapkan *snapshot* baru dari `week-11/dr-meow-laravel/` saat mulai pengerjaan)
- **Sumber Peta General:** [`../target-per-pertemuan.md`](../target-per-pertemuan.md) (Pertemuan 12: Sprint 10)
- **Sumber Modul Referensi:** [`../../modul/week12.html`](../../modul/week12.html) (Pertemuan 12 — File Storage & File Upload)
- **Prasyarat Wajib:** Baca [`../../AGENTS.md`](../../AGENTS.md), [`../ARCHITECTURE.md`](../ARCHITECTURE.md), [`../blueprint/README.md`](../blueprint/README.md), dan [`../specs/03-api-and-database-contract.md`](../specs/03-api-and-database-contract.md) sebelum mengubah kode di `week-12/dr-meow-laravel/`.

---

## 1. Pemetaan Rubrik Pertemuan 12 ke Implementasi `week-12/dr-meow-laravel`

Untuk proyek **DR. MEOWW**, keempat *task* Sprint 10 dikerjakan secara **terintegrasi pada fitur manajemen layanan (`Service` / tabel `services`)** sebagai padanan langsung fitur `Program` di modul, sehingga satu alur utuh (*end-to-end*) berjalan dari form upload hingga tampilan gambar layanan.

| Target Pertemuan 12 (`target-per-pertemuan.md`) | Poin Pemahaman / Demo | Implementasi Target di `week-12/dr-meow-laravel/` |
| :--- | :--- | :--- |
| **Konsep File Upload & Database vs Storage** | Pemisahan tanggung jawab: **database** menyimpan metadata & *path* relatif (`services/abc123.jpg`); **file storage** menyimpan file fisik (`storage/app/public/services/abc123.jpg`). | `config/filesystems.php` (disk `public`), `storage/app/public/services/`, & kolom `image` pada tabel `services`. |
| **Task 01 — Add Image Field (Migration & Model)** | Penambahan kolom `image` bertipe `string()->nullable()` via migration & registrasi di `$fillable` Model. | `database/migrations/*_add_image_to_services_table.php`, `app/Models/Service.php` (`$fillable` + atribut/accessor `image_url`). |
| **Task 02 — Build File Upload (Form, Request & Storage)** | Pengiriman `multipart/form-data`, penerimaan file via `$request->file('image')`, penyimpanan ke disk `public` via `->store('services', 'public')`, dan penyimpanan *path* ke database. | `app/Http/Controllers/Api/ServiceController.php` (`store`, `update`, hapus file lama saat ganti/hapus) & form upload `FormData` di `resources/js/`. |
| **Task 03 — Add File Validation** | Validasi file sebelum disimpan (`required\|image\|max:2048` saat unggah baru; `nullable\|image\|max:2048` saat ubah) untuk menolak *request* tanpa file, non-gambar, atau > 2048 KB. | `app/Http/Requests/ServiceRequest.php` (mengembalikan `422 Unprocessable Content` sesuai envelope JSON). |
| **Task 04 — Display Uploaded Image & Storage Link** | Pembuatan *symbolic link* `public/storage` → `storage/app/public` (`php artisan storage:link`) dan penampilan gambar melalui URL publik (`asset('storage/' . $service->image)`). | `public/storage` symlink, field `image_url` di respons API `Service`, & rendering `<img>` pada UI layanan (`resources/js/pages/`). |
| **Pengujian End-to-End, Regresi CRUD & Git Tim** | Uji alur pilih file → upload → validasi → simpan storage & DB → tampil di halaman; CRUD lama & autentikasi JWT tetap berjalan. | `postman/DrMeow-Week12-FileUpload.postman_*`, `tests/Feature/ServiceFileUploadTest.php`, & branch `feat/week12-*` → merge ke `dev` / `main`. |

---

## 2. Audit Status Awal & Persiapan `week-12/dr-meow-laravel/`

Berdasarkan inspeksi terhadap kondisi akhir `week-11/dr-meow-laravel/` sebagai basis *snapshot*:

### Fondasi yang Sudah Tersedia dari Pertemuan 11
- [x] Proyek Laravel 13 + React 19 (Vite 8) dengan CRUD `services`, `customers`, `cats`, `reservations` dan autentikasi JWT (`auth:api`) sudah berjalan.
- [x] `ServiceController`, `ServiceRequest`, dan `App\Models\Service` sudah menggunakan arsitektur atomik dan envelope JSON standar (`success`, `message`, `data`, `errors`).

### Perlu Dikerjakan pada Pertemuan 12
- [ ] **Siapkan Direktori Snapshot:** Salin `week-11/dr-meow-laravel/` menjadi `week-12/dr-meow-laravel/` (tanpa mengubah folder `week-11/` lama) dan jalankan `php artisan storage:link`.
- [ ] **Database & Model (`Task 01`):** Buat migration penambahan kolom `image` (`nullable`) pada tabel `services` dan perbarui `app/Models/Service.php` (`$fillable` + `image_url`).
- [ ] **Upload & Validasi Backend (`Task 02` & `Task 03`):** Perbarui `ServiceRequest` dengan aturan validasi file (`image`, `max:2048`) dan `ServiceController` untuk memproses `$request->file('image')->store('services', 'public')` serta membersihkan file lama di `Storage::disk('public')` saat update/delete.
- [ ] **Form Upload & Tampilan Gambar (`Task 02` & `Task 04`):** Tambahkan input file (`multipart/form-data` via `FormData`) dan tampilkan gambar layanan (`image_url`) pada antarmuka React (`resources/js/`).
- [ ] **Automated QA & Koleksi Postman:** Tambahkan `tests/Feature/ServiceFileUploadTest.php` (`Storage::fake('public')` & `UploadedFile::fake()`) serta koleksi Postman `DrMeow-Week12-FileUpload` untuk demo *end-to-end*, pastikan seluruh tes lama (CRUD & JWT) tetap lulus 100%.

---

## 3. Peta Layer & File Target (`week-12/dr-meow-laravel/`)

| Layer | File Target | Peran di Sprint 10 |
| :--- | :--- | :--- |
| **Database & Model** | `database/migrations/*_add_image_to_services_table.php`, `app/Models/Service.php` | Menambah kolom `image` (`nullable`) dan mengekspos `image_url` publik dari path storage. |
| **Validation** | `app/Http/Requests/ServiceRequest.php` | Validasi file `image` (`required\|image\|max:2048` pada upload baru, `nullable\|image\|max:2048` pada update). |
| **Controller & Storage** | `app/Http/Controllers/Api/ServiceController.php`, `config/filesystems.php`, `public/storage` | Mengambil file lewat `$request->file('image')`, menyimpan ke `storage/app/public/services/`, dan mencatat path ke DB. |
| **Frontend Upload & Display** | `resources/js/services/types.ts`, `resources/js/services/api.ts`, `resources/js/services/serviceApi.ts`, `resources/js/pages/landing/_sections/Pricing/PricingCard.tsx` *(dan komponen form upload layanan)* | Mengirim request `multipart/form-data` (`FormData`) serta menampilkan gambar layanan dari `/storage/services/...`. |
| **QA & Dokumentasi Uji** | `tests/Feature/ServiceFileUploadTest.php`, `tests/Feature/MasterDataValidationTest.php`, `postman/DrMeow-Week12-FileUpload.*` | Bukti uji otomatis PHPUnit (`Storage::fake`) dan koleksi skenario demo Postman. |

---

## 4. Delapan Skenario Uji Wajib (Postman & PHPUnit)

1. **Upload Gambar Valid (`POST /api/v1/services` — `multipart/form-data`):** Menyertakan JWT valid + field layanan + file gambar valid (≤ 2048 KB, mis. JPG/PNG) → `201 Created`, respons memuat `image` (`services/...`) dan `image_url`, serta file fisik tersimpan di `storage/app/public/services/`.
2. **Validasi Gagal — Tanpa File (`required`):** Request `POST /api/v1/services` tanpa file `image` → `422 Unprocessable Content` dengan pesan error validasi pada field `image`.
3. **Validasi Gagal — Bukan Gambar (`image`):** Request mengirim file non-gambar (mis. `.pdf` / `.txt`) pada field `image` → `422 Unprocessable Content` ditolak oleh rule `image`.
4. **Validasi Gagal — Ukuran Melebihi Batas (`max:2048`):** Request mengirim file gambar berukuran > 2048 KB (mis. 3 MB) → `422 Unprocessable Content` ditolak oleh rule `max:2048`.
5. **Akses File Publik (`GET /storage/services/<filename>`):** URL `image_url` dari respons API dapat diakses browser / HTTP client melalui *symbolic link* `public/storage` → `200 OK` dan tampil di halaman UI.
6. **Update Layanan dengan / tanpa Gambar Baru (`POST` `_method=PUT` / `PUT /api/v1/services/{service}`):** Mengubah data teks tanpa mengganti file tetap mempertahankan gambar lama; mengirim file baru mengganti path di DB dan menghapus file lama di storage → `200 OK`.
7. **Hapus Layanan (`DELETE /api/v1/services/{service}`):** Record dihapus dari database dan file fisiknya dibersihkan dari disk `public` → `200 OK`.
8. **Regresi CRUD & Proteksi JWT:** Seluruh operasi CRUD resource lain (`customers`, `cats`, `reservations`) dan proteksi `401 Unauthorized` tanpa token JWT tetap berfungsi normal.

---

## 5. Checklist Sebelum Commit Pertemuan 12 (*Definition of Done*)

- [ ] Migration kolom `image` tersedia dan berhasil dijalankan (`php artisan migrate`).
- [ ] `php artisan storage:link` aktif sehingga `public/storage` terhubung ke `storage/app/public`.
- [ ] Form menerima input file (`multipart/form-data`), file divalidasi (`required|image|max:2048`), file tersimpan di storage, path tersimpan di database, dan gambar tampil di halaman.
- [ ] Seluruh pemeriksaan pada *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md) lulus 100% (`.\vendor\bin\phpunit -c phpunit.xml`, `.\vendor\bin\pint --test`, `npx tsc --noEmit`, `npm run build`).
- [ ] Ke-8 skenario uji Postman terverifikasi dan koleksi di `postman/` mutakhir.
- [ ] File hasil upload uji coba di `storage/app/public/services/` tidak ikut ter-commit ke Git (pastikan ter-ignore di `.gitignore`), `.env` tidak ter-commit, dan kontribusi kedua anggota tercatat rapi di Git.
