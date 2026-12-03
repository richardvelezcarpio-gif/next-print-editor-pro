export class HistoryManager {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.undoStack = [];
    this.redoStack = [];
    this.maxSteps = options.maxSteps || 50;
    this.isRestoring = false;
  }

  saveState() {
    if (!this.canvas || this.isRestoring) return;

    const json = this.canvas.toJSON([
      "id",
      "name",
      "locked",
      "visible",
      "selectable",
      "evented",
      "lockMovementX",
      "lockMovementY",
      "lockScalingX",
      "lockScalingY",
      "lockRotation",
      "originalText",
      "textTransform",
    ]);

    const state = JSON.stringify(json);
    const lastState = this.undoStack[this.undoStack.length - 1];

    if (state === lastState) return;

    this.undoStack.push(state);

    if (this.undoStack.length > this.maxSteps) {
      this.undoStack.shift();
    }

    this.redoStack = [];

    console.log("Saved history:", this.undoStack.length);
  }

  undo() {
    if (this.undoStack.length <= 1) {
      console.log("Nothing to undo");
      return;
    }

    const current = this.undoStack.pop();
    this.redoStack.push(current);

    const previous = this.undoStack[this.undoStack.length - 1];

    this.restore(previous);
  }

  redo() {
    if (!this.redoStack.length) {
      console.log("Nothing to redo");
      return;
    }

    const next = this.redoStack.pop();
    this.undoStack.push(next);

    this.restore(next);
  }

  restore(state) {
    if (!state || !this.canvas) return;

    this.isRestoring = true;

    const json = JSON.parse(state);

    this.canvas.discardActiveObject();

    this.canvas.loadFromJSON(json).then(() => {
      this.canvas.requestRenderAll();
      this.isRestoring = false;
      console.log("History restored");
    });
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
  }

  canUndo() {
    return this.undoStack.length > 1;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }
}
