import config from "./config/index.js"
import app from "./app.js";

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log(`Threadbase API listening on http://localhost:${PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
