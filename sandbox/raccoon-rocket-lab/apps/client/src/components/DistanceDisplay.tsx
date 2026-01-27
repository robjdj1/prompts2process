import type { Position } from "@raccoon-rocket-lab/shared";
import styles from "./DistanceDisplay.module.css";

type FlightPhase = "idle" | "countdown" | "flight" | "landed";

interface DistanceDisplayProps {
  trajectory: Position[];
  currentFrame: number;
  phase: FlightPhase;
}

export function calculateTotalDistance(trajectory: Position[], currentFrame: number): number {
  if (trajectory.length === 0 || currentFrame <= 0) {
    return 0;
  }

  const frameLimit = Math.min(currentFrame, trajectory.length - 1);
  let totalDistance = 0;

  for (let i = 1; i <= frameLimit; i++) {
    const prevY = trajectory[i - 1]?.y ?? 0;
    const currY = trajectory[i]?.y ?? 0;
    totalDistance += Math.abs(currY - prevY);
  }

  return totalDistance;
}

export function DistanceDisplay({ trajectory, currentFrame, phase }: DistanceDisplayProps) {
  if (phase === "idle") {
    return null;
  }

  const distance = calculateTotalDistance(trajectory, currentFrame);

  return (
    <div className={styles.container}>
      <span className={styles.label}>Distance Traveled</span>
      <span className={styles.value}>{Math.round(distance)}m</span>
    </div>
  );
}
