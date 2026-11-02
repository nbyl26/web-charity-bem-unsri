import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service.js";
import { sendSuccess, sendError } from "../../utils/response.js";

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body);
      return sendSuccess(res, result, "Login panitia berhasil", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak sesuai")) {
        return sendError(res, error.message, 401);
      }
      return next(error);
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, "Tidak terotentikasi", 401);
      }
      const user = await AuthService.getMe(req.user.id);
      return sendSuccess(res, user, "Data profil panitia berhasil dimuat", 200);
    } catch (error) {
      return next(error);
    }
  }
}
