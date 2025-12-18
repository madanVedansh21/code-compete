// all the import statements here
import mongoose from "mongoose";
import RatingSnapshot from "../models/ratings.models.js";
import Match from "../models/matches.models.js";
import User from "../models/user.models.js";

export const getUserRatings = async (req, res) => {
  try {
    const userId = req.params.id;

    const ratings = await RatingSnapshot.find(
      { user: userId },
      { _id: 0, date: 1, rating: 1 } // important to not send _id back and what else to send back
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
    const userId = req.params.id;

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
      "-_id -googleId fullName email rating avatarUrl friends createdAt updatedAt" // will not send back _id and googleId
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
      .populate("friends", "_id -googleId fullName -email rating -avatarUrl")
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

