import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { loginSchema } from "./auth.schema.js";

const router = Router();

// Public: Login Panitia
router.post("/auth/login", validateBody(loginSchema), AuthController.login);

// Protected: Get Me
router.get("/auth/me", authMiddleware, AuthController.getMe);

export default router;
