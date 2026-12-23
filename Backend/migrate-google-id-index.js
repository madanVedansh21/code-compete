import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/user.models.js";

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME,
    autoIndex: false,
    autoCreate: false,
  });

  const indexes = await User.collection.indexes();
  const legacy = indexes.find(({ name }) => name === "googleId_1");
  if (legacy && (legacy.key.googleId !== 1 || Object.keys(legacy.key).length !== 1
      || !legacy.unique || legacy.sparse || legacy.partialFilterExpression)) {
    throw new Error("Unexpected definition for googleId_1");
  }

  await User.collection.createIndex(
    { googleId: 1 },
    { name: "googleId_unique_sparse", unique: true, sparse: true },
  );
  if (legacy) await User.collection.dropIndex(legacy.name);
  console.log("Google ID index is now unique and sparse.");
} finally {
  await mongoose.disconnect();
}
