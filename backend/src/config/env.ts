import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("5000").transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().default("Sosmas Emergency Fundraising API"),
  FRONTEND_URL: z.string().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(10, "JWT_SECRET must be at least 10 chars"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PAYMENT_GATEWAY_PROVIDER: z.string().default("midtrans"),
  PAYMENT_SERVER_KEY: z.string().default("SB-Mid-server-simulator-key-2026"),
  PAYMENT_IS_PRODUCTION: z.string().default("false").transform((val) => val === "true"),
  RATE_LIMIT_WINDOW_MS: z.string().default("60000").transform((val) => parseInt(val, 10)),
  RATE_LIMIT_MAX: z.string().default("100").transform((val) => parseInt(val, 10)),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
