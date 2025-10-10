import mongoose from 'mongoose';
import { config } from '../config.js';

export async function connectMongo(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  return mongoose.connect(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000
  });
}
