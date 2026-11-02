import { Router } from "express";
import { StatsController } from "./stats.controller.js";

const router = Router();

// Public: Overview & Recent Prayers
router.get("/stats/overview", StatsController.getOverview);
router.get("/prayers/recent", StatsController.getRecentPrayers);

export default router;
