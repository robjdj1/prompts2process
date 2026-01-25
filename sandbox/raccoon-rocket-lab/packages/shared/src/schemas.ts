import { z } from "zod";

export const NoseConeSchema = z.enum(["pointed", "rounded", "blunt"]);

export const FlightPhaseSchema = z.enum([
  "pre-launch",
  "ignition",
  "powered-ascent",
  "coast",
  "apogee",
  "descent",
  "recovery",
]);

export const RocketDesignInputSchema = z.object({
  finSize: z.number().min(1).max(10),
  finCount: z.number().int().min(3).max(4),
  fuelAmount: z.number().min(10).max(50),
  noseCone: NoseConeSchema,
  bodyDiameter: z.number().min(2).max(5),
  parachuteSize: z.number().min(10).max(30),
  name: z.string().optional(),
});

export const RocketDesignSchema = RocketDesignInputSchema.extend({
  id: z.string().uuid(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const FlightPhaseEventSchema = z.object({
  phase: FlightPhaseSchema,
  timestamp: z.number().nonnegative(),
  altitude: z.number(),
  velocity: z.number(),
});

export const FlightResultSchema = z.object({
  id: z.string().uuid(),
  rocketId: z.string().uuid(),
  launchDate: z.coerce.date(),
  maxAltitude: z.number().nonnegative(),
  maxVelocity: z.number().nonnegative(),
  flightDuration: z.number().nonnegative(),
  phases: z.array(FlightPhaseEventSchema),
  success: z.boolean(),
  notes: z.string().optional(),
  score: z.number().nonnegative().optional(),
});

export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  timestamp: z.string(),
  version: z.string().optional(),
});

export type CreateRocketDesign = z.infer<typeof RocketDesignInputSchema>;
