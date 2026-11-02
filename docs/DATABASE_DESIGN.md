# Desain Basis Data (Database Design & ERD)

Dokumen ini mendefinisikan skema basis data relasional (*Relational Database Management System* - disarankan **PostgreSQL**) untuk sistem galang dana **Sosmas BEM Unsri**.

---

## 1. Diagram Hubungan Entitas (Entity Relationship Diagram - ERD)

```mermaid
erDiagram
    USERS ||--o{ CAMPAIGNS : creates
    CAMPAIGNS ||--o{ DONATIONS : receives
    CAMPAIGNS ||--o{ CAMPAIGN_UPDATES : publishes
    CAMPAIGNS ||--o{ DISBURSEMENTS : distributes
    DONATIONS ||--o{ PAYMENT_LOGS : records

    USERS {
        uuid id PK
        varchar(100) name
        varchar(150) email UK
        varchar(255) password_hash
        varchar(30) role "admin, superadmin"
        timestamp created_at
        timestamp updated_at
    }

    CAMPAIGNS {
        uuid id PK
        varchar(200) title
        varchar(220) slug UK
        varchar(50) category "tanggap_darurat, humanity_visit, bencana, sosial"
        text summary
        text description
        numeric target_amount
        numeric collected_amount "default 0"
        integer donor_count "default 0"
        varchar(255) banner_image_url
        date start_date
        date end_date
        varchar(20) status "active, completed, archived"
        boolean is_emergency "flag highlight darurat"
        uuid created_by FK
        timestamp created_at
        timestamp updated_at
    }

    DONATIONS {
        uuid id PK
        varchar(60) order_id UK "format: DON-YYYYMMDD-XXXXX"
        uuid campaign_id FK
        varchar(100) donor_name
        boolean is_anonymous "sembunyikan nama"
        varchar(150) donor_email
        varchar(25) donor_phone
        numeric amount "nominal donasi"
        text prayer_message "ucapan doa dan dukungan"
        varchar(40) payment_method "QRIS, BCA_VA, MANDIRI_VA, GOPAY, DANA"
        varchar(25) payment_status "PENDING, PAID, EXPIRED, FAILED"
        varchar(150) payment_reference_id "ID referensi Payment Gateway"
        text payment_token_or_url "QRIS string / snap URL / VA number"
        timestamp paid_at
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    CAMPAIGN_UPDATES {
        uuid id PK
        uuid campaign_id FK
        varchar(200) title
        text content
        varchar(255) image_url
        timestamp published_at
        timestamp created_at
    }

    DISBURSEMENTS {
        uuid id PK
        uuid campaign_id FK
        varchar(200) title "tujuan penyaluran dana"
        numeric amount_spent "jumlah dana yang disalurkan"
        date distribution_date "tanggal penyaluran"
        varchar(255) receipt_image_url "bukti nota/kuitansi"
        text notes "catatan dan rincian alokasi"
        timestamp created_at
    }

    PAYMENT_LOGS {
        uuid id PK
        uuid donation_id FK
        varchar(60) order_id
        varchar(50) event_type "charge, notification, settlement, expire"
        jsonb raw_payload "payload asli dari gateway"
        timestamp created_at
    }
```

---

## 2. Rincian Skema Tabel

### 2.1 Tabel `users` (Panitia Pengurus Sosmas)
Menyimpan akun panitia yang berhak masuk ke dashboard admin untuk mengelola proker galang dana.
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key (Default: `gen_random_uuid()`) |
| `name` | `VARCHAR(100)` | No | Nama lengkap panitia / admin proker |
| `email` | `VARCHAR(150)` | No (Unique) | Alamat email (e.g. `departmentsosmas26@gmail.com`) |
| `password_hash` | `VARCHAR(255)` | No | Hasil enkripsi password menggunakan bcrypt / argon2 |
| `role` | `VARCHAR(30)` | No | Role akun: `'superadmin'`, `'admin_sosmas'` |
| `created_at` | `TIMESTAMPTZ` | No | Waktu pembuatan akun |
| `updated_at` | `TIMESTAMPTZ` | No | Waktu pembaruan akun |

---

### 2.2 Tabel `campaigns` (Program Galang Dana)
Menyimpan semua program donasi, baik yang bersifat tanggap darurat maupun program tahunan (*Humanity Visit Program*).
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key |
| `title` | `VARCHAR(200)` | No | Judul kampanye (e.g., *Tanggap Bencana Banjir Muratara*) |
| `slug` | `VARCHAR(220)` | No (Unique) | URL SEO friendly (e.g., `tanggap-bencana-banjir-muratara`) |
| `category` | `VARCHAR(50)` | No | Kategori: `tanggap_darurat`, `humanity_visit`, `sosial_panti`, `bencana` |
| `summary` | `TEXT` | No | Ringkasan singkat 1-2 kalimat untuk kartu di beranda |
| `description` | `TEXT` | No | Cerita lengkap kampanye, latar belakang, dan kebutuhan |
| `target_amount` | `NUMERIC(15,2)` | No | Target dana yang ingin dikumpulkan (IDR) |
| `collected_amount` | `NUMERIC(15,2)` | No | Total dana terkumpul (Default: `0.00`) |
| `donor_count` | `INTEGER` | No | Total donatur yang telah membayar (Default: `0`) |
| `banner_image_url` | `VARCHAR(255)` | No | URL gambar banner utama kampanye |
| `start_date` | `DATE` | No | Tanggal mulai kampanye |
| `end_date` | `DATE` | No | Tanggal berakhir kampanye |
| `status` | `VARCHAR(20)` | No | Status: `'active'`, `'completed'`, `'archived'` |
| `is_emergency` | `BOOLEAN` | No | `true` jika program darurat yang perlu disorot di Hero Section |
| `created_by` | `UUID` | Yes (FK) | Relasi ke `users.id` |
| `created_at` | `TIMESTAMPTZ` | No | Waktu pembuatan |
| `updated_at` | `TIMESTAMPTZ` | No | Waktu perubahan terakhir |

---

### 2.3 Tabel `donations` (Transaksi Donasi Publik)
Mencatat seluruh transaksi donasi tanpa memerlukan registrasi user.
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key |
| `order_id` | `VARCHAR(60)` | No (Unique) | Kode unik transaksi (e.g., `DON-20261102-8X9Y`) |
| `campaign_id` | `UUID` | No (FK) | Relasi ke `campaigns.id` (On Delete Restrict) |
| `donor_name` | `VARCHAR(100)` | No | Nama donatur yang diisi pada formulir |
| `is_anonymous` | `BOOLEAN` | No | Jika `true`, nama disamarkan jadi *"Hamba Allah"* di web publik |
| `donor_email` | `VARCHAR(150)` | Yes | Email donatur (untuk kirim bukti/invoice otomatis) |
| `donor_phone` | `VARCHAR(25)` | Yes | No. WhatsApp donatur (untuk notifikasi jika aktif) |
| `amount` | `NUMERIC(15,2)` | No | Nominal donasi (Min: Rp 10.000) |
| `prayer_message` | `TEXT` | Yes | Pesan doa, harapan, dan dukungan dari donatur |
| `payment_method` | `VARCHAR(40)` | No | Metode: `QRIS`, `BCA_VA`, `MANDIRI_VA`, `GOPAY`, `DANA`, dll. |
| `payment_status` | `VARCHAR(25)` | No | Status: `'PENDING'`, `'PAID'`, `'EXPIRED'`, `'FAILED'` |
| `payment_reference_id`| `VARCHAR(150)` | Yes | Transaksi ID dari penyedia Payment Gateway |
| `payment_token_or_url`| `TEXT` | Yes | String QRIS raw / link pembayaran / nomor Virtual Account |
| `paid_at` | `TIMESTAMPTZ` | Yes | Waktu sukses pembayaran diverifikasi webhook |
| `expires_at` | `TIMESTAMPTZ` | No | Batas waktu pembayaran (e.g., 2 jam dari order dibuat) |
| `created_at` | `TIMESTAMPTZ` | No | Waktu donasi di-submit |
| `updated_at` | `TIMESTAMPTZ` | No | Waktu status donasi berubah |

---

### 2.4 Tabel `campaign_updates` (Kabar Terbaru Kampanye)
Menyajikan berita perkembangan penyaluran dan kondisi terkini di lapangan.
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key |
| `campaign_id` | `UUID` | No (FK) | Relasi ke `campaigns.id` |
| `title` | `VARCHAR(200)` | No | Judul kabar terbaru |
| `content` | `TEXT` | No | Isi rilis kabar terbaru dari lapangan |
| `image_url` | `VARCHAR(255)` | Yes | Foto dokumentasi kabar terbaru |
| `published_at` | `TIMESTAMPTZ` | No | Waktu rilis berita |
| `created_at` | `TIMESTAMPTZ` | No | Waktu submit ke sistem |

---

### 2.5 Tabel `disbursements` (Laporan Transparansi Dana Keluar)
Merekam bukti nyata penyaluran dana donasi beserta kuitansi/nota agar kredibilitas BEM terjaga 100%.
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key |
| `campaign_id` | `UUID` | No (FK) | Relasi ke `campaigns.id` |
| `title` | `VARCHAR(200)` | No | Peruntukan dana (e.g., *Pembelian Sembako & Selimut*) |
| `amount_spent` | `NUMERIC(15,2)` | No | Jumlah dana yang disalurkan |
| `distribution_date` | `DATE` | No | Tanggal dana diserahkan/dibelanjakan |
| `receipt_image_url` | `VARCHAR(255)` | No | URL foto bukti nota, invoice belanja, atau kuitansi |
| `notes` | `TEXT` | Yes | Rincian detail item barang atau pihak penerima manfaat |
| `created_at` | `TIMESTAMPTZ` | No | Waktu penginputan laporan |

---

### 2.6 Tabel `payment_logs` (Audit Trail Webhook)
Menyimpan jejak audit (*audit log*) setiap webhook/callback yang masuk dari payment gateway untuk kemudahan *debugging* dan pencegahan sengketa transaksi.
| Nama Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `UUID` | No (PK) | Primary Key |
| `donation_id` | `UUID` | Yes (FK) | Relasi ke `donations.id` |
| `order_id` | `VARCHAR(60)` | Yes | ID Order yang tercantum di payload |
| `event_type` | `VARCHAR(50)` | No | Jenis event (e.g. `settlement`, `expire`, `deny`) |
| `raw_payload` | `JSONB` | No | Seluruh isi request JSON asli dari payment gateway |
| `created_at` | `TIMESTAMPTZ` | No | Waktu webhook diterima |

---

## 3. Strategi Indeks Database (Performance Indexing)

Untuk memastikan loading website tetap di bawah 1 detik meskipun diakses ribuan mahasiswa secara bersamaan:

```sql
-- Indeks pencarian cepat kampanye via slug (digunakan pada halaman detail)
CREATE INDEX idx_campaigns_slug ON campaigns(slug);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_is_emergency ON campaigns(is_emergency);

-- Indeks verifikasi status transaksi dan webhook callback
CREATE INDEX idx_donations_order_id ON donations(order_id);
CREATE INDEX idx_donations_campaign_id ON donations(campaign_id);
CREATE INDEX idx_donations_payment_status ON donations(payment_status);
CREATE INDEX idx_donations_created_at ON donations(created_at DESC);

-- Indeks pengambilan doa donatur publik terbaru
CREATE INDEX idx_donations_prayer_wall ON donations(campaign_id, payment_status, created_at DESC) 
WHERE prayer_message IS NOT NULL AND payment_status = 'PAID';
```

---

## 4. Contoh Data Awal (Mock Seed Data)

```sql
-- 1. Akun Admin Panitia Sosmas
INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at) VALUES 
('a0000000-0000-0000-0000-000000000001', 'Admin Sosmas BEM Unsri', 'departmentsosmas26@gmail.com', '$2b$12$eX4mpleH4shKeyForSosmasAdminOnly...', 'superadmin', NOW(), NOW());

-- 2. Kampanye Tanggap Darurat Muratara & NTT (Sesuai Referensi Kak Nabil)
INSERT INTO campaigns (id, title, slug, category, summary, description, target_amount, collected_amount, donor_count, banner_image_url, start_date, end_date, status, is_emergency, created_at, updated_at) VALUES 
('b0000000-0000-0000-0000-000000000001', 
 'Tanggap Bencana Banjir Muratara: Uluran Tangan untuk Saudara Kita', 
 'tanggap-bencana-banjir-muratara', 
 'tanggap_darurat', 
 'Bantu ribuan warga Muratara yang terisolasi akibat luapan sungai. Kebutuhan mendesak: makanan siap saji, air bersih, dan obat-obatan.', 
 'Kabupaten Musi Rawas Utara (Muratara) saat ini sedang dilanda banjir besar. Sosmas BEM KM Unsri membuka posko bantuan darurat...', 
 25000000.00, 
 18450000.00, 
 324, 
 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80', 
 CURRENT_DATE - INTERVAL '5 days', 
 CURRENT_DATE + INTERVAL '10 days', 
 'active', 
 true, 
 NOW(), 
 NOW()),

('b0000000-0000-0000-0000-000000000002', 
 'Peduli NTT: Aksi Solidaritas Kemanusiaan Sriwijaya', 
 'peduli-ntt-aksi-solidaritas-sriwijaya', 
 'humanity_visit', 
 'Dukungan pendidikan dan bantuan logistik untuk anak-anak pelosok Nusa Tenggara Timur melalui Humanity Visit Program.', 
 'Humanity Visit Program merupakan wujud nyata pengabdian Departemen Sosial Masyarakat BEM Unsri untuk menjangkau pelosok negeri...', 
 40000000.00, 
 27800000.00, 
 485, 
 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80', 
 CURRENT_DATE - INTERVAL '15 days', 
 CURRENT_DATE + INTERVAL '20 days', 
 'active', 
 false, 
 NOW(), 
 NOW());
```
