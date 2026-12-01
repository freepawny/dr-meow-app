# Blueprint Pola Kode (*Contextless*)

Folder ini berisi template struktur dan gaya penulisan kode **bebas konteks domain** (*contextless*) yang dipetakan **1-ke-1** ke setiap layer di aplikasi aktif (`week-XX/dr-meow-laravel/`). Tujuannya agar kedua anggota tim maupun AI agent menghasilkan kode Backend Laravel dan Frontend React/TypeScript dengan pola atomik yang seragam.

---

## Pemetaan 1-ke-1 Folder Aplikasi → Blueprint

### A. Backend (Laravel 13 / PHP 8.3)
| Folder Target di `dr-meow-laravel/` | File Blueprint | Fokus Pola yang Dikunci |
| :--- | :--- | :--- |
| `app/Http/Controllers/Api/` | [`controller.md`](./controller.md) | Pewaris `Controller`, method REST (`index`/`show`/`store`/`update`/`destroy`), `: JsonResponse`, `$request->validated()`, & `$this->success`/`error`. |
| `app/Http/Requests/` | [`form-request.md`](./form-request.md) | `FormRequest`, aturan terpisah `POST` vs `PUT`/`PATCH`, & `failedValidation` melempar `422` via `ApiResponse::error`. |
| `app/Models/` & `database/migrations/` | [`model-and-migration.md`](./model-and-migration.md) | String PK (`$incrementing = false`), `$fillable`, `$casts`, typed relations, `JWTSubject`, & migration reversibel. |
| `tests/Feature/` | [`feature-test.md`](./feature-test.md) | `RefreshDatabase`, helper token JWT `auth:api`, uji `200`/`201`/`401`/`404`/`422`, & `$this->withoutVite()` untuk web route. |

### B. Frontend (React 19 / TypeScript 5.8 / Tailwind CSS v4)
| Folder Target di `resources/js/` | File Blueprint | Fokus Pola yang Dikunci |
| :--- | :--- | :--- |
| `pages/` & `features/` | [`page-and-feature.md`](./page-and-feature.md) | Komposisi halaman/modal (~≤200–250 baris), delegasi hook & sub-komponen, tanpa `fetch()` langsung. |
| `components/` | [`component.md`](./component.md) | Interface props eksplisit + JSDoc, HTML semantik, ARIA web (`aria-*`, `focus-visible`), & token Tailwind + `cn()`. |
| `features/<domain>/hooks/` | [`hook.md`](./hook.md) | Custom hook dengan `AbortController` / `isMounted`, proteksi *anti-double-submit* (`isSubmitting`), & normalisasi error. |
| `services/` | [`api-service-and-types.md`](./api-service-and-types.md) | Kontrak DTO (`ApiResponse<T>`, zero `any`) & wrapper `apiRequest<T>` + injeksi header `Authorization: Bearer`. |

---

## Cara Pakai untuk AI Agent
1. Cek lokasi layer tempat file baru atau perubahan akan dibuat (misal `app/Http/Requests/` atau `resources/js/services/`).
2. Baca file blueprint yang sesuai dari tabel di atas.
3. Terapkan struktur tipe, penanganan error, standar keamanan, dan konvensi JSDoc/PHPDoc dari blueprint tersebut menggunakan nama entitas domain proyek yang aktif.
