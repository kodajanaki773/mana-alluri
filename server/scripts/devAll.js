import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(serverDirectory, "../..");
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const npmExecPath = process.env.npm_execpath;

function spawnNpm(args, options) {
  if (npmExecPath?.endsWith(".js")) {
    return spawn(process.execPath, [npmExecPath, ...args], options);
  }
  return spawn(npmCommand, args, options);
}

function spawnNpmSync(args, options) {
  if (npmExecPath?.endsWith(".js")) {
    return spawnSync(process.execPath, [npmExecPath, ...args], options);
  }
  return spawnSync(npmCommand, args, options);
}

const seeds = [
  "server:seed:mandals",
  "server:seed:gram-panchayats",
  "server:seed:schemes",
  "server:seed:digital-centres",
];

for (const seed of seeds) {
  console.log(`Running ${seed}...`);
  const result = spawnNpmSync(["run", seed], {
    cwd: projectDirectory,
    stdio: "inherit",
    env: process.env,
  });
  if (result.error) {
    console.error(`Could not start ${seed}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log("Running server:import-project-villages -- --apply...");
const villageImport = spawnNpmSync(
  ["run", "server:import-project-villages", "--", "--apply"],
  {
    cwd: projectDirectory,
    stdio: "inherit",
    env: process.env,
  },
);
if (villageImport.error) {
  console.error(`Could not start the village import: ${villageImport.error.message}`);
  process.exit(1);
}
if (villageImport.status !== 0) process.exit(villageImport.status ?? 1);

const processes = [
  spawnNpm(["run", "server"], {
    cwd: projectDirectory,
    stdio: "inherit",
    env: process.env,
  }),
  spawnNpm(["run", "dev", "--", "--host", "127.0.0.1"], {
    cwd: projectDirectory,
    stdio: "inherit",
    env: process.env,
  }),
];

let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of processes) {
    if (!child.killed) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(0), 250).unref();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

for (const child of processes) {
  child.once("exit", (code) => {
    if (!shuttingDown) {
      console.error(`A development process exited unexpectedly with code ${code ?? "unknown"}.`);
      shutdown();
    }
  });
}
