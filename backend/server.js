import { createApp } from './src/app.js';
import { connectDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';
import { logger } from './src/utils/logger.js';

async function startServer() {
  await connectDatabase(env.mongoUri);
  const app = createApp();
  app.listen(env.port, () => {
    logger.info({ port: env.port, env: env.nodeEnv }, 'VELOOP Giveaway backend listening');
  });
}

startServer().catch((err) => {
  logger.error({ err }, 'Failed to start backend server');
  process.exit(1);
});
