import cron from "node-cron";
import { createWeeklyRatingSnapshotsJob } from "./cron.controllers.js";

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
