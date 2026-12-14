import mongoose from 'mongoose';

let mongoConnected = false;

/**
 * Connects to MongoDB if MONGODB_URI (or local default) is reachable.
 * Gracefully falls back to local JSON + Supabase store when MongoDB is offline.
 */
export const connectMongoDB = async () => {
  const uri = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim() || 'mongodb://127.0.0.1:27017/mealgenie';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000
    });
    mongoConnected = true;
    console.log(`🍃 [MongoDB] Connected successfully (${mongoose.connection.name})`);
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(`ℹ️  [MongoDB] Not connected (${err.message}). Using local JSON/Supabase persistence fallback.`);
    return false;
  }
};

export const isMongoConnected = () => mongoConnected && mongoose.connection.readyState === 1;

mongoose.connection.on('disconnected', () => {
  mongoConnected = false;
});

mongoose.connection.on('connected', () => {
  mongoConnected = true;
});

export default mongoose;
