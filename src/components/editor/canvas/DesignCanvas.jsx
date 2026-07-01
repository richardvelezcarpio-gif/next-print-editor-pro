import { Lock, Copy, Trash2, MoreHorizontal } from "lucide-react";

export default function DesignCanvas() {
  return (
    <section className="canvas-stage">
      <div className="canvas-ruler-top"></div>
      <div className="canvas-ruler-left"></div>

      <div className="design-canvas">
        <div className="floating-menu">
          <Lock size={16} />
          <Copy size={16} />
          <Trash2 size={16} />
          <MoreHorizontal size={16} />
        </div>

        <div className="print-guides">
          <span className="bleed"></span>
          <span className="trim"></span>
          <span className="safe"></span>
        </div>

        <div className="banner-art">
          <div className="blue-shape"></div>
          <div className="car-placeholder"></div>

          <div className="headline">
            <h2>
              SPEED.
              <br />
              STYLE.
              <br />
              <span>PERFECTION.</span>
            </h2>
            <p>PREMIUM CAR WRAP SOLUTIONS</p>

            <div className="features">
              <span>Custom Design</span>
              <span>Premium Quality</span>
              <span>Durable Vinyl</span>
              <span>Fast Installation</span>
            </div>
          </div>

          <div className="banner-bottom">
            <strong>NEXT PRINT <span>NY.</span></strong>
            <b>GET A FREE QUOTE · 239 333 7935</b>
          </div>
        </div>
      </div>
    </section>
  );
}