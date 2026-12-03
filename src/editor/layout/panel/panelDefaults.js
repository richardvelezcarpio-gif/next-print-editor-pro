import {
  PANEL_DEFAULTS,
  PANEL_POSITIONS,
} from "./panelConstants";

export const DEFAULT_PANEL_STATE = {
  templates: {
    ...PANEL_DEFAULTS,

    id: "templates",
    title: "Templates",

    position: PANEL_POSITIONS.LEFT,

    width: 280,
    minWidth: 220,
    maxWidth: 420,

    order: 1,
    zIndex: 100,
  },

  inspector: {
    ...PANEL_DEFAULTS,

    id: "inspector",
    title: "Inspector",

    position: PANEL_POSITIONS.RIGHT,

    width: 320,
    minWidth: 260,
    maxWidth: 460,

    order: 1,
    zIndex: 101,
  },

  layers: {
    ...PANEL_DEFAULTS,

    id: "layers",
    title: "Layers",

    position: PANEL_POSITIONS.BOTTOM,

    height: 240,
    minHeight: 120,
    maxHeight: 520,

    order: 1,
    zIndex: 102,
  },

  pages: {
    ...PANEL_DEFAULTS,

    id: "pages",
    title: "Pages",

    position: PANEL_POSITIONS.BOTTOM,

    height: 240,
    minHeight: 120,
    maxHeight: 520,

    order: 2,
    zIndex: 103,
  },
};

export function createDefaultPanelState() {
  return Object.fromEntries(
    Object.entries(DEFAULT_PANEL_STATE).map(
      ([panelId, panel]) => [
        panelId,
        {
          ...panel,
        },
      ]
    )
  );
}