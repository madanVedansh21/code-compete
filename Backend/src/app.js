import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import passport from "passport";

const app = express();

const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  }),
);

// some initial middlewares setups
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(passport.initialize());

import "./auth/google.strategy.auth.js";

// for the cronjobs
import "./cronjobs/ratingGraph.cronjobs.js";

import authRoutes from "./routes/auth.routes.js";
app.use("/auth", authRoutes);
import userRoutes from "./routes/user.routes.js";
app.use("/api/user", userRoutes);
import matchRoutes from "./routes/match.routes.js";
app.use("/api/match", matchRoutes);
export default app;
