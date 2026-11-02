import { Request, Response, NextFunction } from "express";
import { StatsService } from "./stats.service.js";
import { sendSuccess } from "../../utils/response.js";

export class StatsController {
  static async getOverview(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await StatsService.getOverview();
      return sendSuccess(res, stats, "Statistik dampak sosial berhasil dimuat", 200);
    } catch (error) {
      return next(error);
    }
  }

  static async getRecentPrayers(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 6;
      const prayers = await StatsService.getRecentPrayers(limit);
      return sendSuccess(res, prayers, "Doa donatur terbaru berhasil dimuat", 200);
    } catch (error) {
      return next(error);
    }
  }
}
