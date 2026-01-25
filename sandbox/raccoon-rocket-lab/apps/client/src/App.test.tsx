import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App - Split Viewport Layout", () => {
  it("renders both config panel and mission control simultaneously", () => {
    render(<App />);

    // Config panel should be visible (contains RocketDesigner)
    const launchButton = screen.getByRole("button", { name: /launch/i });
    expect(launchButton).toBeInTheDocument();

    // Mission control should be visible (contains observation window)
    const missionControl = screen.getByRole("region", {
      name: /mission control/i,
    });
    expect(missionControl).toBeInTheDocument();
  });

  it("displays split viewport layout with correct structure", () => {
    render(<App />);

    const heading = screen.getByRole("heading", { name: /raccoon rocket lab/i });
    expect(heading).toBeInTheDocument();

    const configPanel = screen.getByRole("complementary");
    expect(configPanel).toBeInTheDocument();

    const missionControlPanel = screen.getByRole("main");
    expect(missionControlPanel).toBeInTheDocument();
  });
});
