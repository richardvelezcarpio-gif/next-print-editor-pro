import { memo } from "react";
import { startPanelResize } from "./panels/PanelResizeEngine";

export default memo(function PanelResizeHandle({
  panelId,
  position = "right",
  width,
  minWidth,
  maxWidth,
  onResize,
  onResizeEnd,
}) {
  const handlePointerDown = (event) => {
    startPanelResize({
      event,
      panelId,
      position,
      startWidth: width,
      minWidth,
      maxWidth,
      onResize,
      onResizeEnd,
    });
  };

  return (
    <div
      className={`panel-resize-handle panel-resize-${position}`}
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${panelId} panel`}
      onMouseDown={handlePointerDown}
      onTouchStart={handlePointerDown}
    >
      <div className="panel-resize-line" />
    </div>
  );
});