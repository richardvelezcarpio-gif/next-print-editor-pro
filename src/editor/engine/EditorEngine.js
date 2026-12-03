import { HistoryManager } from "../core/historyManager";
import { LayerManager } from "../core/layerManager";
import { ZoomManager } from "../core/zoomManager";

export class EditorEngine {
  constructor(canvas) {
    this.canvas = canvas;

    this.history = new HistoryManager(canvas);
    this.layers = new LayerManager(canvas);
    this.zoom = new ZoomManager(canvas);

    this.registerEvents();

    this.history.saveState();
  }

  registerEvents() {
    this.canvas.on("object:added", this.handleObjectChanged);
    this.canvas.on("object:modified", this.handleObjectChanged);
    this.canvas.on("object:removed", this.handleObjectChanged);
  }

  handleObjectChanged = () => {
    this.history.saveState();
  };

  destroy() {
    this.canvas.off("object:added", this.handleObjectChanged);
    this.canvas.off("object:modified", this.handleObjectChanged);
    this.canvas.off("object:removed", this.handleObjectChanged);
  }
}