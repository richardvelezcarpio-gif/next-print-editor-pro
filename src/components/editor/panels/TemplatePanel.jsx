export default function TemplatePanel() {
  return (
    <aside className="template-panel">
      <div className="panel-title">
        <h2>Templates</h2>
        <button>See all</button>
      </div>

      <input placeholder="Search templates..." />

      <div className="chips">
        <button>All</button>
        <button>Banner</button>
        <button>Business Card</button>
        <button>Flyer</button>
        <button>Poster</button>
      </div>

      <div className="template-grid">
        <div className="template-card blue">Grand Opening</div>
        <div className="template-card white">50% OFF</div>
        <div className="template-card red">Burger</div>
        <div className="template-card cyan">Back to School</div>
      </div>

      <h3>AI Tools</h3>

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