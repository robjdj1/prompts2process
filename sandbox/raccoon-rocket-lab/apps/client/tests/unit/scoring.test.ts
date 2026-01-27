import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { describe, expect, test } from "vitest";
import { simulateFlight } from "../../src/lib/physics";
import { calculateScore } from "../../src/lib/scoring";
import { calculateStabilityMargin, getStabilityRating } from "../../src/lib/stability";

describe("calculateScore", () => {
  describe("altitude affects score", () => {
    test("higher altitude produces higher score", () => {
      const lowAltitude = calculateScore(100, "stable", 5);
      const highAltitude = calculateScore(1000, "stable", 5);
      expect(highAltitude).toBeGreaterThan(lowAltitude);
    });

    test("zero altitude produces lower score than positive altitude", () => {
      const zeroAltitude = calculateScore(0, "stable", 5);
      const someAltitude = calculateScore(500, "stable", 5);
      expect(someAltitude).toBeGreaterThan(zeroAltitude);
    });

    test("altitude score caps at reference altitude of 400m", () => {
      const atCap = calculateScore(400, "stable", 5);
      const beyondCap = calculateScore(100000, "stable", 5);
      expect(atCap).toBe(beyondCap);
    });
  });

  describe("stability rating affects score", () => {
    test("stable rating produces higher score than unstable", () => {
      const unstable = calculateScore(500, "unstable", 5);
      const stable = calculateScore(500, "stable", 5);
      expect(stable).toBeGreaterThan(unstable);
    });

    test("overstable produces score between unstable and stable", () => {
      const unstable = calculateScore(500, "unstable", 5);
      const stable = calculateScore(500, "stable", 5);
      const overstable = calculateScore(500, "overstable", 5);
      expect(overstable).toBeGreaterThan(unstable);
      expect(overstable).toBeLessThan(stable);
    });
  });

  describe("landing speed affects score", () => {
    test("lower landing speed produces higher score", () => {
      const fastLanding = calculateScore(500, "stable", 20);
      const slowLanding = calculateScore(500, "stable", 2);
      expect(slowLanding).toBeGreaterThan(fastLanding);
    });

    test("zero landing speed produces highest landing bonus", () => {
      const zeroSpeed = calculateScore(500, "stable", 0);
      const someSpeed = calculateScore(500, "stable", 5);
      expect(zeroSpeed).toBeGreaterThan(someSpeed);
    });

    test("negative landing speed uses absolute value", () => {
      const positive = calculateScore(1000, "stable", 5);
      const negative = calculateScore(1000, "stable", -5);
      expect(positive).toBe(negative);
    });
  });

  describe("score bounds", () => {
    test("score is non-negative", () => {
      expect(calculateScore(0, "unstable", 25)).toBeGreaterThanOrEqual(0);
      expect(calculateScore(-100, "unstable", 100)).toBeGreaterThanOrEqual(0);
    });

    test("perfect conditions produce maximum score of exactly 100", () => {
      const perfectScore = calculateScore(400, "stable", 0);
      expect(perfectScore).toBe(100);
    });

    test("worst conditions produce minimum score of zero", () => {
      const worstScore = calculateScore(0, "unstable", 25);
      expect(worstScore).toBe(0);
    });
  });

  describe("edge cases", () => {
    test("NaN altitude produces NaN score", () => {
      const score = calculateScore(NaN, "stable", 5);
      expect(Number.isNaN(score)).toBe(true);
    });

    test("NaN landing speed produces NaN score", () => {
      const score = calculateScore(200, "stable", NaN);
      expect(Number.isNaN(score)).toBe(true);
    });

    test("Infinity altitude produces maximum score", () => {
      const score = calculateScore(Infinity, "stable", 0);
      expect(score).toBe(100);
    });

    test("Infinity landing speed produces zero landing bonus", () => {
      const score = calculateScore(200, "stable", Infinity);
      // 200/400 * 50 (altitude) + 25 (stable) + 0 (landing) = 50
      expect(score).toBe(50);
    });

    test("altitude at exactly reference boundary (399 vs 400 vs 401)", () => {
      const below = calculateScore(399, "stable", 5);
      const atCap = calculateScore(400, "stable", 5);
      const above = calculateScore(401, "stable", 5);
      expect(atCap).toBeGreaterThan(below);
      expect(above).toBe(atCap);
    });

    test("landing speed at zero-bonus threshold (25) produces no landing bonus", () => {
      const justBelow = calculateScore(200, "stable", 24);
      const atThreshold = calculateScore(200, "stable", 25);
      const above = calculateScore(200, "stable", 26);
      expect(justBelow).toBeGreaterThan(atThreshold);
      expect(atThreshold).toBe(above);
    });

    test("invalid stability rating produces NaN score", () => {
      // @ts-expect-error Testing runtime behavior with invalid input
      const score = calculateScore(200, "invalid", 5);
      expect(Number.isNaN(score)).toBe(true);
    });

    test("floating point precision at altitude boundary", () => {
      const justBelow = calculateScore(399.9999, "stable", 0);
      const atCap = calculateScore(400, "stable", 0);
      const justAbove = calculateScore(400.0001, "stable", 0);
      expect(justBelow).toBeLessThan(atCap);
      expect(justAbove).toBe(atCap);
    });
  });

  describe("component interactions", () => {
    test("all three factors contribute to final score", () => {
      const baseline = calculateScore(200, "stable", 5);

      const higherAltitude = calculateScore(350, "stable", 5);
      expect(higherAltitude).toBeGreaterThan(baseline);

      const betterLanding = calculateScore(200, "stable", 2);
      expect(betterLanding).toBeGreaterThan(baseline);

      const worseStability = calculateScore(200, "unstable", 5);
      expect(worseStability).toBeLessThan(baseline);
    });
  });

  describe("physics integration", () => {
    test("optimal design achieves score above 90", () => {
      // Optimal design parameters: max fuel, min drag (pointed nose, small body),
      // stable fins (finSize/finCount ratio for stability margin 1-2), max parachute
      const design: RocketDesignInput = {
        finSize: 2,
        finCount: 4,
        fuelAmount: 50,
        noseCone: "pointed",
        bodyDiameter: 2,
        parachuteSize: 30,
      };

      const result = simulateFlight(design);
      const margin = calculateStabilityMargin(
        design.finSize,
        design.finCount,
        design.bodyDiameter,
      );
      const rating = getStabilityRating(margin);

      const recoveryPhase = result.phases.find((p) => p.phase === "recovery");
      expect(recoveryPhase).toBeDefined();
      const landingSpeed = Math.abs(recoveryPhase!.velocity);

      const score = calculateScore(result.maxAltitude, rating, landingSpeed);
      // Score threshold 90: validates that physics+scoring integration allows
      // near-optimal scores (max theoretical is 100)
      expect(score).toBeGreaterThan(90);
    });
  });
});
