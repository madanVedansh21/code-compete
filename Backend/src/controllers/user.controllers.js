// all the import statements here
import mongoose from "mongoose";
import RatingSnapshot from "../models/ratings.models.js";
import Match from "../models/matches.models.js";
import User from "../models/user.models.js";
import { currentStreak } from "../utils/streak.utils.js";

export const getUserRatings = async (req, res) => {
  try {
    const userId = req.params.userId;

    const ratings = await RatingSnapshot.find(
      { user: userId },
      { _id: 0, date: 1, rating: 1 }, // important to not send _id back and what else to send back
    ).sort({
      date: 1,
    });

    return res.status(200).json({
      success: true,
      data: ratings,
    });
  } catch (error) {
    console.error("Error in getUserRatings:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
// more controller functions can be added below

// the controller to get how many matches the user has played in a day
export const getUserMatchesPerDay = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!mongoose.isObjectIdOrHexString(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }


    // Aggregate matches grouped by day using the efficient indexes
    const matchesPerDay = await Match.aggregate([
      {
        $match: {
          $or: [
            { player1: new mongoose.Types.ObjectId(userId) },
            { player2: new mongoose.Types.ObjectId(userId) },
          ],
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$playedAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          count: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: matchesPerDay, // can use as its length property to get total matches played
      // and also will help in showing the  matches you played on a day
    });
  } catch (error) {
    console.error("Error in getUserMatchesPerDay:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
// controller for to get the ratings user object for a particular user id
export const getUserObject = async (req, res) => {
  // the verifyJwt middleware will provide the user id in req.userId
  try {
    const userId = req.userId;
    const user = await User.findById(userId).select(
      "-googleId -password -refreshToken",
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserObject:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// this function will get the friend list of the user as object with key as friend that is array of objects {"friend": [ {}, {}, ...] }
export const getFriendList = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId)
      .populate("friends", "-googleId -password -refreshToken")
      .select("friends");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      data: user.friends,
    });
  } catch (error) {
    console.error("Error in getFriendList:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const addFriendToList = async (req, res) => {
  try {
    const fullName = req.body;
    const userId = req.userId; // to add the friend to this user's friend list

    const friend = await User.findOne({ fullName: fullName }).select(
      "_id fullName email rating avatarUrl",
    );

    if (!friend) {
      return res.status(404).json({ message: "Friend not found" });
    }

    // adding the user into users friend list
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // check if the friend is already in the user's friend list
    if (user.friends.includes(friend._id)) {
      return res
        .status(400)
        .json({ message: "Friend is already in your friend list" });
    }

    if (friend._id.toString() === userId) {
      return res
        .status(400)
        .json({ message: "You cannot add yourself as a friend" });
    }

    user.friends.push(friend._id);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Friend added successfully",
      data: friend,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "something went wrong while adding friend" });
  }
};

export const updateUserImageUrl = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findOne({ _id: userId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const { avatarUrl } = req.body ?? {};
    if (typeof avatarUrl !== "string") {
      return res.status(400).json({ message: "An avatar URL is required" });
    }
    user.avatarUrl = avatarUrl;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "User image url updated successfully",
    });
  } catch (error) {
    console.error("Error updating avatar:", error);
    return res.status(500).json({ message: "Could not update avatar" });
  }
};

export const removeFriendFromList = async (req, res) => {
  try {
    const friendId = req.body.friendId; // the id of the friend to be removed
    const userId = req.userId; // to remove the friend from this user's friend list

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const friend = await User.findById(friendId);
    if (!friend) {
      return res.status(404).json({ message: "Friend not found" });
    }

    // check if the friend is in the user's friend list
    if (!user.friends.includes(friendId)) {
      return res
        .status(400)
        .json({ message: "Friend is not in your friend list" });
    }

    // Remove friend from user's list
    user.friends = user.friends.filter(
      (frdId) => frdId.toString() !== friendId,
    );
    await user.save();

    // Remove user from friend's list (bidirectional removal)
    friend.friends = friend.friends.filter(
      (frdId) => frdId.toString() !== userId,
    );
    await friend.save();

    return res.status(200).json({
      success: true,
      message: "Friend removed successfully",
    });
  } catch (error) {
    console.error("Error in removeFriendFromList:", error);
    res
      .status(500)
      .json({ message: "something went wrong while removing friend" });
  }
};

export const getStreakCount = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("streakDetails");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      data: {
        streakCount: currentStreak(user.streakDetails),
      },
    });
  } catch (error) {
    console.error("Error in getStreakCount:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const handleUserQuerySearch = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query || query.trim() === "") {
      return res.status(200).json([]); // return empty array for empty query
    }
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape special characters for regex for attacks
    const regex = new RegExp(escaped, "i"); // case-insensitive regex for matching
    const users = await User.find({ fullName: { $regex: regex } })
      .select("_id fullName email rating avatarUrl")
      .limit(10);
    return res.status(200).json(users);
  } catch (error) {
    console.error("Error in handleUserQuerySearch:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getUserMatchesHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 6);
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isSafeInteger((page - 1) * limit)) {
      return res.status(400).json({ message: "Invalid pagination" });
    }
    const skip = (page - 1) * limit;

    const matches = await Match.find({
      $or: [
        { player1: new mongoose.Types.ObjectId(userId) },
        { player2: new mongoose.Types.ObjectId(userId) },
      ],
    })
      .populate("player1", "fullName avatarUrl rating")
      .populate("player2", "fullName avatarUrl rating")
      .sort({ playedAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalMatches = await Match.countDocuments({
      $or: [
        { player1: new mongoose.Types.ObjectId(userId) },
        { player2: new mongoose.Types.ObjectId(userId) },
      ],
    });

    // Transform matches to include opponent info and result
    const transformedMatches = matches.map((match) => {
      const isPlayer1 = match.player1?._id.toString() === userId;
      const opponent = isPlayer1 ? match.player2 : match.player1;

      let result = "draw";
      if (match.winner) {
        result = match.winner.toString() === userId ? "win" : "loss";
      }

      return {
        id: match._id,
        opponentName: opponent?.fullName ?? "Unknown player",
        opponentAvatar: opponent?.avatarUrl,
        opponentRating: opponent?.rating,
        result: result,
        problemTitle: match.problemTitle || "Problem N/A",
        date: match.playedAt,
        playedAt: match.playedAt,
      };
    });

    return res.status(200).json({
      success: true,
      matches: transformedMatches,
      total: totalMatches,
    });
  } catch (error) {
    console.error("Error in getUserMatchesHistory:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getUserByParamId = async (req, res) => {
  try {
    console.log("getUserByParamId called with id:", req.params.id);
    const userId = req.params.id;
    const user = await User.findById(userId).select(
      "_id fullName rating avatarUrl createdAt",
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserByParamId:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get user by fullName
export const getUserByName = async (req, res) => {
  try {
    console.log("getUserByName called with name:", req.params.fullName);
    const fullName = req.params.fullName;
    const user = await User.findOne({ fullName: fullName }).select(
      "_id fullName rating avatarUrl createdAt",
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserByName:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Update user's lastSeenAt timestamp
export const updateLastSeen = async (req, res, next) => {
  try {
    if (req.userId) {
      await User.findByIdAndUpdate(req.userId, {
        lastSeenAt: new Date(),
      });
    }
  } catch (error) {
    console.error("Error updating lastSeenAt:", error);
  }
  next();
};

// Get online friends (friends seen within last 5 minutes)
export const getOnlineFriends = async (req, res) => {
  try {
    const userId = req.userId;
    const ONLINE_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds

    // Get user with friends
    const user = await User.findById(userId)
      .populate("friends", "fullName email rating avatarUrl lastSeenAt")
      .select("friends");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Filter friends who are online (seen within threshold)
    const now = new Date();
    const onlineFriends = user.friends.filter((friend) => {
      if (!friend.lastSeenAt) return false;
      const timeSinceLastSeen = now - new Date(friend.lastSeenAt);
      return timeSinceLastSeen < ONLINE_THRESHOLD;
    });

    return res.status(200).json({
      success: true,
      data: onlineFriends,
      count: onlineFriends.length,
    });
  } catch (error) {
    console.error("Error in getOnlineFriends:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getLeaderboardData = async (req, res) => {
  try {
    const topN = Number(req.query.top ?? 10);
    if (!Number.isInteger(topN) || topN < 1 || topN > 100) {
      return res.status(400).json({ message: "Invalid leaderboard size" });
    }
    const users = await User.find()
      .select("_id fullName rating avatarUrl")
      .sort({ rating: -1 })
      .limit(topN);

    // Get wins and losses for each user
    const leaderboard = await Promise.all(
      users.map(async (user, index) => {
        const wins = await Match.countDocuments({
          winner: user._id,
        });
        const losses = await Match.countDocuments({
          $or: [
            { player1: user._id, winner: { $nin: [user._id, null] } },
            { player2: user._id, winner: { $nin: [user._id, null] } },
          ],
        });

        return {
          rank: index + 1,
          _id: user._id,
          name: user.fullName,
          rating: user.rating,
          avatar: user.avatarUrl,
          wins,
          losses,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error("Error in getLeaderboardData:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const searchUserByName = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query || query.trim() === "") {
      return res.status(200).json([]); // return empty array for empty query
    }
    // Escape special characters to prevent regex injection attacks
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i"); // case-insensitive regex for matching

    const users = await User.find({ fullName: { $regex: regex } })
      .select("_id fullName email rating avatarUrl")
      .limit(10);

    return res.status(200).json(users);
  } catch (error) {
    console.error("Error in searchUserByName:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Get user statistics for profile page
export const getUserStats = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Verify user exists
    const user = await User.findById(userId).select("streakDetails");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Get all matches for this user
    const matches = await Match.find({
      $or: [
        { player1: new mongoose.Types.ObjectId(userId) },
        { player2: new mongoose.Types.ObjectId(userId) },
      ],
    }).sort({ playedAt: -1 });

    const totalMatches = matches.length;

    // Calculate victories and defeats
    let victories = 0;
    let defeats = 0;
    let totalRatingChange = 0;

    matches.forEach((match) => {
      const isPlayer1 = match.player1.toString() === userId;

      if (match.winner) {
        if (match.winner.toString() === userId) {
          victories++;
        } else {
          defeats++;
        }
      }

      // Calculate rating change for this match
      if (isPlayer1 && match.updatedRatingPlayer1) {
        // For player1, we need to find their rating before this match
        // Rating change is the difference between updated rating and previous
        const ratingChange = match.updatedRatingPlayer1;
        totalRatingChange += ratingChange;
      } else if (!isPlayer1 && match.updatedRatingPlayer2) {
        const ratingChange = match.updatedRatingPlayer2;
        totalRatingChange += ratingChange;
      }
    });

    // Calculate win rate
    const winRate =
      totalMatches > 0 ? Math.round((victories / totalMatches) * 100) : 0;

    // Calculate average rating (approximate based on current rating)
    const avgRating =
      totalMatches > 0 ? Math.round(totalRatingChange / totalMatches) : 0;

    // Get matches this week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const matchesThisWeek = matches.filter(
      (match) => new Date(match.playedAt) >= oneWeekAgo,
    ).length;

    // Get matches last week for weekly change calculation
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const matchesLastWeek = matches.filter((match) => {
      const matchDate = new Date(match.playedAt);
      return matchDate >= twoWeeksAgo && matchDate < oneWeekAgo;
    }).length;

    // Calculate weekly change percentage
    const weeklyChange =
      matchesLastWeek > 0
        ? Math.round(
            ((matchesThisWeek - matchesLastWeek) / matchesLastWeek) * 100,
          )
        : matchesThisWeek > 0
          ? 100
          : 0;

    // Get streak info from user model
    const bestStreak = user.streakDetails?.longestStreak || 0;
    const activeStreak = currentStreak(user.streakDetails);

    return res.status(200).json({
      success: true,
      data: {
        totalMatches,
        victories,
        defeats,
        winRate,
        avgRating,
        bestStreak,
        currentStreak: activeStreak,
        matchesThisWeek,
        weeklyChange,
      },
    });
  } catch (error) {
    console.error("Error in getUserStats:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Friend Request Controllers
export const sendFriendRequest = async (req, res) => {
  try {
    const fromUserId = req.userId; // logged in user sending the request
    const toUserId = req.params.userId; // user receiving the request

    if (fromUserId === toUserId) {
      return res
        .status(400)
        .json({ message: "You cannot send a friend request to yourself" });
    }

    const fromUser = await User.findById(fromUserId);
    const toUser = await User.findById(toUserId);

    if (!fromUser || !toUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if already friends
    if (fromUser.friends.includes(toUserId)) {
      return res.status(400).json({ message: "Already friends" });
    }

    // Check if request already exists
    const existingRequest = toUser.friendRequests.find(
      (req) => req.from.toString() === fromUserId,
    );
    if (existingRequest) {
      return res.status(400).json({ message: "Friend request already sent" });
    }

    // Add friend request
    toUser.friendRequests.push({ from: fromUserId });
    await toUser.save();

    return res.status(200).json({
      success: true,
      message: "Friend request sent successfully",
    });
  } catch (error) {
    console.error("Error in sendFriendRequest:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getFriendRequests = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId)
      .populate("friendRequests.from", "fullName email avatarUrl rating")
      .select("friendRequests");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      data: user.friendRequests,
    });
  } catch (error) {
    console.error("Error in getFriendRequests:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getPendingRequestsCount = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select("friendRequests");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      count: user.friendRequests.length,
    });
  } catch (error) {
    console.error("Error in getPendingRequestsCount:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.userId; // logged in user accepting the request
    const requestId = req.params.requestId; // the _id of the request in friendRequests array

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Find the friend request
    const requestIndex = user.friendRequests.findIndex(
      (req) => req._id.toString() === requestId,
    );
    if (requestIndex === -1) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    const fromUserId = user.friendRequests[requestIndex].from;

    // Add both users to each other's friend lists
    user.friends.push(fromUserId);
    user.friendRequests.splice(requestIndex, 1);
    await user.save();

    // Add current user to the other user's friend list
    const fromUser = await User.findById(fromUserId);
    if (fromUser) {
      fromUser.friends.push(userId);
      await fromUser.save();
    }

    return res.status(200).json({
      success: true,
      message: "Friend request accepted",
    });
  } catch (error) {
    console.error("Error in acceptFriendRequest:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const rejectFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const requestId = req.params.requestId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Find and remove the friend request
    const requestIndex = user.friendRequests.findIndex(
      (req) => req._id.toString() === requestId,
    );
    if (requestIndex === -1) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    user.friendRequests.splice(requestIndex, 1);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Friend request rejected",
    });
  } catch (error) {
    console.error("Error in rejectFriendRequest:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const checkFriendRequestStatus = async (req, res) => {
  try {
    const fromUserId = req.userId; // logged in user
    const toUserId = req.params.userId; // the user we're checking status with

    const fromUser = await User.findById(fromUserId);
    const toUser = await User.findById(toUserId);

    if (!fromUser || !toUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if already friends
    const areFriends = fromUser.friends.includes(toUserId);

    // Check if request already sent
    const requestSent = toUser.friendRequests.some(
      (req) => req.from.toString() === fromUserId,
    );

    return res.status(200).json({
      success: true,
      data: {
        areFriends,
        requestSent,
      },
    });
  } catch (error) {
    console.error("Error in checkFriendRequestStatus:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
