import {
  PANEL_POSITIONS,
} from "../PanelManager";

export const DOCK_ZONE_SIZE = 160;

export const DOCK_ZONES = [
  PANEL_POSITIONS.LEFT,
  PANEL_POSITIONS.RIGHT,
  PANEL_POSITIONS.BOTTOM,
];

export function resolveDockPosition(zone) {
  switch (zone) {
    case "left":
      return PANEL_POSITIONS.LEFT;

    case "right":
      return PANEL_POSITIONS.RIGHT;

    case "bottom":
      return PANEL_POSITIONS.BOTTOM;

    default:
      return PANEL_POSITIONS.FLOATING;
  }
}

export function detectDockZone(
  pointerX,
  pointerY,
  workspaceRect
) {
  if (!workspaceRect) {
    return null;
  }

  const inside =
    pointerX >= workspaceRect.left &&
    pointerX <= workspaceRect.right &&
    pointerY >= workspaceRect.top &&
    pointerY <= workspaceRect.bottom;

  if (!inside) {
    return null;
  }

  if (
    pointerX <=
    workspaceRect.left + DOCK_ZONE_SIZE
  ) {
    return PANEL_POSITIONS.LEFT;
  }

  if (
    pointerX >=
    workspaceRect.right - DOCK_ZONE_SIZE
  ) {
    return PANEL_POSITIONS.RIGHT;
  }

  if (
    pointerY >=
    workspaceRect.bottom - DOCK_ZONE_SIZE
  ) {
    return PANEL_POSITIONS.BOTTOM;
  }

  return null;
}

export function getDockPreviewStyle(
  zone,
  workspaceRect
) {
  if (!workspaceRect || !zone) {
    return {};
  }

  switch (zone) {
    case PANEL_POSITIONS.LEFT:
      return {
        left: 0,
        top: 0,
        width: "280px",
        height: "100%",
      };

    case PANEL_POSITIONS.RIGHT:
      return {
        right: 0,
        top: 0,
        width: "320px",
        height: "100%",
      };

    case PANEL_POSITIONS.BOTTOM:
      return {
        left: 0,
        right: 0,
        bottom: 0,
        height: "260px",
      };

    default:
      return {};
  }
}