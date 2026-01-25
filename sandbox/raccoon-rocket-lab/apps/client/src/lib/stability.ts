export type StabilityRating = "unstable" | "stable" | "overstable";

export function calculateStabilityMargin(
  finSize: number,
  finCount: number,
  bodyDiameter: number,
): number {
  // Fin contribution: larger fins and more fins increase stability
  const finContribution = (finSize / 10) * (finCount / 3);

  // Diameter penalty: larger diameter reduces stability
  const diameterPenalty = (bodyDiameter - 2) / 3;

  // Base margin scaled to meet requirements:
  // - extreme stable (10,4,2) > 2.0
  // - extreme unstable (1,3,5) < 1.0
  // - balanced (5,3,3) in 1.0-2.0 range
  const margin = 2 * finContribution + 0.5 - diameterPenalty;

  return margin;
}

export function getStabilityRating(margin: number): StabilityRating {
  if (margin < 1) {
    return "unstable";
  }
  if (margin > 2) {
    return "overstable";
  }
  return "stable";
}
