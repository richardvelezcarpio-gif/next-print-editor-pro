import {
  LayoutTemplate,
  Layers,
  Upload,
  Image,
  Sparkles,
  Palette,
  Type,
  Shapes,
  QrCode,
  Box,
} from "lucide-react";

const items = [
  ["templates", "Templates", LayoutTemplate],
  ["designs", "My Designs", Layers],
  ["uploads", "Uploads", Upload],
  ["photos", "Photos", Image],
  ["ai", "AI Images", Sparkles],
  ["background", "Background", Palette],
  ["text", "Text", Type],
  ["elements", "Elements", Shapes],
  ["qr", "QR Code", QrCode],
  ["mockups", "Mockups", Box],
  ["layers", "Layers", Layers],
];

export default function LeftSidebar() {
  return (
    <aside className="left-sidebar">
      {items.map(([id, label, Icon]) => (
        <button key={id} className="side-btn">
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}
    </aside>
  );
}