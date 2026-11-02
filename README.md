# 💛 Sosmas Emergency Fundraising System (BEM KM Unsri)

Platform Galang Dana Tanggap Bencana & Program Kemanusiaan resmi yang dikembangkan untuk **Departemen Sosial Masyarakat (Sosmas) BEM KM Universitas Sriwijaya**.

---

## 🎨 Identitas Visual & Branding
* **Warna Utama:**
  * 🟡 **Golden Amber:** `#FFBD36` (Aksen & Tombol CTA Utama)
  * 🟣 **Deep Purple:** `#3D0066` (Identitas Kelembagaan)
  * 🔴 **Deep Maroon:** `#790000` (Simbol Kepedulian Sosial)
* **Kontak Resmi:**
  * Instagram: [@sosmas.sriwijaya](https://instagram.com/sosmas.sriwijaya)
  * Email: `departmentsosmas26@gmail.com`

---

## 📚 Dokumentasi Teknis Backend (Pra-Coding)

Sebelum proses penulisan kode dimulai, seluruh spesifikasi backend telah dirancang secara komprehensif dalam direktori [`docs/`](./docs):

1. 📋 [**Kebutuhan Fungsional & Non-Fungsional (`docs/FUNCTIONAL_REQUIREMENTS.md`)**](./docs/FUNCTIONAL_REQUIREMENTS.md)  
   Rincian FR-01 s/d FR-06, NFR (keamanan & performa), Diagram Use Case visual, dan matriks prioritas MoSCoW.
2. 📖 [**Ringkasan Arsitektur Sistem (`docs/README.md`)**](./docs/README.md)  
   Prinsip dasar sistem, diagram blok arsitektur, dan alur integrasi frontend-backend.
3. 🗄️ [**Desain Basis Data & ERD (`docs/DATABASE_DESIGN.md`)**](./docs/DATABASE_DESIGN.md)  
   Diagram ERD visual, rincian 6 tabel inti, indeks performa, dan mock seed data kampanye Muratara & NTT.
4. 🔌 [**Spesifikasi Kontrak API (`docs/API_SPECIFICATION.md`)**](./docs/API_SPECIFICATION.md)  
   Format standar respons, daftar lengkap endpoint publik (donasi 3-klik, prayer wall, cek status) dan endpoint admin.
5. 💳 [**Alur Pembayaran & Webhook (`docs/PAYMENT_AND_WEBHOOK_FLOW.md`)**](./docs/PAYMENT_AND_WEBHOOK_FLOW.md)  
   Sequence diagram pembayaran, mesin status transaksi, pencegahan *double-counting* (idempotency), dan template ucapan otomatis.
6. 🛡️ [**Keamanan & Lingkungan (`docs/SECURITY_AND_ENV.md`)**](./docs/SECURITY_AND_ENV.md)  
   Panduan variabel `.env`, proteksi rate limiting, sanitasi pesan doa (anti-XSS), dan verifikasi signature gateway.

---

## 🚀 Alur Donasi Cepat (The 3-Click Experience)
```text
Buka Campaign ➔ Klik Donasi Sekarang ➔ Isi Nominal & Doa ➔ Bayar via QRIS/Bank ➔ Dapatkan Pop-up Doa & E-Sertifikat
```
* **Tanpa Registrasi Akun:** Donatur tidak perlu login.
* **Fitur Anonim:** Pilihan menyembunyikan identitas donatur menjadi *"Hamba Allah"*.
* **Transparansi Penuh:** Setiap rupiah yang tersalurkan disertai bukti kuitansi yang dapat diaudit publik.
