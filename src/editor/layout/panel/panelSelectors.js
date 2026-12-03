export function getPanel(panels, panelId) {
  return panels?.[panelId] || null;
}

export function getPanelsByPosition(
  panels,
  position
) {
  return Object.values(panels || {})
    .filter(
      (panel) =>
        panel.position === position &&
        panel.visible
    )
    .sort(
      (a, b) =>
        (a.order ?? 0) -
        (b.order ?? 0)
    );
}

export function getVisiblePanels(panels) {
  return Object.values(panels || {}).filter(
    (panel) => panel.visible
  );
}

export function getCollapsedPanels(panels) {
  return Object.values(panels || {}).filter(
    (panel) => panel.collapsed
  );
}

export function getFloatingPanels(panels) {
  return Object.values(panels || {}).filter(
    (panel) =>
      panel.position === "floating" &&
      panel.visible
  );
}

export function getBottomPanels(panels) {
  return Object.values(panels || {}).filter(
    (panel) =>
      panel.position === "bottom" &&
      panel.visible
  );
}

export function getHighestZIndex(panels) {
  const zIndexes = Object.values(panels || {})
    .map((panel) => panel.zIndex)
    .filter(Number.isFinite);

  return zIndexes.length
    ? Math.max(...zIndexes)
    : 0;
}