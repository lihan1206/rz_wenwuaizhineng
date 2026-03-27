import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pinoHttp from "pino-http";
import { appEnv } from "./config.js";
import { logger } from "./lib/logger.js";
import { errorMw, notFound } from "./middleware/error-mw.js";
import { adminRouter } from "./routes/admin-router.js";
import { artifactRouter } from "./routes/artifact-router.js";
import { authRouter } from "./routes/auth-router.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildApp() {
  const app = express();

  app.use(
    cors({
      origin: appEnv.CORS_ORIGIN
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(
    pinoHttp({
      logger
    })
  );

  app.use("/static", express.static(path.join(__dirname, "public")));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok"
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/artifacts", artifactRouter);
  app.use("/api/admin", adminRouter);
  app.use(notFound);
  app.use(errorMw);

  return app;
}
