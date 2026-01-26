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

    test("altitude has diminishing returns at very high values", () => {
      const at400 = calculateScore(400, "stable", 5);
      const at100000 = calculateScore(100000, "stable", 5);
      expect(at400).toBe(at100000);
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

    test("stability affects score regardless of altitude", () => {
      const unstableLow = calculateScore(100, "unstable", 5);
      const stableLow = calculateScore(100, "stable", 5);
      expect(stableLow).toBeGreaterThan(unstableLow);

      const unstableHigh = calculateScore(1500, "unstable", 5);
      const stableHigh = calculateScore(1500, "stable", 5);
      expect(stableHigh).toBeGreaterThan(unstableHigh);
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

    test("very high landing speed produces no landing bonus", () => {
      const highSpeed = calculateScore(1000, "stable", 25);
      const veryHighSpeed = calculateScore(1000, "stable", 100);
      expect(highSpeed).toBe(veryHighSpeed);
    });
  });

  describe("score bounds", () => {
    test("score is non-negative", () => {
      expect(calculateScore(0, "unstable", 25)).toBeGreaterThanOrEqual(0);
      expect(calculateScore(-100, "unstable", 100)).toBeGreaterThanOrEqual(0);
    });

    test("perfect conditions produce maximum possible score", () => {
      const perfectScore = calculateScore(400, "stable", 0);
      const lessPerfectScore = calculateScore(300, "stable", 2);
      expect(perfectScore).toBeGreaterThanOrEqual(lessPerfectScore);
      expect(perfectScore).toBeLessThanOrEqual(100);
    });

    test("worst conditions produce minimum possible score", () => {
      const worstScore = calculateScore(0, "unstable", 25);
      const slightlyBetterScore = calculateScore(100, "unstable", 25);
      expect(worstScore).toBeLessThanOrEqual(slightlyBetterScore);
      expect(worstScore).toBeGreaterThanOrEqual(0);
    });

    test("score never exceeds 100", () => {
      const extreme = calculateScore(100000, "stable", 0);
      expect(extreme).toBeLessThanOrEqual(100);
    });
  });

  describe("edge cases", () => {
    test("negative altitude is handled gracefully", () => {
      const score = calculateScore(-100, "stable", 5);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    test("extreme negative altitude produces minimum score", () => {
      const score = calculateScore(-5000, "unstable", 100);
      const betterScore = calculateScore(100, "unstable", 100);
      expect(score).toBeLessThanOrEqual(betterScore);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    test("NaN altitude produces NaN score", () => {
      const score = calculateScore(NaN, "stable", 5);
      expect(Number.isNaN(score)).toBe(true);
    });

    test("Infinity altitude produces bounded maximum score", () => {
      const score = calculateScore(Infinity, "stable", 0);
      const veryHighScore = calculateScore(100000, "stable", 0);
      expect(score).toBe(veryHighScore);
      expect(score).toBeLessThanOrEqual(100);
      expect(score).toBeGreaterThan(0);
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
      const landingSpeed = Math.abs(recoveryPhase?.velocity ?? 0);
      const score = calculateScore(result.maxAltitude, rating, landingSpeed);

      expect(score).toBeGreaterThan(90);
    });
  });
});
