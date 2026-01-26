import cron from "node-cron";
import {
  createWeeklyRatingSnapshotsJob,
  resetDailyStreakFlagsJob,
} from "./cron.controllers.js";

// Every Sunday at 00:00 - Weekly rating snapshots
cron.schedule("0 0 * * 0", async () => {
  console.log("Weekly rating snapshot job started");

  try {
    await createWeeklyRatingSnapshotsJob();
    console.log("Weekly rating snapshot job completed");
  } catch (err) {
    console.error("Weekly snapshot job failed", err);
  }
});

// Every day at 00:00 - Reset daily streak flags and update streaks
cron.schedule("0 0 * * *", async () => {
  console.log("Daily streak reset job started");

  try {
    await resetDailyStreakFlagsJob();
    console.log("Daily streak reset job completed");
  } catch (err) {
    console.error("Daily streak reset job failed", err);
  }
});
// Additional cron jobs can be added here in the future
