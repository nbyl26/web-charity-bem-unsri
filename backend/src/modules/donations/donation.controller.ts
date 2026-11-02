import { Request, Response, NextFunction } from "express";
import { DonationService } from "./donation.service.js";
import { CertificateService } from "./certificate.service.js";
import { sendSuccess, sendError } from "../../utils/response.js";

export class DonationController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await DonationService.createDonation(req.body);
      return sendSuccess(res, result, "Instruksi donasi berhasil dibuat", 201);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async uploadProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "Order ID wajib diisi", 400);
      }
      const result = await DonationService.uploadManualProof(order_id, req.body);
      return sendSuccess(res, result, result.message, 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async verifyManual(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "Order ID wajib diisi", 400);
      }
      if (!req.user) {
        return sendError(res, "Tidak terotentikasi", 401);
      }
      const result = await DonationService.verifyManualDonation(order_id, req.user.id, req.body);
      return sendSuccess(res, result, result.message, 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async track(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.query as string;
      if (!query) {
        return sendError(res, "Query pencarian wajib diisi (Order ID, Nomor WA, atau Email)", 400);
      }
      const donations = await DonationService.trackDonation(query);
      return sendSuccess(res, donations, "Hasil pelacakan donasi berhasil dimuat", 200);
    } catch (error) {
      return next(error);
    }
  }

  static async getStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "Order ID wajib diisi", 400);
      }
      const status = await DonationService.getDonationStatus(order_id);
      return sendSuccess(res, status, "Status donasi berhasil diambil", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async getCampaignDonations(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;

      const { items, meta } = await DonationService.getCampaignDonations(slug, page, limit);
      return sendSuccess(res, items, "Daftar donatur dan doa berhasil dimuat", 200, meta);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async getReceipt(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "Order ID wajib diisi", 400);
      }
      const receipt = await DonationService.getDonationReceipt(order_id);
      return sendSuccess(res, receipt, "Data e-sertifikat berhasil dimuat", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      if (error instanceof Error && error.message.includes("hanya tersedia")) {
        return sendError(res, error.message, 400);
      }
      return next(error);
    }
  }

  static async getAllForAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const status = req.query.status as string | undefined;

      const { items, meta } = await DonationService.getAllForAdmin(page, limit, status);
      return sendSuccess(res, items, "Rekapitulasi donatur berhasil dimuat", 200, meta);
    } catch (error) {
      return next(error);
    }
  }

  static async downloadCertificate(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "Order ID wajib diisi", 400);
      }
      const receipt = await DonationService.getDonationReceipt(order_id);
      const svg = CertificateService.generateSvgCertificate({
        orderId: receipt.order_id,
        certificateNumber: receipt.certificate_number,
        donorName: receipt.donor_name,
        amount: receipt.amount,
        campaignTitle: receipt.campaign_title,
        donatedAt: new Date(receipt.paid_at || Date.now()),
      });

      res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
      res.setHeader("Content-Disposition", `inline; filename="sertifikat-donasi-${order_id}.svg"`);
      return res.status(200).send(svg);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      if (error instanceof Error && error.message.includes("hanya tersedia")) {
        return sendError(res, error.message, 400);
      }
      return next(error);
    }
  }

  static async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      const campaignId = req.query.campaign_id as string | undefined;
      const status = (req.query.status as string) || "PAID";

      const csvContent = await DonationService.exportDonationsToCsv(campaignId, status);
      const filename = `rekap-donasi-sosmas-unsri-${new Date().toISOString().slice(0, 10)}.csv`;

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(csvContent);
    } catch (error) {
      return next(error);
    }
  }
}
