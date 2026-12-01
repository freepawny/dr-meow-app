# 01 — Problem Discovery & MVP Scope (`DR. MEOWW Web`)

> **Status:** Dokumen Cakupan Produk & MVP — DR. MEOWW Web Application (Laravel 13 + JWT Auth + React 19/Tailwind v4/Vite, Tim 2 Anggota).

---

## 1. Identitas Proyek & Konteks Operasional

- **Nama Proyek:** **DR. MEOWW** (*Cat Grooming, Daycare & Health Care Services* — `@grooming.drmeoww`).
- **Konteks Operasional (Kota Malang):**
  - **Cabang Sukun:** Perumahan La Vella No. 29, Bakalankrajan, Sukun (`08787-7373-987`).
  - **Cabang Pakis:** Perumahan Kota Mandala No. A10, Kedungrejo, Pakis (`0851-1755-1514`).
  - **Jam Operasional:** `08.00 – 17.00 WIB`. Layanan grooming & antar-jemput libur hari Jumat, sedangkan layanan penitipan (*hotel/daycare*) tetap tersedia.
  - **Katalog Layanan & Bobot Kucing:** Paket *Grooming* (`grooming`), *Hotel* (`hotel`), *Clinic* (`clinic`), dan *Styling* (`styling`) dengan harga berjenjang (*tier prices*) berdasarkan ukuran/bobot kucing serta pilihan metode layanan.

### Problem Statement (Konteks Sistem Web & RESTful API)
Pengelolaan layanan dan pemesanan di DR. MEOWW menghadapi tiga kendala utama pada alur operasional berbasis web:
1. **Informasi Paket & Estimasi Biaya Tidak Terstruktur:** Katalog layanan, fitur perawatan, dan tarif berjenjang bobot kucing tersebar di chat manual sehingga calon pelanggan kesulitan membandingkan paket dan mengajukan reservasi mandiri.
2. **Data Pelanggan, Kucing & Reservasi Belum Terintegrasi Relasional:** Pencatatan data pemilik (`customers`), profil medis/temperamen kucing (`cats`), serta jadwal/status reservasi (`reservations`) perlu dikelola secara terpusat di database relasional dengan validasi input ketat.
3. **Keamanan Akses Data Operasional API:** Endpoint CRUD master data dan transaksi klinik membutuhkan autentikasi berbasis token stateless (**JWT**) agar hanya staf/admin terautentikasi yang dapat membaca atau memodifikasi data operasional.

---

## 2. Profil Aktor MVP Web (2 Aktor)

Pengembangan aplikasi web difokuskan pada **2 aktor utama** untuk tim pengembang 2 anggota:

### Aktor 1: Customer / Pet Owner (Pengunjung Web)
- **Profil:** Pemilik kucing di area Malang yang mengakses aplikasi web dari perangkat mobile maupun desktop.
- **Kebutuhan & Skenario Utama:**
  1. Menjelajahi halaman landing responsif yang memuat nilai layanan, katalog harga per kategori bobot, metode layanan (*drop-off*, *pick-up/delivery*, *house call*, dll.), galeri *before-after*, informasi cabang, dan FAQ.
  2. Mengajukan reservasi melalui modal reservasi interaktif (memilih pelanggan baru/terdaftar, mengisi data kucing, memilih paket dan jadwal, melihat estimasi total biaya, serta mengirim konfirmasi struk lewat WhatsApp).

### Aktor 2: Admin / Staf Klinik (Operator API & Dashboard Terautentikasi)
- **Profil:** Pengelola klinik DR. MEOWW yang mengakses endpoint REST API (melalui Postman/Insomnia maupun dashboard web pada integrasi lanjutan).
- **Kebutuhan & Skenario Utama:**
  1. Melakukan login (`POST /api/login`) menggunakan email dan password resmi untuk memperoleh *JSON Web Token* (`access_token`).
  2. Mengelola data master `services`, `customers`, dan `cats` serta memantau/memperbarui `reservations` (`work_status`, `paymen_status`, `total_bill`, `before_after`) melalui endpoint terproteksi middleware `auth:api`.

---

## 3. Batasan Ruang Lingkup (In-Scope vs Out-of-Scope)

| Masuk Cakupan (`In-Scope`) | Di Luar Cakupan (`Out-of-Scope`) |
| :--- | :--- |
| Landing page responsif React + Tailwind v4 & modal reservasi interaktif. | Pembayaran otomatis *payment gateway* (*midtrans/xendit*). |
| Backend Laravel 13 MVC/RESTful API v1 dengan Eloquent ORM & Migrations (`services`, `customers`, `cats`, `reservations`, `users`). | Fitur native mobile hardware (GPS background tracking, sensor accelerometer, kamera native, push notification OS). |
| Validasi input ketat via `FormRequest` (HTTP `422`) & envelope JSON seragam. | Multi-tenant SaaS lintas kota atau manajemen stok inventaris gudang. |
| Keamanan API stateless menggunakan JWT (`php-open-source-saver/jwt-auth`) + guard `auth:api` (`401`). | Integrasi WhatsApp Business API berbayar otomatis (cukup deep-link `wa.me` di sisi web). |
| Koleksi uji Postman/Insomnia & automated Feature Tests PHPUnit. | — |
