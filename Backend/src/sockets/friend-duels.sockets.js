import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { redis } from "../config/redis.config.js";
import User from "../models/user.models.js";

const INVITE_TTL_SECONDS = 60;

export function registerFriendDuels(io, socket, startDuel) {
  const { userId } = socket;
  if (!socket.rooms.has(`dashboard:${userId}`)) return;

  const reply = (message) => socket.emit("duel:invite:status", { message });

  socket.on("duel:invite", async (friendId) => {
    if (!mongoose.isObjectIdOrHexString(friendId) || friendId === userId) return;
    try {
      const allowed = await redis.set(`duel-invite-cooldown:${userId}`, "1", "EX", 5, "NX");
      if (!allowed) return reply("Wait a few seconds before sending another challenge.");

      const sender = await User.findOne({ _id: userId, friends: friendId })
        .select("fullName").lean();
      if (!sender || !io.sockets.adapter.rooms.has(`dashboard:${friendId}`)) {
        return reply("Your friend must be on the dashboard to receive a challenge.");
      }

      const inviteId = randomUUID();
      await redis.set(
        `duel-invite:${friendId}:${inviteId}`, userId, "EX", INVITE_TTL_SECONDS,
      );
      io.to(`dashboard:${friendId}`).emit("duel:invite:received", {
        inviteId,
        name: sender.fullName,
      });
      reply("Challenge sent. It expires in 60 seconds.");
    } catch (error) {
      console.error("Could not send duel invite:", error);
      reply("Could not send the challenge.");
    }
  });

  socket.on("duel:invite:respond", async (data) => {
    const { inviteId, accept } = data ?? {};
    if (typeof inviteId !== "string" || !/^[0-9a-f-]{36}$/.test(inviteId)) return;

    try {
      const senderId = await redis.getdel(`duel-invite:${userId}:${inviteId}`);
      if (!senderId) return reply("This challenge has expired.");
      const senderRoom = io.to(`dashboard:${senderId}`);
      if (!accept) {
        senderRoom.emit("duel:invite:status", { message: "Challenge declined." });
        return;
      }
      const areFriends = await User.exists({ _id: userId, friends: senderId });
      if (!areFriends || !io.sockets.adapter.rooms.has(`dashboard:${senderId}`)) {
        return reply("This challenge is no longer available.");
      }
      if (!(await startDuel(io, senderId, userId))) {
        const message = "A player is already in a duel.";
        senderRoom.emit("duel:invite:status", { message });
        reply(message);
      }
    } catch (error) {
      console.error("Could not respond to duel invite:", error);
      reply("Could not respond to the challenge.");
    }
  });
}
