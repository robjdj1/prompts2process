import type { FlightPhaseEvent } from "@raccoon-rocket-lab/shared";
import { describe, expect, it } from "vitest";
import { generateTrajectory } from "../../src/lib/trajectory";

describe("generateTrajectory", () => {
  const createPhases = (): FlightPhaseEvent[] => [
    { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
    { phase: "ignition", timestamp: 0.1, altitude: 0, velocity: 5 },
    { phase: "powered-ascent", timestamp: 0.5, altitude: 10, velocity: 50 },
    { phase: "coast", timestamp: 2, altitude: 100, velocity: 30 },
    { phase: "apogee", timestamp: 4, altitude: 150, velocity: 0 },
    { phase: "descent", timestamp: 4.1, altitude: 149, velocity: -5 },
    { phase: "recovery", timestamp: 10, altitude: 0, velocity: -10 },
  ];

  it("returns sufficient positions for smooth animation", () => {
    const phases = createPhases();
    const duration = 10;

    const trajectory = generateTrajectory(phases, duration);

    // Smooth animation requires at least 30fps, so 10 seconds needs 300+ frames
    expect(trajectory.length).toBeGreaterThan(300);
    // Sanity check: not excessively many frames (less than 120fps equivalent)
    expect(trajectory.length).toBeLessThan(duration * 120);
  });

  it("returns positions with correct initial values", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    const firstPosition = trajectory[0];
    // First position should match pre-launch phase values
    expect(firstPosition.time).toBe(0);
    expect(firstPosition.x).toBe(0);
    expect(firstPosition.y).toBe(0);
    expect(firstPosition.velocity).toBe(0);
  });

  it("starts at origin with zero velocity", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    expect(trajectory[0].x).toBe(0);
    expect(trajectory[0].y).toBe(0);
    expect(trajectory[0].time).toBe(0);
  });

  it("ends at ground level (y = 0)", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    const lastPosition = trajectory[trajectory.length - 1];
    expect(lastPosition.y).toBe(0);
  });

  it("x position stays at 0 for vertical flight", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    trajectory.forEach((pos) => {
      expect(pos.x).toBe(0);
    });
  });

  it("interpolates altitude between phase events", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "apogee", timestamp: 2, altitude: 100, velocity: 0 },
      { phase: "recovery", timestamp: 4, altitude: 0, velocity: -10 },
    ];

    const trajectory = generateTrajectory(phases, 4);

    // Midpoint in time should produce midpoint altitude (linear interpolation)
    const midAscent = trajectory.find((p) => p.time >= 1 && p.time < 1.02);
    if (!midAscent) throw new Error("Expected midAscent to be defined");
    expect(midAscent.y).toBeGreaterThan(45);
    expect(midAscent.y).toBeLessThan(55);
  });

  it("time values are monotonically increasing", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    for (let i = 1; i < trajectory.length; i++) {
      expect(trajectory[i].time).toBeGreaterThan(trajectory[i - 1].time);
    }
  });

  it("altitude never goes below zero", () => {
    const phases = createPhases();
    const trajectory = generateTrajectory(phases, 10);

    trajectory.forEach((pos) => {
      expect(pos.y).toBeGreaterThanOrEqual(0);
    });
  });

  it("handles short durations with sufficient frames", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "recovery", timestamp: 0.5, altitude: 0, velocity: -5 },
    ];
    const duration = 0.5;

    const trajectory = generateTrajectory(phases, duration);

    // Even short animations need minimum frames for smoothness (at least 15fps)
    expect(trajectory.length).toBeGreaterThan(duration * 15);
    // Sanity upper bound
    expect(trajectory.length).toBeLessThan(duration * 120);
  });

  it("handles empty phases array gracefully", () => {
    const trajectory = generateTrajectory([], 5);

    expect(trajectory.length).toBeGreaterThan(0);
    expect(trajectory[0].y).toBe(0);
  });

  it("interpolates velocity correctly between phases", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "apogee", timestamp: 2, altitude: 100, velocity: 100 },
      { phase: "recovery", timestamp: 4, altitude: 0, velocity: 0 },
    ];

    const trajectory = generateTrajectory(phases, 4);

    // Velocity interpolates linearly between phase boundaries
    const midpoint = trajectory.find((p) => p.time >= 1 && p.time < 1.02);
    if (!midpoint) throw new Error("Expected midpoint to be defined");
    expect(midpoint.velocity).toBeGreaterThan(45);
    expect(midpoint.velocity).toBeLessThan(55);
  });

  it("handles times beyond last phase event", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "recovery", timestamp: 2, altitude: 50, velocity: -10 },
    ];

    // Duration extends beyond last phase timestamp
    const trajectory = generateTrajectory(phases, 4);

    // Positions after t=2 should use the last phase values
    const afterLastPhase = trajectory.find((p) => p.time >= 3);
    if (!afterLastPhase) throw new Error("Expected afterLastPhase to be defined");
    expect(afterLastPhase.y).toBe(50);
    expect(afterLastPhase.velocity).toBe(-10);
  });

  it("handles phases with same timestamp (zero duration)", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "apogee", timestamp: 1, altitude: 100, velocity: 50 },
      { phase: "descent", timestamp: 1, altitude: 100, velocity: -10 }, // Same timestamp
      { phase: "recovery", timestamp: 2, altitude: 0, velocity: -10 },
    ];

    const trajectory = generateTrajectory(phases, 2);

    // Should not crash and should produce valid trajectory
    expect(trajectory.length).toBeGreaterThan(100);
    trajectory.forEach((pos) => {
      expect(Number.isFinite(pos.y)).toBe(true);
      expect(Number.isFinite(pos.velocity)).toBe(true);
    });
  });

  it("correctly calculates velocity at exact phase boundaries", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 10 },
      { phase: "apogee", timestamp: 1, altitude: 50, velocity: 30 },
      { phase: "recovery", timestamp: 2, altitude: 0, velocity: -5 },
    ];

    const trajectory = generateTrajectory(phases, 2);

    // At exactly t=0, velocity should be 10
    expect(trajectory[0].velocity).toBe(10);

    // Find position very close to t=1
    const atBoundary = trajectory.find((p) => p.time >= 0.98 && p.time <= 1.02);
    if (!atBoundary) throw new Error("Expected atBoundary to be defined");
    // Should be close to 30 (the apogee velocity)
    expect(atBoundary.velocity).toBeGreaterThan(25);
  });

  it("velocity decreases during descent (negative interpolation)", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "apogee", timestamp: 0, altitude: 100, velocity: 0 },
      { phase: "recovery", timestamp: 2, altitude: 0, velocity: -20 },
    ];

    const trajectory = generateTrajectory(phases, 2);

    // Velocity interpolates to midpoint value during descent
    const descentMidpoint = trajectory.find((p) => p.time >= 1 && p.time < 1.02);
    if (!descentMidpoint) throw new Error("Expected descentMidpoint to be defined");
    expect(descentMidpoint.velocity).toBeLessThan(-8);
    expect(descentMidpoint.velocity).toBeGreaterThan(-12);
  });

  it("handles single phase array", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 50, velocity: 10 },
    ];

    const trajectory = generateTrajectory(phases, 2);

    // Should generate frames using the single phase values
    expect(trajectory.length).toBeGreaterThan(0);
    trajectory.forEach((pos) => {
      expect(pos.y).toBe(50);
      expect(pos.velocity).toBe(10);
    });
  });

  it("handles negative altitude in phases - clamps to 0", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "recovery", timestamp: 2, altitude: -10, velocity: -5 },
    ];

    const trajectory = generateTrajectory(phases, 2);

    // All positions should have y >= 0
    trajectory.forEach((pos) => {
      expect(pos.y).toBeGreaterThanOrEqual(0);
    });
  });

  it("handles zero duration gracefully", () => {
    const phases: FlightPhaseEvent[] = [
      { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
      { phase: "recovery", timestamp: 0.01, altitude: 0, velocity: -5 },
    ];

    const trajectory = generateTrajectory(phases, 0.01);

    // Should produce at least one frame
    expect(trajectory.length).toBeGreaterThan(0);
  });
});
