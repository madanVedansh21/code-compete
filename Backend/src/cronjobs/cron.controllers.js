import User from "../models/user.models.js";
import RatingSnapshot from "../models/ratings.models.js";

/*s
 in the documentation that i have made for this project this is also mentioned what will the frontend will do 
to fetch the documents and update the UI accordingly for the ratings graph 
*/

export const createWeeklyRatingSnapshotsJob = async () => {
  // 1. Decide the snapshot date (Sunday 00:00)
  const snapshotDate = new Date();
  snapshotDate.setHours(0, 0, 0, 0);

  // 2. Fetch all users with their current rating
  const users = await User.find({}, { _id: 1, rating: 1 }).lean();

  if (!users.length) return;

  // 3. Prepare snapshot documents
  const snapshots = users.map((user) => ({
    user: user._id,
    rating: user.rating,
    date: snapshotDate,
  }));

  // 4. Insert snapshots (ignore duplicates safely)
  try {
    await RatingSnapshot.insertMany(snapshots, { ordered: false });
  } catch (err) {
    // duplicate key errors are expected if cron runs twice
    if (err.code !== 11000) {
      throw err;
    }
  }
};
