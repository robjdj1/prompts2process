import styles from "./ToggleButton.module.css";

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
  const buttonClass = isSelected ? styles.buttonSelected : styles.button;
  const disabledClass = disabled ? styles.buttonDisabled : "";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${buttonClass} ${disabledClass}`}
    >
      {children}
    </button>
  );
}
