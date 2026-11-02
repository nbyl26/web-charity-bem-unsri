import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../db/prisma.js";
import { sendError } from "../utils/response.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtPayload {
  userId: string;
  role: string;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, "Akses ditolak: Token autentikasi tidak ditemukan", 401);
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return sendError(res, "Akses ditolak: Format token tidak valid", 401);
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      return sendError(res, "Sesi telah berakhir atau token tidak valid", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      return sendError(res, "Pengguna tidak ditemukan", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    return next(error);
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, "Akses terlarang: Anda tidak memiliki wewenang untuk tindakan ini", 403);
    }
    next();
  };
}
