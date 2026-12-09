# 01 — Product Requirements Document (PRD): DR. MEOWW

> **Lingkup Rilis:** *Full-Scope* dengan pembagian prioritas **P0 (Core Operasional)** dan **P1 (Lanjutan)**

---

## 1. Ringkasan Eksekutif & Visi Produk

**DR. MEOWW** adalah layanan perawatan kucing (*cat grooming*), penitipan (*cat hotel*), dan pengasuhan rumah (*cat sitter*) dengan dua cabang aktif di Malang (**Sukun** dan **Pakis**). Operasional bisnis menghadapi lima tantangan utama yang perlu diselesaikan melalui sistem terintegrasi:

1. **Antrean & Kapasitas Tidak Terstruktur:** Sulit mengatur alokasi slot harian ketika volume mencapai 20–40 ekor per hari, terlebih durasi perawatan berbeda-beda sesuai kondisi fisik dan perilaku kucing.
2. **Rute Kurir Antar-Jemput Tidak Efisien:** Pengemudi kerap melewatkan titik jemput yang berada dalam satu koridor perjalanan searah karena belum ada pengelompokan rute berdasarkan wilayah.
3. **Kurangnya Transparansi Progres & Kondisi Klinis:** Pelanggan tidak dapat memantau tahapan perawatan kucingnya secara langsung maupun menerima laporan pemeriksaan kesehatan pasca-perawatan secara terdokumentasi.
4. **Verifikasi Pembayaran Manual:** Pencatatan pembayaran belum mendukung verifikasi digital secara langsung (*real-time*) yang terintegrasi dengan nilai tagihan aktual setelah pemeriksaan kondisi kucing.
5. **Retensi Pelanggan Belum Otomatis:** Pengingat perawatan berkala dan pengingat jadwal H-1 masih bergantung pada pengiriman manual oleh admin.

**Visi Produk:**  
Membangun aplikasi web terpadu berbasis *mobile-first* yang menghubungkan pelanggan terautentikasi, staf operasional (admin/kasir, groomer, kurir), dan pemilik bisnis dalam satu alur kerja yang transparan, aman, dan terukur per cabang.

---

## 2. Profil Brand, Multi-Cabang & Aturan Operasional

### 2.1 Identitas Brand & Cabang Resmi
- **Nama Brand:** DR. MEOWW
- **Instagram Resmi:** `@grooming.drmeoww`
- **Model Cabang:** Multi-cabang terstruktur (setiap reservasi, kuota harian, penugasan staf, rute kurir, dan laporan operasional terikat pada cabang tertentu).

| Cabang | Alamat Lengkap | WhatsApp Resmi | Fasilitas Ruang Tunggu |
| :--- | :--- | :--- | :--- |
| **Cabang Sukun** | Perumahan La Vella Nomor 29, Bakalankrajan, Sukun | `08787-7373-987` | Indoor & Outdoor |
| **Cabang Pakis** | Perumahan Kota Mandala Nomor A10, Kedungrejo, Pakis | `0851-1755-1514` | Indoor & Outdoor |

### 2.2 Jam Operasional, Hari Libur & Kapasitas Layanan
- **Jam Operasional Harian:** `08.00 – 17.00` (berlaku juga untuk jadwal operasional kurir: `08.00 – Selesai`).
- **Aturan Hari Libur Mingguan:** Layanan **Grooming** dan **Kurir Antar-Jemput libur setiap hari Jumat**. Hanya layanan **Penitipan Kucing** yang tetap buka setiap hari (Senin–Minggu).
- **Kapasitas Kerja per Cabang:**
  - Hari kerja (*weekdays*): `20 – 30` ekor per hari.
  - Akhir pekan (*weekend*): maksimal `40` ekor per hari.
- **Estimasi Durasi Pengerjaan:** Standar `60 menit` per ekor, dengan penambahan durasi dinamis apabila kucing memiliki kondisi khusus (bulu gimbal parah, kutu berat, atau temperamen agresif/galak).
- **Komposisi Tim Operasional (Acuan Kapasitas):** 1 Admin/Kasir, 3 Staf Groomer, 3 Driver/Kurir, dan 1 Pemilik Bisnis (*Owner*).

---

## 3. Aktor, Persona & Hak Akses

Aplikasi diakses terutama melalui peramban ponsel pintar (*smartphone browser*) baik oleh pelanggan (mahasiswa, ibu rumah tangga, pekerja kantoran) maupun staf operasional.

| Aktor | Status Autentikasi | Tujuan Utama (*Jobs-to-be-Done*) | Cakupan Akses Data |
| :--- | :---: | :--- | :--- |
| **Publik (Non-Pelanggan)** | Tanpa Login | Mengenal layanan, membandingkan tarif, melihat hasil perawatan, lokasi cabang, dan FAQ sebelum mendaftar. | Hanya informasi publik & katalog layanan aktif. |
| **Customer (Pelanggan)** | Wajib Login | Mengelola profil kucing, memesan layanan di cabang pilihan, memantau progres perawatan secara langsung, membaca laporan kesehatan & foto hasil, membayar tagihan QRIS, dan mengatur pengingat H-1. | Hanya data akun, kucing, reservasi, dan tagihan miliknya sendiri. |
| **Admin / Kasir** | Wajib Login | Mengelola antrean reservasi harian per cabang, memvalidasi kedatangan, menjadwalkan ulang (*reschedule*), memproses pelunasan kasir (QRIS/Tunai), serta mengelola katalog layanan & promo. | Data operasional cabang tempat ia ditugaskan. |
| **Groomer** | Wajib Login | Melihat daftar kucing yang siap ditangani di cabangnya, mencatat suhu vital & pemeriksaan awal, memperbarui tahapan pengerjaan, mengunggah foto *before-after*, serta mengisi laporan kesehatan pasca-perawatan. | Daftar tugas grooming aktif & catatan klinis pada cabangnya. |
| **Driver / Kurir** | Wajib Login | Melihat daftar tugas jemput-antar pada cabangnya, mengikuti pengelompokan rute searah, dan mengonfirmasi serah terima kucing dari/ke pelanggan. | Daftar tugas antar-jemput & informasi kontak/alamat pelanggan terkait tugasnya. |
| **Owner (Pemilik)** | Wajib Login | Memantau kalender jadwal lintas cabang, mengevaluasi performa operasional, serta meninjau laporan jumlah kucing selesai, rincian transaksi, dan arus kas masuk-keluar. | Akses penuh lintas cabang (*Sukun*, *Pakis*, dan gabungan). |

---

## 4. Katalog Layanan & Sumber Kebenaran Tarif

Seluruh paket grooming menggunakan **skema 3 rentang berat badan** (`< 2 kg`, `> 2 kg`, `> 5 kg`), **4 varian sampo**, dan **3 kategori aroma parfum**.

### 4.1 Paket Grooming Utama

| Paket Layanan | Kategori Berat Badan | Tarif | Cakupan Tahapan & Bahan Aktif |
| :--- | :--- | :---: | :--- |
| **Grooming Hair & Skin** *(Perawatan Rutin & Bulu)* | Kecil (`< 2 kg`)<br>Sedang (`> 2 kg`)<br>Besar (`> 5 kg`) | Rp 55.000<br>Rp 60.000<br>Rp 65.000 | • **Pre-Grooming:** Cek suhu tubuh, timbang BB, cek kondisi fisik, potong kuku, bersihkan telinga, urai/cukur bulu gimbal.<br>• **Grooming:** *Degreaser* premium bebas SLS/SLES (Vit E, *aloe vera*, *almond/sunflower/rice bran oil*, gliserin), mandi air hangat dengan pilihan **4 varian sampo**, *conditioner / hairmask*.<br>• **Finishing:** Pengeringan *blower*, penyisiran (*combing*), *trimming* bulu *paw* & area anus, serta **3 kategori aroma parfum**. |
| **Grooming Komplit** *(Fokus Terapi Medis)* | Kecil (`< 2 kg`)<br>Sedang (`> 2 kg`)<br>Besar (`> 5 kg`) | Rp 55.000<br>Rp 60.000<br>Rp 65.000 | Seluruh tahapan *Pre-Grooming*, *Grooming*, & *Finishing*, ditambah **Treatment Medis Khusus**:<br>• *Kutu:* Sampo berformula *fipronil* + *citronella oil*.<br>• *Jamur:* Sampo *mikonazol 2%* & *klorheksidin 2%*, cukur area berjamur (sesuai permintaan), antiseptik & salep jamur.<br>• *Scabies:* Aplikasi *lime sulfur* dilanjutkan sampo *klorheksidin*. |
| **Grooming Sensitive Skin** *(Kulit Rentan/Alergi)* | Kecil (`< 2 kg`)<br>Sedang (`> 2 kg`)<br>Besar (`> 5 kg`) | Rp 60.000<br>Rp 65.000<br>Rp 70.000 | 0% Paraben & SLS/SLES, pH seimbang, non-iritatif:<br>• Potong kuku, bersihkan telinga, *trimming* bulu *paw*, urai/cukur gimbal.<br>• *Degreaser* natural (*mild*), sampo *hypoallergenic* (*oatmeal*, susu, Vit E), *conditioner*, minim pewangi, pengeringan *low-stress* suhu hangat terkontrol. |

**Opsi Pilihan Sampo & Parfum:**
- **4 Varian Sampo (Grooming Hair & Skin):** *Botanical*, *Shinny Black*, *Whitening*, *Sensitive Skin* (dengan referensi seri bahan aktif: *Botanical series*, *Red series*, *Blue series*).
- **3 Kategori Aroma Parfum (Komplit & Hair & Skin):** *Segar*, *Manis*, *Powdery*.

### 4.2 Layanan Tambahan (*Add-Ons*)

| Layanan Tambahan | Tarif | Keterangan Perhitungan |
| :--- | :---: | :--- |
| **Obat Tetes Kutu (Advocate)** | Rp 15.000 / kg | Dihitung berdasarkan berat badan kucing. |
| **Obat Cacing** | Rp 5.000 / kg | Dihitung berdasarkan berat badan kucing. |
| **Lion Cut** | Rp 55.000 | Cukur model *lion cut* tanpa paket mandi lengkap. |
| **Lion Cut + Grooming** | Rp 100.000 | Paket gabungan cukur *lion cut* dan grooming. |

### 4.3 Penitipan Kucing (*Cat Hotel*) — Prioritas P1

| Jenis Kandang | Ukuran | Kapasitas | Tarif | Fasilitas Wajib |
| :--- | :---: | :---: | :---: | :--- |
| **Kandang Standar** | `70 × 70 cm` | 1 Kucing | Rp 30.000 / hari | Pembersihan kandang & ruangan, cuci wadah pakan/minum, ganti pasir, pakan & minum, monitoring paramedis veteriner, laporan foto/video harian. |
| **Kandang Besar** | `100 × 70 × 70 cm` | 2–3 Kucing | Rp 60.000 / hari | Sama dengan Kandang Standar; cocok untuk keluarga kecil kucing. |
| **Kandang Ekstra Besar** | `170 × 70 × 90 cm` | 5 Kucing | Rp 120.000 / hari | Sama dengan Kandang Standar; ruang luas untuk meminimalkan stres. |

### 4.4 Cat Sitter Periode Lebaran (*Home Visit*) — Prioritas P1
Fasilitas mencakup pembersihan ruangan/kandang, cuci *litterbox* & wadah makan-minum, pemberian makan/minum & ganti pasir, monitoring kondisi oleh paramedis veteriner, serta laporan foto/video harian.

| Jumlah Kucing | Tarif 1× Visit / Hari | Tarif 2× Visit / Hari |
| :--- | :---: | :---: |
| `1 – 3` kucing | Rp 35.000 / hari | Rp 65.000 / hari |
| `4 – 6` kucing | Rp 65.000 / hari | Rp 80.000 / hari |
| `7 – 8` kucing | Rp 80.000 / hari | Rp 95.000 / hari |
| `> 8` kucing | + Rp 5.000 / ekor tambahan | + Rp 10.000 / ekor tambahan |

### 4.5 Tarif Layanan Antar-Jemput Kurir

| Jarak Tempuh dari Cabang | Tarif |
| :--- | :---: |
| `1 – 4 km` | Rp 5.000 |
| `5 km` | Rp 10.000 |
| `6 – 7 km` | Rp 15.000 |
| `> 7 km` | Rp 2.500 / km |

---

## 5. Aturan Bisnis, Klinis & Transaksi

### 5.1 Metode Pemenuhan Layanan (*Service Channels*)
1. **Drop-off (Antar Mandiri):** Pelanggan mengantar kucing ke cabang pilihan lalu meninggalkannya; notifikasi dikirim saat perawatan selesai.
2. **On-site Waiting (Antar & Ditunggu):** Pelanggan mengantar kucing dan menunggu di ruang tunggu indoor/outdoor cabang selama perawatan berlangsung.
3. **Pick-up & Delivery (Antar-Jemput Toko):** Kurir cabang menjemput kucing dari alamat pelanggan dan mengantarnya kembali setelah selesai.
4. **House Call (Home Service):** Groomer mendatangi alamat pelanggan dan melakukan perawatan di rumah pelanggan.

### 5.2 Aturan Klinis & Pemeriksaan Vital
- **Ambang Suhu Tubuh Normal:** `37,8°C – 39,2°C`.
- **Aturan Penolakan/Penundaan Klinis:** Kucing dengan suhu di luar rentang normal atau terindikasi sakit saat pemeriksaan awal **wajib ditolak atau ditunda** perawatannya demi keselamatan hewan, dan diarahkan ke penjadwalan ulang.
- **Klasifikasi Temperamen Wajib:** `Normal`, `Penakut`, dan `Agresif / Galak` (memengaruhi penyesuaian durasi pengerjaan dan penanganan staf).
- **Pencatatan Kondisi Fisik & Bulu:** Meliputi indikasi kutu, jamur, scabies, bulu menggumpal (*matting*), riwayat medis/alergi, serta permintaan cukur khusus (*lion cut*).

### 5.3 Alur Transaksi, Titik Pelunasan & Pembatalan
1. **Alur Standar:** Pelanggan membuat reservasi (memilih cabang, kucing, paket + add-on opsional, tanggal/slot waktu, dan metode pemenuhan) → serah terima kucing → pemeriksaan suhu & kondisi awal → pengerjaan layanan → **pelunasan tagihan akhir** → serah terima kembali disertai laporan kesehatan.
2. **Titik Pelunasan Resmi:** Pembayaran dilakukan **setelah pemeriksaan awal / layanan selesai**, mendukung **QRIS dinamis (verifikasi langsung)** maupun **Tunai di kasir**. Kebijakan ini menjaga keamanan transaksi apabila kucing ditolak akibat suhu tidak normal atau terdapat penambahan layanan (*add-on*) di lokasi.
3. **Kebijakan Pembatalan & Keterlambatan (*Reschedule-Friendly*):** Keterlambatan atau pembatalan oleh pelanggan tidak langsung menghanguskan hak layanan, melainkan dialihkan ke slot jadwal pengganti melalui konfirmasi dengan admin cabang.
4. **Transparansi Progres (*Order Tracking*):** Setiap pesanan yang berjalan wajib menampilkan tahapan progres minimal: **Antre / Menunggu → Sedang Dimandikan → Pengeringan → Siap Diambil / Diantar** (beserta status khusus jika **Ditolak/Ditunda Klinis** atau **Dijadwalkan Ulang**).

---

## 6. Kebutuhan Fungsional & Kriteria Penerimaan (*Acceptance Criteria*)

### 6.1 Prioritas P0 — *Core Operasional*

#### [PRD-P0-01] Halaman Publik & Katalog Layanan
- **Deskripsi:** Menyajikan profil brand, keunggulan klinis, daftar paket & harga dinamis per rentang berat badan, metode layanan, galeri *before-after*, lokasi 2 cabang (Sukun & Pakis), serta FAQ bagi pengunjung non-login.
- **Kriteria Penerimaan:**
  - Pengunjung tanpa login dapat melihat seluruh katalog aktif dan simulasi harga berdasarkan berat badan.
  - Tombol aksi pemesanan mengarahkan pengunjung ke alur masuk/daftar akun pelanggan sebelum membuat reservasi.

#### [PRD-P0-02] Autentikasi & Otorisasi 5 Peran
- **Deskripsi:** Sistem mendukung registrasi untuk pelanggan baru serta login berbasis peran untuk Customer, Admin/Kasir, Owner, Groomer, dan Driver/Kurir.
- **Kriteria Penerimaan:**
  - Pelanggan dapat mendaftarkan akun baru menggunakan nama, email, kata sandi, nomor WhatsApp, dan alamat.
  - Setiap peran hanya dapat mengakses fitur dan data sesuai batas wewenangnya; percobaan akses lintas peran atau lintas cabang (untuk Admin/Groomer/Driver) ditolak secara tegas oleh sistem.

#### [PRD-P0-03] Manajemen Multi-Cabang, Katalog Layanan & Add-Ons (Admin)
- **Deskripsi:** Admin mengelola informasi cabang (jam kerja, kuota harian weekdays/weekend, hari libur Jumat untuk grooming/kurir) serta data layanan utama dan *add-on* beserta fotonya.
- **Kriteria Penerimaan:**
  - Admin dapat menambah, mengubah, mengaktifkan/menonaktifkan, dan menghapus layanan beserta foto katalog.
  - Perubahan harga atau status aktif layanan langsung tercermin pada katalog publik dan formulir reservasi pelanggan.

#### [PRD-P0-04] Portal Pelanggan: Profil Kucing & Pembuatan Reservasi
- **Deskripsi:** Pelanggan mengelola daftar kucing peliharaannya (nama, ras, usia, berat badan, temperamen, catatan alergi/medis) dan membuat reservasi baru pada cabang Sukun atau Pakis.
- **Kriteria Penerimaan:**
  - Pelanggan tidak dapat memilih hari Jumat atau tanggal di luar jam kerja untuk layanan Grooming & Antar-Jemput, serta dicegah memesan apabila kuota cabang pada hari tersebut sudah penuh.
  - Pelanggan dapat memilih layanan utama, add-on opsional, varian sampo/parfum, metode pemenuhan, serta preferensi pengingat H-1.
  - Sistem menampilkan rincian estimasi biaya dan durasi sebelum reservasi dikirim.

#### [PRD-P0-05] Manajemen Antrean Harian & Penjadwalan Ulang (Admin/Kasir)
- **Deskripsi:** Admin memantau seluruh reservasi masuk di cabangnya, memvalidasi kedatangan, memetakan tugas ke groomer/kurir, menambah *add-on* yang disepakati di lokasi, dan melakukan *reschedule*.
- **Kriteria Penerimaan:**
  - Admin dapat memfilter antrean berdasarkan tanggal dan status pengerjaan.
  - Admin dapat memindahkan jadwal reservasi ke slot baru (*reschedule*) tanpa kehilangan riwayat catatan awal.

#### [PRD-P0-06] Pemeriksaan Klinis, Eksekusi Perawatan & Health Check Report (Groomer)
- **Deskripsi:** Groomer mencatat hasil pemeriksaan awal (terutama suhu vital), mengunggah foto *before-after*, memperbarui progres 4 tahap, dan menyusun laporan kesehatan pasca-perawatan.
- **Kriteria Penerimaan:**
  - Jika suhu tubuh yang diinput di luar rentang `37,8°C – 39,2°C`, sistem otomatis memunculkan peringatan klinis dan opsi untuk menandai pesanan sebagai **Ditunda / Ditolak Klinis** sebelum mandi dimulai.
  - Setiap perubahan status progres oleh groomer langsung memperbarui tampilan pelacakan di sisi pelanggan.
  - Setelah selesai, groomer dapat melampirkan foto *before-after* serta catatan kondisi kulit/bulu/telinga/kuku yang dapat dibaca pelanggan di Portal Pelanggan.

#### [PRD-P0-07] Pelacakan Progres & Pelunasan Pembayaran QRIS / Tunai
- **Deskripsi:** Pelanggan memantau progres perawatan secara langsung dan melakukan pelunasan melalui QRIS dinamis setelah total tagihan final terbit; Admin/Kasir juga dapat mencatat pelunasan tunai di loket.
- **Kriteria Penerimaan:**
  - Pelanggan melihat indikator 4 tahap progres beserta laporan kesehatan dan foto hasil setelah selesai.
  - Sistem menerbitkan kode QRIS unik sesuai nominal akhir; setelah verifikasi pembayaran berhasil (via adapter), status tagihan berubah menjadi **Lunas** secara otomatis.

---

### 6.2 Prioritas P1 — *Lanjutan*

#### [PRD-P1-01] Operasional Kurir & Rekomendasi Rute Searah (Driver)
- **Deskripsi:** Mengelompokkan tugas antar-jemput dan *house call* harian per cabang berdasarkan kedekatan koridor/zona alamat sehingga kurir dapat mengeksekusi penjemputan secara searah tanpa terlewat.
- **Kriteria Penerimaan:**
  - Driver melihat daftar tugas harian di cabangnya yang sudah dikelompokkan/diurutkan berdasarkan zona rute searah, lengkap dengan jarak dan kontak pelanggan.
  - Driver dapat memperbarui status perjalanan (*Menuju Lokasi Penjemputan → Kucing Dijemput → Tiba di Salon → Dalam Pengantaran Pulang → Selesai*).

#### [PRD-P1-02] Pemesanan Penitipan Kucing & Cat Sitter Lebaran
- **Deskripsi:** Mendukung reservasi harian multi-hari untuk *Cat Hotel* (pemilihan ukuran kandang & jumlah kucing, tetap buka di hari Jumat) serta paket *Cat Sitter* periode Lebaran (1× atau 2× visit per hari berdasarkan jumlah kucing).
- **Kriteria Penerimaan:**
  - Perhitungan total tagihan otomatis mengalikan tarif kandang/visit dengan jumlah hari menginap serta menghitung tambahan biaya per ekor bila kucing `> 8` pada paket Cat Sitter.
  - Groomer/staf dapat mengunggah pembaruan foto/video harian selama masa penitipan.

#### [PRD-P1-03] Dasbor Analitik & Laporan Bisnis (Owner)
- **Deskripsi:** Menyediakan rekap kinerja operasional dan finansial untuk Owner dengan filter per cabang (`Sukun`, `Pakis`, atau `Semua Cabang`) dan rentang waktu (harian, mingguan, bulanan).
- **Kriteria Penerimaan:**
  - Menampilkan **Laporan Operasional** (jumlah kucing selesai dirawat per hari dan utilisasi kapasitas).
  - Menampilkan **Laporan Finansial** (arus kas masuk dari transaksi lunas & arus kas keluar operasional yang dapat dicatat oleh Admin/Owner).
  - Menampilkan **Laporan Transaksi** (pemilahan pendapatan berdasarkan metode bayar QRIS vs Tunai serta status *Lunas / Pending / Tertunda*).

#### [PRD-P1-04] Pengingat Otomatis H-1 & Saran Perawatan Berkala (*Retention Reminder*)
- **Deskripsi:** Sistem menjadwalkan pengingat otomatis 1 hari sebelum jadwal reservasi bagi pelanggan yang mengaktifkan opsi notifikasi (*opt-in*), serta menyarankan jadwal grooming berkala berikutnya setelah perawatan selesai.
- **Kriteria Penerimaan:**
  - Pelanggan dapat mengaktifkan atau menonaktifkan pengingat (*opt-in / opt-out*) per profil maupun per reservasi.
  - Sistem memicu pengiriman notifikasi terjadwal melalui *adapter* notifikasi dan mencatat riwayat pengirimannya agar tidak terkirim ganda.

---

## 7. Kebutuhan Non-Fungsional & Strategi Integrasi

### 7.1 Kebutuhan Non-Fungsional
1. **Mobile-First Responsive:** Seluruh alur pelanggan, groomer, dan kurir wajib nyaman dioperasikan satu tangan di layar ponsel pintar (`>= 360px` lebar tanpa *horizontal overflow*), dan tetap responsif di desktop untuk Admin/Owner.
2. **Keamanan & Kontrol Akses:** Autentikasi token yang aman, pembatasan akses berbasis peran (*Role-Based Access Control*) dan cabang pada setiap aksi sensitif, serta validasi ketat terhadap unggahan berkas foto.
3. **Integritas Status & Audit:** Perubahan status klinis, jadwal, dan pembayaran harus tercatat jelas waktunya agar meminimalkan sengketa operasional antara pelanggan dan kasir.

### 7.2 Strategi Integrasi Eksternal (*Adapter Pattern*)
Seluruh layanan eksternal wajib dirancang menggunakan **Adapter / Interface Pattern** agar implementasi simulasi lokal dapat diganti ke penyedia produksi tanpa mengubah alur aplikasi:

| Kemampuan | Implementasi Simulasi Internal | Target Penyedia Produksi / Sandbox |
| :--- | :--- | :--- |
| **Pembayaran QRIS Dinamis** | Generator QRIS simulasi + mekanisme konfirmasi *webhook* internal untuk menguji alur status *Pending → Lunas*. | Midtrans / Xendit QRIS Sandbox & Production Webhook. |
| **Rekomendasi Rute Kurir** | Pengelompokan rute berdasarkan zona/kecamatan & perhitungan jarak koordinat dasar (*Haversine*). | Leaflet + OSRM / Google Directions Routing Engine. |
| **Pengingat H-1 & Notifikasi** | Penjadwal internal (*scheduled job*) + pusat notifikasi dalam aplikasi (*in-app*) + log pengiriman. | WhatsApp Gateway (Fonnte / Meta WhatsApp Cloud API). |

---

## 8. Batasan & Hal di Luar Ruang Lingkup (*Explicit Non-Goals*)

Hal-hal berikut **tidak dibangun** dalam spesifikasi ini:
1. **Reservasi Tanpa Akun (*Guest Booking*):** Seluruh pemesanan pelanggan wajib melalui akun terautentikasi agar riwayat kucing, pelacakan progres, tagihan QRIS, dan laporan kesehatan terlindungi per pemilik.
2. **Pembayaran Transfer Manual dengan Unggah Bukti Struk:** Pembayaran non-tunai hanya melalui QRIS terverifikasi otomatis (ditambah opsi Tunai langsung di kasir).
3. **Aplikasi Mobile Native (iOS / Android):** Sistem difokuskan sebagai aplikasi web responsif (*mobile-first web app*).
4. **Pengadaan Domain & Server Komersial Mandiri:** Infrastruktur pengujian selama periode pengembangan berjalan di lingkungan lokal dan platform *cloud PaaS*.
