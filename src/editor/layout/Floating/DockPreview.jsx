import { memo } from "react";

function DockPreview({
  visible = false,
  style = {},
  zone = null,
}) {
  if (!visible) {
    return null;
  }

  return (
    <div
      className={[
        "dock-preview",
        zone ? `dock-preview-${zone}` : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      data-zone={zone || "floating"}
      aria-hidden="true"
    >
      <div className="dock-preview-fill" />

      <div className="dock-preview-border" />
    </div>
  );
}

export default memo(DockPreview);