import express from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import {
  getUserRatings,
  getUserObject,
  updateUserImageUrl,
  getStreakCount,
  getFriendList,
  handleUserQuerySearch,
  getUserByParamId,
  getUserMatchesPerDay,
  getUserMatchesHistory,
} from "../controllers/user.controllers.js";
const router = express.Router();

// *--------- USER ROUTES ---------* //
router.get("/getuser", verifyJWT, getUserObject); // to get the user object for the logged in user
router.get("/:id/ratings", verifyJWT, getUserRatings); // for the frontend to get the rating to plot the graph
router.get("/getUserforFrontend", verifyJWT, getUserObject); // for the frontend to get the User object with all the details
router.post("/updateImgUrl", verifyJWT, updateUserImageUrl); // to update the user image url
router.get("/:id/streak", verifyJWT, getStreakCount); // to get the streak count for a user
router.get("/friendlist", verifyJWT, getFriendList); // to get the friend list of the user
router.get("/searchUser", verifyJWT, handleUserQuerySearch); // to search users by query
router.get("/getuser/:id", verifyJWT, getUserByParamId); // to get a friend user object by id
router.get("/getDailyMatches", verifyJWT, getUserMatchesPerDay); // to get daily matches
router.get("/getMatchesHistory", verifyJWT, getUserMatchesHistory); // to get match history with pagination
export default router;
