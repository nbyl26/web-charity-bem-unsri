import { Router } from "express";
import { CampaignController } from "./campaign.controller.js";
import { validateBody, validateQuery } from "../../middlewares/validate.middleware.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  createCampaignSchema,
  updateCampaignSchema,
  queryCampaignSchema,
} from "./campaign.schema.js";

const router = Router();

// Public: List & Detail
router.get("/campaigns", validateQuery(queryCampaignSchema), CampaignController.getAll);
router.get("/campaigns/:slug", CampaignController.getBySlug);

// Protected: Admin Management
router.post(
  "/admin/campaigns",
  authMiddleware,
  validateBody(createCampaignSchema),
  CampaignController.create
);
router.put(
  "/admin/campaigns/:id",
  authMiddleware,
  validateBody(updateCampaignSchema),
  CampaignController.update
);
router.delete("/admin/campaigns/:id", authMiddleware, CampaignController.delete);

export default router;
