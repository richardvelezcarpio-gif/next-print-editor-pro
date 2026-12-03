import { Icon } from "../../../ui/icons/EditorIcons";

const mainTools = [
  { id: "select", label: "Select", icon: Icon.Select, active: true },
  { id: "text", label: "Text", icon: Icon.Text },
  { id: "image", label: "Image", icon: Icon.Image },
  { id: "shape", label: "Shape", icon: Icon.Shape },
  { id: "upload", label: "Upload", icon: Icon.Upload },
];

const actionTools = [
  { id: "undo", label: "Undo", icon: Icon.Undo },
  { id: "redo", label: "Redo", icon: Icon.Redo },
  { id: "zoom", label: "Zoom", icon: Icon.ZoomIn },
];

export default function Toolbar() {
  return (
    <aside className="np-toolbar">
      <div className="np-toolbar-inner">
        <div className="np-toolbar-section">
          {mainTools.map((tool) => {
            const ToolIcon = tool.icon;

            return (
              <button
                key={tool.id}
                className={`np-tool-btn ${tool.active ? "is-active" : ""}`}
                aria-label={tool.label}
                title={tool.label}
              >
                <ToolIcon className="np-tool-icon" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        <div className="np-toolbar-divider" />

        <div className="np-toolbar-section">
          {actionTools.map((tool) => {
            const ToolIcon = tool.icon;

            return (
              <button
                key={tool.id}
                className="np-tool-btn"
                aria-label={tool.label}
                title={tool.label}
              >
                <ToolIcon className="np-tool-icon" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}