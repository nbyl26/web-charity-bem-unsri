import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/response.js";
import { env } from "../config/env.js";
import { ZodError } from "zod";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("❌ Unhandled Error:", err);

  if (err instanceof ZodError) {
    const formattedErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".");
      if (!formattedErrors[key]) {
        formattedErrors[key] = [];
      }
      formattedErrors[key].push(issue.message);
    }
    return sendError(res, "Validation error", 422, formattedErrors);
  }

  const statusCode = (err as { status?: number; statusCode?: number }).statusCode || 500;
  const message = err.message || "Internal server error";

  return sendError(
    res,
    message,
    statusCode,
    env.NODE_ENV === "development" ? { stack: err.stack } : undefined
  );
}
