/**
 * Scheduled Tasks (Cron Jobs)
 *
 * Convex cron jobs that run periodically to process background tasks.
 */

import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Run the task worker every 30 seconds to process pending tasks
crons.interval(
  "process-pending-tasks",
  { seconds: 30 },
  internal.worker.runWorkerCycle
);

export default crons;
