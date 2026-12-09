# Indeks Sprint & Pembagian Tugas Mingguan (`sprint/`)

Folder ini mengelola alur sprint mingguan **tim 2 anggota** yang diturunkan dari silabus statis mata kuliah pada [`../milestone/`](../milestone/) ([`target-per-pertemuan.md`](../milestone/target-per-pertemuan.md)) serta menunjuk direktori *snapshot* `week-XX` yang sedang aktif dikerjakan. Berbeda dengan aturan arsitektur tetap di [`../../AGENTS.md`](../../AGENTS.md) dan [`../ARCHITECTURE.md`](../ARCHITECTURE.md), isi folder ini **dinamis per pertemuan**.

---

## Status & Checklist Pertemuan

| Pertemuan / Sprint | Status | Direktori Snapshot | File Sprint | Pembagian Tugas (2 Anggota) | Fokus Singkat |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pertemuan 1** | `[x]` Selesai | `week-1/` | *(Arsip mingguan)* | — | Kickoff, Product Canvas, GitHub repo, & pembentukan peran tim. |
| **Pertemuan 2 (Sprint 01)** | `[x]` Selesai | `week-2/` | *(Arsip mingguan)* | — | Semantic HTML, CSS layout, & tampilan responsif. |
| **Pertemuan 3 (Sprint 02)** | `[x]` Selesai | `week-3/` | *(Arsip mingguan)* | — | Interaktivitas JavaScript, event handling, & manipulasi DOM. |
| **Pertemuan 4 (Sprint 03)** | `[x]` Selesai | `week-4/` | *(Arsip mingguan)* | — | REST API Fetch, JSON rendering, loading & error state. |
| **Pertemuan 5 (Sprint 04)** | `[x]` Selesai | `week-5/` | *(Arsip mingguan)* | — | Server-side web interface berbasis PHP prosedural. |
| **Pertemuan 6 (Sprint 05)** | `[x]` Selesai | `week-6/` | *(Arsip mingguan)* | — | Refactor server-side ke paradigma PHP OOP. |
| **Pertemuan 7 (Sprint 06)** | `[x]` Selesai | `week-7/` & `integrated/` | *(Arsip mingguan)* | — | Arsitektur modular MVC (Model, View, Controller). |
| **Pertemuan 9 (Sprint 07)** | `[x]` Selesai | `week-9/dr-meow-laravel/` | *(Arsip mingguan)* | — | Migrasi Laravel, skema migration, Eloquent `$fillable`, & CRUD DB. |
| **Pertemuan 10 (Sprint 08)** | `[x]` Selesai | `week-10/dr-meow-laravel/` | *(Catatan historis di `week-10/`)* | [`week-10/PEMBAGIAN-TUGAS-WEEK-10.md`](../../week-10/PEMBAGIAN-TUGAS-WEEK-10.md) | Controller standar, Routing RESTful, `FormRequest` validation (`422`), & uji Postman. |
| **Pertemuan 11 (Sprint 09)** | `[x]` Selesai | `week-11/dr-meow-laravel/` | [`sprint-pertemuan-11.md`](./sprint-pertemuan-11.md) | [`pembagian-pertemuan-11.md`](./pembagian-pertemuan-11.md) | **Build Secure API (JWT Authentication):** `POST /api/login`, guard `auth:api`, JSON `401`, & pengujian Postman/PHPUnit. |
| **Pertemuan 12 (Sprint 10)** | `[x]` Selesai | `week-12/dr-meow-laravel/` | [`sprint-pertemuan-12.md`](./sprint-pertemuan-12.md) | [`pembagian-pertemuan-12.md`](./pembagian-pertemuan-12.md) | **File Management (File Storage & File Upload):** migration `image`, upload `multipart/form-data`, validasi `required\|image\|max:2048`, `storage:link`, & tampilan gambar. |
| **Pertemuan 13 (Sprint 11)** | `[x]` Selesai | `week-13/dr-meow-laravel/` | [`sprint-pertemuan-13.md`](./sprint-pertemuan-13.md) | [`pembagian-pertemuan-13.md`](./pembagian-pertemuan-13.md) | **CORS & API Integration:** konfigurasi `config/cors.php`, konsumsi GET API, integrasi CRUD & `FormData` ke React frontend, serta autentikasi JWT `Bearer`. |

---

## Hierarki 3 Tingkat & Prosedur Transisi Snapshot

1. **Peta General ([`../milestone/`](../milestone/) — [`target-per-pertemuan.md`](../milestone/target-per-pertemuan.md)):** Sumber resmi target dan rubrik evaluasi tiap pertemuan.
2. **Sprint Per Pertemuan (`docs/sprint/sprint-pertemuan-<N>.md`):** Menurunkan target pertemuan `<N>` menjadi audit status kode terkini, peta file target di `week-<N>/dr-meow-laravel/`, skenario uji wajib, dan *quality gate*.
3. **Pembagian Anggota (`docs/sprint/pembagian-pertemuan-<N>.md`):** Memecah sprint menjadi **2 sub-sprint paralel** (*zero merge conflict* dengan kepemilikan file terpisah).

### Prosedur Pindah ke Pertemuan Berikutnya (`week-N` → `week-(N+1)`)
1. Pastikan seluruh *Verification Gate* pada [`../../AGENTS.md`](../../AGENTS.md) lulus di `week-N/dr-meow-laravel/`.
2. Ubah status Pertemuan `N` pada tabel di atas menjadi `[x] Selesai`.
3. Siapkan folder *snapshot* baru `week-(N+1)/dr-meow-laravel/` bila perkuliahan memakai struktur folder per minggu.
4. Buat pasangan `docs/sprint/sprint-pertemuan-(N+1).md` dan `docs/sprint/pembagian-pertemuan-(N+1).md`, lalu tandai `[ ] **AKTIF**` pada tabel indeks ini.

---

## Instruksi Wajib untuk AI Agent

1. **Identifikasi Pertemuan & Direktori Aktif:** Selalu baca tabel **Status & Checklist Pertemuan** di atas untuk menemukan baris **`[ ] AKTIF`** beserta direktori kerja `<active-week>/dr-meow-laravel/` terkait. Jangan menyentuh folder `week-*` lama.
2. **Baca Pasangan Dokumen Sprint Aktif:** Baca `sprint-pertemuan-<N>.md` dan `pembagian-pertemuan-<N>.md` yang sesuai sebelum merencanakan perubahan.
3. **Tanyakan Peran Anggota Sebelum Coding:** Sebelum menulis atau mengubah kode fitur, **tanyakan kepada user** sedang mengerjakan peran **Anggota 1** atau **Anggota 2** agar hanya menyentuh file milik peran tersebut.
4. **Update Status Setelah Verifikasi:** Setelah seluruh checklist terpenuhi dan lulus *Verification Gate* pada [`../../AGENTS.md`](../../AGENTS.md), perbarui checklist pada file sprint dan tabel status di dokumen ini.
