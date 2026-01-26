import type { StabilityRating } from "../lib/stability";
import styles from "./StabilityIndicator.module.css";

interface StabilityIndicatorProps {
  rating: StabilityRating;
}

const LABELS: Record<StabilityRating, string> = {
  unstable: "Unstable",
  stable: "Stable",
  overstable: "Overstable",
};

const STYLE_CLASSES: Record<StabilityRating, string> = {
  unstable: styles.indicatorUnstable,
  stable: styles.indicatorStable,
  overstable: styles.indicatorOverstable,
};

export function StabilityIndicator({ rating }: StabilityIndicatorProps) {
  return (
    <output
      data-testid="stability-indicator"
      className={`${styles.indicator} ${STYLE_CLASSES[rating]}`}
    >
      {LABELS[rating]}
    </output>
  );
}
