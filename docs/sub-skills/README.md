# Direktori Sub-Skill Proyek (`sub-skills/`)

Direktori ini menyimpan seluruh sub-skill khusus proyek (baik yang disusun secara internal maupun diunduh dari sumber eksternal) yang aktivasinya diatur melalui [`../skill-caller.md`](../skill-caller.md).

---

## Struktur Standar Direktori per Sub-Skill

Setiap sub-skill wajib ditempatkan di dalam **direktorinya masing-masing dengan penamaan huruf kecil berpemisah tanda hubung (`kebab-case`)**:

```text
docs/sub-skills/
└── <skill-name>/
    ├── SKILL.md          # Wajib: instruksi utama sub-skill
    ├── scripts/          # Opsional: skrip eksekusi pendukung
    ├── resources/        # Opsional: aset atau template pendukung
    └── references/       # Opsional: dokumen referensi tambahan
```

> **Catatan Aktivasi:** Menempatkan direktori di lokasi ini tidak mengaktifkan sub-skill secara otomatis sebelum didaftarkan dan ditandai `[x]` pada [`../skill-caller.md`](../skill-caller.md).
