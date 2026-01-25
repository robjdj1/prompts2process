import { act, renderHook } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { useRocketDesign } from "../../src/hooks/useRocketDesign";
import { calculateStabilityMargin, getStabilityRating } from "../../src/lib/stability";

describe("useRocketDesign", () => {
  describe("default design values", () => {
    test("default finSize is within valid range (1-10)", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(result.current.design.finSize).toBeGreaterThanOrEqual(1);
      expect(result.current.design.finSize).toBeLessThanOrEqual(10);
    });

    test("default finCount is within valid range (3-4)", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(result.current.design.finCount).toBeGreaterThanOrEqual(3);
      expect(result.current.design.finCount).toBeLessThanOrEqual(4);
    });

    test("default fuelAmount is within valid range (10-50)", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(result.current.design.fuelAmount).toBeGreaterThanOrEqual(10);
      expect(result.current.design.fuelAmount).toBeLessThanOrEqual(50);
    });

    test("default noseCone is a valid type", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(["pointed", "rounded", "blunt"]).toContain(result.current.design.noseCone);
    });

    test("default bodyDiameter is within valid range (2-5)", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(result.current.design.bodyDiameter).toBeGreaterThanOrEqual(2);
      expect(result.current.design.bodyDiameter).toBeLessThanOrEqual(5);
    });

    test("default parachuteSize is within valid range (10-30)", () => {
      const { result } = renderHook(() => useRocketDesign());
      expect(result.current.design.parachuteSize).toBeGreaterThanOrEqual(10);
      expect(result.current.design.parachuteSize).toBeLessThanOrEqual(30);
    });

    test("default design produces a stable rocket", () => {
      const { result } = renderHook(() => useRocketDesign());
      const { finSize, finCount, bodyDiameter } = result.current.design;
      const margin = calculateStabilityMargin(finSize, finCount, bodyDiameter);
      const rating = getStabilityRating(margin);
      expect(rating).toBe("stable");
    });
  });

  describe("updateDesign", () => {
    test("merges partial update for finSize correctly", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialDesign = { ...result.current.design };
      act(() => {
        result.current.updateDesign({ finSize: 8 });
      });
      expect(result.current.design.finSize).toBe(8);
      expect(result.current.design.finCount).toBe(initialDesign.finCount);
      expect(result.current.design.fuelAmount).toBe(initialDesign.fuelAmount);
      expect(result.current.design.noseCone).toBe(initialDesign.noseCone);
      expect(result.current.design.bodyDiameter).toBe(initialDesign.bodyDiameter);
      expect(result.current.design.parachuteSize).toBe(initialDesign.parachuteSize);
    });

    test("merges partial update for noseCone correctly", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialFinSize = result.current.design.finSize;
      act(() => {
        result.current.updateDesign({ noseCone: "rounded" });
      });
      expect(result.current.design.noseCone).toBe("rounded");
      expect(result.current.design.finSize).toBe(initialFinSize);
    });

    test("merges multiple fields in single update", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialFinCount = result.current.design.finCount;
      act(() => {
        result.current.updateDesign({ finSize: 7, fuelAmount: 40 });
      });
      expect(result.current.design.finSize).toBe(7);
      expect(result.current.design.fuelAmount).toBe(40);
      expect(result.current.design.finCount).toBe(initialFinCount);
    });

    test("applies sequential updates correctly", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ finSize: 8 });
      });
      act(() => {
        result.current.updateDesign({ finCount: 3 });
      });
      expect(result.current.design.finSize).toBe(8);
      expect(result.current.design.finCount).toBe(3);
    });
  });

  describe("resetDesign", () => {
    test("restores finSize to initial value after modification", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialFinSize = result.current.design.finSize;
      act(() => {
        result.current.updateDesign({ finSize: 10 });
      });
      expect(result.current.design.finSize).toBe(10);
      act(() => {
        result.current.resetDesign();
      });
      expect(result.current.design.finSize).toBe(initialFinSize);
    });

    test("restores all fields to initial state after multiple modifications", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialDesign = { ...result.current.design };
      act(() => {
        result.current.updateDesign({
          finSize: 10,
          finCount: 3,
          fuelAmount: 50,
          noseCone: "blunt",
          bodyDiameter: 5,
          parachuteSize: 30,
        });
      });
      act(() => {
        result.current.resetDesign();
      });
      expect(result.current.design).toEqual(initialDesign);
    });
  });

  describe("edge cases", () => {
    test("empty object update preserves all values", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialDesign = { ...result.current.design };
      act(() => {
        result.current.updateDesign({});
      });
      expect(result.current.design).toEqual(initialDesign);
    });

    test("boundary value finSize=1 (minimum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ finSize: 1 });
      });
      expect(result.current.design.finSize).toBe(1);
    });

    test("boundary value finSize=10 (maximum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ finSize: 10 });
      });
      expect(result.current.design.finSize).toBe(10);
    });

    test("boundary value bodyDiameter=2 (minimum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ bodyDiameter: 2 });
      });
      expect(result.current.design.bodyDiameter).toBe(2);
    });

    test("boundary value bodyDiameter=5 (maximum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ bodyDiameter: 5 });
      });
      expect(result.current.design.bodyDiameter).toBe(5);
    });

    test("boundary value fuelAmount=10 (minimum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ fuelAmount: 10 });
      });
      expect(result.current.design.fuelAmount).toBe(10);
    });

    test("boundary value fuelAmount=50 (maximum) is accepted", () => {
      const { result } = renderHook(() => useRocketDesign());
      act(() => {
        result.current.updateDesign({ fuelAmount: 50 });
      });
      expect(result.current.design.fuelAmount).toBe(50);
    });

    test("same value update preserves value", () => {
      const { result } = renderHook(() => useRocketDesign());
      const initialDesign = result.current.design;
      act(() => {
        result.current.updateDesign({ finSize: initialDesign.finSize });
      });
      expect(result.current.design.finSize).toBe(initialDesign.finSize);
    });
  });
});
