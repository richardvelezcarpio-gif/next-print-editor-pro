import { memo } from "react";

import {
  PANEL_POSITIONS,
  usePanelManager,
} from "../PanelManager";

import FloatingPanel from "./FloatingPanel";

export default memo(function FloatingPanels({
  renderPanel,
}) {
  const { getPanelsByPosition } =
    usePanelManager();

  const floatingPanels =
    getPanelsByPosition(
      PANEL_POSITIONS.FLOATING
    );

  if (floatingPanels.length === 0) {
    return null;
  }

  return (
    <>
      {floatingPanels.map((panel) => (
        <FloatingPanel
          key={panel.id}
          panel={panel}
        >
          {renderPanel(panel.id)}
        </FloatingPanel>
      ))}
    </>
  );
});