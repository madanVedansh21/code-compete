import {
  joinQueue,
  popTwoPlayers,
  removeFromQueue,
} from "../redis/queue.redis.js";
import { setPresence } from "../redis/presence.redis.js";
import { createMatch, getActiveMatch, getMatch, deleteMatch } from "../redis/match.redis.js";
import { checkRateLimit } from "../redis/ratelimit.redis.js"; // still left to implement
import { runTestCases } from "../piston/apiWrapper.piston.js";
import { completeMatch } from "../controllers/match.controllers.js";
import { registerFriendDuels } from "./friend-duels.sockets.js";
import questionsArray from "../data/questions.json" with { type: "json" };

function arenaData(duel) {
  return {
    ...duel,
    questionData: questionsArray.find((question) => question.id === duel.problemId),
  };
}

async function startDuel(io, p1, p2) {
  const duel = await createMatch(p1, p2);
  if (!duel) return false;

  io.to([`user:${p1}`, `user:${p2}`]).emit("match:start", arenaData(duel));
  return true;
}

export function matchmakingHandlers(io, socket) {
  const { userId } = socket;

  socket.on("queue:join", async () => {
    try {
      await setPresence(userId);
      const activeDuel = await getActiveMatch(userId);
      if (activeDuel) {
        return socket.emit("match:start", arenaData(activeDuel));
      }
      if (!(await joinQueue(userId))) {
        return socket.emit("queue:error", { message: "You already have an active duel." });
      }
      const players = await popTwoPlayers();
      if (players && !(await startDuel(io, ...players))) {
        io.to(players.map((id) => `user:${id}`)).emit("queue:error", {
          message: "A player is already in a duel. Please search again.",
        });
      }
    } catch (error) {
      console.error("Could not start matchmaking:", error);
      socket.emit("queue:error", { message: "Failed to join matchmaking." });
    }
  });

  socket.on("queue:leave", async () => {
    try {
      await removeFromQueue(userId);
    } catch (error) {
      console.error("Could not leave matchmaking queue:", error);
    }
  });

  socket.on("disconnect", async () => {
    if (io.sockets.adapter.rooms.has(`user:${userId}`)) return;
    try {
      await removeFromQueue(userId);
    } catch (error) {
      console.error("Could not clear disconnected player from queue:", error);
    }
  });

  registerFriendDuels(io, socket, startDuel);
}

async function findPlayerDuel(matchId, userId) {
  if (typeof matchId !== "string" || !matchId) return null;
  const duel = await getMatch(matchId);
  return duel && (duel.p1 === userId || duel.p2 === userId) ? duel : null;
}

async function endDuel(io, duel, winner, reason, forfeited) {
  const matchResult = await completeMatch(duel, winner, reason);
  if (!matchResult) return false;

  io.to([`user:${duel.p1}`, `user:${duel.p2}`]).emit("match:ended", {
    matchId: duel.matchId,
    winner,
    matchResult,
    reason,
    forfeited,
  });

  await deleteMatch(duel).catch((error) => {
    console.error("Could not remove completed duel from Redis:", error);
  });
  return true;
}

export function submitHandlers(io, socket) {
  const { userId } = socket;

  socket.on("match:submit", async (data) => {
    try {
      const { matchId, code, language } = data ?? {};
      if (typeof code !== "string" || !code.trim() || language !== "cpp") {
        return socket.emit("match:submit:error", {
          success: false,
          message: "Submit a C++ solution to continue.",
        });
      }

      const duel = await findPlayerDuel(matchId, userId);
      if (!duel) {
        return socket.emit("match:submit:error", {
          success: false,
          message: "This duel is unavailable.",
        });
      }

      const rateLimit = await checkRateLimit(userId, 4, 60);
      if (!rateLimit.allowed) {
        return socket.emit("match:submit:error", {
          success: false,
          message: `Too many submissions. Please wait ${rateLimit.resetIn} seconds.`,
          resetIn: rateLimit.resetIn,
        });
      }

      const result = await runTestCases(code, language);
      if (result.allPassed) {
        if (!(await endDuel(io, duel, userId, "completed"))) {
          socket.emit("match:submit:error", {
            success: false,
            message: "This duel has already ended.",
          });
        }
        return;
      }

      socket.emit("match:submit:success", {
        success: true,
        ...result,
        remaining: rateLimit.remaining,
        resetIn: rateLimit.resetIn,
        message: `${result.passedTests}/${result.totalTests} test cases passed`,
      });
    } catch (error) {
      console.error("Failed to judge submission:", error);
      socket.emit("match:submit:error", {
        success: false,
        message: "Could not judge your submission. Please try again.",
      });
    }
  });

  socket.on("match:forfeit", async (data) => {
    try {
      const { matchId } = data ?? {};
      const duel = await findPlayerDuel(matchId, userId);
      if (duel) {
        const winner = duel.p1 === userId ? duel.p2 : duel.p1;
        if (await endDuel(io, duel, winner, "forfeit", userId)) return;
      }
      socket.emit("match:forfeit:error", {
        success: false,
        message: "This duel is unavailable.",
      });
    } catch (error) {
      console.error("Failed to forfeit duel:", error);
      socket.emit("match:forfeit:error", {
        success: false,
        message: "Could not forfeit this duel. Please try again.",
      });
    }
  });
}
