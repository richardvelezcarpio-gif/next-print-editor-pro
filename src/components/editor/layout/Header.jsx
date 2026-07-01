import {
  Crown,
  Save,
  Eye,
  Share2,
  ShoppingCart,
  Code2,
  Undo2,
  Redo2,
} from "lucide-react";

export default function Header() {
  return (
    <header className="editor-header">
      <div className="brand">
        <div className="brand-mark">NP</div>
        <div>
          <h1>Next Print NY</h1>
          <p>Printing & Marketing Solutions</p>
        </div>
      </div>

      <div className="header-left">
        <button>File</button>
        <button>Resize</button>
        <button className="icon-btn"><Undo2 size={16} /></button>
        <button className="icon-btn"><Redo2 size={16} /></button>
        <span className="saved">● All changes saved</span>
      </div>

      <strong className="project-title">Custom Banner 8ft x 3ft</strong>

      <div className="header-actions">
        <button className="pro"><Crown size={16} /> PRO</button>
        <button><Save size={16} /> Save</button>
        <button><Eye size={16} /> Preview</button>
        <button className="primary">Export</button>
        <button><Share2 size={16} /> Share</button>
        <button className="icon-btn"><ShoppingCart size={16} /></button>
        <button className="icon-btn"><Code2 size={16} /></button>
      </div>
    </header>
  );
}