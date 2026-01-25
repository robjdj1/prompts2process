import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useEffect, useRef, useState } from "react";
import styles from "./App.module.css";
import { LaunchPad } from "./components/LaunchPad";
import { Leaderboard } from "./components/Leaderboard";
import { MissionControl } from "./components/MissionControl/MissionControl";
import { RocketDesigner } from "./components/RocketDesigner";
import { useFlight } from "./hooks/useFlight";
import { logFlightResult, saveRocketDesign } from "./lib/api";
import { calculateScore } from "./lib/scoring";
import { calculateStabilityMargin, getStabilityRating } from "./lib/stability";

const DEFAULT_DESIGN: RocketDesignInput = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

export default function App() {
  const [currentDesign, setCurrentDesign] = useState<RocketDesignInput>(DEFAULT_DESIGN);
  const savedRocketId = useRef<string | null>(null);
  const flight = useFlight();

  const handleDesignChange = (design: RocketDesignInput) => {
    setCurrentDesign(design);
  };

  const handleLaunch = async (design: RocketDesignInput) => {
    setCurrentDesign(design);
    flight.startFlight(design);

    // Save design to backend (non-blocking)
    try {
      const saved = await saveRocketDesign(design);
      savedRocketId.current = saved.id;
    } catch (error) {
      console.error("Failed to save design:", error);
    }
  };

  // Log flight result to backend when flight completes
  useEffect(() => {
    const result = flight.result;
    if (flight.phase === "landed" && result) {
      // Log flight result to backend (non-blocking)
      const logFlight = async () => {
        const stabilityRating = getStabilityRating(
          calculateStabilityMargin(
            currentDesign.finSize,
            currentDesign.finCount,
            currentDesign.bodyDiameter,
          ),
        );
        const landingSpeed = Math.abs(
          flight.trajectory[flight.trajectory.length - 1]?.velocity ?? 0,
        );
        const score = calculateScore(result.maxAltitude, stabilityRating, landingSpeed);

        try {
          await logFlightResult({
            rocketId: savedRocketId.current ?? crypto.randomUUID(),
            launchDate: new Date(),
            maxAltitude: result.maxAltitude,
            maxVelocity: result.maxVelocity,
            flightDuration: result.flightDuration,
            phases: [],
            success: result.success,
            score,
          });
        } catch (error) {
          console.error("Failed to log flight:", error);
        }
      };
      logFlight();
    }
  }, [flight.phase, currentDesign, flight.result, flight.trajectory]);

  const isLaunching = flight.phase === "countdown" || flight.phase === "flight";

  const flightData = {
    phase: flight.phase,
    trajectory: flight.trajectory,
    currentFrame: flight.currentFrame,
    result: flight.result,
  };

  const handleReset = () => {
    flight.reset();
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.splitViewport}>
        <aside className={styles.configPanel}>
          <h1>Raccoon Rocket Lab</h1>
          <RocketDesigner
            onLaunch={handleLaunch}
            onDesignChange={handleDesignChange}
            isFlightInProgress={isLaunching}
          />
          <div style={{ marginTop: "2rem" }}>
            <Leaderboard limit={10} />
          </div>
        </aside>

        <main className={styles.missionControlPanel}>
          <MissionControl currentDesign={currentDesign} flight={flightData} onReset={handleReset} />
        </main>
      </div>
      <LaunchPad countdown={flight.countdown} />
    </div>
  );
}
