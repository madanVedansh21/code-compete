import express from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { getUserRatings } from "../controllers/user.controllers.js";
const router = express.Router();

// *--------- USER ROUTES ---------* //
router.get("/:id/ratings", verifyJWT, getUserRatings); // for the frontend to get the rating to plot the graph

export default router;
