import { zValidator } from "@hono/zod-validator";
import type { FlightResult } from "@raccoon-rocket-lab/shared";
import { FlightResultSchema } from "@raccoon-rocket-lab/shared";
import { Hono } from "hono";
import { getRecentFlights, saveFlight } from "../store";

const CreateFlightSchema = FlightResultSchema.omit({ id: true });

const flightsRouter = new Hono()
  .post(
    "/",
    zValidator("json", CreateFlightSchema, (result, c) => {
      if (!result.success) {
        return c.json({ error: "Validation failed", issues: result.error.issues }, 400);
      }
    }),
    (c) => {
      const input = c.req.valid("json");
      const id = crypto.randomUUID();
      const score = input.score ?? 0;
      const flight: FlightResult = { ...input, id };
      saveFlight(flight, score);
      return c.json(flight, 201);
    },
  )
  .get("/", (c) => {
    const flights = getRecentFlights(10);
    return c.json(flights);
  });

export { flightsRouter };
