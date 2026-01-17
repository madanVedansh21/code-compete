import mongoose, { Schema } from "mongoose";

const ratingSnapshotSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

ratingSnapshotSchema.index({ user: 1, date: 1 }, { unique: true });

const RatingSnapshot = mongoose.model(
  "RatingSnapshot",
  ratingSnapshotSchema
);

export default RatingSnapshot;

/* 
changes given by chat gpt for future scaling ?

Still one snapshot per week
Still written by cron
Still fetched by frontend

BUT:
no document growth
easy querying
easy graph slicing
future-proof
*/
