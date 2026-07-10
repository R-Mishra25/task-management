import mongoose from 'mongoose';
import { config } from './env.js';

let connectionPromise;
let listenersRegistered = false;

mongoose.set('bufferCommands', false);

export async function connectDB() {
  if (!config.mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: config.dbServerSelectionTimeoutMs,
      connectTimeoutMS: config.dbConnectTimeoutMs,
      socketTimeoutMS: config.dbSocketTimeoutMs,
      family: 4,
    }).then((mongooseInstance) => {
      console.log('MongoDB Atlas connected');
      return mongooseInstance.connection;
    });
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB runtime error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    listenersRegistered = true;
  }

  try {
    return await connectionPromise;
  } catch (error) {
    connectionPromise = undefined;
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}
