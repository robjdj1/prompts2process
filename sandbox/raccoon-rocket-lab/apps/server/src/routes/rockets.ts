import { zValidator } from "@hono/zod-validator";
import type { RocketDesign } from "@raccoon-rocket-lab/shared";
import { RocketDesignInputSchema } from "@raccoon-rocket-lab/shared";
import { Hono } from "hono";
import { getRecentRockets, getRocket, saveRocket } from "../store";

const rocketsRouter = new Hono()
  .post(
    "/",
    zValidator("json", RocketDesignInputSchema, (result, c) => {
      if (!result.success) {
        return c.json({ error: "Validation failed", issues: result.error.issues }, 400);
      }
    }),
    (c) => {
      const input = c.req.valid("json");
      const id = crypto.randomUUID();
      const now = new Date();
      const rocket: RocketDesign = { ...input, id, createdAt: now, updatedAt: now };
      saveRocket(rocket);
      return c.json(rocket, 201);
    },
  )
  .get("/:id", (c) => {
    const id = c.req.param("id");
    const rocket = getRocket(id);
    if (!rocket) return c.json({ error: "Not found" }, 404);
    return c.json(rocket);
  })
  .get("/", (c) => {
    const rockets = getRecentRockets(10);
    return c.json(rockets);
  });

export { rocketsRouter };
