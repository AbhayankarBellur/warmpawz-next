import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        if (env.allowedOrigins.includes(normalized) || env.nodeEnv !== "production") {
          return callback(null, true);
        }
        return callback(new Error("CORS origin blocked"));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));

  app.use("/api", routes);
  app.use(errorHandler);

  return app;
}
