import {
  PANEL_DEFAULTS,
  PANEL_POSITIONS,
} from "./panelConstants";

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function isValidPanelPosition(position) {
  return Object.values(PANEL_POSITIONS).includes(position);
}

export function normalizePanel(
  panel,
  fallbackPanel = PANEL_DEFAULTS
) {
  const safeFallback = {
    ...PANEL_DEFAULTS,
    ...fallbackPanel,
  };

  const safePanel = {
    ...safeFallback,
    ...panel,
  };

  const minWidth = Number.isFinite(safePanel.minWidth)
    ? safePanel.minWidth
    : safeFallback.minWidth;

  const maxWidth = Number.isFinite(safePanel.maxWidth)
    ? safePanel.maxWidth
    : safeFallback.maxWidth;

  const requestedWidth = Number.isFinite(safePanel.width)
    ? safePanel.width
    : safeFallback.width;

  const minHeight = Number.isFinite(safePanel.minHeight)
    ? safePanel.minHeight
    : safeFallback.minHeight;

  const maxHeight = Number.isFinite(safePanel.maxHeight)
    ? safePanel.maxHeight
    : safeFallback.maxHeight;

  const requestedHeight = Number.isFinite(safePanel.height)
    ? safePanel.height
    : safeFallback.height;

  return {
    ...safePanel,

    id: safePanel.id || safeFallback.id,

    title:
      safePanel.title ||
      safeFallback.title ||
      safePanel.id ||
      "Panel",

    position: isValidPanelPosition(safePanel.position)
      ? safePanel.position
      : safeFallback.position || PANEL_POSITIONS.RIGHT,

    visible:
      typeof safePanel.visible === "boolean"
        ? safePanel.visible
        : safeFallback.visible,

    collapsed:
      typeof safePanel.collapsed === "boolean"
        ? safePanel.collapsed
        : safeFallback.collapsed,

    width: clamp(
      requestedWidth,
      minWidth,
      maxWidth
    ),

    minWidth,
    maxWidth,

    height: clamp(
      requestedHeight,
      minHeight,
      maxHeight
    ),

    minHeight,
    maxHeight,

    x: Number.isFinite(safePanel.x)
      ? safePanel.x
      : safeFallback.x,

    y: Number.isFinite(safePanel.y)
      ? safePanel.y
      : safeFallback.y,

    order: Number.isFinite(safePanel.order)
      ? safePanel.order
      : safeFallback.order,

    zIndex: Number.isFinite(safePanel.zIndex)
      ? safePanel.zIndex
      : safeFallback.zIndex,
  };
}

export function normalizePanelState(
  storedPanels,
  defaultPanels
) {
  const normalizedPanels = {};

  Object.entries(defaultPanels).forEach(
    ([panelId, defaultPanel]) => {
      normalizedPanels[panelId] = normalizePanel(
        storedPanels?.[panelId],
        defaultPanel
      );
    }
  );

  if (
    storedPanels &&
    typeof storedPanels === "object"
  ) {
    Object.entries(storedPanels).forEach(
      ([panelId, panel]) => {
        if (normalizedPanels[panelId]) {
          return;
        }

        const fallbackPanel = {
          ...PANEL_DEFAULTS,

          id: panelId,

          title:
            panel?.title ||
            panelId,

          position:
            isValidPanelPosition(panel?.position)
              ? panel.position
              : PANEL_POSITIONS.RIGHT,
        };

        normalizedPanels[panelId] =
          normalizePanel(
            panel,
            fallbackPanel
          );
      }
    );
  }

  return normalizedPanels;
}

export function getNextPanelZIndex(panels) {
  const currentZIndexes = Object.values(
    panels || {}
  )
    .map((panel) => panel.zIndex)
    .filter(Number.isFinite);

  if (currentZIndexes.length === 0) {
    return PANEL_DEFAULTS.zIndex + 1;
  }

  return Math.max(...currentZIndexes) + 1;
}