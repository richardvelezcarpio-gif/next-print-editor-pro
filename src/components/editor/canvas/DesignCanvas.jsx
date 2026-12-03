import CanvasEngine from "./CanvasEngine";

export default function DesignCanvas() {
  return (
    <section className="design-canvas">
      <div className="canvas-stage">
        <CanvasEngine />
      </div>
    </section>
  );
}