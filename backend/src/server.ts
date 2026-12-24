import { assertRequiredEnv, env } from "./config/env";
import { connectDatabase } from "./config/db";
import { createApp } from "./app";

async function start() {
  assertRequiredEnv();
  await connectDatabase();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] Warmpawz blog backend listening on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error("[server] Fatal startup error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
