// all the import statements here
import RatingSnapshot from "../models/ratings.models.js";

export const getUserRatings = async (req, res) => {
  try {
    const userId = req.params.id;

    const ratings = await RatingSnapshot.find(
      { user: userId },
      { _id: 0, date: 1, rating: 1 } // important to not send _id back and what else to send back
    ).sort({
      date: 1,
    });

    return res.status(200).json({
      success: true,
      data: ratings,
    });
  } catch (error) {
    console.error("Error in getUserRatings:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
// more controller functions can be added below
