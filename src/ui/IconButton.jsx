export default function IconButton({
  icon,
  children,
  variant = "ghost",
  size = "md",
  active = false,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      className={[
        "np-icon-button",
        `np-icon-button-${variant}`,
        `np-icon-button-${size}`,
        active ? "is-active" : "",
        className,
      ].join(" ")}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="np-icon-button-icon">{icon}</span>}

      {children && (
        <span className="np-icon-button-label">
          {children}
        </span>
      )}
    </button>
  );
}