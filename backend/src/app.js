import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import adminGiveawayRoutes from './routes/adminGiveawayRoutes.js';
import giveawayRoutes from './routes/giveawayRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security Headers
  app.use(helmet());

  // Strict CORS Allowlist (never cors(*) in production)
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientUrls.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
      },
      credentials: true,
    })
  );

  // Payload Limit & NoSQL Injection Sanitization
  app.use(express.json({ limit: '16kb' }));
  app.use(mongoSanitize());

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'veloop-giveaway-backend',
      serverTime: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/giveaways', giveawayRoutes);
  app.use('/api/admin', adminGiveawayRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
