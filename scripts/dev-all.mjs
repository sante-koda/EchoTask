import { spawn } from "node:child_process";

const processes = [];

function startProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    shell: true,
    stdio: "pipe",
    env: process.env,
  });

  child.stdout.on("data", (data) => {
    process.stdout.write(`[${name}] ${data}`);
  });

  child.stderr.on("data", (data) => {
    process.stderr.write(`[${name}] ${data}`);
  });

  child.on("error", (error) => {
    console.error(`[${name}] process error:`, error);
  });

  child.on("exit", (code, signal) => {
    console.log(
      `[${name}] exited with code ${code ?? "null"} signal ${signal ?? "none"}`
    );
  });

  processes.push(child);

  return child;
}

startProcess(
  "FRONTEND",
  "npm",
  ["run", "dev"],
  "apps/frontend"
);

startProcess(
  "DJANGO",
  "uv",
  ["run", "python", "manage.py", "runserver", "8001", "--noreload"],
  "apps/backend"
);

startProcess(
  "CELERY",
  "uv",
  [
    "run",
    "celery",
    "-A",
    "config",
    "worker",
    "--loglevel=info",
    "--queues=celery",
    "--pool=solo",
  ],
  "apps/backend"
);

function shutdown() {
  console.log("\nStopping EchoTask development services...");

  for (const child of processes) {
    if (!child.killed) {
      child.kill();
    }
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("exit", shutdown);