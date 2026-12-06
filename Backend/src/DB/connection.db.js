import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DB_NAME,
    });

    // for easy debugging
    console.log(
      `MongoDB connected: ${connectionInstance.connection.host}/${connectionInstance.connection.name}`,
    );

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error: err place 1", err);
      process.exit(1);
    });
  } catch (error) {
    console.error("MongoDB connection error: err place 2", error);
    throw error;
  }
};

export default connectDB;
