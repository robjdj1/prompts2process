import { useQuery } from "@tanstack/react-query";
import { leaderboardQueries } from "../queries/leaderboard";
import styles from "./Leaderboard.module.css";

interface LeaderboardProps {
  limit?: number;
}

export function Leaderboard({ limit = 10 }: LeaderboardProps) {
  const { data: entries = [], isLoading: loading, error } = useQuery(leaderboardQueries.top(limit));

  if (loading) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>Leaderboard</h3>
        <div className={styles.loadingState}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>Leaderboard</h3>
        <div className={styles.errorState}>
          {error instanceof Error ? error.message : "Failed to load leaderboard"}
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>Leaderboard</h3>
        <div className={styles.emptyState}>No flights yet. Be the first!</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Leaderboard</h3>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.headerCell}>#</th>
            <th className={styles.headerCell}>Rocket</th>
            <th className={styles.headerCell}>Altitude</th>
            <th className={styles.headerCellRight}>Score</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <tr key={entry.flightId} className={styles.bodyRow}>
              <td className={styles.rankCell}>{index + 1}</td>
              <td className={styles.nameCell}>{entry.rocketName || "Unnamed"}</td>
              <td className={styles.altitudeCell}>{Math.round(entry.maxAltitude)}m</td>
              <td className={styles.scoreCell}>{Math.round(entry.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
