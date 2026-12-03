import { Icon } from "./icons/EditorIcons";

export default function Header() {
  return (
    <header className="np-header">
      <div className="np-header-left">
        <button className="np-icon-button np-mobile-menu" aria-label="Open menu">
          <Icon.Menu className="np-icon" />
        </button>

        <div className="np-brand">
          <div className="np-brand-mark">
            <Icon.Spark className="np-brand-icon" />
          </div>

          <div className="np-brand-copy">
            <strong>NextPrint Editor Pro</strong>
            <span>Premium Print Design Studio</span>
          </div>
        </div>
      </div>

      <div className="np-header-center">
        <div className="np-project-pill">
          <span className="np-status-dot" />
          Banner Design
        </div>

        <div className="np-header-meta">
          <span>CMYK Ready</span>
          <span>300 DPI</span>
          <span>Print Safe</span>
        </div>
      </div>

      <div className="np-header-actions">
        <button className="np-header-btn">
          <Icon.Save className="np-icon" />
          Save
        </button>

        <button className="np-header-btn">
          <Icon.Download className="np-icon" />
          Export
        </button>

        <button className="np-primary-btn">
          Send to Print
        </button>
      </div>
    </header>
  );
}