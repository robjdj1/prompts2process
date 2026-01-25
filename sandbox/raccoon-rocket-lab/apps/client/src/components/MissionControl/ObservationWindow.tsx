import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { FlightView } from "../FlightView";
import { RocketPreview } from "../RocketPreview";
import styles from "./ObservationWindow.module.css";

type FlightPhase = "idle" | "countdown" | "flight" | "landed";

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
  const showFlightView = flight.phase === "flight" || flight.phase === "landed";
  const showRocketPreview = flight.phase === "idle" || flight.phase === "countdown";

  const maxAltitude =
    flight.trajectory.length > 0 ? Math.max(...flight.trajectory.map((pos) => pos.y)) : 0;

  return (
    <section aria-label="Observation Window" className={styles.observationWindow}>
      <div role="img" aria-label="Launch Pad" className={styles.launchPad} />
      {showRocketPreview && <RocketPreview design={design} />}
      {showFlightView && flight.trajectory.length > 0 && (
        <FlightView
          trajectory={flight.trajectory}
          currentFrame={flight.currentFrame}
          phase="flight"
          design={design}
          maxAltitude={maxAltitude}
        />
      )}
    </section>
  );
}
