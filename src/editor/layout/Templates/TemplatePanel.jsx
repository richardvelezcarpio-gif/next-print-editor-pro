export default function TemplatePanel() {
  const templates = [
    {
      id: "grand-opening",
      title: "Grand Opening",
      category: "Banner Template",
      theme: "blue",
    },
    {
      id: "fifty-off",
      title: "50% OFF",
      category: "Flyer Template",
      theme: "white",
    },
    {
      id: "burger",
      title: "Burger",
      category: "Restaurant Flyer",
      theme: "red",
    },
    {
      id: "back-to-school",
      title: "Back To School",
      category: "Poster Template",
      theme: "cyan",
    },
  ];

  const categories = [
    "All",
    "Banner",
    "Business Card",
    "Flyer",
    "Poster",
  ];

  const aiTools = [
    "AI Background",
    "AI Image Generator",
    "Remove Background",
    "AI Mockup",
    "AI Enhance",
    "AI Expand",
  ];

  return (
    <aside className="template-panel">
      <div className="panel-title template-panel-title">
        <div className="panel-title-info">
          <h2>Templates</h2>
          <span>Professional Library</span>
        </div>

        <button type="button" className="panel-link-btn">
          See all
        </button>
      </div>

      <label className="template-search" aria-label="Search templates">
        <span className="template-search-icon" aria-hidden="true">
          ⌕
        </span>

        <input
          type="search"
          placeholder="Search templates..."
          autoComplete="off"
        />
      </label>

      <div className="chips" aria-label="Template categories">
        {categories.map((category, index) => (
          <button
            key={category}
            type="button"
            className={index === 0 ? "active" : ""}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="template-grid">
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            className={`template-card ${template.theme}`}
          >
            <span className="template-preview-card" aria-hidden="true">
              <span className="template-preview-line wide" />
              <span className="template-preview-line medium" />
              <span className="template-preview-shape" />
            </span>

            <span className="template-card-content">
              <strong>{template.title}</strong>
              <span>{template.category}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="panel-section-title">
        <div>
          <h3>AI Tools</h3>
          <span>Powered by NextPrint AI</span>
        </div>
      </div>

      <div className="ai-grid">
        {aiTools.map((tool) => (
          <button key={tool} type="button">
            {tool}
          </button>
        ))}
      </div>
    </aside>
  );
}