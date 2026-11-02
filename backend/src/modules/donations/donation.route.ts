import { Router } from "express";
import rateLimit from "express-rate-limit";
import { DonationController } from "./donation.controller.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  createDonationSchema,
  uploadProofSchema,
  verifyManualDonationSchema,
} from "./donation.schema.js";

const router = Router();

// Anti-spam rate limiter for creating donations
const donationRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Terlalu banyak permintaan donasi dari IP ini. Silakan tunggu 1 menit.",
  },
});

// 1. Submit Donasi 3-Klik (QRIS / Rekening Bank Sosmas)
router.post(
  "/donations",
  donationRateLimiter,
  validateBody(createDonationSchema),
  DonationController.create
);

// 2. Pelacakan Donasi Mandiri (Solusi Masalah In-App Browser Instagram Refresh)
router.get("/donations/track", DonationController.track);

// 3. Status Pembayaran & Unduh E-Sertifikat
router.get("/donations/:order_id/status", DonationController.getStatus);
router.get("/donations/:order_id/receipt", DonationController.getReceipt);
router.get("/donations/:order_id/certificate.svg", DonationController.downloadCertificate);
router.get("/donations/:order_id/certificate", DonationController.downloadCertificate);

// 4. Upload Bukti Transfer Manual Rekening Sosmas
router.post(
  "/donations/:order_id/proof",
  validateBody(uploadProofSchema),
  DonationController.uploadProof
);

// 5. Daftar Donatur & Dinding Doa Publik per Kampanye
router.get("/campaigns/:slug/donations", DonationController.getCampaignDonations);

// ==========================================
// ADMIN ENDPOINTS (Khusus Panitia Sosmas)
// ==========================================

// 6. Rekapitulasi Donasi
router.get("/admin/donations", authMiddleware, DonationController.getAllForAdmin);

// 7. Ekspor Berkas CSV untuk LPJ Internal BEM
router.get("/admin/donations/export", authMiddleware, DonationController.exportCsv);

// 8. Verifikasi Manual Donasi Rekening Bank
router.post(
  "/admin/donations/:order_id/verify",
  authMiddleware,
  validateBody(verifyManualDonationSchema),
  DonationController.verifyManual
);

export default router;
