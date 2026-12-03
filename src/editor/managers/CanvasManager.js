import { Canvas, Textbox, Rect } from "fabric";

export class CanvasManager {

  constructor(canvasElement, options = {}) {
    this.canvas = new Canvas(canvasElement, {
      width: options.width || 900,
      height: options.height || 520,
      backgroundColor: options.backgroundColor || "#ffffff",
      preserveObjectStacking: true,
      selection: true,
    });
  }

  getCanvas() {
    return this.canvas;
  }

  createDefaultDesign() {
    const bg = new Rect({
      left: 0,
      top: 0,
      width: 900,
      height: 520,
      fill: "#ffffff",
      selectable: false,
      evented: false,
      name: "Background",
    });

    const title = new Textbox("NEXT PRINT PRO", {
      left: 90,
      top: 120,
      width: 500,
      fontSize: 58,
      fontWeight: "bold",
      fill: "#0f172a",
      fontFamily: "Arial",
      name: "Main Headline",
    });

    const subtitle = new Textbox("Professional Print Design Editor", {
      left: 95,
      top: 210,
      width: 500,
      fontSize: 24,
      fill: "#334155",
      fontFamily: "Arial",
      name: "Subtitle",
    });

    this.canvas.add(bg, title, subtitle);
    this.canvas.setActiveObject(title);
    this.canvas.renderAll();
  }

  destroy() {
    this.canvas.dispose();
  }
}