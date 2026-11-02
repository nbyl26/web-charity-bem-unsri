import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";
import { sendError } from "../utils/response.js";

export function validateBody(schema: AnyZodObject) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string[]> = {};
        for (const issue of error.issues) {
          const key = issue.path.join(".") || "error";
          if (!formattedErrors[key]) {
            formattedErrors[key] = [];
          }
          formattedErrors[key].push(issue.message);
        }
        return sendError(res, "Input validation failed", 422, formattedErrors);
      }
      return sendError(res, "Validation error occurred", 400);
    }
  };
}

export function validateQuery(schema: AnyZodObject) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string[]> = {};
        for (const issue of error.issues) {
          const key = issue.path.join(".") || "query";
          if (!formattedErrors[key]) {
            formattedErrors[key] = [];
          }
          formattedErrors[key].push(issue.message);
        }
        return sendError(res, "Query validation failed", 422, formattedErrors);
      }
      return sendError(res, "Query validation error", 400);
    }
  };
}
