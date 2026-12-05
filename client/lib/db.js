import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGO_URI;

let cached = globalThis.mongooseConnection;
if (!cached) cached = globalThis.mongooseConnection = { conn: null, promise: null };

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("Please define MONGO_URI in your environment variables.");
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
  return cached.conn;
}
