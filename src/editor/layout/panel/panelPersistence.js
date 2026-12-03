import { PANEL_STORAGE_KEY } from "./panelConstants";
import { createDefaultPanelState } from "./panelDefaults";
import { normalizePanelState } from "./panelUtils";

export function readPanelLayout() {
  if (typeof window === "undefined") {
    return createDefaultPanelState();
  }

  try {
    const stored =
      window.localStorage.getItem(
        PANEL_STORAGE_KEY
      );

    if (!stored) {
      return createDefaultPanelState();
    }

    const parsed = JSON.parse(stored);

    return normalizePanelState(
      parsed,
      createDefaultPanelState()
    );
  } catch (error) {
    console.warn(
      "NextPrint could not restore the saved panel layout.",
      error
    );

    return createDefaultPanelState();
  }
}

export function savePanelLayout(panels) {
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
      "NextPrint could not save the panel layout.",
      error
    );
  }
}

export function clearPanelLayout() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(
      PANEL_STORAGE_KEY
    );
  } catch (error) {
    console.warn(
      "NextPrint could not clear the saved layout.",
      error
    );
  }
}