import "dotenv/config";
import app from "./app.js";

import connectDB from "./db/connection.db.js";
const port = process.env.PORT || 8000;
