import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { StabilityIndicator } from "../../../src/components/StabilityIndicator";

describe("StabilityIndicator", () => {
  describe("text displays correct rating", () => {
    test("unstable rating displays 'Unstable' text", () => {
      render(<StabilityIndicator rating="unstable" />);
      expect(screen.getByText("Unstable")).toBeInTheDocument();
    });

    test("stable rating displays 'Stable' text", () => {
      render(<StabilityIndicator rating="stable" />);
      expect(screen.getByText("Stable")).toBeInTheDocument();
    });

    test("overstable rating displays 'Overstable' text", () => {
      render(<StabilityIndicator rating="overstable" />);
      expect(screen.getByText("Overstable")).toBeInTheDocument();
    });
  });

  describe("each rating has distinct visual indicator", () => {
    test("all three ratings have different styling classes", () => {
      const { rerender } = render(<StabilityIndicator rating="unstable" />);
      const unstableClass = screen.getByTestId("stability-indicator").className;

      rerender(<StabilityIndicator rating="stable" />);
      const stableClass = screen.getByTestId("stability-indicator").className;

      rerender(<StabilityIndicator rating="overstable" />);
      const overstableClass = screen.getByTestId("stability-indicator").className;

      expect(unstableClass).not.toBe(stableClass);
      expect(stableClass).not.toBe(overstableClass);
      expect(unstableClass).not.toBe(overstableClass);
    });

    test("unstable rating applies unstable styling class", () => {
      render(<StabilityIndicator rating="unstable" />);
      const indicator = screen.getByTestId("stability-indicator");
      expect(indicator.className).toMatch(/indicatorUnstable/);
    });

    test("stable rating applies stable styling class", () => {
      render(<StabilityIndicator rating="stable" />);
      const indicator = screen.getByTestId("stability-indicator");
      expect(indicator.className).toMatch(/indicatorStable/);
    });

    test("overstable rating applies overstable styling class", () => {
      render(<StabilityIndicator rating="overstable" />);
      const indicator = screen.getByTestId("stability-indicator");
      expect(indicator.className).toMatch(/indicatorOverstable/);
    });
  });

  describe("accessibility", () => {
    test("indicator has role='status' for screen readers", () => {
      render(<StabilityIndicator rating="stable" />);
      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    test("indicator is present in document", () => {
      render(<StabilityIndicator rating="unstable" />);
      expect(screen.getByTestId("stability-indicator")).toBeInTheDocument();
    });
  });

  describe("rating prop changes update display", () => {
    test("changing rating updates displayed text", () => {
      const { rerender } = render(<StabilityIndicator rating="unstable" />);
      expect(screen.getByText("Unstable")).toBeInTheDocument();

      rerender(<StabilityIndicator rating="stable" />);
      expect(screen.getByText("Stable")).toBeInTheDocument();
      expect(screen.queryByText("Unstable")).not.toBeInTheDocument();
    });
  });
});
