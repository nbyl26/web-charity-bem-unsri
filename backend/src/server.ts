import app from "./app.js";
import { env } from "./config/env.js";
import { initExpiryCronJob } from "./jobs/expiry.cron.js";

const server = app.listen(env.PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 ${env.APP_NAME}`);
  console.log(`🌐 Server berjalan di: http://localhost:${env.PORT}`);
  console.log(`🩺 Health check URL: http://localhost:${env.PORT}/api/v1/health`);
  console.log(`⚙️  Environment: ${env.NODE_ENV}`);
  console.log(`==================================================\n`);

  // Start background cron jobs
  initExpiryCronJob();
});

// Graceful Shutdown
process.on("SIGTERM", () => {
  console.log("⚠️ SIGTERM signal received: closing HTTP server...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\n⚠️ SIGINT signal received: closing HTTP server...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});
