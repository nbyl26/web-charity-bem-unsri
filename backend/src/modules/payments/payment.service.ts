import crypto from "crypto";
import { prisma } from "../../db/prisma.js";
import { env } from "../../config/env.js";
import { NotificationService } from "../../services/notification.service.js";

export interface WebhookNotificationPayload {
  order_id: string;
  transaction_status: string; // settlement, capture, expire, cancel, deny
  status_code: string;
  gross_amount: string;
  signature_key?: string;
  payment_type?: string;
  transaction_id?: string;
  transaction_time?: string;
  [key: string]: unknown;
}

export class PaymentService {
  /**
   * Memvalidasi cryptographic signature key dari gateway (Midtrans formula)
   * Formula: SHA512(order_id + status_code + gross_amount + ServerKey)
   */
  static verifySignature(payload: WebhookNotificationPayload): boolean {
    // In local development or simulator mode, allow test signature
    if (env.NODE_ENV === "development" && (!payload.signature_key || payload.signature_key === "sandbox-bypass")) {
      return true;
    }

    if (!payload.signature_key) {
      return false;
    }

    const rawString = `${payload.order_id}${payload.status_code}${payload.gross_amount}${env.PAYMENT_SERVER_KEY}`;
    const calculatedHash = crypto.createHash("sha512").update(rawString).digest("hex");

    return calculatedHash.toLowerCase() === payload.signature_key.toLowerCase();
  }

  static async handleWebhook(payload: WebhookNotificationPayload) {
    const { order_id, transaction_status, transaction_id } = payload;

    if (!order_id) {
      throw new Error("order_id wajib disertakan dalam webhook payload");
    }

    // 1. Verifikasi Signature Keamanan
    const isSignatureValid = this.verifySignature(payload);
    if (!isSignatureValid) {
      console.warn(`⚠️ Peringatan: Signature Webhook tidak valid untuk order: ${order_id}`);
      throw new Error("Invalid payment signature");
    }

    // 2. Ambil data donasi
    const donation = await prisma.donation.findUnique({
      where: { orderId: order_id },
    });

    if (!donation) {
      console.warn(`⚠️ Order donasi tidak ditemukan di database: ${order_id}`);
      throw new Error("Donation order not found");
    }

    // 3. IDEMPOTENCY GUARD: Cek apakah transaksi sudah berstatus PAID sebelumnya
    if (donation.paymentStatus === "PAID") {
      console.log(`ℹ️ [Idempotency] Transaksi ${order_id} sudah lunas sebelumnya. Mengabaikan penambahan saldo.`);
      return { success: true, message: "Transaction already processed" };
    }

    // 4. Proses status settlement / capture (Pembayaran Berhasil)
    const isSuccess =
      transaction_status === "settlement" ||
      transaction_status === "capture" ||
      transaction_status === "success";

    if (isSuccess) {
      // 5. ATOMIC DATABASE TRANSACTION
      await prisma.$transaction(async (tx) => {
        // a. Perbarui status donasi
        await tx.donation.update({
          where: { id: donation.id },
          data: {
            paymentStatus: "PAID",
            paidAt: new Date(),
            paymentReferenceId: transaction_id || `TX-${Date.now()}`,
          },
        });

        // b. Tambahkan saldo kampanye & jumlah donatur secara atomik
        await tx.campaign.update({
          where: { id: donation.campaignId },
          data: {
            collectedAmount: { increment: donation.amount },
            donorCount: { increment: 1 },
          },
        });

        // c. Simpan jejak audit log pembayaran
        await tx.paymentLog.create({
          data: {
            donationId: donation.id,
            orderId: donation.orderId,
            eventType: transaction_status,
            rawPayload: payload as object,
          },
        });
      });

      console.log(`✅ [Payment Success] Donasi ${order_id} sebesar Rp ${Number(donation.amount).toLocaleString("id-ID")} terkonfirmasi!`);

      // Trigger Notifikasi Email Otomatis (Asinkron tanpa memblokir respon webhook)
      const campaign = await prisma.campaign.findUnique({ where: { id: donation.campaignId } });
      NotificationService.sendDonationSuccessNotification({
        orderId: donation.orderId,
        donorName: donation.donorName,
        donorEmail: donation.donorEmail,
        donorPhone: donation.donorPhone,
        amount: Number(donation.amount),
        campaignTitle: campaign?.title || "Program Kemanusiaan Sosmas",
        paidAt: new Date(),
      }).catch((err) => console.error("Notification trigger error:", err));

      return { success: true, message: "Payment settled and balance updated" };
    }

    // 6. Tangani status expired / cancel
    if (transaction_status === "expire" || transaction_status === "cancel") {
      await prisma.donation.update({
        where: { id: donation.id },
        data: { paymentStatus: "EXPIRED" },
      });
      return { success: true, message: "Payment marked as expired" };
    }

    return { success: true, message: "Notification acknowledged" };
  }

  /**
   * Endpoint simulator untuk kemudahan testing lokal tim frontend & backend
   */
  static async simulateSuccess(orderId: string) {
    const donation = await prisma.donation.findUnique({
      where: { orderId },
    });

    if (!donation) {
      throw new Error("Order donasi tidak ditemukan");
    }

    return this.handleWebhook({
      order_id: orderId,
      transaction_status: "settlement",
      status_code: "200",
      gross_amount: Number(donation.amount).toFixed(2),
      signature_key: "sandbox-bypass",
      payment_type: "qris_simulator",
      transaction_id: `SIM-${Date.now()}`,
      transaction_time: new Date().toISOString(),
    });
  }
}
