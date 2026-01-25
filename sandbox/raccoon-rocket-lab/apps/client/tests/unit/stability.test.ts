import { describe, expect, test } from "vitest";
import { calculateStabilityMargin, getStabilityRating } from "../../src/lib/stability";

describe("calculateStabilityMargin", () => {
  describe("fin size affects stability", () => {
    test("larger fins produce higher stability margin", () => {
      const smallFins = calculateStabilityMargin(2, 3, 3);
      const largeFins = calculateStabilityMargin(8, 3, 3);
      expect(largeFins).toBeGreaterThan(smallFins);
    });

    test("increasing fin size always increases margin", () => {
      const sizes = [1, 3, 5, 7, 10];
      const margins = sizes.map((size) => calculateStabilityMargin(size, 3, 3));
      for (let i = 1; i < margins.length; i++) {
        expect(margins[i]).toBeGreaterThan(margins[i - 1]);
      }
    });
  });

  describe("fin count affects stability", () => {
    test("more fins produce higher stability margin", () => {
      const threeFins = calculateStabilityMargin(5, 3, 3);
      const fourFins = calculateStabilityMargin(5, 4, 3);
      expect(fourFins).toBeGreaterThan(threeFins);
    });
  });

  describe("body diameter affects stability", () => {
    test("larger body diameter produces lower stability margin", () => {
      const smallBody = calculateStabilityMargin(5, 3, 2);
      const largeBody = calculateStabilityMargin(5, 3, 5);
      expect(smallBody).toBeGreaterThan(largeBody);
    });

    test("increasing diameter always decreases margin", () => {
      const diameters = [2, 3, 4, 5];
      const margins = diameters.map((d) => calculateStabilityMargin(5, 3, d));
      for (let i = 1; i < margins.length; i++) {
        expect(margins[i]).toBeLessThan(margins[i - 1]);
      }
    });
  });

  describe("combined effects", () => {
    test("large fins with small body is more stable than small fins with large body", () => {
      const stable = calculateStabilityMargin(10, 4, 2);
      const unstable = calculateStabilityMargin(1, 3, 5);
      expect(stable).toBeGreaterThan(unstable);
    });

    test("extreme stable configuration has high positive margin", () => {
      const margin = calculateStabilityMargin(10, 4, 2);
      expect(margin).toBeGreaterThan(2);
    });

    test("extreme unstable configuration has low or negative margin", () => {
      const margin = calculateStabilityMargin(1, 3, 5);
      expect(margin).toBeLessThan(1);
    });
  });

  describe("edge cases", () => {
    test("zero fin count produces low margin", () => {
      const margin = calculateStabilityMargin(5, 0, 3);
      expect(margin).toBeLessThan(1);
    });

    test("zero fin size produces low margin", () => {
      const margin = calculateStabilityMargin(0, 3, 3);
      expect(margin).toBeLessThan(1);
    });

    test("negative fin size produces very low margin", () => {
      const margin = calculateStabilityMargin(-5, 3, 3);
      expect(margin).toBeLessThan(0);
    });

    test("very small body diameter produces high margin", () => {
      const margin = calculateStabilityMargin(5, 3, 1);
      expect(margin).toBeGreaterThan(1);
    });
  });
});

describe("getStabilityRating", () => {
  describe("rating categories", () => {
    test("returns exactly three distinct rating categories", () => {
      const ratings = new Set<string>();
      for (let margin = -1; margin <= 5; margin += 0.5) {
        ratings.add(getStabilityRating(margin));
      }
      expect(ratings.size).toBe(3);
      expect(ratings).toContain("unstable");
      expect(ratings).toContain("stable");
      expect(ratings).toContain("overstable");
    });

    test("ratings transition in order: unstable -> stable -> overstable", () => {
      const margins = [-1, 0, 0.5, 1, 1.5, 2, 2.5, 3, 5];
      const ratings = margins.map(getStabilityRating);

      // Find first stable and first overstable
      const firstStableIdx = ratings.indexOf("stable");
      const firstOverstableIdx = ratings.indexOf("overstable");
      const lastUnstableIdx = ratings.lastIndexOf("unstable");

      expect(lastUnstableIdx).toBeLessThan(firstStableIdx);
      expect(firstStableIdx).toBeLessThan(firstOverstableIdx);
    });
  });

  // API Contract Tests: These test the documented threshold boundaries
  // which are part of the public interface (margin < 1 = unstable, margin > 2 = overstable)
  describe("boundary behavior (API contract)", () => {
    test("threshold between unstable and stable exists near margin 1", () => {
      const belowThreshold = getStabilityRating(0.99);
      const atThreshold = getStabilityRating(1.0);
      expect(belowThreshold).toBe("unstable");
      expect(atThreshold).toBe("stable");
    });

    test("threshold between stable and overstable exists near margin 2", () => {
      const atUpperBound = getStabilityRating(2.0);
      const aboveUpperBound = getStabilityRating(2.01);
      expect(atUpperBound).toBe("stable");
      expect(aboveUpperBound).toBe("overstable");
    });
  });

  describe("edge cases", () => {
    test("zero margin is unstable", () => {
      expect(getStabilityRating(0)).toBe("unstable");
    });

    test("negative margin is unstable", () => {
      expect(getStabilityRating(-1)).toBe("unstable");
    });

    test("very high margin is overstable", () => {
      expect(getStabilityRating(100)).toBe("overstable");
    });
  });

  describe("integration with calculateStabilityMargin", () => {
    test("balanced design (mid-range fins, mid-range body) is stable", () => {
      const margin = calculateStabilityMargin(5, 3, 3);
      expect(getStabilityRating(margin)).toBe("stable");
    });

    test("extreme stable configuration is overstable", () => {
      const margin = calculateStabilityMargin(10, 4, 2);
      expect(getStabilityRating(margin)).toBe("overstable");
    });

    test("minimal fin configuration is unstable", () => {
      const margin = calculateStabilityMargin(1, 3, 5);
      expect(getStabilityRating(margin)).toBe("unstable");
    });
  });
});
