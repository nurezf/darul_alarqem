import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGO_URL;
  if (!uri) throw new Error("MONGO_URL is not configured");

  const conn = await mongoose.connect(uri, {
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};
