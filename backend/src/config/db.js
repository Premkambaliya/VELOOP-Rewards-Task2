import dns from 'node:dns';
import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not configured. Add it to backend/.env before starting the server.');
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(mongoUri);
  } catch (err) {
    const isSrvLookupFailure =
      mongoUri.startsWith('mongodb+srv://') &&
      (err?.code === 'ECONNREFUSED' || err?.syscall === 'querySrv' || err?.code === 'ETIMEOUT');

    if (!isSrvLookupFailure) {
      throw err;
    }

    // Fallback to public DNS resolvers when local ISP/OS resolver blocks SRV records
    logger.warn('Local DNS refused SRV lookup; retrying Atlas connection with public DNS resolvers');
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(mongoUri);
  }

  logger.info({ dbName: mongoose.connection.name }, 'Connected to MongoDB');
  return mongoose.connection;
}
