import { useQuery } from "@tanstack/react-query";
import { leaderboardQueries } from "../queries/leaderboard";

interface LeaderboardProps {
  limit?: number;
}

export function Leaderboard({ limit = 10 }: LeaderboardProps) {
  const { data: entries = [], isLoading: loading, error } = useQuery(leaderboardQueries.top(limit));

  const containerStyle: React.CSSProperties = {
    backgroundColor: "#1a1a2e",
    borderRadius: "1rem",
    color: "#ffffff",
    padding: "1.5rem",
    minWidth: "350px",
    maxWidth: "500px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#fbbf24",
    marginBottom: "1rem",
    textAlign: "center",
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const headerStyle: React.CSSProperties = {
    textAlign: "left",
    padding: "0.5rem",
    borderBottom: "2px solid #333",
    color: "#9ca3af",
    fontSize: "0.875rem",
  };

  const cellStyle: React.CSSProperties = {
    padding: "0.75rem 0.5rem",
    borderBottom: "1px solid #333",
  };

  const rankStyle: React.CSSProperties = {
    ...cellStyle,
    fontWeight: "bold",
    color: "#fbbf24",
    width: "2rem",
  };

  const scoreStyle: React.CSSProperties = {
    ...cellStyle,
    fontWeight: "bold",
    color: "#4ade80",
    textAlign: "right",
  };

  const emptyStyle: React.CSSProperties = {
    textAlign: "center",
    padding: "2rem",
    color: "#9ca3af",
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <h3 style={titleStyle}>Leaderboard</h3>
        <div style={emptyStyle}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={containerStyle}>
        <h3 style={titleStyle}>Leaderboard</h3>
        <div style={{ ...emptyStyle, color: "#ef4444" }}>
          {error instanceof Error ? error.message : "Failed to load leaderboard"}
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div style={containerStyle}>
        <h3 style={titleStyle}>Leaderboard</h3>
        <div style={emptyStyle}>No flights yet. Be the first!</div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>Leaderboard</h3>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={headerStyle}>#</th>
            <th style={headerStyle}>Rocket</th>
            <th style={headerStyle}>Altitude</th>
            <th style={{ ...headerStyle, textAlign: "right" }}>Score</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <tr key={entry.flightId}>
              <td style={rankStyle}>{index + 1}</td>
              <td style={cellStyle}>{entry.rocketName || "Unnamed"}</td>
              <td style={cellStyle}>{Math.round(entry.maxAltitude)}m</td>
              <td style={scoreStyle}>{Math.round(entry.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
