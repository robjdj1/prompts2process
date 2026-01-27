import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { calculateScore } from "../../lib/scoring";
import { calculateStabilityMargin, getStabilityRating } from "../../lib/stability";
import { DistanceDisplay } from "../DistanceDisplay";
import { Leaderboard } from "../Leaderboard";
import { Scoreboard } from "../Scoreboard";
import styles from "./MissionControl.module.css";
import { ObservationWindow } from "./ObservationWindow";

type FlightPhase = "idle" | "countdown" | "flight" | "landed";

interface FlightResult {
  maxAltitude: number;
  maxVelocity: number;
  flightDuration: number;
  success: boolean;
}

interface FlightData {
  phase: FlightPhase;
  trajectory: Position[];
  currentFrame: number;
  result: FlightResult | null;
}

interface MissionControlProps {
  currentDesign: RocketDesignInput;
  flight: FlightData;
  onReset: () => void;
}

export function MissionControl({ currentDesign, flight, onReset }: MissionControlProps) {
  const showScoreboard = flight.phase === "landed" && flight.result !== null;

  const stabilityMargin = calculateStabilityMargin(
    currentDesign.finSize,
    currentDesign.finCount,
    currentDesign.bodyDiameter,
  );
  const stabilityRating = getStabilityRating(stabilityMargin);

  const landingSpeed =
    flight.trajectory.length > 0
      ? Math.abs(flight.trajectory[flight.trajectory.length - 1]?.velocity ?? 0)
      : 0;

  const score = flight.result
    ? calculateScore(flight.result.maxAltitude, stabilityRating, landingSpeed)
    : 0;

  return (
    <section aria-label="Mission Control" className={styles.missionControlEnvironment}>
      <ObservationWindow design={currentDesign} flight={flight} />
      <div className={styles.leaderboardContainer}>
        <Leaderboard limit={5} />
        <DistanceDisplay
          trajectory={flight.trajectory}
          currentFrame={flight.currentFrame}
          phase={flight.phase}
        />
      </div>
      {showScoreboard && flight.result && (
        <div className={styles.resultsPanel}>
          <Scoreboard
            result={{
              maxAltitude: flight.result.maxAltitude,
              maxVelocity: flight.result.maxVelocity,
              flightDuration: flight.result.flightDuration,
              success: flight.result.success,
              stabilityRating,
              landingSpeed,
              score,
            }}
            onDesignAgain={onReset}
          />
        </div>
      )}
    </section>
  );
}
