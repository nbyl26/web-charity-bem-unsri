import { Response } from "express";

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total_items?: number;
  total_pages?: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = "Operation successful",
  statusCode = 200,
  meta?: PaginationMeta
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
}

export function sendError(
  res: Response,
  message = "An error occurred",
  statusCode = 500,
  errors?: Record<string, string[]> | unknown
) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}
