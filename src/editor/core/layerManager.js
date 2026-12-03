export class LayerManager {
  constructor(canvas) {
    this.canvas = canvas;
  }

  getLayers() {
    if (!this.canvas) return [];

    return this.canvas
      .getObjects()
      .map((object, index) => ({
        id: object.id,
        name: object.name || object.type || `Layer ${index + 1}`,
        type: object.type,
        visible: object.visible !== false,
        locked: object.locked === true,
        index,
      }))
      .reverse();
  }

  selectLayer(id) {
    const object = this.findObject(id);
    if (!object) return;

    this.canvas.setActiveObject(object);
    this.canvas.requestRenderAll();
  }

  toggleVisibility(id) {
    const object = this.findObject(id);
    if (!object) return;

    object.visible = !object.visible;
    this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
  }

  toggleLock(id) {
    const object = this.findObject(id);
    if (!object) return;

    const locked = !object.locked;

    object.locked = locked;
    object.selectable = !locked;
    object.evented = !locked;
    object.lockMovementX = locked;
    object.lockMovementY = locked;
    object.lockScalingX = locked;
    object.lockScalingY = locked;
    object.lockRotation = locked;

    this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
  }

  bringForward(id) {
    const object = this.findObject(id);
    if (!object) return;

    this.canvas.bringObjectForward(object);
    this.canvas.requestRenderAll();
  }

  sendBackward(id) {
    const object = this.findObject(id);
    if (!object) return;

    this.canvas.sendObjectBackwards(object);
    this.canvas.requestRenderAll();
  }

  bringToFront(id) {
    const object = this.findObject(id);
    if (!object) return;

    this.canvas.bringObjectToFront(object);
    this.canvas.requestRenderAll();
  }

  sendToBack(id) {
    const object = this.findObject(id);
    if (!object) return;

    this.canvas.sendObjectToBack(object);
    this.canvas.requestRenderAll();
  }

  findObject(id) {
    return this.canvas.getObjects().find((object) => object.id === id);
  }
}