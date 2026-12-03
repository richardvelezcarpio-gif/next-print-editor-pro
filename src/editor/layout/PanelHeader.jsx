import { memo } from "react";

export default memo(function PanelHeader({
  title,
  subtitle,
  icon = "◻",
  collapsed = false,
  floating = false,
  onToggleCollapse,
  onFloat,
  onDock,
  onMenu,
}) {
  return (
    <div className="panel-header">
      <div className="panel-header-left">
        <div
          className="panel-header-icon"
          aria-hidden="true"
        >
          {icon}
        </div>

        <div className="panel-header-text">
          <h3>{title}</h3>

          {subtitle && <span>{subtitle}</span>}
        </div>
      </div>

      <div className="panel-header-actions">
        {floating ? (
          <button
            type="button"
            className="panel-header-btn"
            onClick={onDock}
            title="Dock panel"
            aria-label="Dock panel"
          >
            ⤓
          </button>
        ) : (
          <button
            type="button"
            className="panel-header-btn"
            onClick={onFloat}
            title="Float panel"
            aria-label="Float panel"
          >
            ↗
          </button>
        )}

        <button
          type="button"
          className="panel-header-btn"
          onClick={onToggleCollapse}
          title={
            collapsed
              ? "Expand panel"
              : "Collapse panel"
          }
          aria-label={
            collapsed
              ? "Expand panel"
              : "Collapse panel"
          }
        >
          {collapsed ? "▶" : "▼"}
        </button>

        <button
          type="button"
          className="panel-header-btn"
          onClick={onMenu}
          title="Panel menu"
          aria-label="Panel menu"
        >
          ⋮
        </button>
      </div>
    </div>
  );
});