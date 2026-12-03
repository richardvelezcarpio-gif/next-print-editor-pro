import { useState } from "react";
import "../styles/editor.css";

import Header from "../editor/layout/Header/Header";
import Toolbar from "../editor/layout/Toolbar/Toolbar";
import Sidebar from "../editor/layout/Sidebar/Sidebar";
import TemplatePanel from "../editor/layout/Templates/TemplatePanel";
import CanvasWorkspace from "../editor/layout/Canvas/CanvasWorkspace";
import Inspector from "../editor/layout/Inspector/Inspector";
import StatusBar from "../editor/layout/StatusBar/StatusBar";

import PanelManagerProvider, {
  PANEL_POSITIONS,
  usePanelManager,
} from "../editor/layout/PanelManager";

import {
  FloatingPanels,
  FloatingProvider,
} from "../editor/layout/Floating";

const PANEL_CONTENT = {
  uploads: {
    title: "Uploads",
    subtitle: "Upload your images and files",
    description:
      "Upload tools will be connected in the next module. Supported files will include PNG, JPG, SVG and PDF.",
  },

  text: {
    title: "Text",
    subtitle: "Add and customize typography",
    description:
      "The Text Engine will include headings, subheadings, paragraphs, fonts, sizes and professional text controls.",
  },

  elements: {
    title: "Elements",
    subtitle: "Shapes, lines and design assets",
    description:
      "The Elements Engine will provide rectangles, circles, lines, arrows, icons and print-ready graphic elements.",
  },

  layers: {
    title: "Layers",
    subtitle: "Manage document objects",
    description:
      "The Layers panel will allow selecting, hiding, locking, duplicating and reordering canvas objects.",
  },

  pages: {
    title: "Pages",
    subtitle: "Manage document pages",
    description:
      "Page management will support adding, duplicating, renaming, reordering and deleting pages.",
  },

  ai: {
    title: "AI",
    subtitle: "AI-assisted creative tools",
    description:
      "AI tools will be connected later without affecting the current editor architecture.",
  },

  mockups: {
    title: "Mockups",
    subtitle: "Preview designs on real products",
    description:
      "Mockup tools will display designs on banners, cards, apparel, signs and other print products.",
  },
};

function ComingSoonPanel({ panel }) {
  const content =
    PANEL_CONTENT[panel] || PANEL_CONTENT.uploads;

  return (
    <aside className="templates-panel tool-panel-placeholder">
      <div className="panel-title">
        <h2>{content.title}</h2>
        <span>{content.subtitle}</span>
      </div>

      <div className="tool-panel-placeholder-card">
        <div
          className="tool-panel-placeholder-icon"
          aria-hidden="true"
        >
          {content.title.charAt(0)}
        </div>

        <h3>{content.title} Panel</h3>

        <p>{content.description}</p>

        <span className="tool-panel-status">
          Ready for next module
        </span>
      </div>
    </aside>
  );
}

function renderManagedPanel(panelId) {
  if (panelId === "templates") {
    return <TemplatePanel />;
  }

  if (panelId === "inspector") {
    return <Inspector />;
  }

  return <ComingSoonPanel panel={panelId} />;
}

function BottomDockRenderer() {
  const {
    getPanelsByPosition,
    resizePanelHeight,
    floatPanel,
  } = usePanelManager();

  const bottomPanels = getPanelsByPosition(
    PANEL_POSITIONS.BOTTOM
  );

  const [activeDockPanel, setActiveDockPanel] =
    useState(null);

  if (bottomPanels.length === 0) {
    return null;
  }

  const activePanelId =
    bottomPanels.some(
      (panel) => panel.id === activeDockPanel
    )
      ? activeDockPanel
      : bottomPanels[0].id;

  const activePanel = bottomPanels.find(
    (panel) => panel.id === activePanelId
  );

  const dockHeight =
    Number.isFinite(activePanel?.height)
      ? activePanel.height
      : 240;

  const startResize = (event) => {
    if (!activePanel) {
      return;
    }

    event.preventDefault();

    const startY = event.clientY;
    const startHeight = dockHeight;

    function handleMove(moveEvent) {
      const nextHeight =
        startHeight -
        (moveEvent.clientY - startY);

      resizePanelHeight(
        activePanel.id,
        nextHeight
      );
    }

    function handleUp() {
      window.removeEventListener(
        "mousemove",
        handleMove
      );

      window.removeEventListener(
        "mouseup",
        handleUp
      );

      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }

    document.body.style.cursor = "ns-resize";
    document.body.style.userSelect = "none";

    window.addEventListener(
      "mousemove",
      handleMove
    );

    window.addEventListener(
      "mouseup",
      handleUp
    );
  };

  return (
    <section
      className="professional-bottom-dock"
      style={{
        height: `${dockHeight}px`,
      }}
      aria-label="Bottom dock"
    >
      <div
        className="professional-bottom-dock-resizer"
        onMouseDown={startResize}
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize bottom dock"
      />

      <div className="professional-bottom-dock-tabs">
        {bottomPanels.map((panel) => {
          const isActive =
            panel.id === activePanelId;

          return (
            <div
              key={panel.id}
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                className={[
                  "professional-bottom-dock-tab",
                  isActive ? "is-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() =>
                  setActiveDockPanel(panel.id)
                }
                aria-pressed={isActive}
              >
                {panel.title}
              </button>

              <button
                type="button"
                onClick={() =>
                  floatPanel(panel.id)
                }
                title={`Float ${panel.title} panel`}
                aria-label={`Float ${panel.title} panel`}
                style={{
                  width: "28px",
                  height: "26px",
                  marginLeft: "-4px",
                  marginRight: "6px",
                  padding: 0,
                  border:
                    "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "6px",
                  color: "#aebde3",
                  background:
                    "rgba(255, 255, 255, 0.04)",
                  cursor: "pointer",
                }}
              >
                ↗
              </button>
            </div>
          );
        })}
      </div>

      <div className="professional-bottom-dock-content">
        {activePanel && (
          <div
            className="professional-bottom-dock-panel"
            data-panel-id={activePanel.id}
          >
            {renderManagedPanel(activePanel.id)}
          </div>
        )}
      </div>
    </section>
  );
}

function EditorWorkspace() {
  const [activePanel, setActivePanel] =
    useState("templates");

  const { getPanel } = usePanelManager();

  const templatesPanel =
    getPanel("templates");

  const inspectorPanel =
    getPanel("inspector");

  const templatesInBottomDock =
    templatesPanel?.position ===
    PANEL_POSITIONS.BOTTOM;

  const inspectorInBottomDock =
    inspectorPanel?.position ===
    PANEL_POSITIONS.BOTTOM;

  const templatesFloating =
    templatesPanel?.position ===
    PANEL_POSITIONS.FLOATING;

  const inspectorFloating =
    inspectorPanel?.position ===
    PANEL_POSITIONS.FLOATING;

  const templatesVisible =
    templatesPanel?.visible !== false &&
    !templatesInBottomDock &&
    !templatesFloating;

  const inspectorVisible =
    inspectorPanel?.visible !== false &&
    !inspectorInBottomDock &&
    !inspectorFloating;

  return (
    <div className="editor-shell">
      <Header />
      <Toolbar />

      <div
        className="editor-docking-workspace"
        style={{
          position: "relative",
        }}
      >
        <main
          className={[
            "editor-main",
            !templatesVisible
              ? "without-left-panel"
              : "",
            !inspectorVisible
              ? "without-right-panel"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <Sidebar
            activePanel={activePanel}
            onPanelChange={setActivePanel}
          />

          {templatesVisible &&
            (activePanel === "templates" ? (
              <TemplatePanel />
            ) : (
              <ComingSoonPanel
                panel={activePanel}
              />
            ))}

          <CanvasWorkspace />

          {inspectorVisible && (
            <Inspector />
          )}
        </main>

        <BottomDockRenderer />

        <FloatingPanels
          renderPanel={renderManagedPanel}
        />
      </div>

      <StatusBar />
    </div>
  );
}

export default function EditorLayoutV2() {
  return (
    <PanelManagerProvider>
      <FloatingProvider>
        <EditorWorkspace />
      </FloatingProvider>
    </PanelManagerProvider>
  );
}