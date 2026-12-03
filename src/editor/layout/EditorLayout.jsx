import CanvasEngine from "../../components/editor/canvas/CanvasEngine";
import TopToolbar from "./TopToolbar";
import LeftSidebar from "./LeftSidebar";
import RightInspector from "./RightInspector";

export default function EditorLayout() {
  return (
    <div style={{ height: "100vh", background: "#111827", color: "white" }}>
      <TopToolbar />

      <div style={{ height: "calc(100vh - 60px)", display: "flex" }}>
        <div style={{ width: "80px", background: "#020617" }}>
          <LeftSidebar />
        </div>

        <div style={{ width: "320px", background: "#0f172a" }}>
          TEMPLATES
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CanvasEngine />
        </div>

        <div style={{ width: "320px", background: "#020617", overflowY: "auto" }}>
          <RightInspector />
        </div>
      </div>
    </div>
  );
}