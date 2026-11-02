import cron from "node-cron";
import { prisma } from "../db/prisma.js";

/**
 * Membersihkan transaksi PENDING yang telah melewati batas waktu expiresAt
 */
export async function runExpiryCleanup(): Promise<number> {
  try {
    const now = new Date();
    const result = await prisma.donation.updateMany({
      where: {
        paymentStatus: "PENDING",
        expiresAt: { lt: now },
      },
      data: {
        paymentStatus: "EXPIRED",
      },
    });

    if (result.count > 0) {
      console.log(`🧹 [Cron Job] Berhasil memperbarui ${result.count} transaksi kadaluarsa menjadi EXPIRED.`);
    }

    return result.count;
  } catch (error) {
    console.error("❌ [Cron Job Error] Gagal membersihkan transaksi kadaluarsa:", error);
    return 0;
  }
}

/**
 * Menginisialisasi scheduler otomatis berjalan setiap 10 menit
 */
export function initExpiryCronJob() {
  // Jadwal: setiap 10 menit ('*/10 * * * *')
  cron.schedule("*/10 * * * *", async () => {
    await runExpiryCleanup();
  });

  console.log("⏰ [Cron Job] Pembersih transaksi kadaluarsa otomatis aktif (Interval: 10 Menit).");
}
