import { Router } from "express";
import { PaymentController } from "./payment.controller.js";

const router = Router();

// Machine-to-Machine: Payment Gateway Webhook
router.post("/payments/webhook", PaymentController.handleWebhook);

// Development Sandbox Simulator: Allows Frontend & Backend testing without real money
router.post("/payments/simulate-success/:order_id", PaymentController.simulateSuccess);

export default router;
