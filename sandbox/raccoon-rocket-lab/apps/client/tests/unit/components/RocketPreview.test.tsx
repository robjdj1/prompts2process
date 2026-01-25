import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RocketPreview } from "../../../src/components/RocketPreview";

const defaultDesign: RocketDesignInput = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

describe("RocketPreview", () => {
  describe("fin count rendering", () => {
    test("renders correct number of fins matching finCount", () => {
      const design = { ...defaultDesign, finCount: 3 };
      render(<RocketPreview design={design} />);
      const fins = screen.getAllByTestId("rocket-fin");
      expect(fins).toHaveLength(3);
    });

    test("changing finCount changes number of rendered fins", () => {
      const { rerender } = render(<RocketPreview design={{ ...defaultDesign, finCount: 3 }} />);
      expect(screen.getAllByTestId("rocket-fin")).toHaveLength(3);

      rerender(<RocketPreview design={{ ...defaultDesign, finCount: 4 }} />);
      expect(screen.getAllByTestId("rocket-fin")).toHaveLength(4);
    });
  });

  describe("body diameter affects width", () => {
    test("larger diameter produces wider body", () => {
      const smallBody = { ...defaultDesign, bodyDiameter: 2 };
      const largeBody = { ...defaultDesign, bodyDiameter: 5 };

      const { rerender } = render(<RocketPreview design={smallBody} />);
      const smallWidth = Number(screen.getByTestId("rocket-body").getAttribute("width"));

      rerender(<RocketPreview design={largeBody} />);
      const largeWidth = Number(screen.getByTestId("rocket-body").getAttribute("width"));

      expect(largeWidth).toBeGreaterThan(smallWidth);
    });

    test("body width increases monotonically with diameter", () => {
      const diameters = [2, 3, 4, 5];
      const widths: number[] = [];

      const { rerender } = render(
        <RocketPreview design={{ ...defaultDesign, bodyDiameter: diameters[0] }} />,
      );
      widths.push(Number(screen.getByTestId("rocket-body").getAttribute("width")));

      for (let i = 1; i < diameters.length; i++) {
        rerender(<RocketPreview design={{ ...defaultDesign, bodyDiameter: diameters[i] }} />);
        widths.push(Number(screen.getByTestId("rocket-body").getAttribute("width")));
        expect(widths[i]).toBeGreaterThan(widths[i - 1]);
      }
    });
  });

  describe("nose cone shapes are visually distinct", () => {
    test("each nose cone type produces different visual path", () => {
      const { rerender } = render(
        <RocketPreview design={{ ...defaultDesign, noseCone: "pointed" }} />,
      );
      const pointedPath = screen.getByTestId("rocket-nose").getAttribute("d");

      rerender(<RocketPreview design={{ ...defaultDesign, noseCone: "rounded" }} />);
      const roundedPath = screen.getByTestId("rocket-nose").getAttribute("d");

      rerender(<RocketPreview design={{ ...defaultDesign, noseCone: "blunt" }} />);
      const bluntPath = screen.getByTestId("rocket-nose").getAttribute("d");

      // All three nose types should produce distinct shapes
      expect(pointedPath).not.toBe(roundedPath);
      expect(roundedPath).not.toBe(bluntPath);
      expect(pointedPath).not.toBe(bluntPath);
    });

    test("nose cone path is a valid SVG path", () => {
      render(<RocketPreview design={{ ...defaultDesign, noseCone: "pointed" }} />);
      const noseCone = screen.getByTestId("rocket-nose");
      const d = noseCone.getAttribute("d") ?? "";

      // SVG paths start with a move command
      expect(d.length).toBeGreaterThan(0);
      expect(d).toMatch(/^[ML]/i);
    });
  });

  describe("fin size affects fin visuals", () => {
    test("larger finSize produces visually different fins", () => {
      const smallFin = { ...defaultDesign, finSize: 2 };
      const largeFin = { ...defaultDesign, finSize: 10 };

      const { rerender } = render(<RocketPreview design={smallFin} />);
      const smallFinPoints = screen.getAllByTestId("rocket-fin")[0].getAttribute("points");

      rerender(<RocketPreview design={largeFin} />);
      const largeFinPoints = screen.getAllByTestId("rocket-fin")[0].getAttribute("points");

      expect(smallFinPoints).not.toBe(largeFinPoints);
    });
  });

  describe("body height behavior", () => {
    test("body height is consistent across different designs", () => {
      const { rerender } = render(<RocketPreview design={defaultDesign} />);
      const initialHeight = Number(screen.getByTestId("rocket-body").getAttribute("height"));

      rerender(<RocketPreview design={{ ...defaultDesign, finSize: 10, bodyDiameter: 5 }} />);
      const changedHeight = Number(screen.getByTestId("rocket-body").getAttribute("height"));

      expect(initialHeight).toBeGreaterThan(0);
      expect(changedHeight).toBe(initialHeight);
    });
  });

  describe("color contrast", () => {
    const isValidCssColor = (color: string | null): boolean => {
      if (!color) return false;
      return (
        /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color) ||
        /^rgb\(\d+,\s*\d+,\s*\d+\)$/.test(color) ||
        /^[a-z]+$/i.test(color)
      );
    };

    test("nose cone has a valid fill color", () => {
      render(<RocketPreview design={defaultDesign} />);
      const noseCone = screen.getByTestId("rocket-nose");
      const fill = noseCone.getAttribute("fill");
      expect(isValidCssColor(fill)).toBe(true);
    });

    test("body has a valid fill color", () => {
      render(<RocketPreview design={defaultDesign} />);
      const body = screen.getByTestId("rocket-body");
      const fill = body.getAttribute("fill");
      expect(isValidCssColor(fill)).toBe(true);
    });

    test("fins have valid fill colors", () => {
      render(<RocketPreview design={defaultDesign} />);
      const fins = screen.getAllByTestId("rocket-fin");
      for (const fin of fins) {
        const fill = fin.getAttribute("fill");
        expect(isValidCssColor(fill)).toBe(true);
      }
    });

    test("nose cone and body have different colors", () => {
      render(<RocketPreview design={defaultDesign} />);
      const noseColor = screen.getByTestId("rocket-nose").getAttribute("fill");
      const bodyColor = screen.getByTestId("rocket-body").getAttribute("fill");
      expect(noseColor).not.toBe(bodyColor);
    });

    test("fill colors are consistent across rerenders with same input", () => {
      const { rerender } = render(<RocketPreview design={defaultDesign} />);
      const initialNoseFill = screen.getByTestId("rocket-nose").getAttribute("fill");
      const initialBodyFill = screen.getByTestId("rocket-body").getAttribute("fill");

      rerender(<RocketPreview design={defaultDesign} />);

      expect(screen.getByTestId("rocket-nose").getAttribute("fill")).toBe(initialNoseFill);
      expect(screen.getByTestId("rocket-body").getAttribute("fill")).toBe(initialBodyFill);
    });
  });

  describe("accessibility", () => {
    test("SVG has accessible title describing the rocket", () => {
      const design = { ...defaultDesign, finCount: 3, noseCone: "rounded" as const };
      render(<RocketPreview design={design} />);
      const title = screen.getByText(/Rocket preview showing 3 fins with rounded nose cone/);
      expect(title).toBeInTheDocument();
    });
  });
});
