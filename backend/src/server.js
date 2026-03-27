import { buildApp } from "./app.js";
import { appEnv } from "./config.js";
import { logger } from "./lib/logger.js";
import { connectAndSeed } from "./services/bootstrap.js";

async function main() {
  await connectAndSeed();
  const app = buildApp();
  app.listen(appEnv.PORT, "0.0.0.0", () => {
    logger.info(`服务已启动: ${appEnv.PORT}`);
  });
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});
