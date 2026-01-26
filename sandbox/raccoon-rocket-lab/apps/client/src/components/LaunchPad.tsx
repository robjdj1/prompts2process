import styles from "./LaunchPad.module.css";

interface LaunchPadProps {
  countdown: number | null;
}

export function LaunchPad({ countdown }: LaunchPadProps) {
  if (countdown === null) {
    return null;
  }

  const isLaunch = countdown === 0;
  const displayText = isLaunch ? "LAUNCH!" : String(countdown);

  return (
    <output aria-label="Launch countdown" aria-live="polite" className={styles.overlay}>
      <span className={isLaunch ? styles.launchText : styles.countdownText}>
        {displayText}
      </span>
    </output>
  );
}
