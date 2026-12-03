import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  PANEL_DEFAULTS,
  PANEL_POSITIONS,
  PANEL_STORAGE_KEY,
} from "./panel/panelConstants";

import { DEFAULT_PANEL_STATE } from "./panel/panelDefaults";

export { PANEL_POSITIONS };

const PanelManagerContext = createContext(null);

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizePanel(panel, fallbackPanel) {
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
    : PANEL_DEFAULTS.minWidth;

  const maxWidth = Number.isFinite(safePanel.maxWidth)
    ? safePanel.maxWidth
    : PANEL_DEFAULTS.maxWidth;

  const requestedWidth = Number.isFinite(safePanel.width)
    ? safePanel.width
    : safeFallback.width;

  const minHeight = Number.isFinite(safePanel.minHeight)
    ? safePanel.minHeight
    : PANEL_DEFAULTS.minHeight;

  const maxHeight = Number.isFinite(safePanel.maxHeight)
    ? safePanel.maxHeight
    : PANEL_DEFAULTS.maxHeight;

  const requestedHeight = Number.isFinite(safePanel.height)
    ? safePanel.height
    : safeFallback.height;

  const fallbackDockPosition =
    safeFallback.position &&
    safeFallback.position !== PANEL_POSITIONS.FLOATING
      ? safeFallback.position
      : PANEL_POSITIONS.RIGHT;

  const dockPosition =
    safePanel.dockPosition &&
    safePanel.dockPosition !== PANEL_POSITIONS.FLOATING
      ? safePanel.dockPosition
      : fallbackDockPosition;

  return {
    ...safePanel,

    visible:
      typeof safePanel.visible === "boolean"
        ? safePanel.visible
        : safeFallback.visible,

    collapsed:
      typeof safePanel.collapsed === "boolean"
        ? safePanel.collapsed
        : safeFallback.collapsed,

    width: clamp(requestedWidth, minWidth, maxWidth),

    minWidth,
    maxWidth,

    height: clamp(requestedHeight, minHeight, maxHeight),

    minHeight,
    maxHeight,

    x: Number.isFinite(safePanel.x)
      ? safePanel.x
      : PANEL_DEFAULTS.x,

    y: Number.isFinite(safePanel.y)
      ? safePanel.y
      : PANEL_DEFAULTS.y,

    order: Number.isFinite(safePanel.order)
      ? safePanel.order
      : PANEL_DEFAULTS.order,

    zIndex: Number.isFinite(safePanel.zIndex)
      ? safePanel.zIndex
      : PANEL_DEFAULTS.zIndex,

    dockPosition,
  };
}

function normalizePanelState(storedPanels) {
  const normalizedPanels = {};

  Object.entries(DEFAULT_PANEL_STATE).forEach(
    ([panelId, defaultPanel]) => {
      normalizedPanels[panelId] = normalizePanel(
        storedPanels?.[panelId],
        defaultPanel
      );
    }
  );

  if (storedPanels && typeof storedPanels === "object") {
    Object.entries(storedPanels).forEach(([panelId, panel]) => {
      if (normalizedPanels[panelId]) {
        return;
      }

      const fallbackPanel = {
        ...PANEL_DEFAULTS,

        id: panelId,

        title: panel?.title || panelId,

        position:
          panel?.position || PANEL_POSITIONS.RIGHT,
      };

      normalizedPanels[panelId] = normalizePanel(
        panel,
        fallbackPanel
      );
    });
  }

  return normalizedPanels;
}

function readStoredPanelState() {
  if (typeof window === "undefined") {
    return normalizePanelState(DEFAULT_PANEL_STATE);
  }

  try {
    const storedValue = window.localStorage.getItem(
      PANEL_STORAGE_KEY
    );

    if (!storedValue) {
      return normalizePanelState(DEFAULT_PANEL_STATE);
    }

    const parsedValue = JSON.parse(storedValue);

    if (!parsedValue || typeof parsedValue !== "object") {
      return normalizePanelState(DEFAULT_PANEL_STATE);
    }

    return normalizePanelState(parsedValue);
  } catch (error) {
    console.warn(
      "NextPrint Panel Manager could not restore the saved layout.",
      error
    );

    return normalizePanelState(DEFAULT_PANEL_STATE);
  }
}

export function PanelManagerProvider({ children }) {
  const [panels, setPanels] = useState(
    readStoredPanelState
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(
        PANEL_STORAGE_KEY,
        JSON.stringify(panels)
      );
    } catch (error) {
      console.warn(
        "NextPrint Panel Manager could not save the panel layout.",
        error
      );
    }
  }, [panels]);

  const registerPanel = useCallback((panelConfig) => {
    if (!panelConfig?.id) {
      console.warn(
        "PanelManager: registerPanel requires a valid panel id."
      );

      return;
    }

    setPanels((currentPanels) => {
      const currentPanel =
        currentPanels[panelConfig.id];

      if (currentPanel) {
        return {
          ...currentPanels,

          [panelConfig.id]: normalizePanel(
            {
              ...panelConfig,

              width: currentPanel.width,
              height: currentPanel.height,

              x: currentPanel.x,
              y: currentPanel.y,

              visible: currentPanel.visible,

              collapsed: currentPanel.collapsed,

              position: currentPanel.position,

              dockPosition:
                currentPanel.dockPosition,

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
          panelConfig.title || panelConfig.id,

        position:
          panelConfig.position ||
          PANEL_POSITIONS.RIGHT,

        dockPosition:
          panelConfig.position &&
          panelConfig.position !==
            PANEL_POSITIONS.FLOATING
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
    });
  }, []);

  const unregisterPanel = useCallback((panelId) => {
    if (!panelId) {
      return;
    }

    setPanels((currentPanels) => {
      if (!currentPanels[panelId]) {
        return currentPanels;
      }

      const nextPanels = {
        ...currentPanels,
      };

      delete nextPanels[panelId];

      return nextPanels;
    });
  }, []);

  const updatePanel = useCallback(
    (panelId, changes) => {
      if (!panelId || !changes) {
        return;
      }

      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        return {
          ...currentPanels,

          [panelId]: normalizePanel(
            {
              ...currentPanel,
              ...changes,
            },
            currentPanel
          ),
        };
      });
    },
    []
  );

  const showPanel = useCallback(
    (panelId) => {
      updatePanel(panelId, {
        visible: true,
      });
    },
    [updatePanel]
  );

  const hidePanel = useCallback(
    (panelId) => {
      updatePanel(panelId, {
        visible: false,
      });
    },
    [updatePanel]
  );

  const togglePanelVisibility = useCallback(
    (panelId) => {
      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        return {
          ...currentPanels,

          [panelId]: {
            ...currentPanel,

            visible: !currentPanel.visible,
          },
        };
      });
    },
    []
  );

  const collapsePanel = useCallback(
    (panelId) => {
      updatePanel(panelId, {
        collapsed: true,
      });
    },
    [updatePanel]
  );

  const expandPanel = useCallback(
    (panelId) => {
      updatePanel(panelId, {
        collapsed: false,
      });
    },
    [updatePanel]
  );

  const togglePanelCollapse = useCallback(
    (panelId) => {
      setPanels((currentPanels) => {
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
      });
    },
    []
  );

  const resizePanel = useCallback(
    (panelId, requestedWidth) => {
      if (!Number.isFinite(requestedWidth)) {
        return;
      }

      setPanels((currentPanels) => {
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

        if (width === currentPanel.width) {
          return currentPanels;
        }

        return {
          ...currentPanels,

          [panelId]: {
            ...currentPanel,
            width,
          },
        };
      });
    },
    []
  );

  const resizePanelHeight = useCallback(
    (panelId, requestedHeight) => {
      if (!Number.isFinite(requestedHeight)) {
        return;
      }

      setPanels((currentPanels) => {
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

        if (height === currentPanel.height) {
          return currentPanels;
        }

        return {
          ...currentPanels,

          [panelId]: {
            ...currentPanel,
            height,
          },
        };
      });
    },
    []
  );

  const resizeFloatingPanel = useCallback(
    (panelId, requestedWidth, requestedHeight) => {
      if (
        !Number.isFinite(requestedWidth) ||
        !Number.isFinite(requestedHeight)
      ) {
        return;
      }

      setPanels((currentPanels) => {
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

        const height = clamp(
          requestedHeight,
          currentPanel.minHeight,
          currentPanel.maxHeight
        );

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
      });
    },
    []
  );

  const movePanel = useCallback(
    (panelId, position, order = 1) => {
      const validPositions =
        Object.values(PANEL_POSITIONS);

      if (!validPositions.includes(position)) {
        console.warn(
          `PanelManager: "${position}" is not a valid panel position.`
        );

        return;
      }

      updatePanel(panelId, {
        position,

        dockPosition:
          position !== PANEL_POSITIONS.FLOATING
            ? position
            : undefined,

        order,
      });
    },
    [updatePanel]
  );

  const floatPanel = useCallback(
    (panelId) => {
      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        if (
          currentPanel.position ===
          PANEL_POSITIONS.FLOATING
        ) {
          return currentPanels;
        }

        const highestZIndex = Math.max(
          PANEL_DEFAULTS.zIndex,
          ...Object.values(currentPanels).map(
            (panel) =>
              Number.isFinite(panel.zIndex)
                ? panel.zIndex
                : PANEL_DEFAULTS.zIndex
          )
        );

        return {
          ...currentPanels,

          [panelId]: normalizePanel(
            {
              ...currentPanel,

              dockPosition:
                currentPanel.position !==
                PANEL_POSITIONS.FLOATING
                  ? currentPanel.position
                  : currentPanel.dockPosition,

              position:
                PANEL_POSITIONS.FLOATING,

              visible: true,
              collapsed: false,

              zIndex: highestZIndex + 1,
            },
            currentPanel
          ),
        };
      });
    },
    []
  );

  const dockPanel = useCallback(
    (panelId, requestedPosition) => {
      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        const validDockPositions =
          Object.values(PANEL_POSITIONS).filter(
            (position) =>
              position !== PANEL_POSITIONS.FLOATING
          );

        const targetPosition =
          requestedPosition &&
          validDockPositions.includes(
            requestedPosition
          )
            ? requestedPosition
            : validDockPositions.includes(
                  currentPanel.dockPosition
                )
              ? currentPanel.dockPosition
              : PANEL_POSITIONS.RIGHT;

        return {
          ...currentPanels,

          [panelId]: normalizePanel(
            {
              ...currentPanel,

              position: targetPosition,
              dockPosition: targetPosition,

              visible: true,
              collapsed: false,
            },
            currentPanel
          ),
        };
      });
    },
    []
  );

  const moveFloatingPanel = useCallback(
    (panelId, x, y) => {
      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y)
      ) {
        return;
      }

      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        return {
          ...currentPanels,

          [panelId]: normalizePanel(
            {
              ...currentPanel,

              position:
                PANEL_POSITIONS.FLOATING,

              dockPosition:
                currentPanel.position !==
                PANEL_POSITIONS.FLOATING
                  ? currentPanel.position
                  : currentPanel.dockPosition,

              x,
              y,
            },
            currentPanel
          ),
        };
      });
    },
    []
  );

  const bringPanelToFront = useCallback(
    (panelId) => {
      setPanels((currentPanels) => {
        const currentPanel =
          currentPanels[panelId];

        if (!currentPanel) {
          return currentPanels;
        }

        const highestZIndex = Math.max(
          PANEL_DEFAULTS.zIndex,
          ...Object.values(currentPanels).map(
            (panel) =>
              Number.isFinite(panel.zIndex)
                ? panel.zIndex
                : PANEL_DEFAULTS.zIndex
          )
        );

        return {
          ...currentPanels,

          [panelId]: {
            ...currentPanel,

            zIndex: highestZIndex + 1,
          },
        };
      });
    },
    []
  );

  const resetPanelLayout = useCallback(() => {
    const defaultState = normalizePanelState(
      DEFAULT_PANEL_STATE
    );

    setPanels(defaultState);

    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(
          PANEL_STORAGE_KEY
        );
      } catch (error) {
        console.warn(
          "NextPrint Panel Manager could not clear the saved layout.",
          error
        );
      }
    }
  }, []);

  const getPanel = useCallback(
    (panelId) => {
      return panels[panelId] || null;
    },
    [panels]
  );

  const getPanelsByPosition = useCallback(
    (position) => {
      return Object.values(panels)
        .filter(
          (panel) =>
            panel.position === position &&
            panel.visible
        )
        .sort(
          (firstPanel, secondPanel) =>
            firstPanel.order -
            secondPanel.order
        );
    },
    [panels]
  );

  const value = useMemo(
    () => ({
      panels,

      registerPanel,
      unregisterPanel,
      updatePanel,

      getPanel,
      getPanelsByPosition,

      showPanel,
      hidePanel,
      togglePanelVisibility,

      collapsePanel,
      expandPanel,
      togglePanelCollapse,

      resizePanel,
      resizePanelHeight,
      resizeFloatingPanel,

      movePanel,
      floatPanel,
      dockPanel,
      moveFloatingPanel,
      bringPanelToFront,

      resetPanelLayout,
    }),
    [
      panels,
      registerPanel,
      unregisterPanel,
      updatePanel,
      getPanel,
      getPanelsByPosition,
      showPanel,
      hidePanel,
      togglePanelVisibility,
      collapsePanel,
      expandPanel,
      togglePanelCollapse,
      resizePanel,
      resizePanelHeight,
      resizeFloatingPanel,
      movePanel,
      floatPanel,
      dockPanel,
      moveFloatingPanel,
      bringPanelToFront,
      resetPanelLayout,
    ]
  );

  return (
    <PanelManagerContext.Provider value={value}>
      {children}
    </PanelManagerContext.Provider>
  );
}

export function usePanelManager() {
  const context = useContext(
    PanelManagerContext
  );

  if (!context) {
    throw new Error(
      "usePanelManager must be used inside PanelManagerProvider."
    );
  }

  return context;
}

export default PanelManagerProvider;