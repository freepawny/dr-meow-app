# Ringkasan Konsep Demo — File Management (Sprint 10)

**Fitur:** Upload gambar pada manajemen layanan (`Service`)
**Direktori:** `week-12/dr-meow-laravel/`
**Branch:** `feat/week12-file-storage-backend` (Anggota 1)

---

## 1. Alur File Upload

```text
User pilih file
  → <input type="file"> dibungkus FormData (multipart/form-data)
  → POST /api/v1/services  (+ Authorization: Bearer <token>)
  → routes/api.php → middleware auth:api
  → ServiceRequest (validasi image: required|image|max:2048)
  → ServiceController@store
      $request->file('image')->store('services', 'public')
  → File fisik  : storage/app/public/services/<hash>.jpg
  → Database    : services.image = "services/<hash>.jpg"
  → Response    : image + image_url
  → Browser GET /storage/services/<hash>.jpg
  → public/storage (symlink) → storage/app/public/... → 200 OK
```

Empat tahap inti: **pilih file → kirim multipart → validasi & simpan → tampilkan lewat URL publik.**

Poin penting:

- Request memakai `multipart/form-data`, bukan JSON, karena membawa binary file.
- Validasi berjalan **sebelum** file disimpan; file yang ditolak `422` tidak pernah menyentuh storage.
- File sementara PHP (`/tmp/phpXXXX`) otomatis dihapus di akhir request; `store()` yang memindahkannya ke storage permanen.
- Database hanya menerima **string path**, bukan isi file.

---

## 2. Database vs File Storage

| Aspek | Database (`services.image`) | File Storage (`storage/app/public/services/`) |
| :--- | :--- | :--- |
| Menyimpan | Path/metadata (`services/abc.jpg`) | File biner gambar |
| Ukuran | Kecil (teks) | Ratusan KB – MB |
| Fungsi | Sumber kebenaran data & relasi | Tempat penyimpanan fisik |
| Akses | Via API | Via URL publik `/storage/...` |
| Backup | Dump SQL / file `.sqlite` | Copy folder / rsync / object storage |
| Git | Migration di-commit | Di-ignore (`.gitignore`) |

**Prinsip:** database menyimpan *"di mana"*, storage menyimpan *"apa"*. Gambar tidak disimpan sebagai BLOB agar database tetap ringan, cepat di-query, dan mudah di-backup maupun di-cache.

---

## 3. Tiga Fungsi Inti

### `$request->file('image')`

Mengambil objek `Illuminate\Http\UploadedFile` dari request berdasarkan nama field. Masih menunjuk file sementara, belum dipindahkan. Selalu dicek dengan `hasFile()` karena bisa bernilai `null`.

### `->store('services', 'public')`

Memindahkan file ke disk `public` (`storage/app/public`), membuat nama hash acak, dan mengembalikan path relatif `services/<hash>.jpg` yang disimpan ke kolom `image`.

- Argumen 1 = subfolder tujuan.
- Argumen 2 = nama disk di `config/filesystems.php`.
- Nama acak mencegah tabrakan nama, karakter tidak aman, dan path traversal.

### `php artisan storage:link`

Membuat symlink `public/storage → storage/app/public`. Wajib karena web server hanya melayani folder `public/`; tanpa symlink file tetap tersimpan tetapi URL `/storage/...` menghasilkan `404`.

### Pendukung

- `Storage::disk('public')->delete($path)` — menghapus file lama saat update atau file saat delete.
- Accessor `image_url` (`asset('storage/'.$image)`) — mengubah path relatif menjadi URL absolut memakai `APP_URL`.

---

## 4. Bukti Saat Demo

1. Kolom `image` di tabel `services` hanya berisi teks path.
2. File biner asli ada di `storage/app/public/services/`.
3. `ls -l public` menunjukkan `storage → ../storage/app/public`.
4. Upload file non-gambar atau > 2048 KB → `422`, dan **tidak ada file** yang masuk storage.
5. Buka `image_url` di browser → gambar tampil.

### Perintah Demo

```bash
cd "week-12/dr-meow-laravel"
php artisan migrate
php artisan db:seed --class=UserSeeder
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000

# login (user seeder: admin@drmeow.test / password123)
curl -s -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@drmeow.test","password":"password123"}'

# upload layanan + gambar
curl -X POST http://127.0.0.1:8000/api/v1/services \
  -H "Authorization: Bearer <TOKEN>" -H "Accept: application/json" \
  -F "name=Grooming Premium" -F "category=grooming" -F "price=75000" \
  -F "image=@/path/foto-kucing.jpg"

# bukti
ls -l storage/app/public/services/
curl -I http://127.0.0.1:8000/storage/services/<file>.jpg
```

---

## 5. Pertanyaan yang Sering Muncul

| Pertanyaan | Jawaban |
| :--- | :--- |
| Kenapa nama file di-hash? | Hindari tabrakan nama, karakter tidak aman, dan path traversal. Ekstensi tetap diambil dari MIME. |
| Bagaimana kalau user mengirim `.php` yang di-rename `.jpg`? | Rule `image` memeriksa isi/MIME, bukan ekstensi, sehingga ditolak `422`. |
| Kenapa `max:2048` bukan 2? | Satuan rule `max` untuk file adalah kilobyte → 2048 KB = 2 MB. |
| Kenapa tidak menyimpan gambar sebagai BLOB? | Database membengkak, query lambat, backup berat; filesystem lebih efisien dan mudah di-cache. |
| Kenapa `.env` punya `FILESYSTEM_DISK=local`? | Itu default global; controller eksplisit memakai disk `public` karena file harus dapat diakses publik. |
| Kalau upload sukses tetapi insert DB gagal? | File bisa menjadi yatim. Mitigasi lanjutan: bungkus operasi DB dengan transaction dan hapus file di blok `catch`. |
| Apa bedanya `store()` dan `storeAs()`? | `store()` memakai nama hash otomatis; `storeAs()` memakai nama yang ditentukan sendiri dan harus disanitasi. |
