import express from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import {
  getUserMatchesPerDay,
  getUserMatchesHistory,
} from "../controllers/user.controllers.js";
const router = express.Router();
// *--------- MATCH ROUTES ---------* //
router.get("/:userId/matchesPerDay", verifyJWT, getUserMatchesPerDay); // to get how many matches the user has played in a day
router.get("/history", verifyJWT, getUserMatchesHistory); // to get the user matches history with pagination
export default router;
