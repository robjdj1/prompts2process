import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RocketDesigner } from "../../../src/components/RocketDesigner";

describe("RocketDesigner", () => {
  describe("parameter controls visibility", () => {
    test("renders Fin Size slider", () => {
      render(<RocketDesigner />);
      expect(screen.getByLabelText("Fin Size")).toBeInTheDocument();
    });

    test("renders Fuel Amount slider", () => {
      render(<RocketDesigner />);
      expect(screen.getByLabelText("Fuel Amount")).toBeInTheDocument();
    });

    test("renders Body Diameter slider", () => {
      render(<RocketDesigner />);
      expect(screen.getByLabelText("Body Diameter")).toBeInTheDocument();
    });

    test("renders Parachute Size slider", () => {
      render(<RocketDesigner />);
      expect(screen.getByLabelText("Parachute Size")).toBeInTheDocument();
    });

    test("renders 3 fins button", () => {
      render(<RocketDesigner />);
      expect(screen.getByRole("button", { name: "3 fins" })).toBeInTheDocument();
    });

    test("renders 4 fins button", () => {
      render(<RocketDesigner />);
      expect(screen.getByRole("button", { name: "4 fins" })).toBeInTheDocument();
    });

    test("renders pointed nose button", () => {
      render(<RocketDesigner />);
      expect(screen.getByRole("button", { name: "pointed" })).toBeInTheDocument();
    });

    test("renders rounded nose button", () => {
      render(<RocketDesigner />);
      expect(screen.getByRole("button", { name: "rounded" })).toBeInTheDocument();
    });
  });

  describe("launch button state", () => {
    test("Launch button is enabled with default stable design", () => {
      render(<RocketDesigner />);
      expect(screen.getByRole("button", { name: "Launch" })).not.toBeDisabled();
    });

    test("Launch button is disabled when design becomes unstable", () => {
      render(<RocketDesigner />);
      fireEvent.change(screen.getByLabelText("Fin Size"), { target: { value: "1" } });
      fireEvent.change(screen.getByLabelText("Body Diameter"), { target: { value: "5" } });
      expect(screen.getByRole("button", { name: "Launch" })).toBeDisabled();
    });
  });

  describe("reset button functionality", () => {
    test("Reset button restores finSize to initial state", () => {
      render(<RocketDesigner />);
      const initialValue = screen.getByLabelText("Fin Size").getAttribute("value");
      fireEvent.change(screen.getByLabelText("Fin Size"), { target: { value: "10" } });
      expect(screen.getByLabelText("Fin Size")).toHaveValue("10");
      fireEvent.click(screen.getByRole("button", { name: "Reset" }));
      expect(screen.getByLabelText("Fin Size")).toHaveValue(initialValue);
    });

    test("Reset button restores fuelAmount to initial state", () => {
      render(<RocketDesigner />);
      const initialValue = screen.getByLabelText("Fuel Amount").getAttribute("value");
      fireEvent.change(screen.getByLabelText("Fuel Amount"), { target: { value: "50" } });
      expect(screen.getByLabelText("Fuel Amount")).toHaveValue("50");
      fireEvent.click(screen.getByRole("button", { name: "Reset" }));
      expect(screen.getByLabelText("Fuel Amount")).toHaveValue(initialValue);
    });
  });

  describe("stability indicator display", () => {
    test("default design shows stable indicator", () => {
      render(<RocketDesigner />);
      const indicator = screen.getByTestId("stability-indicator");
      expect(indicator).toHaveTextContent("Stable");
    });

    test("unstable config shows unstable indicator with different styling", () => {
      render(<RocketDesigner />);
      const stableIndicator = screen.getByTestId("stability-indicator");
      const stableClass = stableIndicator.className;

      fireEvent.change(screen.getByLabelText("Fin Size"), { target: { value: "1" } });
      fireEvent.change(screen.getByLabelText("Body Diameter"), { target: { value: "5" } });

      const unstableIndicator = screen.getByTestId("stability-indicator");
      const unstableClass = unstableIndicator.className;

      expect(unstableIndicator).toHaveTextContent("Unstable");
      expect(unstableClass).not.toBe(stableClass);
      expect(unstableClass).toMatch(/indicatorUnstable/);
    });
  });

  describe("configuration controls during flight (REQ-1.3, REQ-1.4)", () => {
    test("should disable all configuration controls when flight starts", () => {
      render(<RocketDesigner isFlightInProgress={true} />);

      expect(
        screen.getByLabelText("Fin Size"),
        "Fin Size slider should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByLabelText("Fuel Amount"),
        "Fuel Amount slider should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByLabelText("Body Diameter"),
        "Body Diameter slider should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByLabelText("Parachute Size"),
        "Parachute Size slider should be disabled during flight",
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: "3 fins" }),
        "3 fins button should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "4 fins" }),
        "4 fins button should be disabled during flight",
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: "pointed" }),
        "pointed nose button should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "rounded" }),
        "rounded nose button should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "blunt" }),
        "blunt nose button should be disabled during flight",
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: "Reset" }),
        "Reset button should be disabled during flight",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Launch" }),
        "Launch button should be disabled during flight",
      ).toBeDisabled();
    });

    test("should prevent user from interacting with disabled sliders during flight", () => {
      render(<RocketDesigner isFlightInProgress={true} />);

      const finSizeSlider = screen.getByLabelText("Fin Size");
      const fuelAmountSlider = screen.getByLabelText("Fuel Amount");
      const bodyDiameterSlider = screen.getByLabelText("Body Diameter");
      const parachuteSizeSlider = screen.getByLabelText("Parachute Size");

      expect(
        finSizeSlider.hasAttribute("disabled"),
        "Fin Size slider should have disabled attribute to prevent user interaction",
      ).toBe(true);
      expect(
        fuelAmountSlider.hasAttribute("disabled"),
        "Fuel Amount slider should have disabled attribute to prevent user interaction",
      ).toBe(true);
      expect(
        bodyDiameterSlider.hasAttribute("disabled"),
        "Body Diameter slider should have disabled attribute to prevent user interaction",
      ).toBe(true);
      expect(
        parachuteSizeSlider.hasAttribute("disabled"),
        "Parachute Size slider should have disabled attribute to prevent user interaction",
      ).toBe(true);
    });

    test("should prevent button interactions during flight", () => {
      render(<RocketDesigner isFlightInProgress={true} />);

      expect(
        screen.getByLabelText("Fin Size"),
        "Initial fin size should be at default value",
      ).toHaveValue("5");

      expect(
        screen.getByRole("button", { name: "3 fins" }),
        "3 fins button should be disabled",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Reset" }),
        "Reset button should be disabled",
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Launch" }),
        "Launch button should be disabled",
      ).toBeDisabled();

      fireEvent.click(screen.getByRole("button", { name: "3 fins" }));
      expect(
        screen.getByLabelText("Fin Size"),
        "Fin size should remain unchanged after clicking disabled button",
      ).toHaveValue("5");

      fireEvent.click(screen.getByRole("button", { name: "Reset" }));
      expect(
        screen.getByLabelText("Fin Size"),
        "Fin size should remain unchanged after clicking disabled Reset button",
      ).toHaveValue("5");

      fireEvent.click(screen.getByRole("button", { name: "Launch" }));
      expect(
        screen.getByRole("button", { name: "Launch" }),
        "Launch button should remain disabled after click attempt",
      ).toBeDisabled();
    });

    test("should re-enable all configuration controls when flight completes", () => {
      const { rerender } = render(<RocketDesigner isFlightInProgress={true} />);

      expect(screen.getByLabelText("Fin Size")).toBeDisabled();
      expect(screen.getByRole("button", { name: "Launch" })).toBeDisabled();

      rerender(<RocketDesigner isFlightInProgress={false} />);

      expect(
        screen.getByLabelText("Fin Size"),
        "Fin Size slider should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByLabelText("Fuel Amount"),
        "Fuel Amount slider should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByLabelText("Body Diameter"),
        "Body Diameter slider should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByLabelText("Parachute Size"),
        "Parachute Size slider should be enabled after flight completes",
      ).not.toBeDisabled();

      expect(
        screen.getByRole("button", { name: "3 fins" }),
        "3 fins button should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByRole("button", { name: "4 fins" }),
        "4 fins button should be enabled after flight completes",
      ).not.toBeDisabled();

      expect(
        screen.getByRole("button", { name: "pointed" }),
        "pointed nose button should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByRole("button", { name: "rounded" }),
        "rounded nose button should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByRole("button", { name: "blunt" }),
        "blunt nose button should be enabled after flight completes",
      ).not.toBeDisabled();

      expect(
        screen.getByRole("button", { name: "Reset" }),
        "Reset button should be enabled after flight completes",
      ).not.toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Launch" }),
        "Launch button should be enabled after flight completes",
      ).not.toBeDisabled();
    });

    test("should maintain rocket design values throughout flight cycle", () => {
      const { rerender } = render(<RocketDesigner isFlightInProgress={false} />);

      fireEvent.change(screen.getByLabelText("Fin Size"), { target: { value: "8" } });
      fireEvent.click(screen.getByRole("button", { name: "3 fins" }));

      expect(screen.getByLabelText("Fin Size")).toHaveValue("8");

      rerender(<RocketDesigner isFlightInProgress={true} />);

      expect(
        screen.getByLabelText("Fin Size"),
        "Design controls should still display current values during flight",
      ).toHaveValue("8");

      rerender(<RocketDesigner isFlightInProgress={false} />);

      expect(
        screen.getByLabelText("Fin Size"),
        "Design controls should still be accessible after flight",
      ).toHaveValue("8");
    });
  });
});
