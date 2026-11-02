# Dokumen Kebutuhan Fungsional & Non-Fungsional (Software Requirements Specification - SRS)

Dokumen ini mendefinisikan seluruh **Kebutuhan Fungsional (Functional Requirements - FR)** dan **Kebutuhan Non-Fungsional (Non-Functional Requirements - NFR)** untuk platform **Sosmas Emergency Fundraising System** BEM KM Universitas Sriwijaya.

Dokumen ini berfungsi sebagai acuan utama dalam penentuan cakupan teknis backend, integrasi frontend, dan kriteria pengujian (*Acceptance Criteria*).

---

## 1. Identifikasi Aktor Sistem (System Actors)

| Aktor | Tipe | Deskripsi & Hak Akses |
|---|---|---|
| **Donatur Umum** | Manusia (Publik) | Masyarakat umum, mahasiswa, atau pekerja yang ingin berdonasi secara cepat tanpa perlu membuat akun (*Guest User*). |
| **Donatur Anonim** | Manusia (Publik) | Donatur yang memilih opsi "Sembunyikan Identitas", sehingga namanya tampil sebagai *"Hamba Allah"* di seluruh halaman publik. |
| **Admin Panitia Sosmas** | Manusia (Internal) | Pengurus Departemen Sosial Masyarakat BEM Unsri yang memiliki hak akses untuk mengelola kampanye, posting kabar update, dan mengunggah bukti kuitansi penyaluran dana. |
| **Payment Gateway** | Sistem Eksternal | Layanan penyedia pembayaran (Midtrans/Tripay/Xendit) yang menerbitkan QRIS/VA dan mengirimkan notifikasi callback/webhook status pembayaran. |

---

## 2. Diagram Use Case Sistem (Use Case Diagram)

```mermaid
flowchart LR
    subgraph Aktor_Publik["Pengguna Publik"]
        Donatur["👤 Donatur (Guest)"]
    end

    subgraph Aktor_Admin["Internal Panitia"]
        Admin["👨‍💼 Admin Sosmas"]
    end

    subgraph Sistem_Eksternal["Pihak Ketiga"]
        Gateway["💳 Payment Gateway"]
    end

    subgraph Fitur_Publik["Layanan Donasi Publik"]
        UC1["Melihat Katalog & Detail Kampanye"]
        UC2["Melihat Progress Bar Real-Time"]
        UC3["Melakukan Donasi 3-Klik (QRIS/Bank)"]
        UC4["Menulis Doa & Dukungan"]
        UC5["Menerima Ucapan Terima Kasih & E-Sertifikat"]
        UC6["Membaca Laporan Transparansi & Bukti Nota"]
        UC7["Melihat Dinding Doa (Prayer Wall)"]
    end

    subgraph Fitur_Admin["Dashboard Manajemen Panitia"]
        UC8["Login Akun Panitia (JWT)"]
        UC9["Mengelola Kampanye (CRUD)"]
        UC10["Mengunggah Bukti Kuitansi & Laporan Penyaluran"]
        UC11["Membuat Kabar Berita Lapangan"]
        UC12["Mengekspor Data Donatur ke Excel/CSV"]
    end

    subgraph Fitur_Gateway["Pemrosesan Otomatis"]
        UC13["Generate QRIS / VA"]
        UC14["Kirim Webhook Status Pembayaran"]
        UC15["Pembaruan Saldo Kampanye Atomik"]
    end

    Donatur --> UC1
    Donatur --> UC2
    Donatur --> UC3
    Donatur --> UC4
    Donatur --> UC5
    Donatur --> UC6
    Donatur --> UC7

    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12

    UC3 --> UC13
    Gateway --> UC14
    UC14 --> UC15
```

---

## 3. Rincian Kebutuhan Fungsional (Functional Requirements)

### Modul 1: Manajemen Kampanye Galang Dana (Campaign Management)
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-01.1** | Katalog Kampanye Publik | Sistem dapat menampilkan seluruh daftar kampanye donasi dengan pagination. | Menampilkan judul, banner, ringkasan, persentase terkumpul, dan sisa hari. |
| **FR-01.2** | Filter & Kategori | Sistem mendukung filter kampanye berdasarkan kategori (*Tanggap Darurat, Humanity Visit, Bencana, Sosial*). | Daftar kampanye terfilter secara instan sesuai parameter kategori. |
| **FR-01.3** | Sorotan Tanggap Darurat | Sistem mampu menandai kampanye darurat (*is_emergency: true*) untuk ditampilkan di Hero Section halaman utama. | Kampanye darurat muncul paling atas dengan penanda visual khusus. |
| **FR-01.4** | Perhitungan Progress Real-Time | Sistem menghitung persentase dana terkumpul terhadap target dan sisa hari sebelum *deadline*. | Formula: `(collected_amount / target_amount) * 100%`. Jika target terlampaui, persentase tetap akurat. |
| **FR-01.5** | CRUD Kampanye oleh Admin | Admin yang terotentikasi dapat membuat, mengubah, menutup, dan menghapus kampanye donasi. | Hanya admin ber-token valid yang dapat mengeksekusi operasi ini. |

---

### Modul 2: Transaksi Donasi Cepat (Donation Engine - 3-Click Flow)
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-02.1** | Donasi Tanpa Login (Guest) | Donatur dapat melakukan donasi tanpa harus melakukan registrasi akun atau login terlebih dahulu. | Tidak ada blokir formulir yang meminta password atau pembuatan akun. |
| **FR-02.2** | Pilihan Nominal Fleksibel | Sistem menyediakan preset nominal cepat (Rp 10.000, Rp 25.000, Rp 50.000, Rp 100.000) dan kolom input nominal bebas. | Validasi minimal donasi adalah Rp 10.000. |
| **FR-02.3** | Opsi Sembunyikan Identitas | Donatur dapat memilih opsi *"Sembunyikan nama saya (Hamba Allah)"*. | Jika opsi dicentang, nama asli donatur tidak pernah dikirim ke endpoint publik dan diganti menjadi `"Hamba Allah"`. |
| **FR-02.4** | Input Doa & Dukungan | Donatur dapat menyertakan pesan doa dan kata-kata penyemangat untuk korban/penerima manfaat. | Pesan doa disanitasi dari karakter berbahaya (Anti-XSS) dan disimpan ke database. |
| **FR-02.5** | Pembuatan Tagihan Pembayaran | Sistem memproses data donasi dan meminta Payment Gateway menerbitkan kode QRIS atau nomor Virtual Account. | Mengembalikan `order_id` unik, status `PENDING`, dan tautan/QR string pembayaran. |

---

### Modul 3: Integrasi Pembayaran & Webhook (Payment Gateway & Settlement)
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-03.1** | Penanganan Webhook Otomatis | Sistem menerima notifikasi asinkron dari payment gateway ketika donatur selesai membayar. | Status transaksi otomatis berubah dari `PENDING` menjadi `PAID` tanpa intervensi manual admin. |
| **FR-03.2** | Verifikasi Keamanan Signature | Sistem memvalidasi keaslian signature hash pada setiap request webhook yang masuk. | Request dengan signature tidak valid langsung ditolak dengan status HTTP 401 Unauthorized. |
| **FR-03.3** | Pembaruan Saldo Atomik | Saat pembayaran diverifikasi, sistem menambah `collected_amount` dan `donor_count` kampanye secara atomik. | Dilakukan dalam blok transaksi basis data (`BEGIN TRANSACTION`) untuk mencegah *race condition*. |
| **FR-03.4** | Pencegahan Pembayaran Ganda (Idempotency) | Sistem memastikan notifikasi webhook berulang untuk order yang sama tidak menambah saldo berkali-kali. | Jika status transaksi sudah `PAID`, sistem mengabaikan penambahan saldo dan langsung mengembalikan HTTP 200 OK. |
| **FR-03.5** | Transaksi Kadaluarsa (Expiration) | Transaksi yang tidak dibayar dalam batas waktu (e.g. 2 jam) otomatis berstatus `EXPIRED`. | Saldo kampanye tidak bertambah dan kode QR dinonaktifkan. |

---

### Modul 4: Ucapan Otomatis, Doa Donatur, & E-Sertifikat
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-04.1** | Ucapan Terima Kasih Instan | Begitu pembayaran terverifikasi, sistem menyajikan pesan doa ucapan terima kasih resmi. | Template pesan: *"Terima kasih sudah partisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah."* |
| **FR-04.2** | Live Dinding Doa (Prayer Wall) | Pesan doa donatur yang telah membayar otomatis muncul di feed doa pada detail kampanye dan beranda. | Menampilkan nama donatur (atau "Hamba Allah"), nominal, tanggal, dan teks doa. |
| **FR-04.3** | E-Sertifikat Donatur Digital | Sistem menyediakan data terstruktur untuk pembuatan sertifikat digital donatur. | Menyediakan nomor sertifikat resmi, nama donatur, nominal, nama kampanye, dan tanggal transaksi. |
| **FR-04.4** | Tombol Berbagi Sosial (Social Share) | Sistem menyediakan tautan dan teks siap kirim ke WhatsApp, Instagram Story, dan Facebook. | Format pesan ajakan donasi otomatis terisi link kampanye terkait. |

---

### Modul 5: Transparansi & Akuntabilitas Penyaluran Dana
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-05.1** | Publikasi Pengeluaran Dana | Sistem menampilkan rincian penggunaan dana yang telah disalurkan untuk tiap program. | Menampilkan tanggal, tujuan penyaluran, jumlah nominal yang dikeluarkan, dan deskripsi barang. |
| **FR-05.2** | Unggah Bukti Nota & Kuitansi | Admin dapat mengunggah foto kuitansi/nota pembelanjaan logistik atau bantuan. | Foto bukti tersimpan di Cloud Storage dan dapat dilihat/diperbesar oleh donatur publik. |
| **FR-05.3** | Kabar Perkembangan Lapangan | Admin dapat mempublikasikan artikel kabar terbaru terkait kondisi korban di lapangan (e.g., Muratara & NTT). | Menampilkan judul update, tanggal, narasi cerita, dan foto kegiatan penyerahan. |

---

### Modul 6: Autentikasi & Manajemen Laporan Panitia
| Kode FR | Nama Fitur | Deskripsi Kebutuhan | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| **FR-06.1** | Login Khusus Pengurus Sosmas | Panitia dapat masuk ke dashboard admin menggunakan email resmi (`departmentsosmas26@gmail.com`) dan password terenkripsi. | Mengembalikan JSON Web Token (JWT) yang valid selama 7 hari. |
| **FR-06.2** | Ringkasan Metrik Dashboard | Admin dapat melihat total dana masuk, donasi pending, jumlah donatur, dan grafik donasi. | Data disajikan secara teragregasi untuk kemudahan evaluasi proker. |
| **FR-06.3** | Ekspor Data LPJ (Excel / CSV) | Admin dapat mengunduh seluruh rekaman transaksi donatur yang sukses ke dalam berkas `.xlsx` atau `.csv`. | Memuat nomor order, nama donatur, nomor WA/email, nominal, metode bayar, dan waktu bayar. |

---

## 4. Kebutuhan Non-Fungsional (Non-Functional Requirements - NFR)

```mermaid
flowchart TD
    Root["Kebutuhan Non-Fungsional (NFR)"]

    subgraph Perf["⚡ Performa & Kecepatan"]
        P1["Waktu respons API < 300 ms"]
        P2["Waktu muat halaman mobile < 1.5 detik"]
        P3["Dukungan koneksi internet minim 3G"]
    end

    subgraph Sec["🛡️ Keamanan & Integritas"]
        S1["Verifikasi Signature SHA512 Webhook"]
        S2["Sanitasi Input Doa Anti-XSS"]
        S3["Rate Limiting 10 req/menit per IP"]
        S4["Proteksi Brute-Force Login Admin"]
    end

    subgraph Rel["🔄 Ketersediaan & Keandalan"]
        R1["Zero Double Settlement (Idempotency)"]
        R2["Uptime target 99.5%"]
        R3["Database Transaction Atomic Locks"]
    end

    subgraph Usab["📱 Kemudahan Penggunaan"]
        U1["Alur donasi maksimal 3 klik"]
        U2["Mobile-first (90% akses ponsel)"]
        U3["Bebas registrasi akun donatur"]
    end

    Root --> Perf
    Root --> Sec
    Root --> Rel
    Root --> Usab
```

### NFR-1: Performa & Efisiensi (Performance)
* **NFR-1.1:** Waktu respons endpoint API publik (`GET /api/v1/campaigns`, `GET /api/v1/campaigns/:slug`) harus di bawah **300 milidetik** pada beban normal.
* **NFR-1.2:** Desain data backend harus ringan dan teroptimasi (*lightweight JSON*) agar hemat kuota dan responsif bagi 90% donatur yang mengakses melalui smartphone.

### NFR-2: Keamanan Data & Proteksi (Security)
* **NFR-2.1:** Password admin wajib di-hash menggunakan algoritma **Bcrypt** (cost factor minimal 10) atau Argon2.
* **NFR-2.2:** Seluruh komunikasi data wajib berjalan di atas protokol terenkripsi **HTTPS (SSL/TLS)**.
* **NFR-2.3:** Pembatasan frekuensi request (*Rate Limiting*): Maksimal 10 percobaan order donasi per IP per menit guna mencegah serangan spam order bot.
* **NFR-2.4:** Perlindungan privasi: Nomor kontak (WhatsApp/Email) donatur tidak boleh diekspos pada endpoint publik manapun.

### NFR-3: Keandalan Transaksi (Reliability & Consistency)
* **NFR-3.1:** Mekanisme *Database Transaction Lock* wajib diterapkan pada saat penambahan saldo kampanye untuk menjamin tidak ada *lost update* bila ada puluhan transaksi masuk dalam detik yang sama.
* **NFR-3.2:** Sistem pencatatan log transaksi (`payment_logs`) wajib menyimpan payload webhook mentah (*raw JSON*) untuk kebutuhan audit keuangan BEM.

### NFR-4: Skalabilitas & Kemudahan Pemeliharaan (Maintainability)
* **NFR-4.1:** Arsitektur kode backend dipisahkan secara modular (*Controller - Service - Repository / Model Pattern*) sehingga mudah dikembangkan lebih lanjut oleh generasi kepengurusan Sosmas berikutnya.

---

## 5. Matriks Prioritas Kebutuhan (MoSCoW Prioritization)

| Kategori | Fitur yang Termasuk |
|---|---|
| **Must Have** *(Wajib Ada di Rilis Awal)* | • Donasi 3-klik tanpa registrasi<br>• Integrasi QRIS & Bank Transfer<br>• Webhook otomatis & update saldo kampanye<br>• Transparansi laporan penyaluran dana & kuitansi<br>• Penyamaran identitas donatur ("Hamba Allah")<br>• Halaman detail kampanye & progress bar real-time<br>• Login admin panitia Sosmas |
| **Should Have** *(Sangat Penting)* | • Template pop-up doa terima kasih otomatis<br>• Dinding doa donatur (Prayer wall)<br>• Generator data e-sertifikat donatur digital<br>• Fitur share ke WhatsApp / Sosmed<br>• Ekspor rekaman donasi ke Excel untuk LPJ |
| **Could Have** *(Pelengkap Jika Waktu Cukup)* | • Notifikasi otomatis invoice via WhatsApp Gateway<br>• Filter lanjutan pencarian riwayat donasi publik via nomor transaksi |
| **Won't Have** *(Ditunda / Tidak Dibuat)* | • Sistem registrasi & login wajib bagi donatur publik *(dihindari sesuai instruksi klien agar alur donasi tidak terhambat)* |
