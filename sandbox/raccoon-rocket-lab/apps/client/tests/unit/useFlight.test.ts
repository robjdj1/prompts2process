import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFlight } from "../../src/hooks/useFlight";

// NO MOCKS - Tests verify BEHAVIOR from REQUIREMENTS
// Tests should pass regardless of implementation details

const createDesign = (): RocketDesignInput => ({
  finSize: 3,
  finCount: 4,
  fuelAmount: 50,
  noseCone: "pointed",
  bodyDiameter: 5,
  parachuteSize: 10,
});

// Helper: Advance time until a condition is met or timeout
// This abstracts away implementation timing details
function advanceUntil(condition: () => boolean, maxIterations = 10000, stepMs = 100): void {
  let iterations = 0;
  while (!condition() && iterations < maxIterations) {
    act(() => {
      vi.advanceTimersByTime(stepMs);
    });
    iterations++;
  }
  if (iterations >= maxIterations) {
    throw new Error("advanceUntil timed out waiting for condition");
  }
}

describe("useFlight", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("Requirement: Start idle", () => {
    it("starts in idle phase with no active flight data", () => {
      const { result } = renderHook(() => useFlight());

      expect(result.current.phase).toBe("idle");
      expect(result.current.countdown).toBeNull();
      expect(result.current.trajectory).toEqual([]);
      expect(result.current.currentFrame).toBe(0);
      expect(result.current.result).toBeNull();
    });
  });

  describe("Requirement: Countdown before launch", () => {
    it("enters countdown phase when flight is started", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      expect(result.current.phase).toBe("countdown");
      expect(result.current.countdown).not.toBeNull();
    });

    it("countdown decreases over time", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      const initialCountdown = result.current.countdown;
      expect(initialCountdown).not.toBeNull();

      // Wait for countdown to decrease
      advanceUntil(() => result.current.countdown !== initialCountdown);

      expect(result.current.countdown).toBeLessThan(initialCountdown ?? Infinity);
    });

    it("countdown reaches zero before flight begins", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      // Wait until countdown reaches 0
      advanceUntil(() => result.current.countdown === 0);

      expect(result.current.countdown).toBe(0);
    });

    it("transitions from countdown to flight phase", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      // Wait until flight phase
      advanceUntil(() => result.current.phase === "flight");

      expect(result.current.phase).toBe("flight");
    });
  });

  describe("Requirement: Flight happens with trajectory", () => {
    it("has trajectory data once flight begins", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      expect(result.current.trajectory.length).toBeGreaterThan(0);
    });

    it("trajectory starts at ground level", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      const firstPosition = result.current.trajectory[0];
      expect(firstPosition.y).toBe(0);
      expect(firstPosition.time).toBe(0);
    });

    it("currentFrame advances during flight", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      const initialFrame = result.current.currentFrame;

      // Wait for frame to advance
      advanceUntil(() => result.current.currentFrame > initialFrame);

      expect(result.current.currentFrame).toBeGreaterThan(initialFrame);
    });
  });

  describe("Requirement: Flight eventually lands", () => {
    it("transitions to landed phase after flight completes", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      // Wait until landed
      advanceUntil(() => result.current.phase === "landed");

      expect(result.current.phase).toBe("landed");
    });

    it("frame stops advancing after landing", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");

      const finalFrame = result.current.currentFrame;

      // Advance more time
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current.currentFrame).toBe(finalFrame);
    });

    it("has flight result when landed", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");

      expect(result.current.result).not.toBeNull();
      expect(typeof result.current.result?.maxAltitude).toBe("number");
      expect(typeof result.current.result?.maxVelocity).toBe("number");
      expect(typeof result.current.result?.flightDuration).toBe("number");
    });
  });

  describe("Requirement: Results vary by rocket design", () => {
    it("different fuel amounts produce different max altitudes", () => {
      // Low fuel flight
      const { result: lowFuelResult } = renderHook(() => useFlight());
      act(() => {
        lowFuelResult.current.startFlight({
          ...createDesign(),
          fuelAmount: 20,
        });
      });
      advanceUntil(() => lowFuelResult.current.phase === "landed");
      const lowFuelAltitude = lowFuelResult.current.result?.maxAltitude ?? 0;

      // High fuel flight
      const { result: highFuelResult } = renderHook(() => useFlight());
      act(() => {
        highFuelResult.current.startFlight({
          ...createDesign(),
          fuelAmount: 80,
        });
      });
      advanceUntil(() => highFuelResult.current.phase === "landed");
      const highFuelAltitude = highFuelResult.current.result?.maxAltitude ?? 0;

      // More fuel should produce higher altitude
      expect(highFuelAltitude).toBeGreaterThan(lowFuelAltitude);
    });

    it("rocket actually reaches positive altitude during flight", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");

      // The rocket should have gone up at some point
      expect(result.current.result?.maxAltitude).toBeGreaterThan(0);
    });
  });

  describe("Requirement: Can reset to initial state", () => {
    it("reset returns all state to initial values", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");

      // Verify we have flight data
      expect(result.current.result).not.toBeNull();
      expect(result.current.trajectory.length).toBeGreaterThan(0);

      act(() => {
        result.current.reset();
      });

      expect(result.current.phase).toBe("idle");
      expect(result.current.countdown).toBeNull();
      expect(result.current.trajectory).toEqual([]);
      expect(result.current.currentFrame).toBe(0);
      expect(result.current.result).toBeNull();
    });

    it("reset during countdown returns to idle", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      expect(result.current.phase).toBe("countdown");

      act(() => {
        result.current.reset();
      });

      expect(result.current.phase).toBe("idle");
    });

    it("reset during flight returns to idle", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      act(() => {
        result.current.reset();
      });

      expect(result.current.phase).toBe("idle");
      expect(result.current.trajectory).toEqual([]);
    });

    it("reset stops timers - no further state changes", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      act(() => {
        result.current.reset();
      });

      // Advance time significantly
      act(() => {
        vi.advanceTimersByTime(60000);
      });

      // Should still be idle
      expect(result.current.phase).toBe("idle");
    });
  });

  describe("Requirement: Can get current position", () => {
    it("returns null when no flight is active", () => {
      const { result } = renderHook(() => useFlight());

      expect(result.current.getCurrentPosition()).toBeNull();
    });

    it("returns position during flight", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      const position = result.current.getCurrentPosition();
      expect(position).not.toBeNull();
      expect(typeof position?.x).toBe("number");
      expect(typeof position?.y).toBe("number");
      expect(typeof position?.time).toBe("number");
    });

    it("position changes as flight progresses", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      const initialPosition = result.current.getCurrentPosition();

      // Advance into flight
      advanceUntil(() => result.current.getCurrentPosition()?.time !== initialPosition?.time);

      const laterPosition = result.current.getCurrentPosition();
      expect(laterPosition?.time).toBeGreaterThan(initialPosition?.time ?? 0);
    });

    it("returns valid position when landed", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");

      const position = result.current.getCurrentPosition();
      expect(position).not.toBeNull();
    });
  });

  describe("Requirement: Can restart flight at any time", () => {
    it("starting new flight during countdown restarts countdown", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      // Wait for countdown to decrease
      advanceUntil(() => result.current.countdown !== 3, 100);

      const countdownBefore = result.current.countdown;

      // Start new flight
      act(() => {
        result.current.startFlight(createDesign());
      });

      // Countdown should restart (be higher or equal to what it was)
      expect(result.current.countdown).toBeGreaterThanOrEqual(countdownBefore ?? 0);
      expect(result.current.phase).toBe("countdown");
    });

    it("starting new flight during flight restarts from countdown", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      // Start new flight
      act(() => {
        result.current.startFlight(createDesign());
      });

      expect(result.current.phase).toBe("countdown");
      expect(result.current.trajectory).toEqual([]);
      expect(result.current.currentFrame).toBe(0);
    });

    it("starting new flight clears previous result", () => {
      const { result } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "landed");
      expect(result.current.result).not.toBeNull();

      act(() => {
        result.current.startFlight(createDesign());
      });

      expect(result.current.result).toBeNull();
    });
  });

  describe("Cleanup: Unmounting cleans up timers", () => {
    it("unmounting during countdown does not throw", () => {
      const { result, unmount } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      expect(() => unmount()).not.toThrow();
      expect(() => {
        act(() => {
          vi.advanceTimersByTime(10000);
        });
      }).not.toThrow();
    });

    it("unmounting during flight does not throw", () => {
      const { result, unmount } = renderHook(() => useFlight());

      act(() => {
        result.current.startFlight(createDesign());
      });

      advanceUntil(() => result.current.phase === "flight");

      expect(() => unmount()).not.toThrow();
      expect(() => {
        act(() => {
          vi.advanceTimersByTime(10000);
        });
      }).not.toThrow();
    });
  });
});
