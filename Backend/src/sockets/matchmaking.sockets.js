import {
  joinQueue,
  popTwoPlayers,
  removeFromQueue,
} from "../redis/queue.redis.js";
import { isUserPresent } from "../redis/presence.redis.js";
import { createMatch } from "../redis/match.redis.js";
import { checkRateLimit } from "../redis/ratelimit.redis.js"; // still left to implement
import { executeCode, runTestCases } from "../piston/apiWrapper.piston.js";
import {
  completeMatch,
  forfeitMatch,
} from "../controllers/match.controllers.js";
import questionsArray from "../data/questions.json" with { type: "json" }; // this with is to tell the node modules that you are importing a json file
import testCasesArray from "../data/testcases.json" with { type: "json" };

/* for now i am importing directly from the json that i have made but in after testingg make a problem tables/collection and then fetch form there 
   import {
   getQuestions,
   getTestCases,
 } from "../controllers/matchmaking.controllers.js";*/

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

export function submitHandlers(io, socket) {
  const userId = socket.userId;

  // USER SUBMITS CODE
  socket.on("match:submit", async (data) => {
    try {
      // STEP 1: RATE LIMIT CHECK (4 submissions per 60 seconds)
      const rateLimitResult = await checkRateLimit(userId, 4, 60);

      if (!rateLimitResult.allowed) {
        console.log(
          ` User ${userId} rate limited - wait ${rateLimitResult.resetIn}s`,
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
        ` User ${userId} submitted code for match ${matchId} (${rateLimitResult.remaining} attempts remaining)`,
      );

      // STEP 3: RUN CODE AGAINST TEST CASES
      const result = await runTestCases(code, language);

      // STEP 4: CHECK IF ALL TEST CASES PASSED
      if (result.allPassed) {
        console.log(
          ` User ${userId} PASSED all test cases for match ${matchId}`,
        );

        socket.emit("match:submit:success", {
          success: true,
          allPassed: true,
          totalTests: result.totalTests,
          passedTests: result.passedTests,
          remaining: rateLimitResult.remaining,
          resetIn: rateLimitResult.resetIn,
          message: "All test cases passed! ",
          results: result.results,
        });

        // MATCH COMPLETED - USER WON
        // Get match data to find both players
        const { getMatch } = await import("../redis/match.redis.js");
        const matchInfo = await getMatch(matchId);

        if (matchInfo) {
          const player1Id = matchInfo.p1;
          const player2Id = matchInfo.p2;
          const winnerId = userId;

          // Complete match and update ratings
          const matchResult = await completeMatch(
            player1Id,
            player2Id,
            winnerId,
          );

          console.log(" Match result from completeMatch:", matchResult);

          // Emit match ended to both players
          const matchEndedData = {
            matchId,
            winner: winnerId,
            matchResult: matchResult,
            reason: "completed",
          };

          console.log(" Emitting match:ended to room match:" + matchId);
          console.log(
            " Match ended data:",
            JSON.stringify(matchEndedData, null, 2),
          );

          // Check which sockets are in the room
          const room = io.sockets.adapter.rooms.get(`match:${matchId}`);
          console.log(
            ` Sockets in room match:${matchId}:`,
            room ? Array.from(room) : "ROOM NOT FOUND",
          );

          // Emit to user rooms as well as match room
          io.to(`user:${player1Id}`).emit("match:ended", matchEndedData);
          io.to(`user:${player2Id}`).emit("match:ended", matchEndedData);
          io.to(`match:${matchId}`).emit("match:ended", matchEndedData);

          console.log(` Match ${matchId} completed - Winner: ${winnerId}`);
        }
      } else {
        console.log(
          ` User ${userId} FAILED some test cases for match ${matchId}`,
        );

        socket.emit("match:submit:success", {
          success: true,
          allPassed: false,
          totalTests: result.totalTests,
          passedTests: result.passedTests,
          remaining: rateLimitResult.remaining,
          resetIn: rateLimitResult.resetIn,
          message: `${result.passedTests}/${result.totalTests} test cases passed`,
          results: result.results,
        });
      }
    } catch (error) {
      console.error(" Error in match:submit handler:", error);
      socket.emit("match:submit:error", {
        success: false,
        message: "Internal server error",
      });
    }
  });

  // USER FORFEITS MATCH
  socket.on("match:forfeit", async (data) => {
    try {
      const { matchId, userId: forfeitedUserId } = data;

      if (!matchId || !forfeitedUserId) {
        return socket.emit("match:forfeit:error", {
          success: false,
          message: "Missing required fields",
        });
      }

      console.log(` User ${forfeitedUserId} forfeited match ${matchId}`);

      // Get match data
      const { getMatch } = await import("../redis/match.redis.js");
      const matchInfo = await getMatch(matchId);

      if (!matchInfo) {
        return socket.emit("match:forfeit:error", {
          success: false,
          message: "Match not found",
        });
      }

      const player1Id = matchInfo.p1;
      const player2Id = matchInfo.p2;

      // Complete match with forfeit
      const matchResult = await forfeitMatch(
        player1Id,
        player2Id,
        forfeitedUserId,
      );

      console.log(" Forfeit match result:", matchResult);

      // Emit match ended to both players
      const matchEndedData = {
        matchId,
        winner:
          matchResult.player1.id.toString() === forfeitedUserId.toString()
            ? matchResult.player2.id
            : matchResult.player1.id,
        forfeited: forfeitedUserId,
        matchResult: matchResult,
        reason: "forfeit",
      };

      console.log(" Emitting match:ended for forfeit to room match:" + matchId);
      console.log(" Forfeit data:", JSON.stringify(matchEndedData, null, 2));

      // Check which sockets are in the room
      const room = io.sockets.adapter.rooms.get(`match:${matchId}`);
      console.log(
        ` Sockets in room match:${matchId}:`,
        room ? Array.from(room) : "ROOM NOT FOUND",
      );

      // Also emit directly to both players as backup
      io.to(`user:${player1Id}`).emit("match:ended", matchEndedData);
      io.to(`user:${player2Id}`).emit("match:ended", matchEndedData);
      io.to(`match:${matchId}`).emit("match:ended", matchEndedData);

      console.log(
        ` Match ${matchId} ended by forfeit - ${forfeitedUserId} forfeited`,
      );
    } catch (error) {
      console.error(" Error in match:forfeit handler:", error);
      socket.emit("match:forfeit:error", {
        success: false,
        message: "Failed to forfeit match",
      });
    }
  });
}
