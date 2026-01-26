import Match from "../models/matches.models.js";
import User from "../models/user.models.js";

// ELO Rating calculation
// K-factor: 32 (standard for competitive games)
function calculateEloRating(winnerRating, loserRating) {
  const K = 32;

  // Expected score for winner
  const expectedWinner =
    1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));

  // Expected score for loser
  const expectedLoser =
    1 / (1 + Math.pow(10, (winnerRating - loserRating) / 400));

  // New ratings (winner gets 1, loser gets 0)
  const newWinnerRating = Math.round(winnerRating + K * (1 - expectedWinner));
  const newLoserRating = Math.round(loserRating + K * (0 - expectedLoser));

  return {
    winnerRating: newWinnerRating,
    loserRating: newLoserRating,
    winnerChange: newWinnerRating - winnerRating,
    loserChange: newLoserRating - loserRating,
  };
}

// Create match record and update ratings
export async function completeMatch(player1Id, player2Id, winnerId) {
  try {
    // Fetch both players
    const player1 = await User.findById(player1Id);
    const player2 = await User.findById(player2Id);

    if (!player1 || !player2) {
      throw new Error("Players not found");
    }

    // Store old ratings BEFORE any updates
    const oldRatingPlayer1 = player1.rating;
    const oldRatingPlayer2 = player2.rating;

    let updatedRatingPlayer1, updatedRatingPlayer2;
    let ratingChanges = { p1Change: 0, p2Change: 0 };

    // Calculate rating changes if there's a winner
    if (winnerId) {
      const isPlayer1Winner = winnerId.toString() === player1Id.toString();

      if (isPlayer1Winner) {
        const { winnerRating, loserRating, winnerChange, loserChange } =
          calculateEloRating(oldRatingPlayer1, oldRatingPlayer2);

        updatedRatingPlayer1 = winnerRating;
        updatedRatingPlayer2 = loserRating;
        ratingChanges.p1Change = winnerChange;
        ratingChanges.p2Change = loserChange;
      } else {
        const { winnerRating, loserRating, winnerChange, loserChange } =
          calculateEloRating(oldRatingPlayer2, oldRatingPlayer1);

        updatedRatingPlayer1 = loserRating;
        updatedRatingPlayer2 = winnerRating;
        ratingChanges.p1Change = loserChange;
        ratingChanges.p2Change = winnerChange;
      }
    } else {
      // Draw - no rating change
      updatedRatingPlayer1 = oldRatingPlayer1;
      updatedRatingPlayer2 = oldRatingPlayer2;
    }

    // Streak logic for both players
    console.log("updating streaks ");
    console.log(
      "Player 1 hasSolvedToday:",
      player1.streakDetails.hasSolvedToday,
    );
    console.log(
      "Player 2 hasSolvedToday:",
      player2.streakDetails.hasSolvedToday,
    );

    const streakUpdates = [];

    // For player 1
    if (!player1.streakDetails.hasSolvedToday) {
      const newCurrentStreak = player1.streakDetails.currentStreak + 1;
      const updateObj = {
        $inc: { "streakDetails.currentStreak": 1 },
        $set: { "streakDetails.hasSolvedToday": true },
      };

      // Update longestStreak if new currentStreak is greater
      if (newCurrentStreak > player1.streakDetails.longestStreak) {
        updateObj.$set["streakDetails.longestStreak"] = newCurrentStreak;
      }

      streakUpdates.push(User.findByIdAndUpdate(player1Id, updateObj));
      console.log("player 1 streak updated - new streak:", newCurrentStreak);
    } else {
      console.log("player 1 already solved today");
    }

    // For player 2
    if (!player2.streakDetails.hasSolvedToday) {
      const newCurrentStreak = player2.streakDetails.currentStreak + 1;
      const updateObj = {
        $inc: { "streakDetails.currentStreak": 1 },
        $set: { "streakDetails.hasSolvedToday": true },
      };

      // Update longestStreak if new currentStreak is greater
      if (newCurrentStreak > player2.streakDetails.longestStreak) {
        updateObj.$set["streakDetails.longestStreak"] = newCurrentStreak;
      }

      streakUpdates.push(User.findByIdAndUpdate(player2Id, updateObj));
      console.log("player 2 streak updated - new streak:", newCurrentStreak);
    } else {
      console.log("player 2 already solved today");
    }

    // Update user ratings in database
    await Promise.all([
      User.findByIdAndUpdate(player1Id, { rating: updatedRatingPlayer1 }),
      User.findByIdAndUpdate(player2Id, { rating: updatedRatingPlayer2 }),
      ...streakUpdates,
    ]);

    // Create match record
    const match = await Match.create({
      player1: player1Id,
      player2: player2Id,
      winner: winnerId || null,
      updatedRatingPlayer1,
      updatedRatingPlayer2,
      playedAt: new Date(),
    });

    return {
      match,
      ratingChanges,
      player1: {
        id: player1._id,
        name: player1.fullName,
        oldRating: oldRatingPlayer1,
        newRating: updatedRatingPlayer1,
        change: ratingChanges.p1Change,
      },
      player2: {
        id: player2._id,
        name: player2.fullName,
        oldRating: oldRatingPlayer2,
        newRating: updatedRatingPlayer2,
        change: ratingChanges.p2Change,
      },
    };
  } catch (error) {
    console.error("Error completing match:", error);
    throw error;
  }
}

// Handle forfeit
export async function forfeitMatch(player1Id, player2Id, forfeitedPlayerId) {
  // Winner is the player who didn't forfeit
  const winnerId =
    forfeitedPlayerId.toString() === player1Id.toString()
      ? player2Id
      : player1Id;

  return await completeMatch(player1Id, player2Id, winnerId);
}
