import { Hono } from "hono";
import { clearLeaderboard, getLeaderboard } from "../store";

const leaderboardRouter = new Hono()
  .get("/", (c) => {
    const limitParam = c.req.query("limit");
    const parsedLimit = limitParam ? Number(limitParam) : 10;
    // Fall back to default for invalid values (NaN, negative, zero)
    const limit = Number.isNaN(parsedLimit) || parsedLimit <= 0 ? 10 : Math.min(parsedLimit, 100);
    const entries = getLeaderboard(limit);
    return c.json(entries);
  })
  .delete("/", (c) => {
    clearLeaderboard();
    return c.body(null, 204);
  });

export { leaderboardRouter };
