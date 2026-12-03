import "./Header.css";

export default function Header() {
  return (
    <header className="np-header">

      {/* LEFT */}

      <div className="np-header-left">

        <div className="np-brand">

          <div className="np-brand-mark">
            NP
          </div>

          <div className="np-brand-info">
            <span className="np-brand-title">
              NextPrint Editor Pro
            </span>

            <span className="np-brand-version">
              Professional Print Editor
            </span>
          </div>

        </div>

        <nav className="np-header-menu">

          <button>File</button>

          <button>Edit</button>

          <button>View</button>

          <button>Insert</button>

          <button>Resize</button>

        </nav>

      </div>

      {/* CENTER */}

      <div className="np-header-center">

        <div className="np-project">

          <span className="np-project-name">
            Untitled Project
          </span>

          <span className="np-saved-status">
            ● Saved
          </span>

        </div>

        <div className="np-history">

          <button className="np-icon-btn">
            Undo
          </button>

          <button className="np-icon-btn">
            Redo
          </button>

        </div>

        <div className="np-zoom">

          <button>
            100%
          </button>

          <button>
            Fit
          </button>

        </div>

      </div>

      {/* RIGHT */}

      <div className="np-header-right">

        <button className="np-secondary-btn">
          Preview
        </button>

        <button className="np-secondary-btn">
          Export
        </button>

        <button className="np-primary-btn">
          Share
        </button>

        <div className="np-user">

          <div className="np-avatar">
            R
          </div>

        </div>

      </div>

    </header>
  );
}