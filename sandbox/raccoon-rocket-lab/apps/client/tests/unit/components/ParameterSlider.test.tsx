import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { ParameterSlider } from "../../../src/components/ParameterSlider";

describe("ParameterSlider", () => {
  const defaultProps = {
    label: "Fin Size",
    value: 5,
    min: 1,
    max: 10,
    step: 0.5,
    unit: "cm",
    onChange: vi.fn(),
  };

  describe("label rendering", () => {
    test("renders label 'Fin Size' exactly", () => {
      render(<ParameterSlider {...defaultProps} />);
      expect(screen.getByText("Fin Size")).toBeInTheDocument();
    });

    test("renders label 'Fuel Amount' exactly", () => {
      render(<ParameterSlider {...defaultProps} label="Fuel Amount" />);
      expect(screen.getByText("Fuel Amount")).toBeInTheDocument();
    });
  });

  describe("value display", () => {
    test("displays value 5 with unit cm as '5 cm'", () => {
      render(<ParameterSlider {...defaultProps} value={5} unit="cm" />);
      expect(screen.getByText("5 cm")).toBeInTheDocument();
    });

    test("displays value 30 with unit g as '30 g'", () => {
      render(<ParameterSlider {...defaultProps} value={30} unit="g" />);
      expect(screen.getByText("30 g")).toBeInTheDocument();
    });

    test("displays value 7.5 with unit cm as '7.5 cm'", () => {
      render(<ParameterSlider {...defaultProps} value={7.5} unit="cm" />);
      expect(screen.getByText("7.5 cm")).toBeInTheDocument();
    });
  });

  describe("slider attributes", () => {
    test("input has min=1, max=10, step=0.5 attributes", () => {
      render(<ParameterSlider {...defaultProps} min={1} max={10} step={0.5} />);
      const input = screen.getByRole("slider");
      expect(input).toHaveAttribute("min", "1");
      expect(input).toHaveAttribute("max", "10");
      expect(input).toHaveAttribute("step", "0.5");
    });

    test("input has min=10, max=50, step=5 attributes", () => {
      render(<ParameterSlider {...defaultProps} min={10} max={50} step={5} />);
      const input = screen.getByRole("slider");
      expect(input).toHaveAttribute("min", "10");
      expect(input).toHaveAttribute("max", "50");
      expect(input).toHaveAttribute("step", "5");
    });

    test("input value matches provided value", () => {
      render(<ParameterSlider {...defaultProps} value={7} />);
      const input = screen.getByRole("slider");
      expect(input).toHaveValue("7");
    });
  });

  describe("onChange callback", () => {
    test("onChange called with 7 when slider moved to 7", () => {
      const onChange = vi.fn();
      render(<ParameterSlider {...defaultProps} onChange={onChange} />);
      fireEvent.change(screen.getByRole("slider"), { target: { value: "7" } });
      expect(onChange).toHaveBeenCalledWith(7);
    });

    test("onChange called with 3.5 when slider moved to 3.5", () => {
      const onChange = vi.fn();
      render(<ParameterSlider {...defaultProps} onChange={onChange} />);
      fireEvent.change(screen.getByRole("slider"), { target: { value: "3.5" } });
      expect(onChange).toHaveBeenCalledWith(3.5);
    });

    test("onChange called exactly once per change", () => {
      const onChange = vi.fn();
      render(<ParameterSlider {...defaultProps} onChange={onChange} />);
      fireEvent.change(screen.getByRole("slider"), { target: { value: "8" } });
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("accessibility", () => {
    test("slider is associated with label via aria-labelledby", () => {
      render(<ParameterSlider {...defaultProps} label="Fin Size" />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAccessibleName("Fin Size");
    });
  });

  describe("boundary values", () => {
    test("onChange called with minimum value when slider at min", () => {
      const onChange = vi.fn();
      render(<ParameterSlider {...defaultProps} min={1} max={10} onChange={onChange} />);
      fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
      expect(onChange).toHaveBeenCalledWith(1);
    });

    test("onChange called with maximum value when slider at max", () => {
      const onChange = vi.fn();
      render(<ParameterSlider {...defaultProps} min={1} max={10} onChange={onChange} />);
      fireEvent.change(screen.getByRole("slider"), { target: { value: "10" } });
      expect(onChange).toHaveBeenCalledWith(10);
    });

    test("displays minimum boundary value correctly", () => {
      render(<ParameterSlider {...defaultProps} value={1} min={1} max={10} unit="cm" />);
      expect(screen.getByText("1 cm")).toBeInTheDocument();
    });

    test("displays maximum boundary value correctly", () => {
      render(<ParameterSlider {...defaultProps} value={10} min={1} max={10} unit="cm" />);
      expect(screen.getByText("10 cm")).toBeInTheDocument();
    });

    test("step value is enforced in input attributes", () => {
      render(<ParameterSlider {...defaultProps} step={0.1} />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("step", "0.1");
    });

    test("integer step value is enforced", () => {
      render(<ParameterSlider {...defaultProps} step={1} />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("step", "1");
    });
  });
});
