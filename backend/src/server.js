import app from "./app.js";
import { initDb } from "./db.js";
import { PORT } from "./config.js";

async function startServer() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Reach It API running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
