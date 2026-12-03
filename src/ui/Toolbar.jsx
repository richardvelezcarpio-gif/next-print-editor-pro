import { Icon } from "../../../components/editor/ui/icons/EditorIcons";

const tools = [
  { id: "select", label: "Select", icon: Icon.Select, active: true },
  { id: "text", label: "Text", icon: Icon.Text },
  { id: "image", label: "Image", icon: Icon.Image },
  { id: "shape", label: "Shape", icon: Icon.Shape },
  { id: "upload", label: "Upload", icon: Icon.Upload },
];

export default function Toolbar() {
  return (
    <aside className="np-toolbar">
      <div className="np-toolbar-section">
        {tools.map((tool) => {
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
        <button className="np-tool-btn" aria-label="Undo" title="Undo">
          <Icon.Undo className="np-tool-icon" />
          <span>Undo</span>
        </button>

        <button className="np-tool-btn" aria-label="Redo" title="Redo">
          <Icon.Redo className="np-tool-icon" />
          <span>Redo</span>
        </button>

        <button className="np-tool-btn" aria-label="Zoom" title="Zoom">
          <Icon.ZoomIn className="np-tool-icon" />
          <span>Zoom</span>
        </button>
      </div>
    </aside>
  );
}