import { Router } from "express";
import { TransparencyController } from "./transparency.controller.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { createDisbursementSchema, createUpdateSchema } from "./transparency.schema.js";

const router = Router();

// Public: Transparency reports & field updates
router.get("/campaigns/:slug/reports", TransparencyController.getDisbursements);
router.get("/campaigns/:slug/updates", TransparencyController.getUpdates);

// Protected: Admin posting disbursements & updates
router.post(
  "/admin/campaigns/:id/reports",
  authMiddleware,
  validateBody(createDisbursementSchema),
  TransparencyController.createDisbursement
);

router.post(
  "/admin/campaigns/:id/updates",
  authMiddleware,
  validateBody(createUpdateSchema),
  TransparencyController.createUpdate
);

export default router;
