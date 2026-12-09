# Registri Pemanggilan Sub-Skill (`skill-caller.md`) — DR. MEOWW Web Application

Dokumen ini berfungsi sebagai registri kendali terpusat bagi seluruh sub-skill proyek yang tersimpan di [`./sub-skills/`](./sub-skills/README.md). AI agent wajib memeriksa registri ini pada awal setiap sesi sebelum menjalankan pekerjaan.

---

## Sub-Skill Terdaftar

| Status | Nama Skill | Mode | Lokasi File Skill | Kondisi Pemicu |
| :---: | :--- | :---: | :--- | :--- |

*(Belum ada sub-skill yang terdaftar. Tambahkan baris baru pada tabel di atas sesuai spesifikasi kolom di bawah ini.)*

---

## Spesifikasi Kolom

| Kolom | Nilai yang Diizinkan | Deskripsi |
| :--- | :--- | :--- |
| **Status** | `[x]` atau `[ ]` | `[x]` = Aktif (wajib diproses oleh agent); `[ ]` = Nonaktif (diabaikan oleh agent). |
| **Nama Skill** | `kebab-case` | Harus sama persis dengan nama direktori di dalam `docs/sub-skills/`. |
| **Mode** | `auto` atau `offer` | `auto` = dimuat secara otomatis oleh agent setiap kali kondisi pemicu terpenuhi; `offer` = agent wajib meminta konfirmasi pengguna sebelum mengaktifkan skill. |
| **Lokasi File Skill** | `./sub-skills/<skill-name>/SKILL.md` | Tautan relatif menuju berkas instruksi utama sub-skill. |
| **Kondisi Pemicu** | Teks ringkas dan objektif | Menentukan kapan sub-skill berlaku (misalnya: *Selalu aktif pada setiap sesi pengodean*, *Saat memulai sprint baru*, atau *Sebelum commit*). |

---

## Prosedur Penambahan Sub-Skill Baru

1. Tempatkan direktori sub-skill (buatan sendiri maupun eksternal) di dalam [`./sub-skills/`](./sub-skills/README.md) dengan berkas utama `SKILL.md` (`docs/sub-skills/<skill-name>/SKILL.md`).
2. Tambahkan satu baris pada tabel **Sub-Skill Terdaftar** di atas, contoh:
   `| [x] | skill-name | offer | [SKILL.md](./sub-skills/skill-name/SKILL.md) | Saat memulai implementasi fitur baru |`
3. Untuk menonaktifkan sub-skill sementara tanpa menghapus direktorinya, ubah nilai kolom Status dari `[x]` menjadi `[ ]`.
