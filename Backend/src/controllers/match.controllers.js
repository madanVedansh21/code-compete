import Match from "../models/matches.models.js";
import User from "../models/user.models.js";
import { recordSolve } from "../utils/streak.utils.js";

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

export async function completeMatch(duel, winnerId, reason) {
  const { matchId, p1, p2, problemId, problemRevision, problemTitle } = duel;
  if (!matchId || p1 === p2 || ![p1, p2, null].includes(winnerId)) {
    throw new Error("Invalid duel result");
  }

  return Match.db.transaction(async (session) => {
    if (await Match.exists({ duelId: matchId }).session(session)) {
      return null;
    }

    const player1 = await User.findById(p1).session(session);
    const player2 = await User.findById(p2).session(session);
    if (!player1 || !player2) {
      throw new Error("Players not found");
    }

    const oldRatingPlayer1 = player1.rating;
    const oldRatingPlayer2 = player2.rating;
    if (winnerId) {
      const [winner, loser] = winnerId === p1 ? [player1, player2] : [player2, player1];
      const ratings = calculateEloRating(winner.rating, loser.rating);
      winner.rating = ratings.winnerRating;
      loser.rating = ratings.loserRating;
    }

    const playedAt = new Date();
    if (reason === "completed" && winnerId) {
      const winner = winnerId === p1 ? player1 : player2;
      recordSolve(winner.streakDetails, playedAt);
    }

    await player1.save({ session });
    await player2.save({ session });

    const match = new Match({
      duelId: matchId,
      problemId,
      problemRevision,
      problemTitle,
      player1: p1,
      player2: p2,
      winner: winnerId,
      playedAt,
      updatedRatingPlayer1: player1.rating,
      updatedRatingPlayer2: player2.rating,
    });
    await match.save({ session });

    const p1Change = player1.rating - oldRatingPlayer1;
    const p2Change = player2.rating - oldRatingPlayer2;
    return {
      match,
      ratingChanges: { p1Change, p2Change },
      player1: {
        id: player1._id,
        name: player1.fullName,
        oldRating: oldRatingPlayer1,
        newRating: player1.rating,
        change: p1Change,
      },
      player2: {
        id: player2._id,
        name: player2.fullName,
        oldRating: oldRatingPlayer2,
        newRating: player2.rating,
        change: p2Change,
      },
    };
  });
}
