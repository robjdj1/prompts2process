import styles from "./Scoreboard.module.css";

type StabilityRating = "stable" | "unstable" | "overstable";

interface ScoreboardResult {
  maxAltitude: number;
  maxVelocity: number;
  flightDuration: number;
  success: boolean;
  stabilityRating: StabilityRating;
  landingSpeed: number;
  score: number;
}

interface ScoreboardProps {
  result: ScoreboardResult;
  onDesignAgain: () => void;
}

export function Scoreboard({ result, onDesignAgain }: ScoreboardProps) {
  return (
    <div className={styles.container}>
      <h2 className={result.success ? styles.titleSuccess : styles.titleFailure}>
        {result.success ? "Success!" : "Crash!"}
      </h2>

      <div className={styles.statsSection}>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Max Altitude</span>
          <span className={styles.statValue}>{Math.round(result.maxAltitude)} m</span>
        </div>

        <div className={styles.statRow}>
          <span className={styles.statLabel}>Stability</span>
          <span className={styles.statValue}>{result.stabilityRating}</span>
        </div>

        <div className={styles.statRow}>
          <span className={styles.statLabel}>Landing Speed</span>
          <span className={styles.statValue}>{result.landingSpeed.toFixed(1)} m/s</span>
        </div>
      </div>

      <div className={styles.scoreSection}>
        <span className={styles.scoreLabel}>Score</span>
        <div className={styles.scoreValue} data-testid="flight-score">
          {result.score}
        </div>
      </div>

      <button type="button" className={styles.designAgainButton} onClick={onDesignAgain}>
        Design Again
      </button>
    </div>
  );
}
