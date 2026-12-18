import {
  joinQueue,
  popTwoPlayers,
  removeFromQueue,
} from "../redis/queue.redis.js";
import { isUserPresent } from "../redis/presence.redis.js";
import { createMatch, getMatch, deleteMatch } from "../redis/match.redis.js";
import { checkRateLimit } from "../redis/ratelimit.redis.js"; // still left to implement
import { runTestCases } from "../piston/apiWrapper.piston.js";
import { completeMatch } from "../controllers/match.controllers.js";
import questionsArray from "../data/questions.json" with { type: "json" };

export function matchmakingHandlers(io, socket) {
  const userId = socket.userId;

  console.log(` Setting up matchmaking handlers for user ${userId}`);

  // USER CLICKS "FIND DUEL"
  socket.on("queue:join", async () => {
    try {
      // console.log(`is it joinign 2 debugg hojaa `);
      console.log(` User ${userId} joined matchmaking queue`);

      // 1. Add user to queue
      await joinQueue(userId);
      console.log(` User ${userId} added to queue`);

      // 2. Try to pop two players
      console.log(` Attempting to pop two players from queue...`);
      const players = await popTwoPlayers();
      console.log(` popTwoPlayers result:`, players);
      if (!players) {
        console.log(` Not enough players yet, waiting for more...`);
        return; // Not enough players yet
      }
      console.log(` Players popped from queue: ${players.join(", ")}`);
      const [p1, p2] = players;

      // 3. Presence check (AFK detection)
      const p1Active = await isUserPresent(p1);
      const p2Active = await isUserPresent(p2);

      if (!p1Active || !p2Active) {
        console.log(` Presence fail → p1:${p1Active}, p2:${p2Active}`);

        if (p1Active) await joinQueue(p1);
        if (p2Active) await joinQueue(p2);

        return;
      }

      // 4. CREATE MATCH
      const matchData = await createMatch(p1, p2);

      // console.log(
      //   ` MATCH CREATED → ${p1} vs ${p2} → matchId: ${matchData.matchId}`,
      // );

      // 5. Both players join shared match room
      // (we attach every open socket belonging to each user)
      io.sockets.sockets.forEach((s) => {
        if (s.userId === p1 || s.userId === p2) {
          s.join(`match:${matchData.matchId}`);
        }
      });

      const questionData = questionsArray[1]; // hardcoded for now for index 1 ie question id 2
      matchData.questionData = questionData;

      // 6. SEND MATCH START EVENT TO BOTH PLAYERS
      io.to(`user:${p1}`).emit("match:start", matchData);
      io.to(`user:${p2}`).emit("match:start", matchData);
    } catch (error) {
      console.error(" Error in queue:join handler:", error);
      socket.emit("queue:error", {
        message: error.message || "Failed to join matchmaking queue",
      });
    }
  });

  // USER CLICKS "CANCEL"
  socket.on("queue:leave", async () => {
    console.log(` User ${userId} left queue`);
    await removeFromQueue(userId);
  });

  // USER DISCONNECTS (close tab / refresh / internet lost)
  socket.on("disconnect", async () => {
    console.log(` User ${userId} disconnected`);
    await removeFromQueue(userId);
  });
}

async function findPlayerDuel(matchId, userId) {
  if (typeof matchId !== "string" || !matchId) return null;
  const duel = await getMatch(matchId);
  return duel && (duel.p1 === userId || duel.p2 === userId) ? duel : null;
}

async function endDuel(io, duel, winner, reason, forfeited) {
  const matchResult = await completeMatch(duel, winner);
  if (!matchResult) return false;

  io.to([`user:${duel.p1}`, `user:${duel.p2}`]).emit("match:ended", {
    matchId: duel.matchId,
    winner,
    matchResult,
    reason,
    forfeited,
  });

  await deleteMatch(duel.matchId).catch((error) => {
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
