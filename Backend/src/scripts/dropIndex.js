import mongoose from "mongoose";
import "dotenv/config";

const dropIndex = async () => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.DB_NAME}`);
        console.log("Connected to MongoDB.");

        const collection = mongoose.connection.collection("users");
        // List indexes to confirm name
        const indexes = await collection.indexes();
        console.log("Current Indexes:", indexes);

        try {
            await collection.dropIndex("fullName_1");
            console.log("Successfully dropped index: fullName_1");
        } catch (e) {
            console.log("Index fullName_1 might not exist or already dropped:", e.message);
        }

        process.exit(0);
    } catch (error) {
        console.error("Error dropping index:", error);
        process.exit(1);
    }
};

dropIndex();
