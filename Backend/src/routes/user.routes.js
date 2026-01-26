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
  getUserByName,
  getUserMatchesPerDay,
  getUserMatchesHistory,
  updateLastSeen,
  getOnlineFriends,
  getLeaderboardData,
  getUserStats,
} from "../controllers/user.controllers.js";
const router = express.Router();

// *--------- PUBLIC USER ROUTES (No Auth Required) ---------* //
router.get("/getuser/:id", getUserByParamId); // to get a user object by id - PUBLIC for viewing profiles
router.get("/getuserbyname/:fullName", getUserByName); // to get a user object by fullName - PUBLIC for viewing profiles
router.get("/stats/:userId", getUserStats); // to get user statistics for profile page - PUBLIC
router.get("/ratings/:userId", getUserRatings); // to get rating snapshots for graph - PUBLIC
router.get("/matches-per-day/:userId", getUserMatchesPerDay); // to get daily matches for heatmap - PUBLIC

// *--------- PROTECTED USER ROUTES (Auth Required) ---------* //
// Update last seen middleware applied to all protected routes
router.use(verifyJWT, updateLastSeen);

router.get("/getuser", getUserObject); // to get the user object for the logged in user
router.get("/getUserforFrontend", getUserObject); // for the frontend to get the User object with all the details
router.post("/updateImgUrl", updateUserImageUrl); // to update the user image url
router.get("/:id/streak", getStreakCount); // to get the streak count for a user
router.get("/friendlist", getFriendList); // to get the friend list of the user
router.get("/onlineFriends", getOnlineFriends); // to get online friends based on lastSeenAt
router.get("/searchUser", handleUserQuerySearch); // to search users by query
router.get("/getMatchesHistory", getUserMatchesHistory); // to get match history with pagination
router.get("/leaderboard/data", getLeaderboardData); // to get leaderboard data
export default router;
