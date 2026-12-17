import mongoose from "mongoose";
import { getConfig } from "./config.js";
import { createApp } from "./app.js";
import { startMaintenanceJobs } from "./jobs/maintenance.js";

async function main() {
  const config = getConfig();
  await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 10000 });

  const app = createApp(config);
  const server = app.listen(config.port, () => {
    console.log(`Skills & Employment API listening on port ${config.port}.`);
  });
  startMaintenanceJobs({ enabled: config.enableLinkChecks });

  const shutdown = async (signal) => {
    console.log(`${signal} received; closing API.`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("API startup failed:", error.message);
  process.exitCode = 1;
});
