import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const server = app.listen(env.PORT, () => {
  logger.info(`Log Pose rodando em http://localhost:${env.PORT}`);
  logger.info(`Swagger UI: http://localhost:${env.PORT}/docs`);
});

const shutdown = (signal) => {
  logger.info(`Recebido ${signal}, finalizando...`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
