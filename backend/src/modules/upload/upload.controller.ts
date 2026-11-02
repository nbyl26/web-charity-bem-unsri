import { Request, Response, NextFunction } from "express";
import { sendSuccess, sendError } from "../../utils/response.js";
import { env } from "../../config/env.js";

export class UploadController {
  static async uploadFile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return sendError(res, "Tidak ada berkas gambar yang diunggah", 400);
      }

      const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

      return sendSuccess(
        res,
        {
          file_name: req.file.filename,
          original_name: req.file.originalname,
          size_bytes: req.file.size,
          mime_type: req.file.mimetype,
          url: fileUrl,
        },
        "Berkas gambar berhasil diunggah dengan aman",
        201
      );
    } catch (error) {
      return next(error);
    }
  }
}
