export default function ZoomControls({
  zoom,
  minZoom,
  maxZoom,
  onZoomIn,
  onZoomOut,
  onReset,
  onFit,
}) {
  return (
    <div className="zoom-controls professional-zoom-controls">
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= minZoom}
        aria-label="Zoom out"
      >
        −
      </button>

      <span>{Math.round(zoom)}%</span>

      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= maxZoom}
        aria-label="Zoom in"
      >
        +
      </button>

      <button type="button" onClick={onFit}>
        Fit
      </button>
      <button type="button" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
