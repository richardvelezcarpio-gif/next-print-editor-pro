import { useCallback, useMemo, useState } from "react";
import FloatingContext from "./FloatingContext";

const DEFAULT_FLOATING_STATE = {
  panels: {},
  activePanelId: null,
  draggingPanelId: null,
  dockTarget: null,
  previewTarget: null,
  groups: {},
};

export default function FloatingProvider({ children }) {
  const [floatingState, setFloatingState] = useState(
    DEFAULT_FLOATING_STATE
  );

  const registerPanel = useCallback((panel) => {
    if (!panel?.id) return;

    setFloatingState((currentState) => {
      if (currentState.panels[panel.id]) {
        return currentState;
      }

      return {
        ...currentState,
        panels: {
          ...currentState.panels,
          [panel.id]: {
            id: panel.id,
            title: panel.title ?? "Panel",
            position: panel.position ?? "floating",
            x: panel.x ?? 120,
            y: panel.y ?? 120,
            width: panel.width ?? 320,
            height: panel.height ?? 420,
            minWidth: panel.minWidth ?? 220,
            minHeight: panel.minHeight ?? 160,
            maxWidth: panel.maxWidth ?? 720,
            maxHeight: panel.maxHeight ?? 900,
            visible: panel.visible ?? true,
            collapsed: panel.collapsed ?? false,
            groupId: panel.groupId ?? null,
            order: panel.order ?? 0,
            zIndex: panel.zIndex ?? 100,
          },
        },
      };
    });
  }, []);

  const unregisterPanel = useCallback((panelId) => {
    setFloatingState((currentState) => {
      if (!currentState.panels[panelId]) {
        return currentState;
      }

      const nextPanels = { ...currentState.panels };
      delete nextPanels[panelId];

      return {
        ...currentState,
        panels: nextPanels,
        activePanelId:
          currentState.activePanelId === panelId
            ? null
            : currentState.activePanelId,
        draggingPanelId:
          currentState.draggingPanelId === panelId
            ? null
            : currentState.draggingPanelId,
      };
    });
  }, []);

  const updatePanel = useCallback((panelId, updates) => {
    setFloatingState((currentState) => {
      const panel = currentState.panels[panelId];

      if (!panel) {
        return currentState;
      }

      return {
        ...currentState,
        panels: {
          ...currentState.panels,
          [panelId]: {
            ...panel,
            ...updates,
          },
        },
      };
    });
  }, []);

  const activatePanel = useCallback((panelId) => {
    setFloatingState((currentState) => {
      const panel = currentState.panels[panelId];

      if (!panel) {
        return currentState;
      }

      const highestZIndex = Math.max(
        100,
        ...Object.values(currentState.panels).map(
          (currentPanel) => currentPanel.zIndex ?? 100
        )
      );

      return {
        ...currentState,
        activePanelId: panelId,
        panels: {
          ...currentState.panels,
          [panelId]: {
            ...panel,
            zIndex: highestZIndex + 1,
          },
        },
      };
    });
  }, []);

  const startDragging = useCallback((panelId) => {
    setFloatingState((currentState) => ({
      ...currentState,
      draggingPanelId: panelId,
      activePanelId: panelId,
    }));
  }, []);

  const stopDragging = useCallback(() => {
    setFloatingState((currentState) => ({
      ...currentState,
      draggingPanelId: null,
      dockTarget: null,
      previewTarget: null,
    }));
  }, []);

  const setDockTarget = useCallback((dockTarget) => {
    setFloatingState((currentState) => ({
      ...currentState,
      dockTarget,
    }));
  }, []);

  const setPreviewTarget = useCallback((previewTarget) => {
    setFloatingState((currentState) => ({
      ...currentState,
      previewTarget,
    }));
  }, []);

  const dockPanel = useCallback((panelId, position) => {
    setFloatingState((currentState) => {
      const panel = currentState.panels[panelId];

      if (!panel) {
        return currentState;
      }

      return {
        ...currentState,
        draggingPanelId: null,
        dockTarget: null,
        previewTarget: null,
        panels: {
          ...currentState.panels,
          [panelId]: {
            ...panel,
            position,
          },
        },
      };
    });
  }, []);

  const floatPanel = useCallback((panelId, coordinates = {}) => {
    setFloatingState((currentState) => {
      const panel = currentState.panels[panelId];

      if (!panel) {
        return currentState;
      }

      return {
        ...currentState,
        panels: {
          ...currentState.panels,
          [panelId]: {
            ...panel,
            position: "floating",
            x: coordinates.x ?? panel.x,
            y: coordinates.y ?? panel.y,
          },
        },
      };
    });
  }, []);

  const createGroup = useCallback((groupId, panelIds = []) => {
    if (!groupId) return;

    setFloatingState((currentState) => ({
      ...currentState,
      groups: {
        ...currentState.groups,
        [groupId]: {
          id: groupId,
          panelIds,
          activePanelId: panelIds[0] ?? null,
        },
      },
      panels: Object.fromEntries(
        Object.entries(currentState.panels).map(([panelId, panel]) => [
          panelId,
          panelIds.includes(panelId)
            ? {
                ...panel,
                groupId,
              }
            : panel,
        ])
      ),
    }));
  }, []);

  const removeGroup = useCallback((groupId) => {
    setFloatingState((currentState) => {
      if (!currentState.groups[groupId]) {
        return currentState;
      }

      const nextGroups = { ...currentState.groups };
      delete nextGroups[groupId];

      return {
        ...currentState,
        groups: nextGroups,
        panels: Object.fromEntries(
          Object.entries(currentState.panels).map(([panelId, panel]) => [
            panelId,
            panel.groupId === groupId
              ? {
                  ...panel,
                  groupId: null,
                }
              : panel,
          ])
        ),
      };
    });
  }, []);

  const resetFloatingLayout = useCallback(() => {
    setFloatingState(DEFAULT_FLOATING_STATE);
  }, []);

  const value = useMemo(
    () => ({
      ...floatingState,
      registerPanel,
      unregisterPanel,
      updatePanel,
      activatePanel,
      startDragging,
      stopDragging,
      setDockTarget,
      setPreviewTarget,
      dockPanel,
      floatPanel,
      createGroup,
      removeGroup,
      resetFloatingLayout,
    }),
    [
      floatingState,
      registerPanel,
      unregisterPanel,
      updatePanel,
      activatePanel,
      startDragging,
      stopDragging,
      setDockTarget,
      setPreviewTarget,
      dockPanel,
      floatPanel,
      createGroup,
      removeGroup,
      resetFloatingLayout,
    ]
  );

  return (
    <FloatingContext.Provider value={value}>
      {children}
    </FloatingContext.Provider>
  );
}