import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB() {
  if (isConnected) return;
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediavault';
  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected. Reconnecting...');
      isConnected = false;
    });
  } catch (err) {
    console.warn('[DB] MongoDB unavailable — running in degraded mode:', err.message);
  }
}
