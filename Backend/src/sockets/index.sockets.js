import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { matchmakingHandlers, submitHandlers } from "./matchmaking.sockets.js";
import { setPresence, removePresence } from "../redis/presence.redis.js";

export function setupSockets(server) {
  const allowedOrigins = (
    process.env.CORS_ORIGIN ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173,http://localhost:5174"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true, // allow cookies
    },
  });

  io.on("connection", async (socket) => {
    try {
      // 1. Extract cookies from handshake
      const cookies = cookie.parse(socket.request.headers.cookie || "");
      const token = socket.handshake.auth.token || cookies.token;

      if (!token) {
        console.log(" WebSocket rejected: No token cookie");
        return socket.disconnect(true);
      }

      // 2. Verify JWT access token
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

      // 3. Attach userId and user info to socket
      socket.userId = decoded.userId;
      socket.user = decoded;

      console.log(` User connected WS: ${socket.userId} (${socket.id})`);

      // 4. Add user to personal room
      socket.join(`user:${socket.userId}`);
      if (socket.handshake.auth.dashboard === true) {
        socket.join(`dashboard:${socket.userId}`);
      }
      console.log(` User ${socket.userId} joined personal room`);

      // 5. Set presence asynchronously (don't block connection)
      setPresence(socket.userId).catch((err) => {
        console.warn("Initial setPresence failed:", err.message);
      });

      // 6. Heartbeat event
      socket.on("presence:ping", async () => {
        await setPresence(socket.userId).catch((err) => {
          console.warn("Heartbeat setPresence failed:", err.message);
        });
      });

      // 7. Matchmaking events
      console.log(` About to set up matchmaking handlers for ${socket.userId}`);
      try {
        matchmakingHandlers(io, socket);
        console.log(
          ` Matchmaking handlers set up complete for ${socket.userId}`,
        );
      } catch (handlerError) {
        console.error(" Error setting up matchmaking handlers:", handlerError);
      }

      // Handle submit event
      try {
        submitHandlers(io, socket);
      } catch (submitError) {
        console.error(" Error setting up submit handlers:", submitError);
      }

      // 8. Handle disconnect
      socket.on("disconnect", async () => {
        console.log(` User disconnected: ${socket.userId}`);
        if (io.sockets.adapter.rooms.has(`user:${socket.userId}`)) return;
        await removePresence(socket.userId).catch((err) => {
          console.warn("Disconnect removePresence failed:", err.message);
        });
      });
    } catch (err) {
      console.log(" WebSocket Auth Error:", err.message);
      socket.disconnect(true);
    }
  });
}
