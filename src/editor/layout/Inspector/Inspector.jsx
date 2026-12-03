import { useEffect, useMemo, useState } from "react";
import PanelHeader from "../PanelHeader";
import PanelResizeHandle from "../PanelResizeHandle";
import { useEditorStore } from "../../../store/editorStore";
import {
  PANEL_POSITIONS,
  usePanelManager,
} from "../PanelManager";

const INSPECTOR_PANEL_ID = "inspector";

const FONT_OPTIONS = [
  { label: "Inter", value: "Inter" },
  { label: "Montserrat", value: "Montserrat" },
  { label: "Poppins", value: "Poppins" },
  { label: "Playfair Display", value: "Playfair Display" },
  { label: "Arial", value: "Arial" },
];

const isTextObject = (object) =>
  Boolean(object && String(object.type || "").toLowerCase().includes("text"));

const applyTextTransform = (text, transform) => {
  if (transform === "uppercase") return text.toUpperCase();
  if (transform === "lowercase") return text.toLowerCase();
  if (transform === "capitalize") {
    return text.replace(/\b\p{L}/gu, (character) => character.toUpperCase());
  }

  return text;
};

export default function Inspector() {
  const canvas = useEditorStore((state) => state.canvas);
  const selectedObject = useEditorStore((state) => state.selectedObject);
  const refreshObjects = useEditorStore((state) => state.refreshObjects);
  const [revision, setRevision] = useState(0);
  const {
    registerPanel,
    getPanel,
    resizePanel,
    togglePanelCollapse,
  } = usePanelManager();

  const selectedText = useMemo(
    () => (isTextObject(selectedObject) ? selectedObject : null),
    [selectedObject, revision]
  );

  useEffect(() => {
    if (!document.fonts) return;

    FONT_OPTIONS.forEach(({ value }) => {
      document.fonts.load(`16px "${value}"`).catch(() => {});
    });
  }, []);

  useEffect(() => {
    registerPanel({
      id: INSPECTOR_PANEL_ID,
      title: "Inspector",
      position: PANEL_POSITIONS.RIGHT,
      visible: true,
      collapsed: false,
      width: 320,
      minWidth: 260,
      maxWidth: 460,
      order: 1,
    });
  }, [registerPanel]);

  const panel = getPanel(INSPECTOR_PANEL_ID);

  if (!panel || !panel.visible) {
    return null;
  }

  const handleToggleCollapse = () => {
    togglePanelCollapse(INSPECTOR_PANEL_ID);
  };

  const handlePanelMenu = () => {
    /*
     * El menú profesional del panel se conectará
     * en el siguiente módulo.
     */
  };

  const handleResize = (panelId, width) => {
    resizePanel(panelId, width);
  };

  const applyTextProperties = (properties) => {
    if (!canvas || !selectedText) return;

    selectedText.set(properties);
    selectedText.setCoords?.();
    canvas.requestRenderAll();
    canvas.fire("object:modified", { target: selectedText });
    refreshObjects();
    setRevision((current) => current + 1);
  };

  const updateTextTransform = (textTransform) => {
    if (!selectedText) return;

    const originalText = selectedText.originalText ?? selectedText.text ?? "";

    applyTextProperties({
      originalText,
      text: applyTextTransform(originalText, textTransform),
      textTransform,
    });
  };

  return (
    <aside
      className={`inspector-panel managed-panel ${
        panel.collapsed ? "is-collapsed" : ""
      }`}
      style={{
        position: "relative",
        width: panel.width,
        minWidth: panel.width,
        maxWidth: panel.width,
      }}
      data-panel-id={INSPECTOR_PANEL_ID}
      aria-label="Inspector panel"
    >
      <PanelResizeHandle
        panelId={INSPECTOR_PANEL_ID}
        position={PANEL_POSITIONS.RIGHT}
        width={panel.width}
        minWidth={panel.minWidth}
        maxWidth={panel.maxWidth}
        onResize={handleResize}
        onResizeEnd={handleResize}
      />

      <PanelHeader
        title="Inspector"
        subtitle="Object Properties"
        icon="I"
        collapsed={panel.collapsed}
        onToggleCollapse={handleToggleCollapse}
        onMenu={handlePanelMenu}
      />

      {!panel.collapsed && (
        <div className="managed-panel-content">
          {!selectedText ? (
            <div className="inspector-empty-state">
              Select a text object to edit its typography.
            </div>
          ) : (
            <div className="inspector-section inspector-text-section">
              <h3>Text</h3>

              <label htmlFor="inspector-font-family">Font family</label>
              <select
                id="inspector-font-family"
                value={selectedText.fontFamily || "Inter"}
                onChange={(event) =>
                  applyTextProperties({ fontFamily: event.target.value })
                }
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>

              <div className="inspector-field-grid">
                <div>
                  <label htmlFor="inspector-font-size">Size</label>
                  <input
                    id="inspector-font-size"
                    min="1"
                    type="number"
                    value={Math.round(selectedText.fontSize || 16)}
                    onChange={(event) =>
                      applyTextProperties({
                        fontSize: Math.max(1, Number(event.target.value) || 1),
                      })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="inspector-color">Color</label>
                  <input
                    id="inspector-color"
                    type="color"
                    value={selectedText.fill || "#000000"}
                    onChange={(event) =>
                      applyTextProperties({ fill: event.target.value })
                    }
                  />
                </div>
              </div>

              <label>Style</label>
              <div className="inspector-button-row">
                <button
                  type="button"
                  className={selectedText.fontWeight === "bold" ? "is-active" : ""}
                  onClick={() =>
                    applyTextProperties({
                      fontWeight:
                        selectedText.fontWeight === "bold" ? "normal" : "bold",
                    })
                  }
                >
                  Bold
                </button>
                <button
                  type="button"
                  className={selectedText.fontStyle === "italic" ? "is-active" : ""}
                  onClick={() =>
                    applyTextProperties({
                      fontStyle:
                        selectedText.fontStyle === "italic" ? "normal" : "italic",
                    })
                  }
                >
                  Italic
                </button>
              </div>

              <label>Alignment</label>
              <div className="inspector-button-row inspector-button-row--four">
                {["left", "center", "right", "justify"].map((textAlign) => (
                  <button
                    type="button"
                    key={textAlign}
                    className={selectedText.textAlign === textAlign ? "is-active" : ""}
                    onClick={() => applyTextProperties({ textAlign })}
                  >
                    {textAlign}
                  </button>
                ))}
              </div>

              <div className="inspector-field-grid">
                <div>
                  <label htmlFor="inspector-letter-spacing">Letter spacing</label>
                  <input
                    id="inspector-letter-spacing"
                    step="0.1"
                    type="number"
                    value={Number(
                      (((selectedText.charSpacing || 0) / 1000) *
                        (selectedText.fontSize || 16)).toFixed(1)
                    )}
                    onChange={(event) =>
                      applyTextProperties({
                        charSpacing:
                          ((Number(event.target.value) || 0) /
                            (selectedText.fontSize || 16)) *
                          1000,
                      })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="inspector-line-height">Line height</label>
                  <input
                    id="inspector-line-height"
                    min="0.5"
                    step="0.1"
                    type="number"
                    value={Number((selectedText.lineHeight || 1.16).toFixed(1))}
                    onChange={(event) =>
                      applyTextProperties({
                        lineHeight: Math.max(0.5, Number(event.target.value) || 0.5),
                      })
                    }
                  />
                </div>
              </div>

              <label htmlFor="inspector-opacity">
                Opacity {Math.round((selectedText.opacity ?? 1) * 100)}%
              </label>
              <input
                id="inspector-opacity"
                max="1"
                min="0"
                step="0.01"
                type="range"
                value={selectedText.opacity ?? 1}
                onChange={(event) =>
                  applyTextProperties({ opacity: Number(event.target.value) })
                }
              />

              <label htmlFor="inspector-text-transform">Text transform</label>
              <select
                id="inspector-text-transform"
                value={selectedText.textTransform || "none"}
                onChange={(event) => updateTextTransform(event.target.value)}
              >
                <option value="none">None</option>
                <option value="uppercase">Uppercase</option>
                <option value="lowercase">Lowercase</option>
                <option value="capitalize">Capitalize</option>
              </select>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
