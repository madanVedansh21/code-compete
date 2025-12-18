import mongoose, { Schema } from "mongoose";

const ratingSchema = new Schema(
  {
    ratingHistory: [
      {
        date: {
          type: Date,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
        },
      },
    ],
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const Rating = mongoose.model("Rating", ratingSchema);
export default Rating;
