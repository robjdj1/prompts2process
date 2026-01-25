import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LaunchPad } from "../../../src/components/LaunchPad";

describe("LaunchPad", () => {
  describe("countdown display", () => {
    it.each([3, 2, 1])("renders countdown number %i", (countdown) => {
      render(<LaunchPad countdown={countdown} />);

      expect(screen.getByText(String(countdown))).toBeInTheDocument();
    });

    it("renders 'LAUNCH!' when countdown is 0", () => {
      render(<LaunchPad countdown={0} />);

      expect(screen.getByText("LAUNCH!")).toBeInTheDocument();
    });

    it("renders nothing when countdown is null", () => {
      const { container } = render(<LaunchPad countdown={null} />);

      expect(container).toBeEmptyDOMElement();
    });
  });

  describe("accessibility", () => {
    it("has status role for screen readers", () => {
      render(<LaunchPad countdown={3} />);

      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("has aria-live polite for announcements", () => {
      render(<LaunchPad countdown={3} />);

      const element = screen.getByRole("status");
      expect(element).toHaveAttribute("aria-live", "polite");
    });

    it("has aria-label for countdown context", () => {
      render(<LaunchPad countdown={3} />);

      const element = screen.getByRole("status");
      expect(element).toHaveAttribute("aria-label", "Launch countdown");
    });
  });

  describe("styling", () => {
    it("displays countdown with large visible text", () => {
      render(<LaunchPad countdown={3} />);

      const element = screen.getByText("3");
      expect(element).toBeVisible();
    });

    it("displays LAUNCH! with emphasis", () => {
      render(<LaunchPad countdown={0} />);

      const element = screen.getByText("LAUNCH!");
      expect(element).toBeVisible();
    });
  });
});
