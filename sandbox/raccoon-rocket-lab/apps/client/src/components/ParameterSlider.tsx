import { useId } from "react";

interface ParameterSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function ParameterSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  disabled = false,
}: ParameterSliderProps) {
  const id = useId();

  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
        <label id={id} htmlFor={`${id}-input`}>
          {label}
        </label>
        <span>
          {value} {unit}
        </span>
      </div>
      <input
        id={`${id}-input`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-labelledby={id}
        style={{ width: "100%" }}
        disabled={disabled}
      />
    </div>
  );
}
