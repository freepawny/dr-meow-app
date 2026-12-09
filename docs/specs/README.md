# Indeks Spesifikasi dan Kontrak Teknis (`specs/`) — DR. MEOWW Web Application

Direktori ini mengelola seluruh kontrak teknis dan spesifikasi aktif yang bersifat mandiri (*self-contained*) sebagai acuan resmi pengembangan proyek.

> **Korelasi Langsung Antar-Dokumen:** Standar arsitektur dan batasan layer proyek ditetapkan pada [`../ARCHITECTURE.md`](../ARCHITECTURE.md), sedangkan kontrak antarmuka, skema data, dan aturan validasi terpusat di direktori ini.

---

## Dokumen Spesifikasi Aktif

| Dokumen | Status | Cakupan |
| :--- | :---: | :--- |
| [03-api-and-database-contract.md](./03-api-and-database-contract.md) | Aktif | Kontrak REST API, HTTP status code, envelope JSON standar, autentikasi JWT, aturan validasi FormRequest, dan skema database relasional. |

---

## Aturan Tata Kelola dan Pengarsipan

1. **Penambahan Dokumen Spesifikasi:** Berkas spesifikasi tambahan hanya dibuat apabila proyek secara eksplisit memerlukan dokumentasi domain, produk, atau cakupan fungsional tersendiri.
2. **Pembaruan Terkendali:** Perbarui dokumen kontrak terkait di direktori ini terlebih dahulu sebelum mengubah skema, antarmuka, payload, atau aturan error agar dokumentasi dan implementasi tetap sinkron.
3. **Pengarsipan (`_archived/`):** Pindahkan dokumen spesifikasi yang sudah usang atau tergantikan ke [`./_archived/README.md`](./_archived/README.md) agar AI agent tidak memperlakukan spesifikasi lama sebagai kebutuhan aktif.
