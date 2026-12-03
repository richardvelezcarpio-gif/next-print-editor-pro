const SIDEBAR_ITEMS = [
  "Templates",
  "Uploads",
  "Text",
  "Elements",
  "Layers",
  "Pages",
  "AI",
  "Mockups",
];

export default function Sidebar({ activePanel, onPanelChange }) {
  return (
    <aside className="editor-sidebar" aria-label="Editor tools">
      {SIDEBAR_ITEMS.map((item) => {
        const panelId = item.toLowerCase();
        const isActive = activePanel === panelId;

        return (
          <button
            key={item}
            type="button"
            className={`sidebar-item ${isActive ? "active" : ""}`}
            aria-pressed={isActive}
            aria-label={`Open ${item} panel`}
            onClick={() => onPanelChange(panelId)}
          >
            <span className="sidebar-icon" aria-hidden="true">
              {item.charAt(0)}
            </span>

            <small>{item}</small>
          </button>
        );
      })}
    </aside>
  );
}