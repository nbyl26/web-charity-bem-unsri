import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import path from "path";
import { env } from "./config/env.js";
import apiRouter from "./routes/index.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app: Application = express();

// 1. Enterprise Security Headers (Helmet)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Agar gambar upload dapat ditampilkan di frontend
    contentSecurityPolicy: false, // Dinonaktifkan untuk API backend
  })
);

// 2. Response Compression (Gzip / Deflate - Hemat Kuota & Tidak Ngelag di HP)
app.use(compression());

// 3. Strict CORS Whitelist
app.use(
  cors({
    origin: [
      env.FRONTEND_URL,
      "http://localhost:3000",
      "http://localhost:5173",
      "https://sosmas.sriwijaya",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// 4. Global Anti-DDoS Rate Limiter
const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan ke server dari IP ini, silakan coba beberapa saat lagi.",
  },
});
app.use(globalLimiter);

// 5. Brute-Force Protection pada Rute Login Admin (Maksimal 5 percobaan gagal per 15 menit)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login yang gagal. Silakan tunggu 15 menit demi keamanan akun.",
  },
});
app.use("/api/v1/auth/login", loginLimiter);

// 6. Request Body Parser dengan Batas Ukuran (Anti-Buffer Exhaustion DoS)
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// 7. HTTP Request Logger
if (env.NODE_ENV !== "test") {
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
}

// 8. Serving Static Uploads (Banner & Bukti Nota dengan Cache-Control 7 Hari)
app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"), {
    maxAge: "7d",
    dotfiles: "ignore",
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

// 9. Root Route
app.get("/", (_req, res) => {
  res.json({
    name: env.APP_NAME,
    status: "active",
    docs: "/api/v1/health",
  });
});

// 10. API v1 Aggregate Routes
app.use("/api/v1", apiRouter);

// 11. Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
