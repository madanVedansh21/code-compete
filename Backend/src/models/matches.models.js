import mongoose, { Schema } from "mongoose";

const matchSchema = new Schema(
  {
    player1: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    player2: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    result: {
      type: String,
      enum: ["player1_win", "player2_win", "draw"],
      required: true,
    },
    playedAt: {
      type: Date,
      default: Date.now,
    },
    currentStatus: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing",
    },
    updatedRatingPlayer1: {
      type: Number,
    },
    updatedRatingPlayer2: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model("Match", matchSchema);
export default Match;
