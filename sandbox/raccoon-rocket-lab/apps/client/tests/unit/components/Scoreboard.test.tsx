import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Scoreboard } from "../../../src/components/Scoreboard";

const createResult = (overrides = {}) => ({
  maxAltitude: 150,
  maxVelocity: 50,
  flightDuration: 10,
  success: true,
  stabilityRating: "stable" as const,
  landingSpeed: 5,
  score: 850,
  ...overrides,
});

describe("Scoreboard", () => {
  describe("result display", () => {
    it("displays max altitude in meters", () => {
      const result = createResult({ maxAltitude: 150 });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/150 m/)).toBeInTheDocument();
    });

    it("displays stability rating as 'stable'", () => {
      const result = createResult({ stabilityRating: "stable" });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/stable/i)).toBeInTheDocument();
    });

    it("displays stability rating as 'unstable'", () => {
      const result = createResult({ stabilityRating: "unstable" });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/unstable/i)).toBeInTheDocument();
    });

    it("displays stability rating as 'overstable'", () => {
      const result = createResult({ stabilityRating: "overstable" });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/overstable/i)).toBeInTheDocument();
    });

    it("displays landing speed in m/s", () => {
      const result = createResult({ landingSpeed: 5 });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/5\.0 m\/s/)).toBeInTheDocument();
    });

    it("displays total score", () => {
      const result = createResult({ score: 850 });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/850/)).toBeInTheDocument();
    });

    it("displays score label", () => {
      const result = createResult();
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/score/i)).toBeInTheDocument();
    });
  });

  describe("design again button", () => {
    it("renders Design Again button", () => {
      const result = createResult();
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByRole("button", { name: /design again/i })).toBeInTheDocument();
    });

    it("calls onDesignAgain when button is clicked", () => {
      const onDesignAgain = vi.fn();
      const result = createResult();
      render(<Scoreboard result={result} onDesignAgain={onDesignAgain} />);

      fireEvent.click(screen.getByRole("button", { name: /design again/i }));

      expect(onDesignAgain).toHaveBeenCalledTimes(1);
    });
  });

  describe("flight outcome", () => {
    it("displays success message for successful flight", () => {
      const result = createResult({ success: true });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/success/i)).toBeInTheDocument();
    });

    it("displays failure message for failed flight", () => {
      const result = createResult({ success: false });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/crash/i)).toBeInTheDocument();
    });
  });

  describe("formatting", () => {
    it("formats altitude with no decimal places", () => {
      const result = createResult({ maxAltitude: 150.789 });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/151/)).toBeInTheDocument();
    });

    it("formats landing speed with one decimal place", () => {
      const result = createResult({ landingSpeed: 5.678 });
      render(<Scoreboard result={result} onDesignAgain={() => {}} />);

      expect(screen.getByText(/5\.7/)).toBeInTheDocument();
    });
  });
});
