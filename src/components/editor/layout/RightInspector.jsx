export default function RightInspector() {
  return (
    <aside className="right-inspector">
      <div className="tabs">
        <button className="active">Design</button>
        <button>Layers</button>
        <button>Pages</button>
      </div>

      <section>
        <h3>Size</h3>
        <select>
          <option>Custom Size</option>
        </select>

        <div className="two-cols">
          <label>Width<input value="8 ft" readOnly /></label>
          <label>Height<input value="3 ft" readOnly /></label>
        </div>
      </section>

      <section>
        <h3>Background</h3>
        <label>Color<input type="color" defaultValue="#ffffff" /></label>
        <button>Upload Background</button>
      </section>

      <section>
        <h3>Position</h3>
        <div className="three-cols">
          <input value="0 in" readOnly />
          <input value="0 in" readOnly />
          <input value="0°" readOnly />
        </div>
      </section>

      <section className="pricing-box">
        <h3>Product & Price</h3>

        <select><option>Vinyl Banner</option></select>
        <select><option>8ft x 3ft</option></select>
        <select><option>13oz Vinyl</option></select>
        <select><option>Hem & Grommets</option></select>

        <div className="price-line"><span>Material</span><b>$68.00</b></div>
        <div className="price-line"><span>Finishing</span><b>$15.00</b></div>
        <div className="price-line"><span>Design & Setup</span><b>$25.00</b></div>
        <div className="price-line"><span>Labor</span><b>$45.00</b></div>
        <div className="price-line"><span>Subtotal</span><b>$153.00</b></div>
        <div className="price-line"><span>Tax</span><b>$13.58</b></div>

        <div className="price-total">
          <span>Total</span>
          <strong>$166.58</strong>
        </div>

        <button className="cart-btn">Add to Cart</button>
        <button className="save-btn">♡ Save for Later</button>
      </section>
    </aside>
  );
}