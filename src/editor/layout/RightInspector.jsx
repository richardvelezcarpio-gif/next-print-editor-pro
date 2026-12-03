import { useState } from "react";

const tabs = ["Design", "Position", "Effects", "Layers"];

function InspectorSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`inspector-card ${open ? "is-open" : ""}`}>
      <button className="inspector-card-header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span className="collapse-icon">{open ? "−" : "+"}</span>
      </button>

      {open && <div className="inspector-card-body">{children}</div>}
    </div>
  );
}

export default function RightInspector() {
  const [activeTab, setActiveTab] = useState("Design");

  return (
    <aside className="right-inspector">
      <div className="inspector-header">
        <div>
          <h2>Inspector</h2>
          <p>Object properties</p>
        </div>
        <span className="inspector-badge">PRO</span>
      </div>

      <div className="inspector-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="inspector-content">
        {activeTab === "Design" && (
          <>
            <InspectorSection title="Canvas">
              <label>Product Type</label>
              <select>
                <option>Banner</option>
                <option>Business Card</option>
                <option>Flyer</option>
                <option>T-Shirt</option>
                <option>Sticker</option>
              </select>

              <div className="inspector-grid">
                <div>
                  <label>Width</label>
                  <input placeholder="48 in" />
                </div>
                <div>
                  <label>Height</label>
                  <input placeholder="24 in" />
                </div>
              </div>

              <label>Background</label>
              <input type="color" defaultValue="#ffffff" />
            </InspectorSection>

            <InspectorSection title="Text Style">
              <label>Font Family</label>
              <select>
                <option>Inter</option>
                <option>Montserrat</option>
                <option>Poppins</option>
                <option>Arial</option>
              </select>

              <div className="inspector-grid">
                <div>
                  <label>Size</label>
                  <input placeholder="32 px" />
                </div>
                <div>
                  <label>Weight</label>
                  <select>
                    <option>Regular</option>
                    <option>Medium</option>
                    <option>Bold</option>
                  </select>
                </div>
              </div>

              <label>Text Color</label>
              <input type="color" defaultValue="#111827" />
            </InspectorSection>
          </>
        )}

        {activeTab === "Position" && (
          <>
            <InspectorSection title="Transform">
              <div className="inspector-grid">
                <div>
                  <label>X</label>
                  <input placeholder="0 px" />
                </div>
                <div>
                  <label>Y</label>
                  <input placeholder="0 px" />
                </div>
                <div>
                  <label>W</label>
                  <input placeholder="300 px" />
                </div>
                <div>
                  <label>H</label>
                  <input placeholder="120 px" />
                </div>
              </div>

              <label>Rotation</label>
              <input type="range" min="0" max="360" defaultValue="0" />
            </InspectorSection>

            <InspectorSection title="Alignment">
              <div className="button-grid">
                <button>Left</button>
                <button>Center</button>
                <button>Right</button>
                <button>Top</button>
                <button>Middle</button>
                <button>Bottom</button>
              </div>
            </InspectorSection>
          </>
        )}

        {activeTab === "Effects" && (
          <>
            <InspectorSection title="Appearance">
              <label>Opacity</label>
              <input type="range" min="0" max="100" defaultValue="100" />

              <label>Blur</label>
              <input type="range" min="0" max="30" defaultValue="0" />

              <label>Shadow</label>
              <select>
                <option>None</option>
                <option>Soft</option>
                <option>Medium</option>
                <option>Strong</option>
              </select>
            </InspectorSection>

            <InspectorSection title="Print Effects">
              <label>Finish</label>
              <select>
                <option>Standard</option>
                <option>Matte</option>
                <option>Glossy</option>
                <option>Laminated</option>
              </select>
            </InspectorSection>
          </>
        )}

        {activeTab === "Layers" && (
          <>
            <InspectorSection title="Layer Actions">
              <button className="full-btn">Duplicate</button>
              <button className="full-btn">Bring Forward</button>
              <button className="full-btn">Send Backward</button>
              <button className="full-btn danger">Delete</button>
            </InspectorSection>

            <InspectorSection title="Objects">
              <div className="layer-item active">Text Layer</div>
              <div className="layer-item">Logo Image</div>
              <div className="layer-item">Background</div>
            </InspectorSection>
          </>
        )}
      </div>
    </aside>
  );
}