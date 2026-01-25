interface ToggleButtonProps {
  children: React.ReactNode;
  isSelected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function ToggleButton({
  children,
  isSelected,
  onClick,
  disabled = false,
}: ToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "0.5rem 1rem",
        backgroundColor: isSelected ? "#3b82f6" : "#e5e7eb",
        color: isSelected ? "white" : "black",
        border: "none",
        borderRadius: "0.25rem",
      }}
    >
      {children}
    </button>
  );
}
