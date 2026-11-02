import { Request, Response, NextFunction } from "express";
import { TransparencyService } from "./transparency.service.js";
import { sendSuccess, sendError } from "../../utils/response.js";

export class TransparencyController {
  static async getDisbursements(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      if (!slug) {
        return sendError(res, "Slug kampanye wajib diisi", 400);
      }
      const data = await TransparencyService.getDisbursements(slug);
      return sendSuccess(res, data, "Laporan penyaluran dana berhasil dimuat", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async getUpdates(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      if (!slug) {
        return sendError(res, "Slug kampanye wajib diisi", 400);
      }
      const updates = await TransparencyService.getUpdates(slug);
      return sendSuccess(res, updates, "Kabar lapangan berhasil dimuat", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async createDisbursement(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        return sendError(res, "ID kampanye wajib diisi", 400);
      }
      const result = await TransparencyService.createDisbursement(id, req.body);
      return sendSuccess(res, result, "Laporan penyaluran dana berhasil ditambahkan", 201);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async createUpdate(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        return sendError(res, "ID kampanye wajib diisi", 400);
      }
      const result = await TransparencyService.createUpdate(id, req.body);
      return sendSuccess(res, result, "Kabar terbaru berhasil dipublikasikan", 201);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }
}
