import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { AppConfig } from "./app/configs/app.config.js";
config();

import buildApp from "./app/app.js";
import { closePool, initialConnection } from "./app/configs/db.config.js";
import { startConsumer } from "./app/rabbitmq/fees.consumer.js";
import rabbitmqService from "./app/services/rabbitmq.service.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const startServer = async () => {
  const app = await buildApp();

  await rabbitmqService.init();
  app.register(initialConnection);
  app.register(startConsumer);

  const shutdownServer = (signal) => {
    app.log.info(`Received ${signal}, shutting down server...`);
    try {
      app.close();
      rabbitmqService.close();
      closePool();
      app.log.info("🛑 Server All services shut down successfully.");
    } catch (error) {
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => shutdownServer("SIGTERM"));
  process.on("SIGINT", () => shutdownServer("SIGINT"));

  try {
    app.listen(
      { port: AppConfig.PORT, host: AppConfig.HOST },
      (error, address) => {
        if (error) {
          app.log.error(error);
          process.exit(1);
        }
        app.log.info(`Server running on port ${address}`);
        app.log.info(`Environment: ${process.env.NODE_ENV}`);
        app.log.info(`healthcheck available at: ${address}/health`);
        app.log.info(`Swagger documentation available at: ${address}/docs`);
      }
    );
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

startServer();
