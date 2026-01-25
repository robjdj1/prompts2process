import type { StabilityRating } from "./stability";

const STABILITY_BONUSES: Record<StabilityRating, number> = {
  unstable: 0,
  overstable: 15,
  stable: 25,
};

const MAX_ALTITUDE_POINTS = 50;
const MAX_LANDING_POINTS = 25;
const MAX_ALTITUDE_REFERENCE = 2000;
const IDEAL_LANDING_SPEED = 5;

export function calculateScore(
  altitude: number,
  stability: StabilityRating,
  landingSpeed: number,
): number {
  const altitudeNormalized = Math.min(altitude / MAX_ALTITUDE_REFERENCE, 1);
  const altitudePoints = altitudeNormalized * MAX_ALTITUDE_POINTS;

  const stabilityPoints = STABILITY_BONUSES[stability];

  const speedPenalty = Math.abs(landingSpeed) / IDEAL_LANDING_SPEED;
  const landingMultiplier = Math.max(0, 1 - speedPenalty * 0.2);
  const landingPoints = landingMultiplier * MAX_LANDING_POINTS;

  const totalScore = altitudePoints + stabilityPoints + landingPoints;

  // Note: Math.min(100, ...) removed - max possible score is exactly 100
  // (50 altitude + 25 stability + 25 landing), so capping is unnecessary
  return Math.max(0, totalScore);
}
