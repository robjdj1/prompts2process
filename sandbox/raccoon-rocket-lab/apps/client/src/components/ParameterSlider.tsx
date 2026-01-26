import { useId } from "react";
import styles from "./ParameterSlider.module.css";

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
    <div className={styles.container}>
      <div className={styles.header}>
        <label id={id} htmlFor={`${id}-input`} className={styles.label}>
          {label}
        </label>
        <span className={styles.value}>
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
        className={styles.slider}
        disabled={disabled}
      />
    </div>
  );
}
