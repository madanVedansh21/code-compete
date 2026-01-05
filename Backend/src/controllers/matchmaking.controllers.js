// contains controllers for matchmaking , like geting a question geting testcases and shit
import questionsArray from "../data/questions.json" assert { type: "json" }; // this assert is to tell the node modules that you are importing a json file
import testCasesArray from "../data/testcases.json" assert { type: "json" };
import Match from "../models/matches.models.js";
import RatingSnapshot from "../models/ratings.models.js";
import User from "../models/user.models.js";

export const getQuestions = (req, res) => {
  try {
    // Generate random index (0 to questionsArray.length - 1)
    const randomIndex = Math.floor(Math.random() * questionsArray.length);
    const singleQues = questionsArray[randomIndex];

    return res.status(200).json({
      success: true,
      data: singleQues,
    });
  } catch (err) {
    console.error("Error in getQuestions:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// expects the questionId to get the testcases for that same question
// and sends back the testcases as json response
export const getTestCases = (req, res) => {
  try {
    const questionIndex = req.params.questionIndex;
    const testCase = testCasesArray[questionIndex];
    return res.status(200).json({
      success: true,
      data: testCase,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "failed getting testcases",
    });
  }
};

// making a controller to get the winner and then update the match record and schema and rating and all
export const handleWinner = async (req, res) => {
  try {
    const { winnerId, loserId } = req.body;

    // Validate required fields
    if (!winnerId || !loserId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: winnerId, loserId",
      });
    }

    // Fetch both users
    const [winner, loser] = await Promise.all([
      User.findById(winnerId),
      User.findById(loserId),
    ]);

    if (!winner || !loser) {
      return res.status(404).json({
        success: false,
        message: "Winner or loser not found in database",
      });
    }

    // Update ratings: winner +69, loser -69
    const ratingChange = 69;
    const newWinnerRating = winner.rating + ratingChange;
    const newLoserRating = Math.max(0, loser.rating - ratingChange); // Don't go below 0

    // Update both users' ratings
    await Promise.all([
      User.findByIdAndUpdate(winnerId, { rating: newWinnerRating }),
      User.findByIdAndUpdate(loserId, { rating: newLoserRating }),
    ]);

    // Create new match record
    const match = await Match.create({
      player1: winnerId,
      player2: loserId,
      winner: winnerId,
      updatedRatingPlayer1: newWinnerRating,
      updatedRatingPlayer2: newLoserRating,
      playedAt: new Date(),
    });

    // Create rating snapshots for both users
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await Promise.all([
      RatingSnapshot.create({
        user: winnerId,
        date: today,
        rating: newWinnerRating,
      }),
      RatingSnapshot.create({
        user: loserId,
        date: today,
        rating: newLoserRating,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Match completed and ratings updated",
      data: {
        match,
        winner: {
          id: winnerId,
          oldRating: winner.rating,
          newRating: newWinnerRating,
          change: `+${ratingChange}`,
        },
        loser: {
          id: loserId,
          oldRating: loser.rating,
          newRating: newLoserRating,
          change: `-${ratingChange}`,
        },
      },
    });
  } catch (error) {
    console.error("Error in handleWinner:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
