export const PANEL_STORAGE_KEY =
  "nextprint-editor-panel-layout";

export const PANEL_POSITIONS = {
  LEFT: "left",
  RIGHT: "right",
  BOTTOM: "bottom",
  FLOATING: "floating",
};

export const PANEL_DEFAULTS = {
  width: 280,
  minWidth: 220,
  maxWidth: 460,

  height: 240,
  minHeight: 120,
  maxHeight: 520,

  x: 80,
  y: 80,

  order: 1,
  zIndex: 100,

  visible: true,
  collapsed: false,
};

export const PANEL_Z_INDEX_BASE = 100;

export const PANEL_Z_INDEX_MAX = 9999;