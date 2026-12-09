# Spesifikasi Produk, Arsitektur Informasi & Kontrak Teknis (`DR. MEOWW`)

Direktori ini berisi tiga dokumen spesifikasi terpisah berdasarkan prinsip *Separation of Concerns* sebagai acuan resmi pengembangan aplikasi web **DR. MEOWW**.

---

## Peta Dokumen

| No | Dokumen | Cakupan Utama | Batasan Tanggung Jawab |
| :--- | :--- | :--- | :--- |
| **01** | [01-prd.md](./01-prd.md) | **Product Requirements Document (*WHAT & WHY*)** — Profil bisnis multi-cabang, 5 peran pengguna dan hak akses, katalog layanan serta tarif resmi, aturan klinis dan transaksi, kebutuhan fungsional (`P0`/`P1`) beserta *acceptance criteria*, kebutuhan non-fungsional, strategi *Adapter Pattern*, dan batasan ruang lingkup. | Tidak memuat URL route, nama tabel database, daftar endpoint REST API, maupun spesifikasi layout antarmuka. |
| **02** | [02-information-architecture.md](./02-information-architecture.md) | **Information Architecture & UX Specification** — Pengelompokan *layout shell*, *design system* acuan, *sitemap* hierarkis, *user flows* utama, inventaris 18 layar (`Screen ID`, rute, aktor, prioritas), serta spesifikasi data, aksi, dan *edge states* per layar. | Tidak memuat skema SQL/migration, implementasi controller backend, maupun logika bisnis internal server. |
| **03** | [03-api-and-database-contract.md](./03-api-and-database-contract.md) | **Kontrak REST API, Skema Database & Matriks *Screen-to-API* (*HOW*)** — Standar HTTP header dan envelope JSON, pemetaan status HTTP, skema ERD relasional, aturan validasi `FormRequest` dan kolom historis, daftar endpoint publik dan terproteksi RBAC, kontrak *Adapter Pattern*, serta pemetaan setiap layar ke endpoint API. | Mengacu pada aturan bisnis di `01-prd.md` dan daftar layar di `02-information-architecture.md`. |
