# 03 — Kontrak REST API, HTTP Status & Skema Database (`DR. MEOWW Web`)

> **Catatan Referensi:** Aturan implementasi Controller & FormRequest merujuk ke [`../ARCHITECTURE.md`](../ARCHITECTURE.md) dan [`../blueprint/README.md`](../blueprint/README.md).

---

## 1. Header Wajib & Envelope JSON Standar

### 1.1 Header HTTP
- `Accept: application/json` (wajib agar Laravel selalu merender respons JSON).
- `Content-Type: application/json` (wajib pada request `POST`, `PUT`, `PATCH` ber-body JSON).
- `Authorization: Bearer <access_token>` (wajib pada seluruh endpoint di dalam middleware `auth:api`).

### 1.2 Format Respons JSON

**Respons Resource Sukses (`200` / `201`) & Error (`400` / `401` / `404` / `422`):**
```json
{
  "success": true,
  "message": "Pesan deskriptif",
  "data": {},
  "errors": []
}
```
- Pada error validasi `422`, `success` bernilai `false`, `data` bernilai `null`, dan `errors` berisi map `{ "nama_field": ["pesan error..."] }`.
- Pada `401 Unauthorized` (tanpa token / token invalid / expired):
  `{ "success": false, "message": "Unauthorized", "data": null, "errors": [] }`.

**Respons Login JWT (`POST /api/login` — `200 OK`):**
```json
{
  "success": true,
  "message": "Login Berhasil",
  "access_token": "<jwt-token>",
  "token_type": "bearer",
  "expires_in": 3600
}
```

---

## 2. Daftar Lengkap Endpoint REST API (`routes/api.php`)

### 2.1 Endpoint Publik (Tanpa Token)
| Method | Endpoint | Controller / Action | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | `AuthController@login` | Autentikasi `email` + `password`; return JWT (`200`), kredensial salah (`401`), validasi gagal (`422`). |
| `GET` | `/api/v1/health` | `HealthController@index` | Pemeriksaan status API (`{ status: "ok" }`, `200`). |

### 2.2 Endpoint Terproteksi (`middleware('auth:api')`)
| Method | Endpoint | Controller / Action | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/me` | `AuthController@me` | Mengambil data user dari JWT aktif (`200` / `401`). |
| `POST` | `/api/v1/logout` | `AuthController@logout` | Invalidasi token JWT aktif (`200` / `401`). |
| `GET` | `/api/v1/services` | `ServiceController@index` | Daftar layanan; mendukung query `?active=true`. |
| `POST` | `/api/v1/services` | `ServiceController@store` | Tambah layanan baru (`ServiceRequest`, `201` / `422`). |
| `GET` | `/api/v1/services/{service}` | `ServiceController@show` | Detail satu layanan (`200` / `404`). |
| `PUT`/`PATCH` | `/api/v1/services/{service}` | `ServiceController@update` | Ubah data layanan (`ServiceRequest`, `200` / `404` / `422`). |
| `DELETE` | `/api/v1/services/{service}` | `ServiceController@destroy` | Hapus layanan (`200` / `404`). |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/customers` (`/{customer}`) | `CustomerController` | CRUD pelanggan (`CustomerRequest`). |
| `GET` | `/api/v1/customers/{customerId}/cats` | `CustomerController@cats` | Daftar kucing milik satu pelanggan (`200` / `404`). |
| `GET` | `/api/v1/customers/{customerId}/reservations` | `CustomerController@reservations` | Daftar reservasi milik satu pelanggan (`200` / `404`). |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/cats` (`/{cat}`) | `CatController` | CRUD data kucing (`CatRequest`). |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/reservations` (`/{reservation}`) | `ReservationController` | CRUD reservasi layanan (`ReservationRequest`). |

---

## 3. Pemetaan Kode Status HTTP

| Kode HTTP | Arti | Kondisi Pemicu di Backend | Penanganan Frontend / Klien |
| :--- | :--- | :--- | :--- |
| `200 OK` | Sukses baca/ubah/hapus/login | Query, update, delete, atau login berhasil. | Render `result.data` (atau simpan token saat login). |
| `201 Created` | Resource baru dibuat | `store()` berhasil menyimpan record baru. | Tampilkan konfirmasi sukses & perbarui state lokal. |
| `400 Bad Request` | Permintaan tidak dapat diproses | Kesalahan format parameter bisnis. | Tampilkan `result.message` tanpa *retry* otomatis. |
| `401 Unauthorized` | Belum terautentikasi | Login gagal, header `Bearer` kosong, token invalid/expired. | Hapus token sesi di klien & arahkan ke form login. |
| `404 Not Found` | Data tidak ditemukan | ID `service`/`customer`/`cat`/`reservation` tidak ada di DB. | Tampilkan pesan data tidak ditemukan. |
| `422 Unprocessable Content` | Validasi input gagal | `FormRequest::failedValidation()` atau `$request->validate()`. | Petakan `result.errors` ke masing-masing input form. |
| `500 Server Error` | Gangguan internal server | Exception tak tertangani atau kendala koneksi DB. | Tampilkan pesan gangguan ramah pengguna. |

---

## 4. Skema Database & Aturan Validasi Aktual

### 4.1 Diagram Relasi Entitas

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string email UK
        string password
    }
    CUSTOMERS {
        string customer_id PK
        string name
        string phone_number
        string email
        string schedule
        text address
        boolean preference_notification
    }
    SERVICES {
        string id PK
        string name
        string category
        string badge_label
        text description
        boolean is_popular
        integer base_price
        integer duration_minutes
        json tier_prices
        json features
        boolean is_active
    }
    CATS {
        string cat_id PK
        string customer_id FK
        string name
        float weight
        string breeds
        decimal age_years
        float vital_temperature
        string tempramen
        text medical_history
        string last_picture
    }
    RESERVATIONS {
        string reservation_id PK
        string service_id FK
        string customer_id FK
        string cat_id FK
        string service_method
        string work_status
        boolean notification_h1
        integer total_bill
        string paymen_status
        json before_after
    }

    CUSTOMERS ||--o{ CATS : "owns"
    CUSTOMERS ||--o{ RESERVATIONS : "books"
    SERVICES ||--o{ RESERVATIONS : "selected_in"
    CATS ||--o{ RESERVATIONS : "treated_in"
```

### 4.2 Ringkasan Aturan Validasi `FormRequest` (`app/Http/Requests/`)
- **`ServiceRequest`:** `name` (`required|string|max:100`), `category` (`required|in:grooming,hotel,clinic,styling`), `price` (`required|numeric|min:0` → dipetakan ke `base_price`), `duration_minutes` (`nullable|integer|min:15`), `is_active` (`boolean`), `tier_prices`/`features` (`nullable|array`).
- **`CustomerRequest`:** `name` (`required|string|max:100`), `phone` (`required|string|max:20` → dipetakan ke `phone_number`), `email` (`nullable|email|max:100`), `address` (`nullable|string|max:255`), `schedule` (`nullable|string|max:255`), `preference_notification` (`boolean`).
- **`CatRequest`:** `customer_id` (`required|exists:customers,customer_id`), `name` (`required|string|max:50`), `breed` (`nullable|string|max:50`), `age_years` (`nullable|numeric|min:0`), `weight_kg` (`nullable|numeric|min:0`), `vital_temperature` (`nullable|numeric`), `tempramen` (`nullable|string|max:50`).
- **`ReservationRequest`:** Saat `POST`: `service_id` (`required|exists:services,id`), `customer_id` (`required|exists:customers,customer_id`), `cat_id` (`required|exists:cats,cat_id`), `service_method` (`required|string`). Saat `PUT`/`PATCH`: `reservation_id`, `customer_id`, dan `cat_id` berstatus `prohibited` (tidak boleh diubah setelah dibuat), sedangkan `service_id`/`service_method`/`work_status`/`total_bill` (`integer|min:0`)/`paymen_status`/`notification_h1` bersifat opsional (`sometimes`).

### 4.3 Catatan Skema & Kolom Historis (Wajib Dipertahankan)
Agar query Eloquent, validasi `FormRequest`, dan DTO frontend tetap sinkron dengan migration aktual:
- **String Primary Key (`$incrementing = false`, `$keyType = 'string'`):** `Service::$primaryKey = 'id'`, `Customer::$primaryKey = 'customer_id'`, `Cat::$primaryKey = 'cat_id'`, dan `Reservation::$primaryKey = 'reservation_id'`.
- **Ejaan Kolom Historis Database:** `Cat` menggunakan kolom `tempramen` dan `breeds`; `Reservation` menggunakan kolom `paymen_status`. Jangan mengubah ejaan tersebut di Model/Controller/DTO tanpa migration baru.
