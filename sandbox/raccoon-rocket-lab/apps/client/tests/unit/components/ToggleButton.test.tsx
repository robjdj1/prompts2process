import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { ToggleButton } from "../../../src/components/ToggleButton";

describe("ToggleButton", () => {
  const defaultProps = {
    children: "Button Label",
    isSelected: false,
    onClick: vi.fn(),
  };

  describe("content rendering", () => {
    test("renders children content 'Button Label'", () => {
      render(<ToggleButton {...defaultProps}>Button Label</ToggleButton>);
      expect(screen.getByRole("button")).toHaveTextContent("Button Label");
    });

    test("renders children content 'Toggle View'", () => {
      render(<ToggleButton {...defaultProps}>Toggle View</ToggleButton>);
      expect(screen.getByRole("button")).toHaveTextContent("Toggle View");
    });

    test("renders complex children with multiple elements", () => {
      render(
        <ToggleButton {...defaultProps}>
          <span>Icon</span>
          <span>Text</span>
        </ToggleButton>,
      );
      const button = screen.getByRole("button");
      expect(button).toHaveTextContent("Icon");
      expect(button).toHaveTextContent("Text");
    });
  });

  describe("selected state styling", () => {
    test("applies selected styling when isSelected is true", () => {
      render(<ToggleButton {...defaultProps} isSelected={true} />);
      const button = screen.getByRole("button");
      const styles = window.getComputedStyle(button);
      expect(styles.backgroundColor).toMatch(
        /rgb\(59,\s*130,\s*246\)|rgb\(37,\s*99,\s*235\)|#3b82f6|#2563eb|blue/i,
      );
      expect(styles.color).toMatch(/rgb\(255,\s*255,\s*255\)|#ffffff|#fff|white/i);
    });

    test("applies unselected styling when isSelected is false", () => {
      render(<ToggleButton {...defaultProps} isSelected={false} />);
      const button = screen.getByRole("button");
      const styles = window.getComputedStyle(button);
      expect(styles.backgroundColor).toMatch(
        /rgb\(229,\s*231,\s*235\)|rgb\(209,\s*213,\s*219\)|#e5e7eb|#d1d5db|gray|grey/i,
      );
      expect(styles.color).toMatch(/rgb\(0,\s*0,\s*0\)|#000000|#000|black/i);
    });
  });

  describe("onClick behavior", () => {
    test("calls onClick handler when button is clicked", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    test("calls onClick handler when selected button is clicked", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} isSelected={true} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    test("calls onClick exactly once per click", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    test("calls onClick multiple times for multiple clicks", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} onClick={onClick} />);
      const button = screen.getByRole("button");
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(3);
    });
  });

  describe("disabled state", () => {
    test("button is disabled when disabled prop is true", () => {
      render(<ToggleButton {...defaultProps} disabled={true} />);
      expect(screen.getByRole("button")).toBeDisabled();
    });

    test("button is enabled when disabled prop is false", () => {
      render(<ToggleButton {...defaultProps} disabled={false} />);
      expect(screen.getByRole("button")).toBeEnabled();
    });

    test("button is enabled when disabled prop is not provided", () => {
      render(<ToggleButton {...defaultProps} />);
      expect(screen.getByRole("button")).toBeEnabled();
    });

    test("onClick is not called when disabled button is clicked", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} disabled={true} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).not.toHaveBeenCalled();
    });

    test("onClick is called when enabled button is clicked", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} disabled={false} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("combined states", () => {
    test("selected and disabled button displays selected styling and is disabled", () => {
      render(<ToggleButton {...defaultProps} isSelected={true} disabled={true} />);
      const button = screen.getByRole("button");
      const styles = window.getComputedStyle(button);
      expect(styles.backgroundColor).toMatch(
        /rgb\(59,\s*130,\s*246\)|rgb\(37,\s*99,\s*235\)|#3b82f6|#2563eb|blue/i,
      );
      expect(styles.color).toMatch(/rgb\(255,\s*255,\s*255\)|#ffffff|#fff|white/i);
      expect(button).toBeDisabled();
    });

    test("unselected and disabled button displays unselected styling and is disabled", () => {
      render(<ToggleButton {...defaultProps} isSelected={false} disabled={true} />);
      const button = screen.getByRole("button");
      const styles = window.getComputedStyle(button);
      expect(styles.backgroundColor).toMatch(
        /rgb\(229,\s*231,\s*235\)|rgb\(209,\s*213,\s*219\)|#e5e7eb|#d1d5db|gray|grey/i,
      );
      expect(styles.color).toMatch(/rgb\(0,\s*0,\s*0\)|#000000|#000|black/i);
      expect(button).toBeDisabled();
    });

    test("onClick not called when selected disabled button is clicked", () => {
      const onClick = vi.fn();
      render(
        <ToggleButton {...defaultProps} isSelected={true} disabled={true} onClick={onClick} />,
      );
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe("accessibility", () => {
    test("button has role 'button'", () => {
      render(<ToggleButton {...defaultProps} />);
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    test("button text content is accessible", () => {
      render(<ToggleButton {...defaultProps}>Accessible Label</ToggleButton>);
      expect(screen.getByRole("button", { name: "Accessible Label" })).toBeInTheDocument();
    });

    test("disabled state is accessible via aria attributes", () => {
      render(<ToggleButton {...defaultProps} disabled={true} />);
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("disabled");
    });
  });

  describe("boundary conditions", () => {
    test("handles empty string as children", () => {
      render(<ToggleButton {...defaultProps}>{""}</ToggleButton>);
      const button = screen.getByRole("button");
      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent("");
    });

    test("handles numeric children", () => {
      render(<ToggleButton {...defaultProps}>{42}</ToggleButton>);
      expect(screen.getByRole("button")).toHaveTextContent("42");
    });

    test("onClick handler is invoked on click", () => {
      const onClick = vi.fn();
      render(<ToggleButton {...defaultProps} onClick={onClick} />);
      fireEvent.click(screen.getByRole("button"));
      expect(onClick).toHaveBeenCalled();
    });
  });
});
