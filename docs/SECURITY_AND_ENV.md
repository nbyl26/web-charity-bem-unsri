# Keamanan & Konfigurasi Lingkungan (Security & Environment)

Dokumen ini mengatur standar keamanan data, sanitasi input, proteksi endpoint publik, serta konfigurasi variabel lingkungan (*Environment Variables*).

---

## 1. Daftar Variabel Lingkungan (.env.example)

Salin konfigurasi berikut ke file `.env` di server backend Anda saat instalasi:

```env
# ==========================================
# KONFIGURASI APLIKASI
# ==========================================
NODE_ENV=development
PORT=5000
APP_NAME="Sosmas Emergency Fundraising API"
APP_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# ==========================================
# BASIS DATA (MySQL - Kompatibel XAMPP, Laragon, & VPS)
# ==========================================
# Default XAMPP Windows (tanpa password): mysql://root:@localhost:3306/sosmas_charity_db
# Di VPS Linux: mysql://user:password@localhost:3306/sosmas_charity_db
DATABASE_URL="mysql://root:@localhost:3306/sosmas_charity_db"

# ==========================================
# AUTENTIKASI ADMIN (JWT)
# ==========================================
JWT_SECRET=super_secret_jwt_key_sosmas_unsri_2026_xyz
JWT_EXPIRES_IN=7d

# ==========================================
# PAYMENT GATEWAY (Midtrans / Tripay / Xendit)
# ==========================================
PAYMENT_GATEWAY_PROVIDER=midtrans
PAYMENT_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxxxxxxxxxx
PAYMENT_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxxxxxx
PAYMENT_IS_PRODUCTION=false

# ==========================================
# STORAGE BUKTI TRANSFER & GAMBAR (Supabase / Cloudinary)
# ==========================================
STORAGE_PROVIDER=supabase
SUPABASE_URL=https://xxxxxxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJh...

# ==========================================
# RATE LIMITING & SECURITY
# ==========================================
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
DONATION_CREATE_RATE_LIMIT_MAX=10
```

---

## 2. Checklist Standar Keamanan Backend

```mermaid
flowchart LR
    A["Request Masuk"] --> B["CORS Guard\n(Whitelist Domain FE)"]
    B --> C["Rate Limiter\n(Anti Spam / DDoS)"]
    C --> D["Input Sanitizer\n(Anti XSS / SQLi)"]
    D --> E["Auth Guard\n(JWT jika rute Admin)"]
    E --> F["Controller / Service"]
```

### A. Proteksi Terhadap Spam Donasi (Rate Limiting)
Karena form donasi bersifat terbuka untuk publik (*tanpa login*), ada potensi diserang bot atau pengguna jahat yang membuat ribuan order palsu (*pending transaction spam*):
* Batasi endpoint `POST /api/v1/donations` maksimal **10 permintaan per IP per menit**.
* Batasi endpoint `POST /api/v1/auth/login` maksimal **5 percobaan gagal per IP per 15 menit** untuk mencegah *brute-force password*.

### B. Sanitasi Pesan Doa Donatur (Anti Cross-Site Scripting - XSS)
* Kolom `prayer_message` akan ditampilkan langsung ke publik.
* Backend WAJIB melakukan strip HTML tags atau menyaring input menggunakan pustaka sanitasi (e.g. `DOMPurify` / `sanitize-html` / `validator.escape()`) sebelum disimpan ke database.

### C. Konfigurasi Cross-Origin Resource Sharing (CORS)
* Jangan pernah menggunakan `cors({ origin: '*' })` di *production*.
* Hanya izinkan domain resmi frontend BEM Unsri (misal: `https://peduli.sosmas-unsri.org`).

### D. Verifikasi Webhook Signature
* Endpoint `POST /api/v1/payments/webhook` **TIDAK BOLEH** langsung memproses data tanpa mencocokkan *signature hash* dengan formula:
  $$\text{Signature} = \text{SHA512}(\text{order\_id} + \text{status\_code} + \text{gross\_amount} + \text{ServerKey})$$
* Jika hash tidak cocok, tolak request dengan respon `401 Unauthorized`.
