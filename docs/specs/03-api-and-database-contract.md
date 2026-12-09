# 03 — Kontrak REST API, HTTP Status & Skema Database (`DR. MEOWW Web`)

> **Dokumen Terkait:** Aturan produk dan prioritas fitur merujuk ke [`01-prd.md`](./01-prd.md), daftar layar merujuk ke [`02-information-architecture.md`](./02-information-architecture.md), sedangkan aturan implementasi Controller & FormRequest merujuk ke [`../ARCHITECTURE.md`](../ARCHITECTURE.md) dan [`../blueprint/README.md`](../blueprint/README.md).

---

## 1. Header Wajib & Envelope JSON Standar

### 1.1 Header HTTP
- `Accept: application/json` (wajib agar Laravel selalu merender respons JSON).
- `Content-Type: application/json` (wajib pada request `POST`, `PUT`, `PATCH` ber-body JSON; untuk unggahan berkas gunakan `multipart/form-data`).
- `Authorization: Bearer <access_token>` (wajib pada seluruh endpoint di dalam middleware `auth:api`).

### 1.2 Format Respons JSON

**Respons Resource Sukses (`200` / `201`) & Error (`400` / `401` / `403` / `404` / `422`):**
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
- Pada `403 Forbidden` (peran atau cabang pengguna tidak berwenang):
  `{ "success": false, "message": "Forbidden", "data": null, "errors": [] }`.

**Respons Login & Registrasi JWT (`POST /api/login` — `200 OK`, `POST /api/register` — `201 Created`):**
```json
{
  "success": true,
  "message": "Login Berhasil",
  "access_token": "<jwt-token>",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": 1,
    "name": "Nama Pengguna",
    "email": "user@example.com",
    "role": "customer",
    "branch_id": null,
    "customer_id": "cust-001"
  }
}
```

---

## 2. Pemetaan Kode Status HTTP

| Kode HTTP | Arti | Kondisi Pemicu di Backend | Penanganan Frontend / Klien |
| :--- | :--- | :--- | :--- |
| `200 OK` | Sukses baca/ubah/hapus/login | Query, update, delete, atau login berhasil. | Render `result.data` (atau simpan token saat login). |
| `201 Created` | Resource baru dibuat | `store()` atau registrasi berhasil menyimpan record baru. | Tampilkan konfirmasi sukses & perbarui state lokal. |
| `400 Bad Request` | Permintaan tidak dapat diproses | Kesalahan parameter atau pelanggaran aturan bisnis (misal hari libur Jumat / kuota penuh). | Tampilkan `result.message` tanpa *retry* otomatis. |
| `401 Unauthorized` | Belum terautentikasi | Login gagal, header `Bearer` kosong, token invalid/expired. | Hapus token sesi di klien & arahkan ke `/login`. |
| `403 Forbidden` | Dilarang oleh RBAC / cabang | Peran atau cabang pengguna tidak berwenang mengakses resource. | Tampilkan pesan akses ditolak tanpa *retry*. |
| `404 Not Found` | Data tidak ditemukan | ID resource tidak ada di database. | Tampilkan pesan data tidak ditemukan. |
| `422 Unprocessable Content` | Validasi input gagal | `FormRequest::failedValidation()` atau `$request->validate()`. | Petakan `result.errors` ke masing-masing input form. |
| `500 Server Error` | Gangguan internal server | Exception tak tertangani atau kendala koneksi DB. | Tampilkan pesan gangguan ramah pengguna. |

---

## 3. Skema Database & Aturan Validasi

### 3.1 Diagram Relasi Entitas Inti & Operasional

```mermaid
erDiagram
    BRANCHES {
        string branch_id PK
        string name
        string code
        text address
        string whatsapp_number
        string open_time
        string close_time
        integer weekday_quota
        integer weekend_quota
        json closed_days_grooming
        boolean is_active
    }
    USERS {
        bigint id PK
        string name
        string email UK
        string password
        string role
        string branch_id FK
        string customer_id FK
        boolean is_active
    }
    CUSTOMERS {
        string customer_id PK
        bigint user_id FK
        string name
        string phone_number
        string email
        string schedule
        text address
        string zone_district
        decimal latitude
        decimal longitude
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
        string image
    }
    SERVICE_ADDONS {
        string addon_id PK
        string name
        string pricing_unit
        integer price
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
        string branch_id FK
        string service_id FK
        string customer_id FK
        string cat_id FK
        bigint groomer_id FK
        bigint driver_id FK
        datetime scheduled_at
        datetime checkout_at
        integer cat_count
        string service_method
        string shampoo_variant
        string perfume_category
        integer distance_km
        integer delivery_fee
        string work_status
        boolean notification_h1
        integer total_bill
        string paymen_status
        json before_after
    }
    RESERVATION_ADDONS {
        bigint id PK
        string reservation_id FK
        string addon_id FK
        integer quantity_or_kg
        integer subtotal
    }
    HEALTH_REPORTS {
        string report_id PK
        string reservation_id FK
        float vital_temperature
        boolean is_temperature_normal
        string temperament_observed
        json clinical_findings
        text groomer_notes
        date next_recommended_date
    }
    PAYMENTS {
        string payment_id PK
        string reservation_id FK
        string method
        string provider_driver
        string external_reference
        text qris_payload
        integer amount
        string status
        datetime paid_at
    }
    PICKUP_ROUTES {
        string route_id PK
        string branch_id FK
        bigint driver_id FK
        date route_date
        string corridor_zone
        json stop_sequence
        string status
    }
    CASHFLOW_ENTRIES {
        string entry_id PK
        string branch_id FK
        string payment_id FK
        string type
        string category
        integer amount
        text description
        bigint recorded_by FK
        date entry_date
    }
    NOTIFICATIONS {
        string notification_id PK
        bigint user_id FK
        string reservation_id FK
        string type
        string channel_driver
        string title
        text body
        boolean is_read
        datetime sent_at
    }

    BRANCHES ||--o{ USERS : "employs"
    USERS ||--o| CUSTOMERS : "linked_account"
    CUSTOMERS ||--o{ CATS : "owns"
    CUSTOMERS ||--o{ RESERVATIONS : "books"
    SERVICES ||--o{ RESERVATIONS : "selected_in"
    CATS ||--o{ RESERVATIONS : "treated_in"
    BRANCHES ||--o{ RESERVATIONS : "hosts"
    RESERVATIONS ||--o{ RESERVATION_ADDONS : "includes"
    SERVICE_ADDONS ||--o{ RESERVATION_ADDONS : "referenced_in"
    RESERVATIONS ||--o| HEALTH_REPORTS : "documented_by"
    RESERVATIONS ||--o{ PAYMENTS : "settled_by"
    BRANCHES ||--o{ PICKUP_ROUTES : "schedules"
    BRANCHES ||--o{ CASHFLOW_ENTRIES : "records"
    USERS ||--o{ NOTIFICATIONS : "receives"
```

### 3.2 Ketentuan Skema, Primary Key & Kolom Historis
- **String Primary Key (`$incrementing = false`, `$keyType = 'string'`):** `Service::$primaryKey = 'id'`, `Customer::$primaryKey = 'customer_id'`, `Cat::$primaryKey = 'cat_id'`, dan `Reservation::$primaryKey = 'reservation_id'`.
- **Ejaan Kolom Historis Database:** `Cat` menggunakan kolom `tempramen` dan `breeds`; `Reservation` menggunakan kolom `paymen_status`. Seluruh Model, Controller, FormRequest, dan DTO frontend wajib menjaga ejaan kolom tersebut.
- **Aturan Model & Enum:**
  - `users.role`: `customer`, `admin`, `owner`, `groomer`, `driver`; `users.branch_id` wajib terisi untuk `admin`, `groomer`, `driver`, dan bernilai `null` untuk `customer` dan `owner`.
  - `services.category`: `grooming`, `hotel`, `catsitter`, `clinic`, `styling`.
  - `reservations.work_status`: `Pending`, `Confirmed`, `DriverOnTheWay`, `PickedUp`, `Waiting`, `RejectedClinical`, `Rescheduled`, `Bathing`, `Drying`, `Ready`, `Delivering`, `Completed`.

### 3.3 Ringkasan Aturan Validasi `FormRequest` (`app/Http/Requests/`)
- **`ServiceRequest`:** `name` (`required|string|max:100`), `category` (`required|in:grooming,hotel,catsitter,clinic,styling`), `price` (`required|numeric|min:0` → dipetakan ke `base_price`), `duration_minutes` (`nullable|integer|min:15`), `is_active` (`boolean`), `tier_prices`/`features` (`nullable|array`), `image` (`required|image|max:2048` saat `POST`; `nullable|image|max:2048` saat `PUT`/`PATCH`).
- **`CustomerRequest`:** `name` (`required|string|max:100`), `phone` (`required|string|max:20` → dipetakan ke `phone_number`), `email` (`nullable|email|max:100`), `address` (`nullable|string|max:255`), `schedule` (`nullable|string|max:255`), `preference_notification` (`boolean`).
- **`CatRequest`:** `customer_id` (`required|exists:customers,customer_id`), `name` (`required|string|max:50`), `breed` (`nullable|string|max:50`), `age_years` (`nullable|numeric|min:0`), `weight_kg` (`nullable|numeric|min:0`), `vital_temperature` (`nullable|numeric`), `tempramen` (`nullable|string|max:50`).
- **`ReservationRequest`:** Saat `POST`: `branch_id` (`required|exists:branches,branch_id`), `service_id` (`required|exists:services,id`), `customer_id` (`required|exists:customers,customer_id`), `cat_id` (`required|exists:cats,cat_id`), `service_method` (`required|string`), `scheduled_at` (`required|date`). Saat `PUT`/`PATCH`: `reservation_id`, `customer_id`, dan `cat_id` berstatus `prohibited` (tidak boleh diubah setelah dibuat), sedangkan `service_id`/`service_method`/`work_status`/`total_bill` (`integer|min:0`)/`paymen_status`/`notification_h1` bersifat opsional (`sometimes`).

---

## 4. Daftar Endpoint REST API (`routes/api.php`)

### 4.1 Endpoint Publik (Tanpa Token)
| Method | Endpoint | Prioritas | Controller / Keterangan |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/login` | **P0** | `AuthController@login` — Autentikasi `email` + `password`; mengembalikan JWT + objek `user` (`role`, `branch_id`, `customer_id`). |
| `POST` | `/api/register` | **P0** | `AuthController@register` — Registrasi akun pelanggan baru (`role=customer`), membuat record `users` + `customers`, dan mengembalikan JWT. |
| `GET` | `/api/v1/health` | **P0** | `HealthController@index` — Pemeriksaan status API (`{ status: "ok" }`, `200`). |
| `GET` | `/api/v1/public/branches` | **P0** | Daftar cabang aktif (`Sukun`, `Pakis`), alamat, WhatsApp, jam buka, dan aturan hari libur Jumat. |
| `GET` | `/api/v1/public/services` | **P0** | Daftar katalog layanan aktif beserta tarif tier dan gambar publik. |
| `GET` | `/api/v1/public/addons` | **P0** | Daftar layanan tambahan (*add-on*) aktif. |

### 4.2 Endpoint Terproteksi (`middleware('auth:api')` + RBAC)

| Endpoint | Method | Role Diizinkan | Prioritas | Keterangan |
| :--- | :--- | :--- | :---: | :--- |
| `/api/v1/me` | `GET` / `PATCH` | Semua 5 Role | **P0 / P1** | `AuthController@me` — Baca profil aktif serta ubah kontak/alamat dan toggle `preference_notification` (P1). |
| `/api/v1/logout` | `POST` | Semua 5 Role | **P0** | `AuthController@logout` — Invalidasi token JWT aktif. |
| `/api/v1/branches/{branchId}/availability` | `GET` | `customer`, `admin`, `owner` | **P0** | Cek kuota terpakai vs batas harian (`20-30`/`40`) serta validasi libur hari Jumat (`?date=&category=`). |
| `/api/v1/portal/reservations` (`/{id}`) | `GET` / `POST` | `customer` | **P0 / P1** | Pelanggan membaca riwayat/detail dan membuat reservasi miliknya sendiri (P0 Grooming; P1 Penitipan & Cat Sitter). |
| `/api/v1/portal/cats` (`/{catId}`) | `GET`/`POST`/`PUT`/`DELETE` | `customer` | **P0** | Pelanggan mengelola daftar kucing miliknya sendiri (terisolasi dari pelanggan lain). |
| `/api/v1/reservations/{id}/payment/qris` | `POST` | `customer`, `admin` | **P0** | Menerbitkan payload QRIS dinamis melalui `PaymentGatewayInterface` sesuai `total_bill` final. |
| `/api/v1/payments/webhook/{driver}` | `POST` | Signed Webhook / `customer` (mode `mock`) | **P0** | Verifikasi pelunasan QRIS otomatis; mengubah `payments.status` dan `reservations.paymen_status` menjadi `Paid`. |
| `/api/v1/reservations/{id}/payment/cash` | `POST` | `admin`, `owner` | **P0** | Mencatat pelunasan tunai di kasir cabang dan mencatat entri kas masuk. |
| `/api/v1/services` (`/{service}`) | `GET`/`POST`/`PUT`/`PATCH`/`DELETE` | `admin`, `owner` *(GET juga `customer`)* | **P0** | `ServiceController` — CRUD layanan utama (`?active=true`) beserta unggah gambar (`multipart/form-data`). |
| `/api/v1/addons` (`/{addon}`) | `GET`/`POST`/`PUT`/`DELETE` | `admin`, `owner` | **P0** | CRUD layanan tambahan (*add-ons*). |
| `/api/v1/customers` (`/{customer}`) | `GET`/`POST`/`PUT`/`DELETE` | `admin`, `owner` | **P0** | `CustomerController` — CRUD data pelanggan cabang dan layanan *walk-in*. |
| `/api/v1/customers/{customerId}/cats` | `GET` | `admin`, `owner` | **P0** | `CustomerController@cats` — Daftar kucing milik satu pelanggan. |
| `/api/v1/customers/{customerId}/reservations` | `GET` | `admin`, `owner` | **P0** | `CustomerController@reservations` — Daftar reservasi milik satu pelanggan. |
| `/api/v1/cats` (`/{cat}`) | `GET`/`POST`/`PUT`/`DELETE` | `admin`, `owner` | **P0** | `CatController` — CRUD data kucing di backoffice. |
| `/api/v1/reservations` (`/{reservation}`) | `GET`/`POST`/`PUT`/`PATCH`/`DELETE` | `admin`, `owner` | **P0** | `ReservationController` — Daftar & CRUD reservasi cabang (`?branch_id=&date=&status=`). |
| `/api/v1/reservations/{id}/assign` | `PATCH` | `admin`, `owner` | **P0** | Menetapkan `groomer_id` dan/atau `driver_id` pada cabang terkait. |
| `/api/v1/reservations/{id}/reschedule` | `PATCH` | `admin`, `owner` | **P0** | Penjadwalan ulang slot tanggal/jam dengan validasi kuota cabang dan hari libur. |
| `/api/v1/reservations/{id}/addons` | `POST` | `admin`, `groomer` | **P0** | Menambah *add-on* yang disepakati di lokasi dan menghitung ulang `total_bill`. |
| `/api/v1/groomer/tasks` (`/{id}`) | `GET` | `groomer`, `admin` | **P0** | Daftar tugas grooming hari berjalan pada cabang groomer. |
| `/api/v1/groomer/tasks/{id}/health-check` | `POST` | `groomer` | **P0** | Input suhu vital (`37.8–39.2°C`), temperamen, temuan klinis, serta penandaan tolak/tunda klinis otomatis bila suhu abnormal. |
| `/api/v1/groomer/tasks/{id}/status` | `PATCH` | `groomer` | **P0 / P1** | Update tahapan progres (`Waiting → Bathing → Drying → Ready`, serta foto harian penitipan pada P1). |
| `/api/v1/groomer/tasks/{id}/before-after` | `POST` | `groomer` | **P0** | Unggah foto `before` & `after` (`multipart/form-data`), catatan laporan akhir, dan saran jadwal berikutnya. |
| `/api/v1/branches` (`/{id}`) & `/api/v1/staff` (`/{id}`) | CRUD | `owner` | **P0** | Pengelolaan cabang (`Sukun`/`Pakis`), kuota harian, dan akun staf (`admin`, `groomer`, `driver`). |
| `/api/v1/driver/tasks` (`/{id}`, `/{id}/status`) | `GET` / `PATCH` | `driver`, `admin` | **P1** | Daftar tugas jemput/antar/house-call per cabang dan pembaruan status perjalanan. |
| `/api/v1/driver/routes/optimize` | `GET` / `POST` | `driver`, `admin` | **P1** | Mengelompokkan tugas harian menjadi klaster rute searah melalui `RouteOptimizerInterface`. |
| `/api/v1/cashflow` | `GET` / `POST` | `admin`, `owner` | **P1** | Pencatatan kas keluar operasional cabang dan daftar arus kas masuk-keluar. |
| `/api/v1/analytics/reports` | `GET` | `owner` | **P1** | Laporan Operasional, Finansial, dan Transaksi (`?branch_id=&period=daily|weekly|monthly&from=&to=`). |
| `/api/v1/notifications` (`/{id}/read`) | `GET` / `PATCH` | Semua 5 Role | **P1** | Pusat notifikasi *in-app* (pengingat H-1, *retention reminder*, status klinis). |

---

## 5. Kontrak *Adapter Pattern*

| Interface Backend (`app/Contracts/`) | Driver Simulasi Internal | Driver Produksi / Sandbox | Kontrak Method Tetap |
| :--- | :--- | :--- | :--- |
| **`PaymentGatewayInterface`** | `MockQrisGateway` — Menghasilkan string QRIS simulasi dan endpoint trigger konfirmasi. | `MidtransQrisGateway` / `XenditQrisGateway` dengan validasi *signature* webhook. | `createQrisCharge(Reservation): QrisChargeDTO`, `verifyWebhook(Request): WebhookResultDTO` |
| **`RouteOptimizerInterface`** | `ZoneHaversineOptimizer` — Mengelompokkan alamat berdasarkan `zone_district` dan jarak Haversine dari cabang. | `OsrmRouteOptimizer` / `GoogleDirectionsOptimizer` untuk urutan titik jalan nyata. | `clusterAndOrderTasks(Branch, Collection<Reservation>): Collection<PickupRoute>` |
| **`NotificationChannelInterface`** | `InAppNotificationChannel` — Menyimpan notifikasi ke tabel `notifications` via Laravel Scheduler H-1 & pasca-grooming. | `WhatsAppGatewayChannel` (Fonnte / Meta Cloud API) sesuai `preference_notification`. | `send(User, NotificationPayload): DeliveryReceiptDTO` |

---

## 6. Matriks *Screen-to-API*

| Screen ID | Nama Layar | Prioritas | Endpoint API yang Digunakan | Akses / RBAC |
| :--- | :--- | :---: | :--- | :--- |
| `PUB-01` | Landing Page | **P0** | `GET /api/v1/public/branches`, `GET /api/v1/public/services`, `GET /api/v1/public/addons`, `GET /api/v1/health` | Publik (Tanpa Token) |
| `PUB-02` | Login | **P0** | `POST /api/login`, `GET /api/v1/me` | Publik → `auth:api` |
| `PUB-03` | Register Pelanggan | **P0** | `POST /api/register` | Publik (Tanpa Token) |
| `CUS-01` | Beranda Pelanggan | **P0** | `GET /api/v1/portal/reservations`, `GET /api/v1/portal/cats`, `GET /api/v1/notifications`, `PATCH /api/v1/notifications/{id}/read` | `customer` |
| `CUS-02` | Wizard Pemesanan | **P0 / P1** | `GET /api/v1/public/branches`, `GET /api/v1/public/services`, `GET /api/v1/public/addons`, `GET /api/v1/branches/{branchId}/availability`, `GET /api/v1/portal/cats`, `POST /api/v1/portal/reservations` | `customer` |
| `CUS-03` | Detail Tracking, QRIS & Report | **P0** | `GET /api/v1/portal/reservations/{id}`, `POST /api/v1/reservations/{id}/payment/qris`, `POST /api/v1/payments/webhook/{driver}` | `customer` |
| `CUS-04` | Kucing Saya | **P0** | `GET /api/v1/portal/cats`, `POST /api/v1/portal/cats`, `PUT /api/v1/portal/cats/{catId}`, `DELETE /api/v1/portal/cats/{catId}` | `customer` |
| `CUS-05` | Profil & Reminder H-1 | **P1** | `GET /api/v1/me`, `PATCH /api/v1/me`, `POST /api/v1/logout` | `customer` |
| `ADM-01` | Antrean Harian & Kasir | **P0** | `GET /api/v1/reservations`, `GET /api/v1/reservations/{id}`, `PATCH /api/v1/reservations/{id}/assign`, `PATCH /api/v1/reservations/{id}/reschedule`, `POST /api/v1/reservations/{id}/addons`, `POST /api/v1/reservations/{id}/payment/qris`, `POST /api/v1/reservations/{id}/payment/cash`, `GET /api/v1/branches/{branchId}/availability` | `admin`, `owner` |
| `ADM-02` | Katalog Layanan & Add-On | **P0** | `GET/POST/PUT/DELETE /api/v1/services`, `GET /api/v1/services/{id}`, `GET/POST/PUT/DELETE /api/v1/addons` | `admin`, `owner` |
| `ADM-03` | Direktori Pelanggan & Kucing | **P0** | `GET/POST/PUT/DELETE /api/v1/customers`, `GET /api/v1/customers/{id}`, `GET /api/v1/customers/{id}/cats`, `GET /api/v1/customers/{id}/reservations`, `GET/POST/PUT/DELETE /api/v1/cats` | `admin`, `owner` |
| `ADM-04` | Arus Kas & Rekonsiliasi | **P1** | `GET /api/v1/cashflow`, `POST /api/v1/cashflow` | `admin`, `owner` |
| `OWN-01` | Dasbor Analitik Owner | **P1** | `GET /api/v1/analytics/reports`, `GET /api/v1/public/branches` | `owner` |
| `OWN-02` | Manajemen Cabang & Staf | **P0** | `GET/POST/PUT /api/v1/branches`, `GET/POST/PUT/DELETE /api/v1/staff` | `owner` |
| `GRM-01` | Antrean Tugas Groomer | **P0** | `GET /api/v1/groomer/tasks` | `groomer` |
| `GRM-02` | Lembar Kerja Klinis Groomer | **P0** | `GET /api/v1/groomer/tasks/{id}`, `POST /api/v1/groomer/tasks/{id}/health-check`, `PATCH /api/v1/groomer/tasks/{id}/status`, `POST /api/v1/groomer/tasks/{id}/before-after`, `POST /api/v1/reservations/{id}/addons` | `groomer` |
| `DRV-01` | Daftar Tugas & Rute Kurir | **P1** | `GET /api/v1/driver/tasks`, `GET /api/v1/driver/routes/optimize`, `POST /api/v1/driver/routes/optimize` | `driver` |
| `DRV-02` | Detail & Serah Terima Kurir | **P1** | `GET /api/v1/driver/tasks/{id}`, `PATCH /api/v1/driver/tasks/{id}/status` | `driver` |
