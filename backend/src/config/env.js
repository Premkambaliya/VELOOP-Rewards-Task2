import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (!process.env.JWT_SECRET || !process.env.REFRESH_SECRET)) {
  throw new Error('JWT_SECRET and REFRESH_SECRET must be set in production environment.');
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret:
    process.env.JWT_SECRET || (isTest ? 'test_jwt_secret_for_vitest_only_32chars' : 'dev_jwt_secret_change_in_prod'),
  refreshSecret:
    process.env.REFRESH_SECRET ||
    (isTest ? 'test_refresh_secret_for_vitest_only_32chars' : 'dev_refresh_secret_change_in_prod'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
};
