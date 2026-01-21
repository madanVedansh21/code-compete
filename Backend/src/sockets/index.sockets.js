import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { matchmakingHandlers, submitHandlers } from "./matchmaking.sockets.js";
import { setPresence, removePresence } from "../redis/presence.redis.js";

export function setupSockets(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5174", // Updated to match frontend port
      credentials: true, // allow cookies
    },
  });

  io.on("connection", (socket) => {
    try {
      // 1. Extract cookies from handshake
      const cookies = cookie.parse(socket.request.headers.cookie || "");
      const token = cookies.token; // must match cookie name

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

      // 5. Set presence immediately (avoid 5s delay)
      setPresence(socket.userId);

      // 6. Heartbeat event
      socket.on("presence:ping", async () => {
        await setPresence(socket.userId);
      });

      // 7. Matchmaking events
      matchmakingHandlers(io, socket);

      // Handle submit event
      submitHandlers(io, socket);

      // 8. Handle disconnect
      socket.on("disconnect", async () => {
        console.log(` User disconnected: ${socket.userId}`);
        await removePresence(socket.userId);
      });
    } catch (err) {
      console.log(" WebSocket Auth Error:", err.message);
      socket.disconnect(true);
    }
  });
}
