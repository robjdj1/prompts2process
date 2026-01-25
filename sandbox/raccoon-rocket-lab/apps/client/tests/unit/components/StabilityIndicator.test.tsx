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
    test("all three ratings have different background colors", () => {
      const { rerender } = render(<StabilityIndicator rating="unstable" />);
      const unstableStyle = window.getComputedStyle(
        screen.getByTestId("stability-indicator"),
      ).backgroundColor;

      rerender(<StabilityIndicator rating="stable" />);
      const stableStyle = window.getComputedStyle(
        screen.getByTestId("stability-indicator"),
      ).backgroundColor;

      rerender(<StabilityIndicator rating="overstable" />);
      const overstableStyle = window.getComputedStyle(
        screen.getByTestId("stability-indicator"),
      ).backgroundColor;

      expect(unstableStyle).not.toBe(stableStyle);
      expect(stableStyle).not.toBe(overstableStyle);
      expect(unstableStyle).not.toBe(overstableStyle);
    });

    test("indicator has a visible background color", () => {
      render(<StabilityIndicator rating="stable" />);
      const indicator = screen.getByTestId("stability-indicator");
      const style = window.getComputedStyle(indicator);
      expect(style.backgroundColor).not.toBe("");
      expect(style.backgroundColor).not.toBe("transparent");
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
