import { Router, Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import multer from "multer";
import { UploadController } from "./upload.controller.js";
import { uploadSingleImage } from "./upload.middleware.js";
import { sendError } from "../../utils/response.js";

const router = Router();

// Rate limiter khusus upload gambar (maksimal 20 upload per menit)
const uploadRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Terlalu banyak permintaan upload dari IP ini. Silakan tunggu 1 menit.",
  },
});

function handleMulterUpload(req: Request, res: Response, next: NextFunction) {
  uploadSingleImage(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return sendError(res, "Ukuran file terlalu besar. Maksimal 5 MB", 400);
      }
      return sendError(res, `Upload error: ${err.message}`, 400);
    } else if (err instanceof Error) {
      return sendError(res, err.message, 400);
    }
    next();
  });
}

// Endpoint Upload Gambar (digunakan untuk upload banner, nota kuitansi, & bukti transfer)
router.post("/upload", uploadRateLimiter, handleMulterUpload, UploadController.uploadFile);

export default router;
