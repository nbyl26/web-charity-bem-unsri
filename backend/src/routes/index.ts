import { Router } from "express";
import healthRouter from "./health.route.js";
import authRouter from "../modules/auth/auth.route.js";
import campaignRouter from "../modules/campaigns/campaign.route.js";
import donationRouter from "../modules/donations/donation.route.js";
import paymentRouter from "../modules/payments/payment.route.js";
import transparencyRouter from "../modules/transparency/transparency.route.js";
import statsRouter from "../modules/stats/stats.route.js";
import uploadRouter from "../modules/upload/upload.route.js";

const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
apiRouter.use(campaignRouter);
apiRouter.use(donationRouter);
apiRouter.use(paymentRouter);
apiRouter.use(transparencyRouter);
apiRouter.use(statsRouter);
apiRouter.use(uploadRouter);

export default apiRouter;
