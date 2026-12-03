import { memo, useCallback, useMemo, useRef, useState } from "react";

const MAP_MAX_WIDTH = 208;
const MAP_MAX_HEIGHT = 132;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function MiniMap({
  activePageId,
  camera,
  collapsed,
  documentName = "Document",
  onCollapsedChange,
  onNavigate,
  onResetCamera,
  pages,
  stageSize,
  worldBounds,
  zoom,
}) {
  const mapRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const map = useMemo(() => {
    const mapScale = Math.min(
      MAP_MAX_WIDTH / worldBounds.width,
      MAP_MAX_HEIGHT / worldBounds.height
    );
    const width = Math.round(worldBounds.width * mapScale);
    const height = Math.round(worldBounds.height * mapScale);
    const cameraScale = zoom / 100;

    const viewportWorld = {
      x: -camera.x / cameraScale,
      y: -camera.y / cameraScale,
      width: stageSize.width / cameraScale,
      height: stageSize.height / cameraScale,
    };

    const worldRight = worldBounds.x + worldBounds.width;
    const worldBottom = worldBounds.y + worldBounds.height;
    const viewportLeft = clamp(viewportWorld.x, worldBounds.x, worldRight);
    const viewportTop = clamp(viewportWorld.y, worldBounds.y, worldBottom);
    const viewportRight = clamp(
      viewportWorld.x + viewportWorld.width,
      worldBounds.x,
      worldRight
    );
    const viewportBottom = clamp(
      viewportWorld.y + viewportWorld.height,
      worldBounds.y,
      worldBottom
    );

    return {
      height,
      pageRects: pages.map((page) => ({
        ...page,
        height: page.height * mapScale,
        width: page.width * mapScale,
        x: (page.x - worldBounds.x) * mapScale,
        y: (page.y - worldBounds.y) * mapScale,
      })),
      scale: mapScale,
      viewportRect: {
        height: Math.max(8, (viewportBottom - viewportTop) * mapScale),
        width: Math.max(8, (viewportRight - viewportLeft) * mapScale),
        x: (viewportLeft - worldBounds.x) * mapScale,
        y: (viewportTop - worldBounds.y) * mapScale,
      },
      width,
    };
  }, [camera.x, camera.y, pages, stageSize.height, stageSize.width, worldBounds, zoom]);

  const navigateFromPointer = useCallback(
    (event) => {
      const mapNode = mapRef.current;
      if (!mapNode) return;

      const rect = mapNode.getBoundingClientRect();
      const localX = clamp(event.clientX - rect.left, 0, rect.width);
      const localY = clamp(event.clientY - rect.top, 0, rect.height);

      onNavigate({
        x: worldBounds.x + localX / map.scale,
        y: worldBounds.y + localY / map.scale,
      });
    },
    [map.scale, onNavigate, worldBounds.x, worldBounds.y]
  );

  const handlePointerDown = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();

      setIsDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
      navigateFromPointer(event);
    },
    [navigateFromPointer]
  );

  const handlePointerMove = useCallback(
    (event) => {
      if (!isDragging) return;

      event.preventDefault();
      event.stopPropagation();
      navigateFromPointer(event);
    },
    [isDragging, navigateFromPointer]
  );

  const handlePointerUp = useCallback((event) => {
    setIsDragging(false);

    if (
      event.currentTarget.hasPointerCapture?.(event.pointerId) &&
      event.currentTarget.releasePointerCapture
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const activePage = useMemo(
    () => pages.find((page) => page.id === activePageId) || pages[0],
    [activePageId, pages]
  );

  const handleResetCamera = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      onResetCamera?.();
    },
    [onResetCamera]
  );

  if (collapsed) {
    return (
      <aside className="workspace-minimap minimap is-collapsed" aria-label="MiniMap">
        <button
          type="button"
          className="minimap-collapsed-button"
          aria-expanded="false"
          aria-label="Expand MiniMap"
          onClick={() => onCollapsedChange(false)}
        >
          Map
        </button>
      </aside>
    );
  }

  return (
    <aside className="workspace-minimap minimap" aria-label="MiniMap">
      <div className="minimap-header">
        <div className="minimap-title">
          <strong>{documentName}</strong>
          <span>
            {activePage?.label || "Page"} / {Math.round(zoom)}%
          </span>
        </div>

        <div className="minimap-actions">
          <button
            type="button"
            className="minimap-reset"
            aria-label="Reset Camera"
            onClick={handleResetCamera}
          >
            Reset
          </button>

          <button
            type="button"
            className="minimap-collapse"
            aria-label="Collapse MiniMap"
            aria-expanded="true"
            onClick={() => onCollapsedChange(true)}
          >
            -
          </button>
        </div>
      </div>

      <div
        ref={mapRef}
        className={`minimap-map ${isDragging ? "is-dragging" : ""}`}
        style={{ height: map.height, width: map.width }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div className="minimap-grid" />

        {map.pageRects.map((page) => (
          <div
            key={page.id}
            className={`minimap-page ${page.id === activePageId ? "is-active" : ""}`}
            style={{
              height: page.height,
              left: page.x,
              top: page.y,
              width: page.width,
            }}
          >
            <span>{page.label}</span>
          </div>
        ))}

        <div
          className="minimap-viewport"
          style={{
            height: map.viewportRect.height,
            left: map.viewportRect.x,
            top: map.viewportRect.y,
            width: map.viewportRect.width,
          }}
        />
      </div>
    </aside>
  );
}

export default memo(MiniMap);
