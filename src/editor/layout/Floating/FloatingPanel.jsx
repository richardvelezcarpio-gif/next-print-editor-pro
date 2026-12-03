import { memo, useEffect } from "react";

import {
  PANEL_POSITIONS,
  usePanelManager,
} from "../PanelManager";

import { detectDockZone } from "./DockManager";
import useFloating from "./useFloating";

function FloatingPanel({ panel, children }) {
  const {
    dockPanel,
    moveFloatingPanel,
    resizeFloatingPanel,
    bringPanelToFront,
  } = usePanelManager();

  const {
    registerPanel,
    unregisterPanel,
    activatePanel,
    startDragging,
    stopDragging,
    setDockTarget,
    setPreviewTarget,
  } = useFloating();

  useEffect(() => {
    if (!panel?.id) {
      return undefined;
    }

    registerPanel({
      id: panel.id,
      title: panel.title,
      position: panel.position,
      x: panel.x,
      y: panel.y,
      width: panel.width,
      height: panel.height,
      minWidth: panel.minWidth,
      minHeight: panel.minHeight,
      maxWidth: panel.maxWidth,
      maxHeight: panel.maxHeight,
      visible: panel.visible,
      collapsed: panel.collapsed,
      groupId: panel.groupId,
      order: panel.order,
      zIndex: panel.zIndex,
    });

    return () => {
      unregisterPanel(panel.id);
    };
  }, [
    panel,
    registerPanel,
    unregisterPanel,
  ]);

  if (
    !panel ||
    panel.visible === false ||
    panel.position !== PANEL_POSITIONS.FLOATING
  ) {
    return null;
  }

  const panelWidth = Number.isFinite(panel.width)
    ? panel.width
    : 360;

  const panelHeight = Number.isFinite(panel.height)
    ? panel.height
    : 420;

  const panelX = Number.isFinite(panel.x)
    ? panel.x
    : 180;

  const panelY = Number.isFinite(panel.y)
    ? panel.y
    : 120;

  const startDrag = (event) => {
    if (event.button !== 0) {
      return;
    }

    const target = event.target;

    if (
      target instanceof HTMLElement &&
      target.closest("button")
    ) {
      return;
    }

    event.preventDefault();

    bringPanelToFront(panel.id);
    activatePanel(panel.id);
    startDragging(panel.id);

    const startMouseX = event.clientX;
    const startMouseY = event.clientY;

    const startPanelX = panelX;
    const startPanelY = panelY;

    let latestDockZone = null;

    const workspace =
      document.querySelector(
        ".editor-docking-workspace"
      );

    function handleMove(moveEvent) {
      const nextX =
        startPanelX +
        (moveEvent.clientX - startMouseX);

      const nextY =
        startPanelY +
        (moveEvent.clientY - startMouseY);

      moveFloatingPanel(
        panel.id,
        Math.max(0, nextX),
        Math.max(0, nextY)
      );

      const workspaceRect =
        workspace?.getBoundingClientRect() ?? null;

      const nextDockZone = detectDockZone(
        moveEvent.clientX,
        moveEvent.clientY,
        workspaceRect
      );

      latestDockZone = nextDockZone;

      setDockTarget(nextDockZone);
      setPreviewTarget(nextDockZone);
    }

    function handleUp() {
      window.removeEventListener(
        "mousemove",
        handleMove
      );

      window.removeEventListener(
        "mouseup",
        handleUp
      );

      document.body.style.cursor = "";
      document.body.style.userSelect = "";

      if (latestDockZone) {
        dockPanel(panel.id, latestDockZone);
      }

      stopDragging();
    }

    document.body.style.cursor = "move";
    document.body.style.userSelect = "none";

    window.addEventListener(
      "mousemove",
      handleMove
    );

    window.addEventListener(
      "mouseup",
      handleUp
    );
  };

  const saveFloatingSize = (event) => {
    const floatingElement =
      event.currentTarget;

    resizeFloatingPanel(
      panel.id,
      floatingElement.offsetWidth,
      floatingElement.offsetHeight
    );
  };

  return (
    <section
      className="nextprint-floating-panel"
      data-panel-id={panel.id}
      onMouseDown={() => {
        bringPanelToFront(panel.id);
        activatePanel(panel.id);
      }}
      onMouseUp={saveFloatingSize}
      style={{
        position: "absolute",
        left: `${panelX}px`,
        top: `${panelY}px`,
        width: `${panelWidth}px`,
        height: `${panelHeight}px`,
        minWidth: `${panel.minWidth ?? 280}px`,
        minHeight: `${panel.minHeight ?? 220}px`,
        maxWidth: `${panel.maxWidth ?? 720}px`,
        maxHeight: `${panel.maxHeight ?? 760}px`,
        zIndex: panel.zIndex || 20,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        resize: "both",
        border:
          "1px solid rgba(111, 145, 255, 0.28)",
        borderRadius: "14px",
        background:
          "rgba(10, 20, 42, 0.98)",
        boxShadow:
          "0 24px 70px rgba(0, 0, 0, 0.48)",
        backdropFilter: "blur(18px)",
      }}
      aria-label={`${panel.title} floating panel`}
    >
      <header
        onMouseDown={startDrag}
        style={{
          minHeight: "46px",
          padding: "0 10px 0 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexShrink: 0,
          cursor: "move",
          borderBottom:
            "1px solid rgba(255, 255, 255, 0.08)",
          background:
            "linear-gradient(180deg, rgba(31, 48, 83, 0.98), rgba(17, 30, 56, 0.98))",
        }}
      >
        <div
          style={{
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: "9px",
              height: "9px",
              flexShrink: 0,
              borderRadius: "50%",
              background: "#6e7dff",
              boxShadow:
                "0 0 12px rgba(110, 125, 255, 0.85)",
            }}
          />

          <strong
            style={{
              overflow: "hidden",
              color: "#f4f7ff",
              fontSize: "13px",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {panel.title}
          </strong>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <button
            type="button"
            onClick={() =>
              dockPanel(
                panel.id,
                PANEL_POSITIONS.RIGHT
              )
            }
            title="Dock panel right"
            aria-label={`Dock ${panel.title} panel right`}
          >
            Dock
          </button>

          <button
            type="button"
            onClick={() =>
              dockPanel(
                panel.id,
                PANEL_POSITIONS.RIGHT
              )
            }
            title="Return panel to dock"
            aria-label={`Return ${panel.title} panel to dock`}
          >
            ×
          </button>
        </div>
      </header>

      <div
        style={{
          minHeight: 0,
          flex: 1,
          overflow: "auto",
        }}
      >
        {children}
      </div>
    </section>
  );
}

export default memo(FloatingPanel);