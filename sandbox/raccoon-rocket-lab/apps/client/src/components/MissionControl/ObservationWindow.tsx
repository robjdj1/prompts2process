import { useMemo } from "react";
import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { UnifiedRocketView, type FlightPhase } from "../UnifiedRocketView";
import styles from "./ObservationWindow.module.css";

interface FlightData {
  phase: FlightPhase;
  trajectory: Position[];
  currentFrame: number;
}

interface ObservationWindowProps {
  design: RocketDesignInput;
  flight: FlightData;
}

export function ObservationWindow({ design, flight }: ObservationWindowProps) {
  const maxAltitude = useMemo(
    () => (flight.trajectory.length > 0 ? Math.max(...flight.trajectory.map((pos) => pos.y)) : 1000),
    [flight.trajectory],
  );

  return (
    <section aria-label="Observation Window" className={styles.observationWindow}>
      <UnifiedRocketView
        design={design}
        phase={flight.phase}
        trajectory={flight.trajectory}
        currentFrame={flight.currentFrame}
        maxAltitude={maxAltitude}
      />
    </section>
  );
}
