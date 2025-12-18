import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGO_URI}/${process.env.DB_NAME}`,
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    // for easy debugging
    console.log(`MongoDB connected: ${connectionInstance.connection.host}`);

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error: err place 1", err);
      process.exit(1);
    });
  } catch (error) {
    console.error("MongoDB connection error: err place 2", error);
  }
};

export default connectDB;
