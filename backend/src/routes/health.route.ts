import { Router, Request, Response } from "express";
import { sendSuccess } from "../utils/response.js";
import { env } from "../config/env.js";

const router = Router();

router.get("/health", (_req: Request, res: Response) => {
  const healthData = {
    app_name: env.APP_NAME,
    environment: env.NODE_ENV,
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };

  return sendSuccess(
    res,
    healthData,
    "Sosmas Emergency Fundraising API is running smoothly",
    200
  );
});

export default router;
