import { memo } from "react";

function SelectionOverlay({ height, hoverSelection, isResizing, width }) {
  return (
    <div
      className={`selection-overlay ${isResizing ? "is-resizing" : ""}`}
      aria-label="Selection visual overlay"
      style={{
        height,
        width,
      }}
    >
      {hoverSelection ? (
        <div
          className="selection-hover-box"
          style={{
            height: hoverSelection.height,
            left: hoverSelection.x,
            top: hoverSelection.y,
            width: hoverSelection.width,
          }}
        />
      ) : null}
    </div>
  );
}

export default memo(SelectionOverlay);