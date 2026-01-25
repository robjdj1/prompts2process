import type { StabilityRating } from "../lib/stability";

interface StabilityIndicatorProps {
  rating: StabilityRating;
}

const COLORS: Record<StabilityRating, string> = {
  unstable: "#ef4444",
  stable: "#22c55e",
  overstable: "#eab308",
};

const LABELS: Record<StabilityRating, string> = {
  unstable: "Unstable",
  stable: "Stable",
  overstable: "Overstable",
};

export function StabilityIndicator({ rating }: StabilityIndicatorProps) {
  return (
    <output
      data-testid="stability-indicator"
      style={{
        display: "block",
        backgroundColor: COLORS[rating],
        color: "white",
        padding: "0.5rem 1rem",
        borderRadius: "0.25rem",
        fontWeight: "bold",
        textAlign: "center",
      }}
    >
      {LABELS[rating]}
    </output>
  );
}
