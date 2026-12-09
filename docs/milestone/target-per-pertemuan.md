## **Pertemuan 1: Course Orientation & Project Kickoff**

- _Product Canvas_ (dokumen rancangan ide, target pengguna, masalah yang diselesaikan, dan fitur utama).
- _Repository_ GitHub proyek bersama tim.
- Pembentukan tim pengembang dan pembagian peran (_developer_, UI/UX, _project/product_, _tester_).
- _(Catatan: Pada tahap ini belum ada pengerjaan coding)_.

## **Pertemuan 2: Sprint 01 – Build the PresidentKu Web Interface**

- Struktur halaman web berbasis _Semantic HTML_.
- Halaman web dengan tampilan visual dan _layout_ rapi menggunakan CSS.
- Desain antarmuka yang responsif di berbagai perangkat (desktop & mobile) tanpa _horizontal overflow_.
- Halaman web yang sudah diuji serta riwayat _commit & push_ ke GitHub.

## **Pertemuan 3: Sprint 02 – Make PresidentKu Interactive**

- Halaman web yang dinamis dan interaktif menggunakan JavaScript dan manipulasi DOM.
- Penerapan _event handling_ (seperti aksi klik pada tombol/menu atau form) yang merespons input/interaksi pengguna secara langsung.
- Kode JavaScript bebas dari error dan tidak merusak layout antarmuka yang telah dibuat.
- Riwayat _commit & push_ fitur interaktif ke repositori GitHub.

## **Pertemuan 4: Sprint 03 – Connect PresidentKu to an API**

- _Data-Driven Web Interface_: antarmuka web yang terhubung dengan REST API melalui _Fetch API_.
- Pengolahan data JSON (array of objects) untuk menampilkan data dinamis secara otomatis ke dalam struktur DOM.
- Implementasi _loading state_ (indikator tunggu saat data sedang diambil).
- Penerapan _error handling_ (penanganan pesan kesalahan jika request API gagal).
- Riwayat _commit & push_ integrasi data ke repositori GitHub.

## **Pertemuan 5: Sprint 04 – Build PresidentKu Server-Side**

- _Server-Side Web Interface_: halaman web dinamis berbasis PHP prosedural yang dijalankan pada server lokal.
- Pengolahan data di sisi server memanfaatkan variabel, struktur kontrol/kondisional (_if-else_), _looping_ (_foreach_), dan fungsi (_function_).
- Halaman web yang menghasilkan struktur output HTML dinamis dari proses PHP.
- Riwayat _commit & push_ implementasi server-side ke repositori GitHub.

## **Pertemuan 6: Sprint 05 – Build PresidentKu with OOP**

- _Object-Oriented Web Interface_: kode server-side yang distrukturkan menggunakan paradigma OOP (_Object-Oriented Programming_).
- Pembuatan _Class_ dan instansiasi _Object_ dengan _properties_ dan _methods_ untuk merepresentasikan data entitas.
- Penerapan fungsi konstruktor (`__construct`) dan enkapsulasi sederhana (_public/private data access_).
- Konten HTML dinamis yang dihasilkan dari pemanggilan _method_ pada objek PHP.
- Riwayat _commit & push_ refaktor kode OOP ke repositori GitHub.

## **Pertemuan 7: Sprint 06 – Structure PresidentKu with MVC**

- _MVC-Based Web Application_: arsitektur proyek web yang telah dipisahkan secara modular ke dalam pola MVC (_Model-View-Controller_).
- Komponen **Model** yang menangani representasi data dan logika bisnis.
- Komponen **Controller** yang menerima request pengguna dan menjembatani alur proses antara Model dan View.
- Komponen **View** yang khusus menangani presentasi dan tampilan antarmuka HTML tanpa tercampur logika data.
- Aplikasi berfungsi utuh dari _HTTP request_ hingga respon tampilan, serta riwayat _commit & push_ modular ke repositori GitHub.

## **Pertemuan 9: Sprint 07 – Build PresidentKu Data Management**

- Proyek berbasis framework Laravel yang aktif dan berhasil terkoneksi dengan database.
- Struktur tabel database yang terbentuk melalui skema _migration_.
- Implementasi _Eloquent Model_ dengan atribut `$fillable` untuk mengelola data database secara berorientasi objek.
- Fungsionalitas CRUD lengkap (_Create_, _Read_, _Update_, _Delete_) untuk manajemen data program yang tersimpan langsung di database.
- Halaman antarmuka PresidentKu yang dinamis dengan data murni bersumber dari database tanpa data _hard-code_.
- Riwayat _commit & push_ fitur _data management_ ke repositori GitHub.

## **Pertemuan 10: Sprint 08 – Controller, Routing & Validation**

- Pemisahan alur logika CRUD ke dalam **`Controller`** dengan _method_ standar (`index`, `create`, `store`, `edit`, `update`, `destroy`) untuk menerima dan memproses `Request` pengguna.
- Konfigurasi _Routing_ pada `routes/web.php` dan `routes/api.php` menggunakan HTTP Method yang sesuai (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`).
- Implementasi aturan validasi input (`$request->validate`) seperti `required` dan `max` pada proses tambah maupun ubah data untuk mencegah penyimpanan data yang tidak valid.
- Pembangunan endpoint **RESTful API** (`/api/...`) yang mengembalikan respon berformat JSON beserta _HTTP Status Code_ yang tepat (`200`, `201`, `400`, `404`, `422`, `500`).
- Pengujian seluruh _endpoint_ API (CRUD dan skenario _validation error_) menggunakan Postman atau Insomnia.
- Riwayat _commit & push_ implementasi _Controller, Routing, Validation,_ dan _REST API_ ke repositori GitHub.

## **Pertemuan 11: Sprint 09 – Build Secure PresidentKu API (JWT Authentication)**

- Pemahaman konsep dasar _authentication_, perbedaan _session_ vs _token_, serta struktur dan fungsi _JSON Web Token_ (JWT) untuk mengamankan REST API aplikasi.
- Implementasi _endpoint_ autentikasi login (`POST /api/login`) pada Laravel yang memverifikasi kredensial pengguna (_email_ & _password_), membuat JWT, dan mengembalikannya dalam format JSON (`access_token` dan `token_type: bearer`).
- Penerapan _JWT middleware_ dan _protected route_ pada _endpoint_ API aplikasi (seperti `/api/...` beserta operasi `GET`, `POST`, `PUT`, `DELETE`) agar memverifikasi token pada _header_ `Authorization: Bearer <token>`.
- Penanganan akses _protected API_ dengan perilaku yang sesuai: token valid diterima dan mengakses _resource_, sedangkan _request_ tanpa token atau dengan token tidak valid ditolak dengan status `401 Unauthorized`.
- Pengujian menyeluruh alur login dan akses _protected endpoint_ (skenario _login_ valid/gagal, _valid token_, _no token_, dan _invalid token_) menggunakan Postman atau Insomnia serta kesiapan demo autentikasi JWT.
- Riwayat _commit & push_ implementasi autentikasi JWT dan pengamanan _API_ ke repositori GitHub.

## **Pertemuan 12: Sprint 10 – File Management (File Storage & File Upload)**

- Pemahaman konsep _file upload_ dan pemisahan tanggung jawab antara **database** (menyimpan metadata dan _path_ relatif) dengan **file storage** (menyimpan file fisik pada _storage disk_ Laravel).
- Penambahan kolom `image` (`nullable`) pada tabel database melalui _migration_ serta penyesuaian pada _Eloquent Model_ agar _path_ file dapat disimpan.
- Pembuatan form input file (`multipart/form-data`), penerimaan file di `Controller` melalui `$request->file('image')`, penyimpanan file fisik ke disk `public` menggunakan `->store(..., 'public')`, dan penyimpanan _path_ file ke database.
- Penerapan aturan validasi file pada _request_ (`$request->validate`) seperti `required|image|max:2048` untuk menolak _request_ tanpa file, file selain gambar, atau file melebihi batas ukuran 2048 KB.
- Konfigurasi _symbolic link_ (`php artisan storage:link`) antara `public/storage` dan `storage/app/public`, serta penampilan gambar pada halaman (_Blade view_) menggunakan `asset('storage/' . ...)` agar dapat diakses dari browser.
- Pengujian alur _end-to-end_ fitur _file management_ (upload, validasi, penyimpanan di _storage_, pencatatan _path_ di database, hingga tampil di halaman) dengan memastikan CRUD sebelumnya tetap berjalan, serta riwayat _commit & push_ ke repositori GitHub.

## **Pertemuan 13: Sprint 11 – CORS & API Integration**

- Pemahaman konsep _Cross-Origin Resource Sharing_ (CORS), definisi _origin_ (`protocol`, `host`, dan `port`), perbedaan _same-origin_ vs _cross-origin_, serta fakta bahwa CORS adalah mekanisme keamanan _browser_ berbasis _response header_ (bukan pengganti autentikasi backend).
- Konfigurasi CORS pada backend Laravel (`config/cors.php` termasuk `allowed_origins` sesuai _origin_ frontend React/Vite) agar request lintas _origin_ dari frontend ke REST API dapat diterima dan dibaca _browser_ tanpa _CORS error_.
- Integrasi _consumption_ **GET API** dari frontend (`resources/js/`) menggunakan _Fetch API_ untuk mengambil data JSON dari _endpoint_ Laravel (`/api/...`) dan menampilkannya secara dinamis pada antarmuka pengguna tanpa data _hard-code_.
- Koneksi operasi **CRUD** lengkap (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) dari antarmuka frontend ke _endpoint_ REST API Laravel, termasuk pengiriman payload JSON (`Content-Type: application/json`), pengiriman file gambar menggunakan `FormData` (_multipart request_ tanpa menimpa _boundary_ `Content-Type` secara manual), serta penanganan _loading state_, _success response_, dan _error response_ validasi.
- Integrasi autentikasi **JWT** (`auth:api` guard) pada frontend: melakukan proses login (`POST /api/login`), menyimpan dan mengelola token, serta menyertakan _header_ `Authorization: Bearer <token>` pada setiap request ke _protected API_ (dan menangani respons `401 Unauthorized` saat token tidak tersedia atau tidak valid).
- Pengujian integrasi _end-to-end_ (GET, CREATE, UPDATE, DELETE, JWT, dan akses lintas _origin_ bebas CORS error), pemenuhan _Verification Gate_ sesuai `AGENTS.md` (`.\vendor\bin\phpunit -c phpunit.xml`, `.\vendor\bin\pint --test`, `npx tsc --noEmit`, dan `npm run build`), serta riwayat _commit & push_ ke repositori GitHub mengikuti konvensi _Conventional Commits_ dan alur _merge_ tim 2 anggota.
