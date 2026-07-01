import { Minus, Plus } from "lucide-react";
import { useEditorStore } from "../../../store/editorStore";

export default function FooterBar() {
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);

  return (
    <footer className="footer-bar">
      <label><input type="checkbox" defaultChecked /> Rulers</label>
      <label><input type="checkbox" defaultChecked /> Guides</label>
      <label><input type="checkbox" /> Grid</label>
      <label><input type="checkbox" defaultChecked /> Snap</label>

      <div className="legend">
        <span className="bleed-dot"></span> Bleed
        <span className="trim-dot"></span> Trim
        <span className="safe-dot"></span> Safe Zone
      </div>

      <div className="zoom-box">
        <button onClick={() => setZoom(Math.max(20, zoom - 5))}><Minus size={14} /></button>
        <span>{zoom}%</span>
        <button onClick={() => setZoom(Math.min(200, zoom + 5))}><Plus size={14} /></button>
      </div>
    </footer>
  );
}