import styles from "./RaccoonCharacter.module.css";

export function RaccoonCharacter() {
  return (
    <div className={styles.raccoonContainer}>
      <img
        src="/assets/raccoon/idle.jpeg"
        alt="AI Raccoon Assistant at control console"
        className={styles.raccoonCharacter}
      />
    </div>
  );
}
