export class ZoomManager {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.minZoom = options.minZoom || 0.1;
    this.maxZoom = options.maxZoom || 4;
    this.zoomStep = options.zoomStep || 0.1;
  }

  setZoom(value) {
    if (!this.canvas) return;

    const zoom = Math.min(this.maxZoom, Math.max(this.minZoom, value));
    const center = this.canvas.getCenter();

    this.canvas.zoomToPoint(
      { x: center.left, y: center.top },
      zoom
    );

    this.canvas.requestRenderAll();
  }

  zoomIn() {
    this.setZoom(this.canvas.getZoom() + this.zoomStep);
  }

  zoomOut() {
    this.setZoom(this.canvas.getZoom() - this.zoomStep);
  }

  resetZoom() {
    this.setZoom(1);
  }

  fitToScreen(containerWidth, containerHeight, pageWidth, pageHeight) {
    if (!this.canvas) return;

    const scaleX = containerWidth / pageWidth;
    const scaleY = containerHeight / pageHeight;
    const zoom = Math.min(scaleX, scaleY) * 0.85;

    this.setZoom(zoom);
  }

  getZoomPercent() {
    return Math.round(this.canvas.getZoom() * 100);
  }
}