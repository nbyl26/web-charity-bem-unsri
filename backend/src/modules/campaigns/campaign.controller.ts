import { Request, Response, NextFunction } from "express";
import { CampaignService } from "./campaign.service.js";
import { sendSuccess, sendError } from "../../utils/response.js";
import { QueryCampaignInput } from "./campaign.schema.js";

export class CampaignController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query as unknown as QueryCampaignInput;
      const { items, meta } = await CampaignService.getAll(query);
      return sendSuccess(res, items, "Daftar kampanye berhasil dimuat", 200, meta);
    } catch (error) {
      return next(error);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      if (!slug) {
        return sendError(res, "Slug kampanye wajib diisi", 400);
      }
      const campaign = await CampaignService.getBySlug(slug);
      return sendSuccess(res, campaign, "Detail kampanye berhasil dimuat", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const newCampaign = await CampaignService.create(req.body, req.user?.id);
      return sendSuccess(res, newCampaign, "Kampanye baru berhasil dibuat", 201);
    } catch (error) {
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        return sendError(res, "ID kampanye wajib diisi", 400);
      }
      const updated = await CampaignService.update(id, req.body);
      return sendSuccess(res, updated, "Kampanye berhasil diperbarui", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        return sendError(res, "ID kampanye wajib diisi", 400);
      }
      const archived = await CampaignService.delete(id);
      return sendSuccess(res, archived, "Kampanye berhasil diarsipkan", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }
}
