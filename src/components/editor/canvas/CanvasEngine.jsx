import { useEffect, useRef } from "react";
import { CanvasManager } from "../../../editor/managers/CanvasManager.js";
import { useEditorStore } from "../../../store/editorStore.js";
import { EditorEngine } from "../../../editor/engine/EditorEngine.js";

export default function CanvasEngine() {
  const canvasRef = useRef(null);

  const setCanvas = useEditorStore((s) => s.setCanvas);
  const setSelectedObject = useEditorStore((s) => s.setSelectedObject);
  const refreshObjects = useEditorStore((s) => s.refreshObjects);

  useEffect(() => {
    const canvasManager = new CanvasManager(canvasRef.current, {
      width: 900,
      height: 520,
      backgroundColor: "#ffffff",
    });

    const canvas = canvasManager.getCanvas();

    setCanvas(canvas);

    const engine = new EditorEngine(canvas);
    canvas.editorEngine = engine;

    canvasManager.createDefaultDesign();
    refreshObjects();

    canvas.on("selection:created", (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on("selection:updated", (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on("selection:cleared", () => {
      setSelectedObject(null);
    });

    canvas.on("object:added", refreshObjects);
    canvas.on("object:removed", refreshObjects);
    canvas.on("object:modified", refreshObjects);

    const handleKeyDown = (e) => {
      const activeObject = canvas.getActiveObject();

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        canvas.editorEngine?.history?.undo();
        return;
      }

      if (
        ((e.ctrlKey || e.metaKey) &&
          e.shiftKey &&
          e.key.toLowerCase() === "z") ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y")
      ) {
        e.preventDefault();
        canvas.editorEngine?.history?.redo();
        return;
      }

      if (!activeObject) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        canvas.remove(activeObject);
        canvas.discardActiveObject();
        canvas.requestRenderAll();
        refreshObjects();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();

        activeObject.clone().then((cloned) => {
          cloned.set({
            left: activeObject.left + 30,
            top: activeObject.top + 30,
            name: `${activeObject.name || "Object"} Copy`,
          });

          canvas.add(cloned);
          canvas.setActiveObject(cloned);
          canvas.requestRenderAll();
          refreshObjects();
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      engine.destroy();
      canvasManager.destroy();
    };
  }, []);

  return (
    <div className="canvas-engine-wrap">
      <canvas ref={canvasRef} />
    </div>
  );
}