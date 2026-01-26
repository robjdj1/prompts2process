import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { render, screen } from "@testing-library/react";
import { describe, expect, test, it } from "vitest";
import {
  UnifiedRocketView,
  getRocketRotation,
  scalePosition,
} from "../../../src/components/UnifiedRocketView";

const defaultDesign: RocketDesignInput = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

const createTrajectory = (): Position[] => [
  { x: 0, y: 0, time: 0, velocity: 0 },
  { x: 0, y: 50, time: 1, velocity: 30 },
  { x: 0, y: 100, time: 2, velocity: 0 },
  { x: 0, y: 50, time: 3, velocity: -20 },
  { x: 0, y: 0, time: 4, velocity: -10 },
];

describe("UnifiedRocketView", () => {
  describe("component rendering", () => {
    test("renders an SVG element", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );

      expect(screen.getByRole("img")).toBeInTheDocument();
    });
  });

  describe("fin count rendering", () => {
    test("renders correct number of fins matching finCount", () => {
      const design = { ...defaultDesign, finCount: 3 };
      render(
        <UnifiedRocketView
          design={design}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const fins = screen.getAllByTestId("rocket-fin");
      expect(fins).toHaveLength(3);
    });

    test("changing finCount changes number of rendered fins", () => {
      const { rerender } = render(
        <UnifiedRocketView
          design={{ ...defaultDesign, finCount: 3 }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      expect(screen.getAllByTestId("rocket-fin")).toHaveLength(3);

      rerender(
        <UnifiedRocketView
          design={{ ...defaultDesign, finCount: 4 }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      expect(screen.getAllByTestId("rocket-fin")).toHaveLength(4);
    });
  });

  describe("body diameter affects width", () => {
    test("larger diameter produces wider body", () => {
      const smallBody = { ...defaultDesign, bodyDiameter: 2 };
      const largeBody = { ...defaultDesign, bodyDiameter: 5 };

      const { rerender } = render(
        <UnifiedRocketView
          design={smallBody}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const smallWidth = Number(screen.getByTestId("rocket-body").getAttribute("width"));

      rerender(
        <UnifiedRocketView
          design={largeBody}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const largeWidth = Number(screen.getByTestId("rocket-body").getAttribute("width"));

      expect(largeWidth).toBeGreaterThan(smallWidth);
    });

    test("body width increases monotonically with diameter", () => {
      const diameters = [2, 3, 4, 5];
      const widths: number[] = [];

      const { rerender } = render(
        <UnifiedRocketView
          design={{ ...defaultDesign, bodyDiameter: diameters[0] }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      widths.push(Number(screen.getByTestId("rocket-body").getAttribute("width")));

      for (let i = 1; i < diameters.length; i++) {
        rerender(
          <UnifiedRocketView
            design={{ ...defaultDesign, bodyDiameter: diameters[i] }}
            phase="idle"
            trajectory={[]}
            currentFrame={0}
          />,
        );
        widths.push(Number(screen.getByTestId("rocket-body").getAttribute("width")));
        expect(widths[i]).toBeGreaterThan(widths[i - 1]);
      }
    });
  });

  describe("nose cone shapes are visually distinct", () => {
    test("each nose cone type produces different visual path", () => {
      const { rerender } = render(
        <UnifiedRocketView
          design={{ ...defaultDesign, noseCone: "pointed" }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const pointedPath = screen.getByTestId("rocket-nose").getAttribute("d");

      rerender(
        <UnifiedRocketView
          design={{ ...defaultDesign, noseCone: "rounded" }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const roundedPath = screen.getByTestId("rocket-nose").getAttribute("d");

      rerender(
        <UnifiedRocketView
          design={{ ...defaultDesign, noseCone: "blunt" }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const bluntPath = screen.getByTestId("rocket-nose").getAttribute("d");

      expect(pointedPath).not.toBe(roundedPath);
      expect(roundedPath).not.toBe(bluntPath);
      expect(pointedPath).not.toBe(bluntPath);
    });

    test("nose cone path is a valid SVG path", () => {
      render(
        <UnifiedRocketView
          design={{ ...defaultDesign, noseCone: "pointed" }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const noseCone = screen.getByTestId("rocket-nose");
      const d = noseCone.getAttribute("d") ?? "";

      expect(d.length).toBeGreaterThan(0);
      expect(d).toMatch(/^[ML]/i);
    });
  });

  describe("fin size affects fin visuals", () => {
    test("larger finSize produces visually different fins", () => {
      const smallFin = { ...defaultDesign, finSize: 2 };
      const largeFin = { ...defaultDesign, finSize: 10 };

      const { rerender } = render(
        <UnifiedRocketView
          design={smallFin}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const smallFinPoints = screen.getAllByTestId("rocket-fin")[0].getAttribute("points");

      rerender(
        <UnifiedRocketView
          design={largeFin}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const largeFinPoints = screen.getAllByTestId("rocket-fin")[0].getAttribute("points");

      expect(smallFinPoints).not.toBe(largeFinPoints);
    });
  });

  describe("body height behavior", () => {
    test("body height is consistent across different designs", () => {
      const { rerender } = render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const initialHeight = Number(screen.getByTestId("rocket-body").getAttribute("height"));

      rerender(
        <UnifiedRocketView
          design={{ ...defaultDesign, finSize: 10, bodyDiameter: 5 }}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const changedHeight = Number(screen.getByTestId("rocket-body").getAttribute("height"));

      expect(initialHeight).toBeGreaterThan(0);
      expect(changedHeight).toBe(initialHeight);
    });
  });

  describe("accessibility", () => {
    test("SVG has accessible title describing the rocket on launch pad", () => {
      const design = { ...defaultDesign, finCount: 3, noseCone: "rounded" as const };
      render(
        <UnifiedRocketView
          design={design}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const title = screen.getByText(/Rocket on launch pad with 3 fins and rounded nose cone/);
      expect(title).toBeInTheDocument();
    });

    test("SVG has accessible title describing rocket in flight", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="flight"
          trajectory={createTrajectory()}
          currentFrame={2}
          maxAltitude={100}
        />,
      );
      const title = screen.getByText(/Rocket in flight at \d+ meters/);
      expect(title).toBeInTheDocument();
    });

    test("SVG has role img", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const svg = screen.getByRole("img");
      expect(svg).toBeInTheDocument();
    });
  });

  describe("color contrast", () => {
    const isValidCssColorOrGradient = (color: string | null): boolean => {
      if (!color) return false;
      return (
        /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color) ||
        /^rgb\(\d+,\s*\d+,\s*\d+\)$/.test(color) ||
        /^[a-z]+$/i.test(color) ||
        /^url\(#/.test(color)
      );
    };

    test("nose cone has a valid fill color or gradient", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const noseCone = screen.getByTestId("rocket-nose");
      const fill = noseCone.getAttribute("fill");
      expect(isValidCssColorOrGradient(fill)).toBe(true);
    });

    test("body has a valid fill color or gradient", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const body = screen.getByTestId("rocket-body");
      const fill = body.getAttribute("fill");
      expect(isValidCssColorOrGradient(fill)).toBe(true);
    });

    test("fins have valid fill colors or gradients", () => {
      render(
        <UnifiedRocketView
          design={defaultDesign}
          phase="idle"
          trajectory={[]}
          currentFrame={0}
        />,
      );
      const fins = screen.getAllByTestId("rocket-fin");
      for (const fin of fins) {
        const fill = fin.getAttribute("fill");
        expect(isValidCssColorOrGradient(fill)).toBe(true);
      }
    });
  });
});

describe("scalePosition", () => {
  const viewHeight = 600;
  const groundHeight = 80;
  const maxAltitude = 100;

  it("returns position near bottom of view for altitude 0", () => {
    const result = scalePosition(0, maxAltitude, viewHeight, groundHeight);

    expect(result).toBeGreaterThan(viewHeight / 2);
    expect(result).toBeLessThan(viewHeight);
  });

  it("returns top margin for max altitude", () => {
    const result = scalePosition(100, maxAltitude, viewHeight, groundHeight);

    expect(result).toBeLessThan(100);
    expect(result).toBeGreaterThan(0);
  });

  it("half altitude is positioned between ground and max altitude", () => {
    const groundPos = scalePosition(0, maxAltitude, viewHeight, groundHeight);
    const halfPos = scalePosition(50, maxAltitude, viewHeight, groundHeight);
    const maxPos = scalePosition(100, maxAltitude, viewHeight, groundHeight);

    expect(halfPos).toBeLessThan(groundPos);
    expect(halfPos).toBeGreaterThan(maxPos);
  });

  it("clamps altitude to max", () => {
    const result = scalePosition(150, maxAltitude, viewHeight, groundHeight);
    const maxResult = scalePosition(100, maxAltitude, viewHeight, groundHeight);

    expect(result).toBe(maxResult);
  });

  it("clamps altitude to 0 minimum", () => {
    const result = scalePosition(-10, maxAltitude, viewHeight, groundHeight);
    const zeroResult = scalePosition(0, maxAltitude, viewHeight, groundHeight);

    expect(result).toBe(zeroResult);
  });
});

describe("getRocketRotation", () => {
  it("ascending rocket has nose pointing up (0 degrees)", () => {
    const ascending = getRocketRotation(50);

    expect(ascending).toBe(0);
  });

  it("stationary rocket has nose pointing up (0 degrees)", () => {
    const stationary = getRocketRotation(0);

    expect(stationary).toBe(0);
  });

  it("descending rocket has nose pointing down (180 degrees)", () => {
    const descending = getRocketRotation(-50);

    expect(descending).toBe(180);
  });

  it("all descending velocities produce same orientation", () => {
    const slowDescend = getRocketRotation(-10);
    const fastDescend = getRocketRotation(-100);

    expect(slowDescend).toBe(fastDescend);
  });
});

describe("boundary conditions", () => {
  it("handles currentFrame exceeding trajectory length gracefully", () => {
    const shortTrajectory: Position[] = [{ x: 0, y: 0, time: 0, velocity: 0 }];

    render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={shortTrajectory}
        currentFrame={100}
        maxAltitude={1000}
      />,
    );

    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("handles empty trajectory with non-zero currentFrame", () => {
    render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={[]}
        currentFrame={5}
        maxAltitude={1000}
      />,
    );

    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("handles maxAltitude of 0 without division errors", () => {
    render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="idle"
        trajectory={[]}
        currentFrame={0}
        maxAltitude={0}
      />,
    );

    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});

describe("conditional rendering", () => {
  it("shows exhaust during powered ascent", () => {
    const trajectory: Position[] = [{ x: 0, y: 50, time: 1, velocity: 30 }];
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const exhaustElements = container.querySelectorAll("ellipse");
    expect(exhaustElements.length).toBeGreaterThan(0);
  });

  it("shows exhaust during countdown ignition", () => {
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="countdown"
        trajectory={[]}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const exhaustElements = container.querySelectorAll("ellipse");
    expect(exhaustElements.length).toBeGreaterThan(0);
  });

  it("does not show exhaust during coast phase", () => {
    const trajectory: Position[] = [{ x: 0, y: 100, time: 2, velocity: 5 }];
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const exhaustElements = container.querySelectorAll("ellipse");
    expect(exhaustElements.length).toBe(0);
  });

  it("shows parachute during descent", () => {
    const trajectory: Position[] = [{ x: 0, y: 50, time: 3, velocity: -20 }];
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const parachuteLines = container.querySelectorAll("line");
    expect(parachuteLines.length).toBeGreaterThan(0);
  });

  it("shows parachute during recovery phase", () => {
    const trajectory: Position[] = [{ x: 0, y: 0, time: 4, velocity: -5 }];
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="landed"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const parachuteLines = container.querySelectorAll("line");
    expect(parachuteLines.length).toBeGreaterThan(0);
  });

  it("does not show parachute during powered ascent", () => {
    const trajectory: Position[] = [{ x: 0, y: 50, time: 1, velocity: 30 }];
    const { container } = render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const allLines = container.querySelectorAll("line");
    const groundLine = container.querySelector("line[stroke='#4a7c23']");
    const nonGroundLines = Array.from(allLines).filter((line) => line !== groundLine);
    expect(nonGroundLines.length).toBe(0);
  });

  it("shows launch pad at low altitude", () => {
    render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="idle"
        trajectory={[]}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const rects = document.querySelectorAll("rect");
    const launchPadRects = Array.from(rects).filter(
      (rect) =>
        rect.getAttribute("fill") === "url(#launchPadGradient)" ||
        rect.getAttribute("fill") === "#4A5568",
    );
    expect(launchPadRects.length).toBeGreaterThan(0);
  });

  it("hides launch pad at high altitude", () => {
    const trajectory: Position[] = [{ x: 0, y: 100, time: 2, velocity: 0 }];
    render(
      <UnifiedRocketView
        design={defaultDesign}
        phase="flight"
        trajectory={trajectory}
        currentFrame={0}
        maxAltitude={1000}
      />,
    );

    const rects = document.querySelectorAll("rect");
    const launchPadRects = Array.from(rects).filter(
      (rect) => rect.getAttribute("fill") === "url(#launchPadGradient)",
    );
    expect(launchPadRects.length).toBe(0);
  });
});
