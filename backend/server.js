const app = require("./app");
const { disconnectDatabase } = require("./config/database");

const port = Number(process.env.PORT) || 5000;

const server = app.listen(port, () => {
  console.log(`Northstar API listening on http://localhost:${port}`);
});

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received, shutting down.`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
