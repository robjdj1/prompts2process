import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  DistanceDisplay,
  calculateTotalDistance,
} from "../../../src/components/DistanceDisplay";

const createPosition = (y: number, velocity = 0) => ({ x: 0, y, velocity });

describe("calculateTotalDistance", () => {
  describe("boundary cases", () => {
    it("returns 0 for empty trajectory", () => {
      expect(calculateTotalDistance([], 10)).toBe(0);
    });

    it("returns 0 when currentFrame is 0", () => {
      const trajectory = [createPosition(0), createPosition(10), createPosition(20)];
      expect(calculateTotalDistance(trajectory, 0)).toBe(0);
    });

    it("returns 0 when currentFrame is negative", () => {
      const trajectory = [createPosition(0), createPosition(10)];
      expect(calculateTotalDistance(trajectory, -1)).toBe(0);
    });

    it("returns 0 for single-position trajectory", () => {
      const trajectory = [createPosition(50)];
      expect(calculateTotalDistance(trajectory, 1)).toBe(0);
    });
  });

  describe("ascending flight", () => {
    it("calculates distance for two positions going up", () => {
      const trajectory = [createPosition(0), createPosition(100)];
      expect(calculateTotalDistance(trajectory, 1)).toBe(100);
    });

    it("calculates cumulative distance for multiple ascending positions", () => {
      const trajectory = [
        createPosition(0),
        createPosition(50),
        createPosition(100),
        createPosition(150),
      ];
      expect(calculateTotalDistance(trajectory, 3)).toBe(150);
    });
  });

  describe("descending flight", () => {
    it("calculates distance for two positions going down", () => {
      const trajectory = [createPosition(100), createPosition(0)];
      expect(calculateTotalDistance(trajectory, 1)).toBe(100);
    });

    it("calculates distance for negative Y positions", () => {
      const trajectory = [createPosition(0), createPosition(-50)];
      expect(calculateTotalDistance(trajectory, 1)).toBe(50);
    });

    it("calculates distance when trajectory crosses zero", () => {
      const trajectory = [createPosition(50), createPosition(-50)];
      expect(calculateTotalDistance(trajectory, 1)).toBe(100);
    });
  });

  describe("ascending and descending flight", () => {
    it("calculates total distance for up and down movement", () => {
      const trajectory = [
        createPosition(0),
        createPosition(100),
        createPosition(50),
      ];
      expect(calculateTotalDistance(trajectory, 2)).toBe(150);
    });

    it("accumulates both ascent and descent distance", () => {
      const trajectory = [
        createPosition(0),
        createPosition(200),
        createPosition(100),
        createPosition(0),
      ];
      expect(calculateTotalDistance(trajectory, 3)).toBe(400);
    });
  });

  describe("partial trajectory", () => {
    it("respects currentFrame limit", () => {
      const trajectory = [
        createPosition(0),
        createPosition(50),
        createPosition(100),
        createPosition(150),
      ];
      expect(calculateTotalDistance(trajectory, 2)).toBe(100);
    });

    it("handles currentFrame exceeding trajectory length", () => {
      const trajectory = [createPosition(0), createPosition(100)];
      expect(calculateTotalDistance(trajectory, 100)).toBe(100);
    });
  });
});

describe("DistanceDisplay", () => {
  describe("visibility by phase", () => {
    it("returns null during idle phase", () => {
      const { container } = render(
        <DistanceDisplay trajectory={[]} currentFrame={0} phase="idle" />
      );
      expect(container.firstChild).toBeNull();
    });

    it("renders during countdown phase", () => {
      render(<DistanceDisplay trajectory={[]} currentFrame={0} phase="countdown" />);
      expect(screen.getByText("Distance Traveled")).toBeInTheDocument();
    });

    it("renders during flight phase", () => {
      render(<DistanceDisplay trajectory={[]} currentFrame={0} phase="flight" />);
      expect(screen.getByText("Distance Traveled")).toBeInTheDocument();
    });

    it("renders during landed phase", () => {
      render(<DistanceDisplay trajectory={[]} currentFrame={0} phase="landed" />);
      expect(screen.getByText("Distance Traveled")).toBeInTheDocument();
    });
  });

  describe("distance display", () => {
    it("displays 0m when trajectory is empty", () => {
      render(<DistanceDisplay trajectory={[]} currentFrame={0} phase="countdown" />);
      expect(screen.getByText("0m")).toBeInTheDocument();
    });

    it("displays calculated distance in meters", () => {
      const trajectory = [createPosition(0), createPosition(150)];
      render(
        <DistanceDisplay trajectory={trajectory} currentFrame={1} phase="flight" />
      );
      expect(screen.getByText("150m")).toBeInTheDocument();
    });

    it("rounds distance up when decimal is 0.5 or above", () => {
      const trajectory = [createPosition(0), createPosition(99.7)];
      render(
        <DistanceDisplay trajectory={trajectory} currentFrame={1} phase="flight" />
      );
      expect(screen.getByText("100m")).toBeInTheDocument();
    });

    it("rounds distance down when decimal is below 0.5", () => {
      const trajectory = [createPosition(0), createPosition(99.4)];
      render(
        <DistanceDisplay trajectory={trajectory} currentFrame={1} phase="flight" />
      );
      expect(screen.getByText("99m")).toBeInTheDocument();
    });
  });

  describe("updates during flight", () => {
    it("updates distance when currentFrame changes", () => {
      const trajectory = [
        createPosition(0),
        createPosition(100),
        createPosition(200),
      ];

      const { rerender } = render(
        <DistanceDisplay trajectory={trajectory} currentFrame={1} phase="flight" />
      );
      expect(screen.getByText("100m")).toBeInTheDocument();

      rerender(
        <DistanceDisplay trajectory={trajectory} currentFrame={2} phase="flight" />
      );
      expect(screen.getByText("200m")).toBeInTheDocument();
    });

    it("shows final distance when landed", () => {
      const trajectory = [
        createPosition(0),
        createPosition(200),
        createPosition(100),
        createPosition(0),
      ];

      render(
        <DistanceDisplay trajectory={trajectory} currentFrame={3} phase="landed" />
      );
      expect(screen.getByText("400m")).toBeInTheDocument();
    });
  });
});
