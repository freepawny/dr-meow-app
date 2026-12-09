# 02 — Information Architecture & UX Specification (`DR. MEOWW`)

> **Peran Dokumen:** Menjabarkan struktur informasi, pengelompokan halaman, alur pengguna, dan spesifikasi antarmuka berdasarkan [`01-prd.md`](./01-prd.md).

---

## 1. Prinsip Desain & *Design System* Acuan

### 1.1 Prinsip Arsitektur Informasi
1. **Berbasis Tugas (*Task-Oriented*):** Pengelompokan layar diturunkan dari alur kerja tiap aktor (*Actor → Job-to-be-Done*), bukan satu tabel data menjadi satu halaman terpisah. Data pelanggan dan kucing pada backoffice Admin digabung dalam pola *Master-Detail*, sedangkan operasional harian Groomer dipusatkan pada lembar kerja pemeriksaan klinis dan progres.
2. **Mobile-First untuk Pelanggan & Staf Lapangan:** Antarmuka `PUB-*`, `CUS-*`, `GRM-*`, dan `DRV-*` dirancang untuk layar ponsel (`360px–430px`) terlebih dahulu dengan satu kolom utama dan aksi primer yang mudah dijangkau satu tangan (*thumb zone*).
3. **Empat *Layout Shell* Berbasis Konteks Kerja:**
   - **Shell A — Public Marketing (`PUB-01`..`03`):** Navigasi atas ringkas (*NavBar*) untuk Landing Page dan kartu terpusat untuk halaman autentikasi.
   - **Shell B — Customer Portal (`CUS-*`):** *Mobile-first container* dengan *Bottom Navigation Bar* (Beranda, Pesan, Kucing Saya, Profil) di ponsel dan *Top Bar* ringkas di desktop.
   - **Shell C — Backoffice Admin & Owner (`ADM-*`, `OWN-*`):** *Responsive Sidebar* di desktop dan *Drawer/Bottom Bar* di ponsel dengan menu dinamis sesuai peran (*RBAC*), dilengkapi pemilih cabang aktif (`Sukun` / `Pakis` / `Semua Cabang` khusus Owner).
   - **Shell D — Field Staff Action Shell (`GRM-*`, `DRV-*`):** Antarmuka lapangan ringkas tanpa menu bertingkat; berfokus pada kartu antrean, *stepper* progres, dan unggah foto dari kamera ponsel.
4. **Konsistensi *Design System*:** Seluruh layar mengacu pada token visual dan komponen UI standar proyek:
   - **Token (`resources/js/index.css`):** Primary `#3ab4fe` (`primary-500`) & `#236c98` (`primary-700`), Surface `#ffffff` / `#f9fafb` (`grey-50`) / `#fff7e6` (`yellow-50`), Status (`green-500`, `red-500`, `yellow-500`, `blue-500`), Font `Quicksand` (judul) & `Nunito` (isi).
   - **Komponen Dasar (`resources/js/components/`):** `Badge`, `Button`, `CardHorizontal`, `CardVertical`, `ChoiceChip`, `List`, `ListItem`, `Modal`, `SelectField`, `SwitchField`, `TabPill`, `TextField`.

---

## 2. Sitemap Hierarkis & Pengelompokan Rute

```mermaid
flowchart TD
    Root["DR. MEOWW Web App"]

    Root --> Pub["Publik (Tanpa Login)"]
    Pub --> PUB01["PUB-01: / (Landing Page)"]
    Pub --> PUB02["PUB-02: /login (Masuk)"]
    Pub --> PUB03["PUB-03: /register (Daftar Pelanggan)"]

    PUB02 -->|Role: Customer| CusShell["Customer Portal (/portal)"]
    PUB03 -->|Auto Login| CusShell
    CusShell --> CUS01["CUS-01: /portal (Beranda & Order Aktif)"]
    CusShell --> CUS02["CUS-02: /portal/book (Buat Reservasi)"]
    CusShell --> CUS03["CUS-03: /portal/reservations/:id (Tracking, QRIS & Health Report)"]
    CusShell --> CUS04["CUS-04: /portal/cats (Profil Kucing Saya)"]
    CusShell --> CUS05["CUS-05: /portal/profile (Profil & Reminder H-1)"]

    PUB02 -->|Role: Admin / Owner| BoShell["Backoffice Shell (/dashboard)"]
    BoShell --> ADM01["ADM-01: /dashboard (Antrean Harian & Kasir)"]
    BoShell --> ADM02["ADM-02: /dashboard/services (Katalog Layanan & Foto)"]
    BoShell --> ADM03["ADM-03: /dashboard/customers (Direktori Pelanggan & Kucing)"]
    BoShell --> ADM04["ADM-04: /dashboard/cashflow (Arus Kas & Rekonsiliasi)"]
    BoShell -->|Khusus Owner| OWN01["OWN-01: /dashboard/analytics (Laporan Bisnis Owner)"]
    BoShell -->|Khusus Owner| OWN02["OWN-02: /dashboard/branches-staff (Cabang & Staf)"]

    PUB02 -->|Role: Groomer| GrmShell["Groomer Workspace (/groomer)"]
    GrmShell --> GRM01["GRM-01: /groomer (Antrean Tugas Groomer)"]
    GrmShell --> GRM02["GRM-02: /groomer/tasks/:id (Cek Suhu, Progres, Foto & Report)"]

    PUB02 -->|Role: Driver| DrvShell["Driver Workspace (/driver)"]
    DrvShell --> DRV01["DRV-01: /driver (Daftar Tugas & Rute Searah)"]
    DrvShell --> DRV02["DRV-02: /driver/tasks/:id (Detail Jemput/Antar & Serah Terima)"]
```

---

## 3. Alur Pengguna Utama (*User Flows*)

### 3.1 Alur Pelanggan (Landing → Login → Booking → Tracking → Pelunasan QRIS)
```mermaid
flowchart LR
    A["PUB-01 Landing Page"] -->|Klik Booking / Masuk| B{"Sudah punya akun?"}
    B -->|Belum| C["PUB-03 Register Pelanggan"]
    B -->|Sudah| D["PUB-02 Login"]
    C --> E["CUS-01 Beranda Portal"]
    D --> E
    E --> F{"Sudah tambah profil kucing?"}
    F -->|Belum| G["CUS-04 Tambah Kucing"]
    G --> H["CUS-02 Wizard Booking"]
    F -->|Sudah| H
    H -->|Submit Reservasi| I["CUS-03 Order Tracking"]
    I -->|Progres selesai & tagihan final terbit| J["Tampil QRIS Dinamis"]
    J -->|Pembayaran terverifikasi| K["Status Lunas + Lihat Health Report & Foto"]
```

### 3.2 Alur Groomer (Pemeriksaan Suhu Klinis → Pengerjaan → Laporan)
```mermaid
flowchart LR
    A["GRM-01 Antrean Cabang"] -->|Pilih Kucing| B["GRM-02 Input Suhu Vital"]
    B --> C{"Suhu 37.8 - 39.2 C?"}
    C -->|Tidak / Indikasi Sakit| D["Peringatan Klinis: Tandai Ditolak/Ditunda"]
    D -->|Notif ke Admin & Pelanggan| E["Admin Reschedule di ADM-01"]
    C -->|Ya Normal| F["Update Tahap: Mandi -> Kering -> Siap"]
    F --> G["Upload Foto Before-After & Isi Health Report"]
    G --> H["Tagihan Final Terbit untuk Pelunasan"]
```

### 3.3 Alur Kurir / Driver (P1 — Pengelompokan Rute Searah)
```mermaid
flowchart LR
    A["DRV-01 Tugas Cabang Hari Ini"] --> B["Lihat Kelompok Rute Searah"]
    B --> C["DRV-02 Detail Titik Jemput"]
    C --> D["Update: Menuju Lokasi -> Kucing Dijemput"]
    D --> E["Serahkan ke Cabang / Antar Pulang -> Selesai"]
```

---

## 4. Ringkasan *Screen Inventory* (18 Layar)

| Screen ID | Route | Area / Shell | Aktor | Prioritas | Peran Utama |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `PUB-01` | `/` | Publik | Publik | **P0** | Landing page marketing, simulasi tarif, info cabang, FAQ |
| `PUB-02` | `/login` | Publik | Semua 5 Role | **P0** | Autentikasi terpusat dengan redirect otomatis sesuai role |
| `PUB-03` | `/register` | Publik | Calon Pelanggan | **P0** | Pendaftaran akun pelanggan baru |
| `CUS-01` | `/portal` | Customer Shell | Customer | **P0** | Ringkasan reservasi aktif, notifikasi, akses cepat booking |
| `CUS-02` | `/portal/book` | Customer Shell | Customer | **P0** | Formulir pemesanan bertahap (Grooming / Penitipan / Cat Sitter) |
| `CUS-03` | `/portal/reservations/:id` | Customer Shell | Customer | **P0** | Pelacakan 4 tahap, rincian tagihan, bayar QRIS, Health Report |
| `CUS-04` | `/portal/cats` | Customer Shell | Customer | **P0** | Manajemen profil kucing & riwayat kesehatan/perawatan |
| `CUS-05` | `/portal/profile` | Customer Shell | Customer | **P1** | Edit kontak/alamat & toggle pengingat otomatis H-1 |
| `ADM-01` | `/dashboard` | Backoffice | Admin, Owner | **P0** | Antrean reservasi harian cabang, assign staf, reschedule, kasir |
| `ADM-02` | `/dashboard/services` | Backoffice | Admin, Owner | **P0** | Kelola katalog layanan, add-on & upload gambar lokal |
| `ADM-03` | `/dashboard/customers` | Backoffice | Admin, Owner | **P0** | Direktori pelanggan & daftar kucingnya (Master-Detail) |
| `ADM-04` | `/dashboard/cashflow` | Backoffice | Admin, Owner | **P1** | Catat pengeluaran operasional & pantau arus kas masuk/keluar |
| `OWN-01` | `/dashboard/analytics` | Backoffice | Owner | **P1** | Laporan operasional, finansial & transaksi lintas/per cabang |
| `OWN-02` | `/dashboard/branches-staff` | Backoffice | Owner | **P0** | Kelola cabang (Sukun/Pakis), kuota harian & akun staf |
| `GRM-01` | `/groomer` | Field Shell | Groomer | **P0** | Daftar antrean kucing yang ditugaskan di cabangnya |
| `GRM-02` | `/groomer/tasks/:id` | Field Shell | Groomer | **P0** | Cek suhu vital, ubah status progres, foto before-after, health report |
| `DRV-01` | `/driver` | Field Shell | Driver | **P1** | Daftar tugas antar-jemput & rekomendasi rute searah cabang |
| `DRV-02` | `/driver/tasks/:id` | Field Shell | Driver | **P1** | Detail alamat/WA pelanggan & konfirmasi serah terima |

---

## 5. Spesifikasi Detail Per Layar

### 5.1 Area Publik & Autentikasi

#### `PUB-01` — Landing Page (`/`) `[P0]`
- **Tujuan:** Halaman pengenalan brand, paket layanan, simulasi harga, lokasi cabang, dan informasi tanya-jawab bagi pengunjung non-login.
- **Data & Section Wajib:**
  - `NavBar`: logo, tautan bagian halaman, tombol **"Masuk"** (`/login`) dan **"Booking Sekarang"** (`/login` atau langsung `/portal/book` bila sesi Customer aktif).
  - `Hero`, `Features`, `Pricing` (menampilkan 2 cabang Sukun & Pakis, pengumuman libur hari Jumat kecuali Penitipan, *Add-Ons*, dan pratinjau paket Cat Sitter Lebaran [P1]), `DeliveryMethods`, `BeforeAfter`, `Branch`, `FAQ`, dan `Footer`.
- **Pola Layout:** Marketing vertical sections dalam satu kolom terpusat.
- **Edge States:** Loading skeleton pada bagian `Pricing` saat mengambil katalog publik; pesan error dengan tombol muat ulang bila permintaan gagal.

#### `PUB-02` — Halaman Masuk (`/login`) `[P0]`
- **Tujuan:** Satu pintu masuk untuk kelima peran (`Customer`, `Admin/Kasir`, `Owner`, `Groomer`, `Driver`).
- **Data & Aksi Utama:** Input `Email` & `Password`, tombol `Masuk`, tautan ke `PUB-03` (`Daftar sebagai Pelanggan`), serta keterangan bahwa akun staf dikelola oleh Owner.
- **Perilaku Pasca-Login:** Redirect otomatis ke `/portal` (Customer), `/dashboard` (Admin/Owner), `/groomer` (Groomer), atau `/driver` (Driver).
- **Pola Layout:** Centered card (`max-w-md`) menggunakan `TextField` & `Button` di atas `surface-grey`.
- **Edge States:** Error validasi per field (`422`), kredensial salah (`401`), dan status loading pada tombol submit.

#### `PUB-03` — Halaman Daftar Pelanggan (`/register`) `[P0]`
- **Tujuan:** Registrasi akun pelanggan baru sebelum membuat pemesanan.
- **Data & Aksi Utama:** Input `Nama Lengkap`, `Nomor WhatsApp`, `Email`, `Alamat Lengkap`, `Password`, `Konfirmasi Password`, serta switch opt-in `Aktifkan pengingat jadwal H-1`.
- **Pola Layout:** Single-column mobile-friendly form card (`max-w-md`) menggunakan `TextField` & `SwitchField`.
- **Edge States:** Validasi email unik dan format WhatsApp (`422`); setelah sukses mendaftar, sesi aktif dan pengguna masuk ke `CUS-01`.

---

### 5.2 Area Customer Portal (`Shell B — Mobile-First + Bottom Nav`)

#### `CUS-01` — Beranda Pelanggan (`/portal`) `[P0]`
- **Tujuan:** Memberikan ringkasan instan terhadap reservasi yang sedang berjalan dan pengingat perawatan berikutnya.
- **Data & Section Wajib:**
  - Header sapaan + ikon lonceng **Pusat Notifikasi In-App** *(P1: pengingat H-1 & retention reminder)*.
  - **Kartu Status Aktif** (menampilkan pesanan yang belum selesai beserta badge progres 4 tahap dan tautan ke `CUS-03`).
  - **Akses Cepat:** Tombol primer **"Buat Booking Baru"** (`CUS-02`) dan daftar ringkas **"Kucing Saya"** (`CUS-04`).
  - **Riwayat Terakhir:** Daftar reservasi selesai sebelumnya beserta tombol **"Booking Ulang"**.
- **Pola Layout:** Vertical mobile feed (`max-w-2xl mx-auto`), maksimum satu kartu status utama di atas lipatan layar (*above the fold*).
- **Edge States:** *Empty state* dengan CTA *"Belum ada jadwal perawatan. Daftarkan kucingmu & booking sekarang!"*

#### `CUS-02` — Wizard Pemesanan Layanan (`/portal/book`) `[P0 / P1]`
- **Tujuan:** Memandu pelanggan memesan layanan secara bertahap agar ringkas di layar ponsel.
- **Langkah Bertahap (4 Stepper):**
  1. **Cabang & Kucing:** Pilih cabang (`Sukun` / `Pakis`) dan pilih dari daftar kucing milik pelanggan (atau tombol cepat tambah kucing inline).
  2. **Layanan & Varian:** Pilih kategori (`Grooming` [P0], `Penitipan` [P1], `Cat Sitter Lebaran` [P1]). Untuk Grooming: pilih paket, varian sampo (4 opsi), kategori parfum (3 opsi), dan *Add-Ons* opsional (Advocate, Obat Cacing, Lion Cut). Untuk Penitipan/Cat Sitter: pilih tanggal check-in/out atau frekuensi visit.
  3. **Metode & Jadwal:** Pilih 1 dari 4 *Service Channels* (*Drop-off*, *On-site Waiting*, *Pick-up & Delivery*, *House Call*), pilih tanggal dan slot jam (memblokir hari Jumat untuk Grooming/Kurir serta slot yang sudah penuh), dan jarak/alamat bila memakai kurir.
  4. **Ringkasan & Konfirmasi:** Tampilkan estimasi total biaya, estimasi durasi (`>= 60 menit`), informasi bahwa pelunasan dilakukan setelah cek suhu/selesai perawatan, toggle pengingat H-1, dan tombol **"Konfirmasi Booking"**.
- **Pola Layout:** Sticky top step indicator, scrollable form body, dan sticky bottom bar berisi estimasi harga serta tombol *Lanjut / Konfirmasi*.
- **Edge States:** Peringatan visual jika tanggal yang dipilih hari Jumat atau kuota cabang penuh (`400`/`422`); arahan membuat profil kucing jika pelanggan belum memiliki data kucing.

#### `CUS-03` — Detail Order Tracking, QRIS & Health Report (`/portal/reservations/:id`) `[P0]`
- **Tujuan:** Pusat transparansi status perawatan, pelunasan tagihan, dan hasil pemeriksaan klinis satu reservasi.
- **Data & Section Wajib:**
  - **Timeline Progres 4 Tahap:** *Antre/Menunggu → Sedang Dimandikan → Pengeringan → Siap Diambil/Diantar* (atau badge khusus bila **Ditolak/Ditunda Klinis** maupun **Dijadwalkan Ulang**).
  - **Rincian Layanan & Tagihan:** Paket, add-on tambahan di lokasi (jika ada), biaya antar-jemput, serta status bayar (`Belum Lunas` / `Pending` / `Lunas`).
  - **Blok Pembayaran QRIS Dinamis:** Muncul saat tagihan final siap dibayar; menampilkan kode QRIS, nominal pasti, status verifikasi langsung, serta pemicu simulasi bayar saat memakai driver simulasi internal.
  - **Laporan Kesehatan & Foto Before-After:** Muncul setelah pemeriksaan/perawatan selesai — menampilkan suhu vital (`°C`), temperamen, kondisi kulit/bulu/telinga/kuku, catatan groomer, serta perbandingan foto *Before* & *After*.
- **Pola Layout:** Stacked status cards dengan pemisahan visual antara *Progres*, *Pembayaran*, dan *Hasil Klinis*.
- **Edge States:** Akses ditolak (`403`/`404`) bila membuka ID reservasi milik pelanggan lain.

#### `CUS-04` — Kucing Saya (`/portal/cats`) `[P0]`
- **Tujuan:** Mengelola data permanen hewan peliharaan agar tidak perlu diisi ulang pada setiap pemesanan.
- **Data & Aksi Utama:** Daftar kartu kucing (`Nama`, `Ras`, `Berat Badan`, `Usia`, `Temperamen`, `Catatan Medis/Alergi`, `Foto`), modal tambah/edit kucing, serta riwayat kunjungan dan catatan suhu terakhir tiap kucing.
- **Pola Layout:** Card grid (1 kolom di mobile, 2 kolom di tablet/desktop) menggunakan `CardHorizontal` + `Modal` tambah/edit.
- **Edge States:** Empty state dengan CTA *"Tambah Profil Kucing Pertama"*; konfirmasi sebelum hapus dan pencegahan hapus bila masih terikat reservasi aktif.

#### `CUS-05` — Profil Akun & Pengaturan Pengingat (`/portal/profile`) `[P1]`
- **Tujuan:** Mengelola kontak/alamat utama pelanggan, preferensi global pengingat H-1 (*opt-in/opt-out*), dan aksi keluar (*logout*).
- **Pola Layout:** Form profil ringkas (`TextField` + `SwitchField` untuk *Preferensi Reminder H-1*) dan tombol `Keluar` di bagian bawah.

---

### 5.3 Area Backoffice Admin & Owner (`Shell C — Responsive Sidebar + Branch Selector`)

#### `ADM-01` — Antrean Harian & Operasional Kasir (`/dashboard`) `[P0]`
- **Tujuan:** Pusat kendali harian Admin/Kasir untuk mengelola seluruh reservasi yang masuk di cabangnya.
- **Data & Section Wajib:**
  - **Summary Strip Harian:** Jumlah antrean hari ini vs batas kuota cabang (`20–30` weekdays / `40` weekend), jumlah menunggu kasir, dan status operasional cabang.
  - **Filter Bar:** Filter tanggal, status pengerjaan, status bayar, dan metode layanan (`Drop-off`, `On-site`, `Pick-up`, `House Call`).
  - **Daftar Reservasi + Slide-over Detail Drawer:** Di mobile tampil sebagai *Action Card List*; di desktop berupa tabel ringkas dengan *Detail Drawer* saat baris dipilih. Di dalam drawer, Admin dapat:
    1. Menugaskan **Groomer** dan/atau **Driver**.
    2. Menambah **Add-On** yang disepakati di lokasi (otomatis menghitung ulang `total_bill`).
    3. Melakukan **Reschedule** (ubah tanggal/slot jam) untuk kucing yang ditunda atau terlambat.
    4. Memproses **Pelunasan Kasir** (terbitkan QRIS atau konfirmasi bayar **Tunai**).
- **Edge States:** Peringatan jika kapasitas cabang hari ini mendekati/mencapai batas kuota; validasi `422` saat menjadwalkan ulang layanan Grooming ke hari Jumat.

#### `ADM-02` — Manajemen Katalog Layanan & Add-Ons (`/dashboard/services`) `[P0]`
- **Tujuan:** Mengelola layanan utama, tarif per rentang berat badan, status aktif/nonaktif, *add-ons*, serta unggah gambar layanan.
- **Pola Layout:** Tab `Layanan Utama` dan `Add-Ons`, berisi form tambah/edit (mendukung unggah gambar) dan daftar kartu layanan.

#### `ADM-03` — Direktori Pelanggan & Kucing (`/dashboard/customers`) `[P0]`
- **Tujuan:** Menyajikan data pelanggan beserta daftar kucing dan riwayat kunjungannya dalam satu layar terpadu.
- **Pola Layout (*Master-Detail*):** Pencarian nama atau nomor WhatsApp di panel atas/kiri; saat pelanggan dipilih, tampil profil lengkap dan daftar kartu kucingnya (termasuk riwayat suhu dan temperamen) di panel detail/bawah. Admin dapat menambah/mengedit data pelanggan dan kucing untuk pelanggan *walk-in*.

#### `ADM-04` — Arus Kas & Rekonsiliasi Cabang (`/dashboard/cashflow`) `[P1]`
- **Tujuan:** Mencatat pengeluaran operasional harian cabang (*kas keluar*) dan memverifikasi rekap transaksi masuk harian (QRIS vs Tunai).
- **Pola Layout:** Ringkasan saldo harian cabang, tombol *"Catat Pengeluaran"* (`Modal`), dan daftar riwayat arus kas masuk-keluar per tanggal.

#### `OWN-01` — Dasbor Analitik & Laporan Bisnis Owner (`/dashboard/analytics`) `[P1]`
- **Tujuan:** Menyajikan tiga laporan bisnis utama untuk Owner dengan filter **Cabang** (`Semua`, `Sukun`, `Pakis`) dan **Rentang Waktu** (`Harian`, `Mingguan`, `Bulanan`).
- **3 Blok Laporan Wajib:**
  1. **Laporan Operasional:** Volume kucing selesai dirawat per hari, utilisasi kapasitas cabang, dan distribusi paket/metode layanan.
  2. **Laporan Finansial:** Total arus kas masuk, arus kas keluar, dan selisih bersih (grafik tren + ringkasan periode).
  3. **Laporan Transaksi:** Pemecahan pendapatan **QRIS vs Tunai** serta pemantauan status transaksi (**Lunas**, **Pending**, **Tertunda**).
- **Pola Layout:** Deretan KPI cards di bagian atas, filter bar, dan tab laporan responsif untuk desktop maupun mobile.

#### `OWN-02` — Manajemen Cabang & Penugasan Staf (`/dashboard/branches-staff`) `[P0]`
- **Tujuan:** Mengelola konfigurasi dua cabang (`Sukun`, `Pakis`, jam operasional, kuota harian) serta mengelola akun staf (`Admin`, `Groomer`, `Driver`) beserta penempatan cabangnya.
- **Pola Layout:** Tab `Cabang` (2 kartu cabang + edit kuota/kontak) dan Tab `Staf Operasional` (daftar staf + modal tambah/ubah peran dan cabang).

---

### 5.4 Area Staf Lapangan (`Shell D — Mobile-First Action View`)

#### `GRM-01` — Antrean Tugas Groomer (`/groomer`) `[P0]`
- **Tujuan:** Menampilkan daftar kucing yang ditugaskan/antre di cabang Groomer pada hari berjalan.
- **Pola Layout:** Daftar kartu *touch-friendly* diurutkan berdasarkan jam kedatangan/prioritas, menampilkan badge **Temperamen** (penanda visual jelas untuk *Penakut* atau *Agresif*) dan tombol **"Mulai / Periksa"**.

#### `GRM-02` — Lembar Kerja Klinis & Progres Groomer (`/groomer/tasks/:id`) `[P0]`
- **Tujuan:** Satu layar fokus bagi Groomer untuk menjalankan seluruh alur kerja klinis pada satu ekor kucing.
- **3 Blok Berurutan di Layar Ponsel:**
  1. **Pemeriksaan Vital Awal (Wajib sebelum mandi):** Input `Suhu Tubuh (°C)` dengan validasi visual otomatis (`37,8°C – 39,2°C` hijau/normal; di luar rentang muncul banner peringatan merah dengan tombol **"Tunda / Tolak Klinis"**). Pilih/konfirmasi `Temperamen` & centang temuan fisik (*Kutu*, *Jamur*, *Scabies*, *Gimbal*).
  2. **Kontrol Tahapan Progres:** 4 tombol langkah besar (*Antre → Sedang Dimandikan → Pengeringan → Siap Diambil/Diantar*).
  3. **Dokumentasi & Health Check Report:** Upload foto **Before** dan **After** (mendukung kamera ponsel), serta catatan kondisi pasca-perawatan (kulit, telinga, kuku, saran jadwal perawatan berikutnya).
- **Edge States:** Status tidak dapat berpindah ke *"Sedang Dimandikan"* sebelum suhu vital normal dicatat; preview gambar lokal tampil sebelum unggah selesai.

#### `DRV-01` — Daftar Tugas & Rute Kurir (`/driver`) `[P1]`
- **Tujuan:** Menampilkan seluruh titik penjemputan, pengantaran, dan *house call* harian pada cabang kurir yang dikelompokkan berdasarkan **rute searah**.
- **Pola Layout:** Toggle filter `Semua Tugas` / `Kelompok Rute Searah`, menampilkan kelompok koridor/zona berisi kartu tugas berurutan dengan estimasi jarak dan jenis tugas (*Jemput* / *Antar Pulang* / *House Call*).

#### `DRV-02` — Detail Tugas & Serah Terima Kurir (`/driver/tasks/:id`) `[P1]`
- **Tujuan:** Layar eksekusi lapangan saat kurir menuju lokasi pelanggan.
- **Data & Aksi Utama:** Nama pelanggan & kucing, alamat lengkap, tautan langsung **"Buka di Maps"** & **"Hubungi WhatsApp"**, rincian jarak & biaya antar-jemput, serta tombol aksi satu ketukan sesuai tahap: **Menuju Lokasi → Kucing Dijemput / Tiba → Tiba di Salon → Selesai Diantar**.
