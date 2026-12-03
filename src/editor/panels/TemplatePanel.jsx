export default function TemplatePanel() {
  return (
    <aside className="template-panel">
      <div className="panel-title">
        <div className="panel-title-info">
          <h2>Templates</h2>
          <span>Professional Library</span>
        </div>

        <button className="panel-link-btn">
          See all
        </button>
      </div>

      <div className="template-search">
        <input
          type="text"
          placeholder="Search templates..."
        />
      </div>

      <div className="chips">
        <button className="active">All</button>
        <button>Banner</button>
        <button>Business Card</button>
        <button>Flyer</button>
        <button>Poster</button>
      </div>

      <div className="template-grid">
        <div className="template-card blue">
          <div className="template-preview-card" />
          <strong>Grand Opening</strong>
          <span>Banner Template</span>
        </div>

        <div className="template-card white">
          <div className="template-preview-card" />
          <strong>50% OFF</strong>
          <span>Flyer Template</span>
        </div>

        <div className="template-card red">
          <div className="template-preview-card" />
          <strong>Burger</strong>
          <span>Restaurant Flyer</span>
        </div>

        <div className="template-card cyan">
          <div className="template-preview-card" />
          <strong>Back To School</strong>
          <span>Poster Template</span>
        </div>
      </div>

      <div className="panel-section-title">
        <h3>AI Tools</h3>
        <span>Powered by NextPrint AI</span>
      </div>

      <div className="ai-grid">
        <button>AI Background</button>
        <button>AI Image Generator</button>
        <button>Remove Background</button>
        <button>AI Mockup</button>
        <button>AI Enhance</button>
        <button>AI Expand</button>
      </div>
    </aside>
  );
}