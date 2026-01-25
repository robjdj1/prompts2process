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
  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
    backgroundColor: "#1a1a2e",
    borderRadius: "1rem",
    color: "#ffffff",
    minWidth: "300px",
    gap: "1rem",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "2rem",
    fontWeight: "bold",
    color: result.success ? "#4ade80" : "#ef4444",
    marginBottom: "1rem",
  };

  const statRowStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    width: "100%",
    padding: "0.5rem 0",
    borderBottom: "1px solid #333",
  };

  const labelStyle: React.CSSProperties = {
    color: "#9ca3af",
  };

  const valueStyle: React.CSSProperties = {
    fontWeight: "bold",
    color: "#ffffff",
  };

  const scoreStyle: React.CSSProperties = {
    fontSize: "3rem",
    fontWeight: "bold",
    color: "#fbbf24",
    marginTop: "1rem",
  };

  const buttonStyle: React.CSSProperties = {
    marginTop: "1.5rem",
    padding: "1rem 2rem",
    fontSize: "1.2rem",
    fontWeight: "bold",
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>{result.success ? "Success!" : "Crash!"}</h2>

      <div style={{ width: "100%" }}>
        <div style={statRowStyle}>
          <span style={labelStyle}>Max Altitude</span>
          <span style={valueStyle}>{Math.round(result.maxAltitude)} m</span>
        </div>

        <div style={statRowStyle}>
          <span style={labelStyle}>Stability</span>
          <span style={valueStyle}>{result.stabilityRating}</span>
        </div>

        <div style={statRowStyle}>
          <span style={labelStyle}>Landing Speed</span>
          <span style={valueStyle}>{result.landingSpeed.toFixed(1)} m/s</span>
        </div>
      </div>

      <div>
        <span style={labelStyle}>Score</span>
        <div style={scoreStyle} data-testid="flight-score">
          {result.score}
        </div>
      </div>

      <button type="button" style={buttonStyle} onClick={onDesignAgain}>
        Design Again
      </button>
    </div>
  );
}
