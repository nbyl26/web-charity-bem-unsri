# Spesifikasi Kontrak API (API Contract Specification)

Dokumen ini merupakan kontrak resmi antara **Backend** dan **Frontend**. Semua endpoint REST API beroperasi di bawah basis URL `/api/v1` dan menggunakan format data **JSON**.

---

## 1. Standar Format Respons (Response Envelope)

Semua endpoint backend WAJIB mengembalikan struktur respon seragam agar frontend mudah mengonsumsinya.

### Format Respons Berhasil (HTTP 200, 201)
```json
{
  "success": true,
  "message": "Pesan deskriptif keberhasilan",
  "data": { ... } atau [ ... ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total_items": 150,
    "total_pages": 15
  } // meta bersifat opsional untuk data dengan pagination
}
```

### Format Respons Gagal (HTTP 400, 401, 403, 404, 422, 500)
```json
{
  "success": false,
  "message": "Deskripsi umum kesalahan",
  "errors": {
    "field_name": ["Detail pesan error validasi"]
  }
}
```

---

## 2. Endpoint Publik (Donatur & Pengunjung Web)

> **Catatan:** Seluruh endpoint di bagian ini **TIDAK MEMERLUKAN** token autentikasi (*No Auth*).

---

### 2.1 Mengambil Metrik Ringkasan (Home Statistics)
* **Method:** `GET`
* **Path:** `/api/v1/stats/overview`
* **Deskripsi:** Menampilkan ringkasan angka dampak sosial untuk ditampilkan di Hero Section halaman Home.

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Statistik berhasil dimuat",
  "data": {
    "total_donations_collected": 184500000,
    "total_donors_count": 2840,
    "total_active_campaigns": 3,
    "total_completed_programs": 12
  }
}
```

---

### 2.2 Mengambil Daftar Kampanye (List Campaigns)
* **Method:** `GET`
* **Path:** `/api/v1/campaigns`
* **Query Params:**
  * `category` *(opsional)*: `tanggap_darurat` | `humanity_visit` | `sosial`
  * `status` *(opsional, default: `active`)*: `active` | `completed`
  * `page` *(opsional, default: `1`)*
  * `limit` *(opsional, default: `6`)*

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Daftar kampanye berhasil dimuat",
  "data": [
    {
      "id": "b0000000-0000-0000-0000-000000000001",
      "title": "Tanggap Bencana Banjir Muratara: Uluran Tangan untuk Saudara Kita",
      "slug": "tanggap-bencana-banjir-muratara",
      "category": "tanggap_darurat",
      "summary": "Bantu ribuan warga Muratara yang terisolasi akibat luapan sungai.",
      "target_amount": 25000000,
      "collected_amount": 18450000,
      "percentage": 73.8,
      "donor_count": 324,
      "days_left": 10,
      "banner_image_url": "https://images.unsplash.com/...",
      "is_emergency": true,
      "status": "active"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 6,
    "total_items": 1,
    "total_pages": 1
  }
}
```

---

### 2.3 Mengambil Detail 1 Kampanye (Campaign Detail)
* **Method:** `GET`
* **Path:** `/api/v1/campaigns/:slug`

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Detail kampanye berhasil dimuat",
  "data": {
    "id": "b0000000-0000-0000-0000-000000000001",
    "title": "Tanggap Bencana Banjir Muratara: Uluran Tangan untuk Saudara Kita",
    "slug": "tanggap-bencana-banjir-muratara",
    "category": "tanggap_darurat",
    "summary": "Bantu ribuan warga Muratara yang terisolasi...",
    "description": "Kabupaten Musi Rawas Utara (Muratara) saat ini sedang dilanda bencana banjir besar...",
    "target_amount": 25000000,
    "collected_amount": 18450000,
    "percentage": 73.8,
    "donor_count": 324,
    "days_left": 10,
    "start_date": "2026-10-28",
    "end_date": "2026-11-12",
    "banner_image_url": "https://images.unsplash.com/...",
    "is_emergency": true,
    "status": "active"
  }
}
```

---

### 2.4 Mengambil Daftar Donatur & Pesan Doa (Prayer Wall)
* **Method:** `GET`
* **Path:** `/api/v1/campaigns/:slug/donations`
* **Query Params:** `page=1&limit=10`

> **Proteksi Privasi:** Jika `is_anonymous: true`, backend WAJIB mengembalikan nama `"Hamba Allah"` dan menyembunyikan kontak donatur.

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Daftar donatur & doa berhasil dimuat",
  "data": [
    {
      "id": "d0000000-0000-0000-0000-000000000001",
      "donor_name": "Ahmad Fauzan (Teknik Kimia 22)",
      "is_anonymous": false,
      "amount": 50000,
      "prayer_message": "Semoga saudara kita di Muratara selalu diberikan keselamatan dan ketabahan. Aamiin.",
      "donated_at": "2026-11-02T13:40:00Z"
    },
    {
      "id": "d0000000-0000-0000-0000-000000000002",
      "donor_name": "Hamba Allah",
      "is_anonymous": true,
      "amount": 100000,
      "prayer_message": "Lekas pulih bumi Sriwijaya.",
      "donated_at": "2026-11-02T12:15:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total_items": 324,
    "total_pages": 33
  }
}
```

---

### 2.5 Submit Transaksi Donasi Baru (Create Donation - 3-Click Action)
* **Method:** `POST`
* **Path:** `/api/v1/donations`
* **Request Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "campaign_id": "b0000000-0000-0000-0000-000000000001",
  "amount": 50000,
  "donor_name": "Rizky Pratama",
  "is_anonymous": false,
  "donor_email": "rizky.pratama@gmail.com",
  "donor_phone": "081234567890",
  "prayer_message": "Semoga segera surut airnya dan aktivitas warga pulih kembali.",
  "payment_method": "QRIS"
}
```

**Respons Sukses (201 Created):**
```json
{
  "success": true,
  "message": "Instruksi pembayaran berhasil dibuat",
  "data": {
    "order_id": "DON-20261102-4A7B8C",
    "amount": 50000,
    "payment_method": "QRIS",
    "payment_status": "PENDING",
    "payment_token_or_url": "https://api.sandbox.midtrans.com/v2/qris/xxx/qr-code",
    "qr_string": "00020101021226540014ID.LINKAJA.WWW011893600911000000000...",
    "expires_at": "2026-11-02T16:55:00Z",
    "thank_you_template": "Terima kasih sudah partisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah."
  }
}
```

---

### 2.6 Pengecekan Status Pembayaran (Check Donation Status / Polling)
* **Method:** `GET`
* **Path:** `/api/v1/donations/:order_id/status`

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Status donasi berhasil diambil",
  "data": {
    "order_id": "DON-20261102-4A7B8C",
    "payment_status": "PAID",
    "amount": 50000,
    "paid_at": "2026-11-02T15:02:14Z",
    "campaign_title": "Tanggap Bencana Banjir Muratara: Uluran Tangan untuk Saudara Kita",
    "thank_you_message": "Terima kasih sudah partisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah."
  }
}
```

---

### 2.7 Data Invoice & E-Sertifikat Donatur (Receipt & Certificate Data)
* **Method:** `GET`
* **Path:** `/api/v1/donations/:order_id/receipt`

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Data sertifikat berhasil dimuat",
  "data": {
    "order_id": "DON-20261102-4A7B8C",
    "certificate_number": "CERT/SOSMAS/2026/XI/00142",
    "donor_name": "Rizky Pratama",
    "amount": 50000,
    "campaign_title": "Tanggap Bencana Banjir Muratara",
    "date": "2026-11-02",
    "signer_title": "Menteri Sosial Masyarakat BEM KM Unsri",
    "share_text": "Saya telah berdonasi untuk 'Tanggap Bencana Banjir Muratara' melalui Sosmas BEM KM Unsri. Mari bantu saudara kita di: https://sosmas-unsri.org/campaign/tanggap-bencana-banjir-muratara"
  }
}
```

---

### 2.8 Mengambil Laporan Transparansi Penyaluran Dana (Transparency Reports)
* **Method:** `GET`
* **Path:** `/api/v1/campaigns/:slug/reports`

**Respons Sukses (200 OK):**
```json
{
  "success": true,
  "message": "Laporan transparansi berhasil dimuat",
  "data": [
    {
      "id": "e0000000-0000-0000-0000-000000000001",
      "title": "Penyaluran Paket Sembako & Obat Tahap 1",
      "amount_spent": 10500000,
      "distribution_date": "2026-10-31",
      "receipt_image_url": "https://storage.sosmas-unsri.org/receipts/nota-sembako-tahap1.jpg",
      "notes": "Pembelian 200 dus mie instan, 50 paket obat-obatan dasar, dan 100 karton air mineral untuk 3 desa di Rawas Ilir."
    }
  ]
}
```

---

## 3. Endpoint Webhook Payment Gateway (M-to-M)

* **Method:** `POST`
* **Path:** `/api/v1/payments/webhook`
* **Autentikasi:** Signature Hash Verification (Bukan Bearer Token).

**Payload Request Contoh (Midtrans Notification):**
```json
{
  "order_id": "DON-20261102-4A7B8C",
  "transaction_status": "settlement",
  "status_code": "200",
  "gross_amount": "50000.00",
  "signature_key": "9d8e7f6a5b4c3d2e1f...",
  "payment_type": "qris",
  "transaction_time": "2026-11-02 15:02:14"
}
```

**Respons:**
* Status `200 OK`: `{"success": true, "message": "Webhook processed successfully"}`.

---

## 4. Endpoint Khusus Admin (Panitia Sosmas)

> **Autentikasi:** Wajib mengirim header:  
> `Authorization: Bearer <jwt_access_token>`

---

### 4.1 Login Panitia
* **Method:** `POST`
* **Path:** `/api/v1/auth/login`
* **Body:** `{"email": "departmentsosmas26@gmail.com", "password": "..."}`
* **Respons:**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "user": {
      "id": "a0000000-0000-0000-0000-000000000001",
      "name": "Admin Sosmas BEM Unsri",
      "email": "departmentsosmas26@gmail.com",
      "role": "superadmin"
    }
  }
}
```

---

### 4.2 Tambah Kampanye Baru
* **Method:** `POST`
* **Path:** `/api/v1/admin/campaigns`
* **Body:**
```json
{
  "title": "Bantuan Gempa Cianjur: Relawan Mahasiswa Sriwijaya",
  "category": "tanggap_darurat",
  "summary": "Pengiriman tim relawan medis dan trauma healing BEM Unsri.",
  "description": "Cerita lengkap kebutuhan program...",
  "target_amount": 30000000,
  "banner_image_url": "https://storage...",
  "start_date": "2026-11-05",
  "end_date": "2026-11-25",
  "is_emergency": true
}
```

---

### 4.3 Input Laporan Penyaluran Dana & Upload Bukti Nota
* **Method:** `POST`
* **Path:** `/api/v1/admin/campaigns/:id/reports`
* **Body:**
```json
{
  "title": "Pembelian 100 Paket Perlengkapan Sekolah",
  "amount_spent": 7500000,
  "distribution_date": "2026-11-02",
  "receipt_image_url": "https://storage.sosmas-unsri.org/receipts/kuitansi-sepatu.jpg",
  "notes": "Penyaluran langsung kepada murid SD di pedalaman NTT."
}
```

---

### 4.4 Rekapitulasi & Ekspor Data Donatur (Excel / CSV)
* **Method:** `GET`
* **Path:** `/api/v1/admin/donations/export`
* **Query Params:** `campaign_id=...&start_date=...&end_date=...`
* **Respons:** File stream download format `.xlsx` atau `.csv` untuk keperluan LPJ internal panitia.
