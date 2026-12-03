export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`np-button np-button-${variant} np-button-${size} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}