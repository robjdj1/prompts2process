import type { HealthResponse } from "@raccoon-rocket-lab/shared";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { flightsRouter } from "./routes/flights";
import { leaderboardRouter } from "./routes/leaderboard";
import { rocketsRouter } from "./routes/rockets";

const app = new Hono()
  .use("/*", cors())
  .get("/api/health", (c) => {
    const response: HealthResponse = {
      status: "ok",
      timestamp: new Date().toISOString(),
      version: "0.1.0",
    };
    return c.json(response);
  })
  .route("/api/rockets", rocketsRouter)
  .route("/api/flights", flightsRouter)
  .route("/api/leaderboard", leaderboardRouter)
  .get("/", (c) => c.text("Raccoon Rocket Lab API Server"));

// Export app type for Hono RPC client
export type AppType = typeof app;

const port = Number(process.env.PORT) || 35800;
const hostname = process.env.HOST || "localhost";
console.log(`Server running at http://${hostname}:${port}`);

export default {
  port,
  hostname,
  fetch: app.fetch,
};
export { app };
