import {
  joinQueue,
  popTwoPlayers,
  removeFromQueue,
} from "../redis/queue.redis.js";
import { isUserPresent } from "../redis/presence.redis.js";
import { createMatch } from "../redis/match.redis.js";
import { checkRateLimit } from "../redis/ratelimit.redis.js"; // still left to implement
import { executeCode } from "../piston/apiWrapper.piston.js";

export function matchmakingHandlers(io, socket) {
  const userId = socket.userId;

  // USER CLICKS "FIND DUEL"
  socket.on("queue:join", async () => {
    try {
      console.log(` User ${userId} joined matchmaking queue`);

      // 1. Add user to queue
      await joinQueue(userId);

      // 2. Try to pop two players
      const players = await popTwoPlayers();
      if (!players) return; // Not enough players yet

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
      const match = await createMatch(p1, p2);

      console.log(
        ` MATCH CREATED → ${p1} vs ${p2} → matchId: ${match.matchId}`
      );

      // 5. Both players join shared match room
      // (we attach every open socket belonging to each user)
      io.sockets.sockets.forEach((s) => {
        if (s.userId === p1 || s.userId === p2) {
          s.join(`match:${match.matchId}`);
        }
      });

      // 6. SEND MATCH START EVENT TO BOTH PLAYERS
      io.to(`user:${p1}`).emit("match:start", match);
      io.to(`user:${p2}`).emit("match:start", match);
    } catch (error) {
      console.error(" Error in queue:join handler:", error);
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

export function submitHandlers(io, socket) {
  const userId = socket.userId;

  // USER SUBMITS CODE
  socket.on("match:submit", async (data) => {
    try {
      // STEP 1: RATE LIMIT CHECK (4 submissions per 60 seconds)
      const rateLimitResult = await checkRateLimit(userId, 4, 60);

      if (!rateLimitResult.allowed) {
        console.log(
          ` User ${userId} rate limited - wait ${rateLimitResult.resetIn}s`
        );

        return socket.emit("match:submit:error", {
          success: false,
          message: `Too many submissions. Please wait ${rateLimitResult.resetIn} seconds.`,
          resetIn: rateLimitResult.resetIn,
        });
      }

      // STEP 2: VALIDATE INPUT
      const { matchId, code, language } = data;
      if (!matchId || !code || !language) {
        return socket.emit("match:submit:error", {
          success: false,
          message: "Missing required fields (matchId, code, language)",
        });
      }

      console.log(
        ` User ${userId} submitted code for match ${matchId} (${rateLimitResult.remaining} attempts remaining)`
      );

      // STEP 3: CALL PISTON API (TODO: implement this)
      const result = await executeCode(
        language,
        "latest",
        code,
        data.stdin || ""
      );

      // STEP 4: EMIT SUCCESS
      socket.emit("match:submit:success", {
        success: true,
        remaining: rateLimitResult.remaining,
        resetIn: rateLimitResult.resetIn,
        message: "Code submitted successfully",
      }); // still left to add the logic to end the game
    } catch (error) {
      console.error(" Error in match:submit handler:", error);
      socket.emit("match:submit:error", {
        success: false,
        message: "Internal server error",
      });
    }
  });
}
