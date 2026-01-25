interface LaunchPadProps {
  countdown: number | null;
}

export function LaunchPad({ countdown }: LaunchPadProps) {
  if (countdown === null) {
    return null;
  }

  const displayText = countdown === 0 ? "LAUNCH!" : String(countdown);

  const containerStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    zIndex: 1000,
  };

  const textStyle: React.CSSProperties = {
    fontSize: countdown === 0 ? "8rem" : "12rem",
    fontWeight: "bold",
    color: countdown === 0 ? "#ff6b35" : "#ffffff",
    textShadow: "0 0 20px rgba(255, 107, 53, 0.8)",
    fontFamily: "monospace",
  };

  return (
    <output aria-label="Launch countdown" aria-live="polite" style={containerStyle}>
      <span style={textStyle}>{displayText}</span>
    </output>
  );
}
