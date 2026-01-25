import type { Position } from "@raccoon-rocket-lab/shared";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FlightView, getRocketRotation, scalePosition } from "../../../src/components/FlightView";

const createTrajectory = (): Position[] => [
  { x: 0, y: 0, time: 0, velocity: 0 },
  { x: 0, y: 50, time: 1, velocity: 30 },
  { x: 0, y: 100, time: 2, velocity: 0 },
  { x: 0, y: 50, time: 3, velocity: -20 },
  { x: 0, y: 0, time: 4, velocity: -10 },
];

const createDesign = () => ({
  finSize: 3,
  finCount: 4,
  fuelAmount: 50,
  noseCone: "pointed" as const,
  bodyDiameter: 5,
  parachuteSize: 10,
});

describe("FlightView", () => {
  describe("component rendering", () => {
    it("renders a canvas element", () => {
      render(
        <FlightView
          trajectory={createTrajectory()}
          currentFrame={0}
          phase="flight"
          design={createDesign()}
          maxAltitude={100}
        />,
      );

      expect(screen.getByRole("img")).toBeInTheDocument();
    });

    it("canvas has expected dimensions", () => {
      render(
        <FlightView
          trajectory={createTrajectory()}
          currentFrame={0}
          phase="flight"
          design={createDesign()}
          maxAltitude={100}
        />,
      );

      const canvas = screen.getByRole("img") as HTMLCanvasElement;
      expect(canvas.width).toBeGreaterThan(0);
      expect(canvas.height).toBeGreaterThan(0);
    });

    it("has accessible label", () => {
      render(
        <FlightView
          trajectory={createTrajectory()}
          currentFrame={0}
          phase="flight"
          design={createDesign()}
          maxAltitude={100}
        />,
      );

      const canvas = screen.getByRole("img");
      expect(canvas).toHaveAttribute("aria-label", "Rocket flight animation");
    });

    it("mounts without error for empty trajectory", () => {
      render(
        <FlightView
          trajectory={[]}
          currentFrame={0}
          phase="idle"
          design={createDesign()}
          maxAltitude={100}
        />,
      );

      const canvas = screen.getByRole("img") as HTMLCanvasElement;
      expect(canvas).toBeInTheDocument();
      expect(canvas.width).toBeGreaterThan(0);
      expect(canvas.height).toBeGreaterThan(0);
    });
  });

  describe("mounts without error for each phase", () => {
    it.each([
      ["descent", 3],
      ["recovery", 4],
      ["powered-ascent", 1],
      ["coast", 2],
      ["flight", 2],
    ] as const)("mounts with accessible label for %s phase", (phase, frame) => {
      render(
        <FlightView
          trajectory={createTrajectory()}
          currentFrame={frame}
          phase={phase}
          design={createDesign()}
          maxAltitude={100}
        />,
      );

      const canvas = screen.getByRole("img");
      expect(canvas).toBeInTheDocument();
      expect(canvas).toHaveAttribute("aria-label", "Rocket flight animation");
      // Verify canvas has valid dimensions (behavior: renders usable canvas)
      expect(canvas).toHaveAttribute("width");
      expect(canvas).toHaveAttribute("height");
    });
  });
});

describe("scalePosition", () => {
  const canvasHeight = 600;
  const groundHeight = 50;
  const maxAltitude = 100;

  it("returns position near bottom of canvas for altitude 0", () => {
    const result = scalePosition(0, maxAltitude, canvasHeight, groundHeight);

    // Ground level should be in the lower portion of the canvas
    expect(result).toBeGreaterThan(canvasHeight / 2);
    expect(result).toBeLessThan(canvasHeight);
  });

  it("returns top margin for max altitude", () => {
    const result = scalePosition(100, maxAltitude, canvasHeight, groundHeight);

    // Should be near top (with some margin)
    expect(result).toBeLessThan(100);
    expect(result).toBeGreaterThan(0);
  });

  it("half altitude is positioned between ground and max altitude", () => {
    const groundPos = scalePosition(0, maxAltitude, canvasHeight, groundHeight);
    const halfPos = scalePosition(50, maxAltitude, canvasHeight, groundHeight);
    const maxPos = scalePosition(100, maxAltitude, canvasHeight, groundHeight);

    // Higher altitude = lower y value (screen coordinates)
    expect(halfPos).toBeLessThan(groundPos);
    expect(halfPos).toBeGreaterThan(maxPos);
  });

  it("clamps altitude to max", () => {
    const result = scalePosition(150, maxAltitude, canvasHeight, groundHeight);
    const maxResult = scalePosition(100, maxAltitude, canvasHeight, groundHeight);

    // Should not go above max altitude position
    expect(result).toBe(maxResult);
  });

  it("clamps altitude to 0 minimum", () => {
    const result = scalePosition(-10, maxAltitude, canvasHeight, groundHeight);
    const zeroResult = scalePosition(0, maxAltitude, canvasHeight, groundHeight);

    expect(result).toBe(zeroResult);
  });
});

describe("getRocketRotation", () => {
  it("ascending and stationary rockets have same orientation", () => {
    const stationary = getRocketRotation(0);
    const ascending = getRocketRotation(50);
    const fastAscending = getRocketRotation(100);

    expect(ascending).toBe(stationary);
    expect(fastAscending).toBe(stationary);
  });

  it("descending rockets have different orientation than ascending", () => {
    const ascending = getRocketRotation(50);
    const descending = getRocketRotation(-50);

    expect(descending).not.toBe(ascending);
  });

  it("all descending velocities produce same orientation", () => {
    const slowDescend = getRocketRotation(-10);
    const fastDescend = getRocketRotation(-100);

    expect(slowDescend).toBe(fastDescend);
  });

  it("rotation values are valid angles", () => {
    const ascending = getRocketRotation(50);
    const descending = getRocketRotation(-50);

    // Rotations should be finite numbers
    expect(Number.isFinite(ascending)).toBe(true);
    expect(Number.isFinite(descending)).toBe(true);
    // Rotations should be within valid range [0, 2*PI]
    expect(ascending).toBeGreaterThanOrEqual(0);
    expect(descending).toBeGreaterThanOrEqual(0);
    expect(ascending).toBeLessThanOrEqual(2 * Math.PI);
    expect(descending).toBeLessThanOrEqual(2 * Math.PI);
  });
});
