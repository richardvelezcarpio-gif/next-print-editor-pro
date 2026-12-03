import {
  PANEL_DEFAULTS,
  PANEL_POSITIONS,
} from "./panelConstants";

import {
  clamp,
  getNextPanelZIndex,
  isValidPanelPosition,
  normalizePanel,
} from "./panelUtils";

export function registerPanelAction(
  currentPanels,
  panelConfig
) {
  if (!panelConfig?.id) {
    console.warn(
      "PanelManager: registerPanel requires a valid panel id."
    );

    return currentPanels;
  }

  const currentPanel =
    currentPanels[panelConfig.id];

  if (currentPanel) {
    /*
     * Preserve values controlled by the user:
     * position, visibility, collapsed state,
     * dimensions, coordinates, order and zIndex.
     *
     * Registration only refreshes metadata
     * and supported limits.
     */
    return {
      ...currentPanels,

      [panelConfig.id]: normalizePanel(
        {
          ...panelConfig,

          width: currentPanel.width,
          height: currentPanel.height,

          visible: currentPanel.visible,
          collapsed: currentPanel.collapsed,

          position: currentPanel.position,

          x: currentPanel.x,
          y: currentPanel.y,

          order: currentPanel.order,
          zIndex: currentPanel.zIndex,
        },
        currentPanel
      ),
    };
  }

  const fallbackPanel = {
    ...PANEL_DEFAULTS,
    ...panelConfig,

    id: panelConfig.id,

    title:
      panelConfig.title ||
      panelConfig.id,

    position:
      isValidPanelPosition(
        panelConfig.position
      )
        ? panelConfig.position
        : PANEL_POSITIONS.RIGHT,
  };

  return {
    ...currentPanels,

    [panelConfig.id]: normalizePanel(
      fallbackPanel,
      fallbackPanel
    ),
  };
}

export function unregisterPanelAction(
  currentPanels,
  panelId
) {
  if (
    !panelId ||
    !currentPanels[panelId]
  ) {
    return currentPanels;
  }

  const nextPanels = {
    ...currentPanels,
  };

  delete nextPanels[panelId];

  return nextPanels;
}

export function updatePanelAction(
  currentPanels,
  panelId,
  changes
) {
  if (
    !panelId ||
    !changes ||
    !currentPanels[panelId]
  ) {
    return currentPanels;
  }

  const currentPanel =
    currentPanels[panelId];

  const nextPanel = normalizePanel(
    {
      ...currentPanel,
      ...changes,
    },
    currentPanel
  );

  return {
    ...currentPanels,

    [panelId]: nextPanel,
  };
}

export function setPanelVisibilityAction(
  currentPanels,
  panelId,
  visible
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  const nextVisible =
    Boolean(visible);

  if (
    currentPanel.visible ===
    nextVisible
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      visible: nextVisible,
    },
  };
}

export function togglePanelVisibilityAction(
  currentPanels,
  panelId
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      visible:
        !currentPanel.visible,
    },
  };
}

export function setPanelCollapsedAction(
  currentPanels,
  panelId,
  collapsed
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  const nextCollapsed =
    Boolean(collapsed);

  if (
    currentPanel.collapsed ===
    nextCollapsed
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      collapsed: nextCollapsed,
    },
  };
}

export function togglePanelCollapseAction(
  currentPanels,
  panelId
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      collapsed:
        !currentPanel.collapsed,
    },
  };
}

export function resizePanelAction(
  currentPanels,
  panelId,
  requestedWidth
) {
  if (
    !Number.isFinite(requestedWidth)
  ) {
    return currentPanels;
  }

  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  const width = clamp(
    requestedWidth,
    currentPanel.minWidth,
    currentPanel.maxWidth
  );

  if (
    width === currentPanel.width
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      width,
    },
  };
}

export function resizePanelHeightAction(
  currentPanels,
  panelId,
  requestedHeight
) {
  if (
    !Number.isFinite(requestedHeight)
  ) {
    return currentPanels;
  }

  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  const height = clamp(
    requestedHeight,
    currentPanel.minHeight,
    currentPanel.maxHeight
  );

  if (
    height === currentPanel.height
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      height,
    },
  };
}

export function resizeFloatingPanelAction(
  currentPanels,
  panelId,
  dimensions
) {
  const currentPanel =
    currentPanels[panelId];

  if (
    !currentPanel ||
    currentPanel.position !==
      PANEL_POSITIONS.FLOATING
  ) {
    return currentPanels;
  }

  const requestedWidth =
    dimensions?.width;

  const requestedHeight =
    dimensions?.height;

  const width =
    Number.isFinite(requestedWidth)
      ? clamp(
          requestedWidth,
          currentPanel.minWidth,
          currentPanel.maxWidth
        )
      : currentPanel.width;

  const height =
    Number.isFinite(requestedHeight)
      ? clamp(
          requestedHeight,
          currentPanel.minHeight,
          currentPanel.maxHeight
        )
      : currentPanel.height;

  if (
    width === currentPanel.width &&
    height === currentPanel.height
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      width,
      height,
    },
  };
}

export function movePanelAction(
  currentPanels,
  panelId,
  position,
  order = 1
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  if (
    !isValidPanelPosition(position)
  ) {
    console.warn(
      `PanelManager: "${position}" is not a valid panel position.`
    );

    return currentPanels;
  }

  const nextOrder =
    Number.isFinite(order)
      ? order
      : currentPanel.order;

  const shouldRaise =
    position ===
    PANEL_POSITIONS.FLOATING;

  const nextZIndex =
    shouldRaise
      ? getNextPanelZIndex(
          currentPanels
        )
      : currentPanel.zIndex;

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,

      position,
      order: nextOrder,
      zIndex: nextZIndex,
    },
  };
}

export function moveFloatingPanelAction(
  currentPanels,
  panelId,
  coordinates
) {
  const currentPanel =
    currentPanels[panelId];

  if (
    !currentPanel ||
    currentPanel.position !==
      PANEL_POSITIONS.FLOATING
  ) {
    return currentPanels;
  }

  const nextX =
    Number.isFinite(coordinates?.x)
      ? coordinates.x
      : currentPanel.x;

  const nextY =
    Number.isFinite(coordinates?.y)
      ? coordinates.y
      : currentPanel.y;

  if (
    nextX === currentPanel.x &&
    nextY === currentPanel.y
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,

      x: nextX,
      y: nextY,
    },
  };
}

export function bringPanelToFrontAction(
  currentPanels,
  panelId
) {
  const currentPanel =
    currentPanels[panelId];

  if (!currentPanel) {
    return currentPanels;
  }

  const nextZIndex =
    getNextPanelZIndex(
      currentPanels
    );

  if (
    nextZIndex ===
    currentPanel.zIndex
  ) {
    return currentPanels;
  }

  return {
    ...currentPanels,

    [panelId]: {
      ...currentPanel,
      zIndex: nextZIndex,
    },
  };
}