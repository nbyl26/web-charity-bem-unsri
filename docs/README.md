# Dokumentasi Arsitektur Backend - Sosmas Emergency Fundraising System

Selamat datang di repositori dokumentasi teknis backend untuk website **Sosmas Emergency Fundraising System** (Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya).

Dokumen ini disusun sebagai panduan menyeluruh sebelum memasuki fase *coding*, memastikan keselarasan arsitektur sistem antara tim **Backend**, **Frontend**, serta pemangku kepentingan (Ketua Proker & Koordinator TI).

---

## 📑 Daftar Isi Dokumen

| Dokumen | Deskripsi | Target Pembaca |
|---|---|---|
| [1. Kebutuhan Fungsional & Non-Fungsional (SRS)](./FUNCTIONAL_REQUIREMENTS.md) | Daftar lengkap kebutuhan fungsional (FR), non-fungsional (NFR), Use Case Diagram, & prioritas MoSCoW. | Backend, Frontend, PM/PO |
| [2. Desain Database & ERD](./DATABASE_DESIGN.md) | Rancangan skema tabel, tipe data, indeks, relasi, dan diagram ERD visual. | Backend, Database Admin |
| [3. Spesifikasi Kontrak API](./API_SPECIFICATION.md) | Spesifikasi lengkap endpoint REST API publik & admin (Request, Response, Status Code). | Backend, Frontend |
| [4. Alur Pembayaran & Webhook](./PAYMENT_AND_WEBHOOK_FLOW.md) | Sequence diagram alur donasi 3-klik, mesin status pembayaran, dan penanganan webhook. | Backend, Payment Integrator |
| [5. Keamanan & Konfigurasi Lingkungan](./SECURITY_AND_ENV.md) | Standar keamanan (CORS, Anti-XSS, Idempotency) dan daftar variabel `.env`. | Backend, DevOps |

---

## 🏛️ Arsitektur Sistem Tingkat Tinggi (High-Level Architecture)

```mermaid
flowchart TD
    subgraph Klien_Pengguna["Pengguna & Klien"]
        Donatur["Donatur (Mobile / Web)\nTanpa Registrasi (Guest)"]
        AdminPanitia["Admin Panitia Sosmas\n(Login Terotentikasi)"]
    end

    subgraph Frontend_App["Frontend (Next.js / React)"]
        UI_Home["Halaman Publik\n(Home, Detail Campaign, Donasi)"]
        UI_Admin["Dashboard Panitia\n(Kelola Campaign & Laporan)"]
    end

    subgraph Backend_App["Backend API Server"]
        Router["API Gateway / Router (/api/v1)"]
        AuthMiddleware["Auth & Security Middleware\n(JWT Guard, Rate Limiter)"]
        
        subgraph Services["Modul Layanan"]
            CampaignService["Campaign Service"]
            DonationService["Donation & Prayer Engine"]
            PaymentService["Payment & Webhook Handler"]
            ReportService["Transparansi & Report Service"]
        end
    end

    subgraph External_Services["Layanan Pihak Ketiga"]
        PaymentGateway["Payment Gateway\n(Midtrans / Xendit / Tripay / QRIS)"]
        StorageService["Cloud Storage (Gambar & Nota)\n(Supabase / Cloudinary / S3)"]
    end

    subgraph Storage["Penyimpanan Data"]
        Database[("PostgreSQL / MySQL\nRelational Database")]
    end

    Donatur --> UI_Home
    AdminPanitia --> UI_Admin
    UI_Home --> Router
    UI_Admin --> Router
    Router --> AuthMiddleware
    AuthMiddleware --> Services
    PaymentService <--> PaymentGateway
    ReportService <--> StorageService
    Services <--> Database
```

---

## 🎯 Prinsip Utama Backend (Guiding Principles)

1. **Zero Registration Barrier (Tanpa Beban Pendaftaran):**
   * Donatur sama sekali tidak diwajibkan mendaftar/login untuk berdonasi.
   * Transaksi bersifat *Guest Checkout* yang aman dengan referensi `order_id` unik.
2. **Kerahasiaan Donatur (Privacy & Anonymity):**
   * Mendukung penuh opsi **"Sembunyikan Identitas (Hamba Allah)"**. Backend secara otomatis menyamarkan nama donatur di seluruh endpoint publik.
3. **Integritas Dana & Transaksi Atomik (Atomic Consistency):**
   * Nominal dana terkumpul pada kampanye (`collected_amount`) hanya boleh bertambah melalui transaksi database atomik (*database transaction locks*) untuk mencegah *race condition*.
4. **Pertahanan Webhook & Idempotensi (Idempotent Webhooks):**
   * Endpoint webhook pembayaran wajib memvalidasi *cryptographic signature* dari payment gateway dan menjamin tidak ada pencatatan ganda jika webhook dikirim ulang.
5. **Transparansi Penuh (Public Auditability):**
   * Seluruh pencairan dana (`disbursements`) dan bukti nota/kuitansi dapat diakses secara transparan oleh publik.

---

## 👥 Informasi Kontak Proker
* **Organisasi:** Departemen Sosial Masyarakat (Sosmas) BEM KM Unsri
* **Instagram:** [@sosmas.sriwijaya](https://instagram.com/sosmas.sriwijaya)
* **Email Resmi:** `departmentsosmas26@gmail.com`
