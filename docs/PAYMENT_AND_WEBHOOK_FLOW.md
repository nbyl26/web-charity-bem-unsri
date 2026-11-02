# Alur Pembayaran & Penanganan Webhook (Payment & Webhook Flow)

Dokumen ini menjelaskan arsitektur alur transaksi donasi, mulai dari saat donatur menekan tombol **"Donasi Sekarang"** hingga pembayaran terkonfirmasi secara otomatis melalui *Webhook*.

---

## 1. Diagram Alur Transaksi Lengkap (Sequence Diagram)

Berikut interaksi antara **Donatur**, **Frontend**, **Backend API**, **Payment Gateway** (e.g. Midtrans/Tripay/Xendit), dan **Database**:

```mermaid
sequenceDiagram
    autonumber
    actor Donatur as 👤 Donatur (HP/Web)
    participant FE as 💻 Frontend
    participant BE as ⚙️ Backend API
    participant DB as 🗄️ Database
    participant PG as 💳 Payment Gateway

    Note over Donatur,FE: Alur 3-Klik: Pilih Nominal -> Data Diri -> Bayar
    Donatur->>FE: 1. Isi Form Donasi (Nominal, Nama/Anonim, Doa, Metode QRIS)
    FE->>BE: 2. POST /api/v1/donations
    
    activate BE
    BE->>BE: Generate Order ID unik (DON-YYYYMMDD-XXXXX)
    BE->>PG: 3. Request Payment Charge (Amount, Order ID)
    PG-->>BE: Return Payment Token & QR Code String/URL
    BE->>DB: 4. Simpan transaksi (status: 'PENDING')
    BE-->>FE: 5. Response (order_id, qr_code_url, expires_at)
    deactivate BE

    FE->>Donatur: 6. Tampilkan QRIS di layar HP
    Donatur->>PG: 7. Scan & Bayar via BCA/GoPay/OVO/ShopeePay/Dana
    
    Note over PG,BE: Notifikasi Asinkron (Webhook Callback)
    PG->>BE: 8. POST /api/v1/payments/webhook (Payload & Signature)
    activate BE
    BE->>BE: 9. Verifikasi Keamanan Signature Hash
    BE->>DB: 10. BEGIN TRANSACTION (Atomic Lock)
    BE->>DB: - Update donations status = 'PAID'<br>- Tambah campaigns.collected_amount<br>- Tambah campaigns.donor_count + 1
    BE->>DB: COMMIT TRANSACTION
    BE->>DB: Simpan ke tabel payment_logs
    BE-->>PG: 11. Return HTTP 200 OK
    deactivate BE

    loop Polling Frontend (Tiap 3 detik)
        FE->>BE: 12. GET /api/v1/donations/:order_id/status
        BE-->>FE: Return status = 'PAID'
    end

    FE->>Donatur: 13. Muncul Modal Pop-up Ucapan Terima Kasih & Generator E-Sertifikat!
```

---

## 2. Mesin Status Pembayaran (Payment State Machine)

Setiap transaksi donasi memiliki siklus hidup (*lifecycle*) dengan status yang ketat:

```mermaid
stateDiagram-v2
    [*] --> PENDING : User submit form donasi
    
    PENDING --> PAID : Webhook status = 'settlement' / 'capture' (Sukses Bayar)
    PENDING --> EXPIRED : Melewati batas waktu (2 Jam) tanpa pembayaran
    PENDING --> FAILED : Transaksi ditolak atau error dari bank/gateway

    PAID --> [*] : Munculkan Sertifikat & Update Total Dana
    EXPIRED --> [*] : Tidak menambah total dana
    FAILED --> [*] : Tampilkan opsi coba lagi
```

---

## 3. Penanganan Keamanan & Idempotensi Webhook

### A. Bahaya Pembayaran Ganda (Race Condition & Double Settlement)
Payment Gateway memiliki mekanisme pengiriman ulang (*retry mechanism*) jika server Anda tidak merespons `200 OK` dalam 5 detik. Jika webhook dikirim 2 kali, kita harus mencegah agar saldo kampanye **tidak bertambah 2 kali**.

### B. Algoritma Penyelesaian (Idempotency Logic)
```typescript
async function handlePaymentWebhook(payload: WebhookPayload) {
  // 1. Verifikasi Keamanan Signature Hash
  const isValidSignature = verifySignature(
    payload.order_id,
    payload.status_code,
    payload.gross_amount,
    process.env.PAYMENT_SERVER_KEY
  );

  if (!isValidSignature) {
    throw new UnauthorizedError("Invalid Signature Key");
  }

  // 2. Ambil data donasi dari DB
  const donation = await db.donations.findByOrderId(payload.order_id);
  if (!donation) {
    throw new NotFoundError("Donation order not found");
  }

  // 3. IDEMPOTENCY GUARD: Cek apakah transaksi sudah berstatus PAID sebelumnya
  if (donation.payment_status === "PAID") {
    // Abaikan proses penambahan saldo, langsung kembalikan 200 OK
    return { success: true, message: "Transaction already processed" };
  }

  // 4. Jika status pembayaran sukses ('settlement' atau 'capture')
  if (payload.transaction_status === "settlement" || payload.transaction_status === "capture") {
    // 5. Jalankan dalam Database Transaction Atomik
    await db.$transaction(async (tx) => {
      // a. Update status donasi
      await tx.donations.update({
        where: { id: donation.id },
        data: {
          payment_status: "PAID",
          paid_at: new Date(),
          payment_reference_id: payload.transaction_id,
        },
      });

      // b. Tambahkan saldo kampanye & jumlah donatur secara atomik
      await tx.campaigns.update({
        where: { id: donation.campaign_id },
        data: {
          collected_amount: { increment: donation.amount },
          donor_count: { increment: 1 },
        },
      });

      // c. Simpan audit log
      await tx.payment_logs.create({
        data: {
          donation_id: donation.id,
          order_id: payload.order_id,
          event_type: payload.transaction_status,
          raw_payload: payload,
        },
      });
    });
  }

  return { success: true, message: "Payment processed successfully" };
}
```

---

## 4. Pesan Terima Kasih & Live Doa Instan

Sesuai instruksi khusus Kak Nabil, saat donatur selesai membayar, backend menyediakan respons template ucapan yang langsung dirender oleh frontend:

> **Template Pesan:**  
> *"Terima kasih sudah berpartisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah."*

Pada saat yang sama, jika donatur mengisi **pesan doa/harapan**, pesan tersebut otomatis langsung aktif dan muncul di tab *Doa Para Donatur* pada halaman detail kampanye serta feed beranda.
