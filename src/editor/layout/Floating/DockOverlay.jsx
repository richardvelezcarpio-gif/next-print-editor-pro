import { memo } from "react";

const DOCK_ZONES = [
  {
    id: "left",
    label: "Dock panel left",
  },
  {
    id: "right",
    label: "Dock panel right",
  },
  {
    id: "bottom",
    label: "Dock panel bottom",
  },
];

function DockOverlay({
  activeZone = null,
  visible = false,
}) {
  const overlayClassName = [
    "dock-overlay",
    visible ? "is-visible" : "",
    activeZone ? "has-active-zone" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={overlayClassName}
      data-active-zone={activeZone || "none"}
      aria-hidden="true"
    >
      <div className="dock-overlay-backdrop" />

      {DOCK_ZONES.map((zone) => {
        const isActive = activeZone === zone.id;

        return (
          <div
            key={zone.id}
            className={[
              "dock-zone",
              `dock-zone-${zone.id}`,
              isActive ? "is-active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            data-dock-zone={zone.id}
            aria-label={zone.label}
          >
            <div className="dock-zone-indicator">
              <span className="dock-zone-icon">
                {zone.id === "left" && "←"}
                {zone.id === "right" && "→"}
                {zone.id === "bottom" && "↓"}
              </span>

              <span className="dock-zone-label">
                {zone.id}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(DockOverlay);