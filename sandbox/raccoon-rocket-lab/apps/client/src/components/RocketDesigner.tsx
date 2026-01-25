import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useEffect } from "react";
import { useRocketDesign } from "../hooks/useRocketDesign";
import { calculateStabilityMargin, getStabilityRating } from "../lib/stability";
import { ParameterSlider } from "./ParameterSlider";
import { StabilityIndicator } from "./StabilityIndicator";
import { ToggleButton } from "./ToggleButton";

interface RocketDesignerProps {
  onLaunch?: (design: RocketDesignInput) => void;
  onDesignChange?: (design: RocketDesignInput) => void;
  isFlightInProgress?: boolean;
}

export function RocketDesigner({
  onLaunch,
  onDesignChange,
  isFlightInProgress = false,
}: RocketDesignerProps) {
  const { design, updateDesign, resetDesign } = useRocketDesign();

  const stabilityMargin = calculateStabilityMargin(
    design.finSize,
    design.finCount,
    design.bodyDiameter,
  );
  const stabilityRating = getStabilityRating(stabilityMargin);
  const canLaunch = stabilityRating !== "unstable";

  useEffect(() => {
    onDesignChange?.(design);
  }, [design, onDesignChange]);

  return (
    <div style={{ padding: "1rem" }}>
      <h2 style={{ marginBottom: "1rem" }}>Design Parameters</h2>

      <ParameterSlider
        label="Fin Size"
        value={design.finSize}
        min={1}
        max={10}
        step={0.5}
        unit="cm"
        onChange={(value) => updateDesign({ finSize: value })}
        disabled={isFlightInProgress}
      />

      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "block", marginBottom: "0.25rem" }}>Fin Count</div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <ToggleButton
            isSelected={design.finCount === 3}
            onClick={() => updateDesign({ finCount: 3 })}
            disabled={isFlightInProgress}
          >
            3 fins
          </ToggleButton>
          <ToggleButton
            isSelected={design.finCount === 4}
            onClick={() => updateDesign({ finCount: 4 })}
            disabled={isFlightInProgress}
          >
            4 fins
          </ToggleButton>
        </div>
      </div>

      <ParameterSlider
        label="Fuel Amount"
        value={design.fuelAmount}
        min={10}
        max={50}
        step={5}
        unit="g"
        onChange={(value) => updateDesign({ fuelAmount: value })}
        disabled={isFlightInProgress}
      />

      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "block", marginBottom: "0.25rem" }}>Nose Cone</div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["pointed", "rounded", "blunt"] as const).map((type) => (
            <ToggleButton
              key={type}
              isSelected={design.noseCone === type}
              onClick={() => updateDesign({ noseCone: type })}
              disabled={isFlightInProgress}
            >
              {type}
            </ToggleButton>
          ))}
        </div>
      </div>

      <ParameterSlider
        label="Body Diameter"
        value={design.bodyDiameter}
        min={2}
        max={5}
        step={0.5}
        unit="cm"
        onChange={(value) => updateDesign({ bodyDiameter: value })}
        disabled={isFlightInProgress}
      />

      <ParameterSlider
        label="Parachute Size"
        value={design.parachuteSize}
        min={10}
        max={30}
        step={5}
        unit="cm"
        onChange={(value) => updateDesign({ parachuteSize: value })}
        disabled={isFlightInProgress}
      />

      <div style={{ marginTop: "1.5rem" }}>
        <StabilityIndicator rating={stabilityRating} />
        <p style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.5rem" }}>
          Stability Margin: {stabilityMargin.toFixed(2)}
        </p>
      </div>

      <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
        <button
          type="button"
          onClick={resetDesign}
          disabled={isFlightInProgress}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#6b7280",
            color: "white",
            border: "none",
            borderRadius: "0.25rem",
          }}
        >
          Reset
        </button>
        <button
          type="button"
          disabled={!canLaunch || isFlightInProgress}
          onClick={() => onLaunch?.(design)}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: canLaunch && !isFlightInProgress ? "#22c55e" : "#9ca3af",
            color: "white",
            border: "none",
            borderRadius: "0.25rem",
          }}
        >
          Launch
        </button>
      </div>
    </div>
  );
}
