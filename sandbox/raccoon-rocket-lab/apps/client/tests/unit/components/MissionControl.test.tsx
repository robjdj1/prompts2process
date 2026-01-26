import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { MissionControl } from "../../../src/components/MissionControl/MissionControl";

const defaultDesign: RocketDesignInput = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

const defaultFlight = {
  phase: "idle" as const,
  trajectory: [],
  currentFrame: 0,
  result: null,
};

describe("MissionControl", () => {
  describe("REQ-2: Mission Control Environment Structure", () => {
    test("renders mission control with observation window and raccoon character", () => {
      render(
        <MissionControl currentDesign={defaultDesign} flight={defaultFlight} onReset={vi.fn()} />,
      );

      const missionControl = screen.getByRole("region", { name: /mission control/i });
      const observationWindow = screen.getByRole("region", { name: /observation window/i });
      const raccoonCharacter = screen.getByRole("img", { name: /raccoon/i });

      expect(missionControl).toBeInTheDocument();
      expect(observationWindow).toBeInTheDocument();
      expect(raccoonCharacter).toBeInTheDocument();
    });

    test("raccoon character uses correct asset", () => {
      render(
        <MissionControl currentDesign={defaultDesign} flight={defaultFlight} onReset={vi.fn()} />,
      );

      const raccoonCharacter = screen.getByRole("img", { name: /raccoon/i });
      expect(raccoonCharacter).toHaveAttribute("src", "/assets/raccoon/idle.jpeg");
    });

    test("raccoon alt text describes positioning at console", () => {
      render(
        <MissionControl currentDesign={defaultDesign} flight={defaultFlight} onReset={vi.fn()} />,
      );

      const raccoonCharacter = screen.getByRole("img", { name: /control console/i });
      expect(raccoonCharacter).toBeInTheDocument();
    });
  });
});
