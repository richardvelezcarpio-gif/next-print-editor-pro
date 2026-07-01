import {
  MousePointer2,
  Hand,
  Type,
  Image,
  Shapes,
  PenLine,
  Star,
  QrCode,
  Frame,
  MoreHorizontal,
} from "lucide-react";
import { useEditorStore } from "../../../store/editorStore";

const tools = [
  ["select", "Select", MousePointer2],
  ["hand", "Hand", Hand],
  ["text", "Text", Type],
  ["image", "Image", Image],
  ["shape", "Shape", Shapes],
  ["line", "Line", PenLine],
  ["icon", "Icon", Star],
  ["qr", "QR Code", QrCode],
  ["frame", "Frame", Frame],
  ["more", "More", MoreHorizontal],
];

export default function TopToolbar() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  return (
    <div className="top-toolbar">
      {tools.map(([id, label, Icon]) => (
        <button
          key={id}
          onClick={() => setActiveTool(id)}
          className={activeTool === id ? "active" : ""}
        >
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}