import mongoose, { Schema } from "mongoose";

const matchSchema = new Schema(
  {
    duelId: { type: String, unique: true, sparse: true },
    problemId: Number,
    problemRevision: Number,
    problemTitle: { type: String },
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
    winner: { type: Schema.Types.ObjectId, ref: "User", default: null }, // null means draw
    playedAt: {
      type: Date,
      default: Date.now,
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

// indexes for efficient querying -> the notes for this addition are there in notion -> chat gpt told me to add this
// this was the new thing i learned in this project
matchSchema.index({ player1: 1, playedAt: 1 });
matchSchema.index({ player2: 1, playedAt: 1 });

const Match = mongoose.model("Match", matchSchema);
export default Match;
