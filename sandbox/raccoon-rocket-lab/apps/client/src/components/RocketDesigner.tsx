import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useEffect } from "react";
import { useRocketDesign } from "../hooks/useRocketDesign";
import { calculateStabilityMargin, getStabilityRating } from "../lib/stability";
import { ParameterSlider } from "./ParameterSlider";
import styles from "./RocketDesigner.module.css";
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
    <div className={styles.container}>
      <h2 className={styles.title}>Design Parameters</h2>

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

      <div className={styles.fieldGroup}>
        <div className={styles.fieldLabel}>Fin Count</div>
        <div className={styles.buttonRow}>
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

      <div className={styles.fieldGroup}>
        <div className={styles.fieldLabel}>Nose Cone</div>
        <div className={styles.buttonRow}>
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

      <div className={styles.actionSection}>
        <StabilityIndicator rating={stabilityRating} />
        <p className={styles.stabilityText}>
          Stability Margin: {stabilityMargin.toFixed(2)}
        </p>
      </div>

      <div className={styles.actionButtons}>
        <button
          type="button"
          onClick={resetDesign}
          disabled={isFlightInProgress}
          className={styles.resetButton}
        >
          Reset
        </button>
        <button
          type="button"
          disabled={!canLaunch || isFlightInProgress}
          onClick={() => onLaunch?.(design)}
          className={canLaunch && !isFlightInProgress ? styles.launchButton : styles.launchButtonDisabled}
        >
          Launch
        </button>
      </div>
    </div>
  );
}
