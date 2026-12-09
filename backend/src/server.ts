import "dotenv/config";
import "./config/env";
import app from "./app";
import { prisma } from "./lib/prisma";
import {
  startOrderExpiryWorker,
  stopOrderExpiryWorker,
} from "./modules/order/order-expiry.worker";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log("✅ DB connected");

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      startOrderExpiryWorker(); // BARU: jalankan setelah DB & server siap
    });

    // BARU: hentikan worker, server HTTP, dan koneksi DB secara bersih saat aplikasi dimatikan
    const shutdown = async (signal: string) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      stopOrderExpiryWorker();

      server.close(async () => {
        await prisma.$disconnect();
        console.log("✅ Server & DB closed");
        process.exit(0);
      });
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (e) {
    console.error("❌ DB connection failed:", e);
    process.exit(1);
  }
}

void bootstrap();