import { Request, Response, NextFunction } from "express";
import { PaymentService, WebhookNotificationPayload } from "./payment.service.js";
import { sendSuccess, sendError } from "../../utils/response.js";

export class PaymentController {
  static async handleWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as WebhookNotificationPayload;
      const result = await PaymentService.handleWebhook(payload);
      return sendSuccess(res, result, "Webhook processed successfully", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Invalid payment signature")) {
        return sendError(res, "Signature hash tidak valid", 401);
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }

  static async simulateSuccess(req: Request, res: Response, next: NextFunction) {
    try {
      const { order_id } = req.params;
      if (!order_id) {
        return sendError(res, "order_id wajib diisi", 400);
      }
      const result = await PaymentService.simulateSuccess(order_id);
      return sendSuccess(res, result, "Simulasi pembayaran sukses", 200);
    } catch (error) {
      if (error instanceof Error && error.message.includes("tidak ditemukan")) {
        return sendError(res, error.message, 404);
      }
      return next(error);
    }
  }
}
