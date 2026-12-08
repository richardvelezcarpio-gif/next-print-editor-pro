import {useEffect} from 'react';
import {Control} from 'fabric';

const cornerKeys = ['tl', 'tr', 'bl', 'br'];
const visibleSize = 12;
const touchSize = 36;
const minControlSpacing = 46;
const rotationOffset = 30;

function attachMobileControls(canvas) {
  let active;
  let original;
  const uniformScaling = canvas.uniformScaling;
  const uniScaleKey = canvas.uniScaleKey;
  canvas.uniformScaling = true;
  canvas.uniScaleKey = null;

  function restoreActive() {
    if (!active) return;
    active.set(original);
    active.setCoords();
    active = undefined;
  }

  function syncControls() {
    const selected = canvas.getActiveObject();
    if (active !== selected) {
      restoreActive();
      if (!selected) return;
      active = selected;
      const {controls, cornerSize, touchCornerSize, padding, borderScaleFactor} = active;
      original = {controls, cornerSize, touchCornerSize, padding, borderScaleFactor};
      // Keep Fabric's proportional corner and rotation handlers. Side handles
      // can stretch images or change a textbox's width independently.
      const mobileControls = {};
      for (const key of cornerKeys) {
        if (controls[key]) mobileControls[key] = controls[key];
      }
      if (controls.mtr) mobileControls.mtr = new Control(controls.mtr);
      active.set('controls', mobileControls);
    }

    if (!active) return;
    // The studio fits its canvas with CSS without changing document pixels.
    const displayScale = canvas.upperCanvasEl.getBoundingClientRect().width / canvas.width;
    if (!(displayScale > 0)) return;
    const shortestSide = Math.min(active.getScaledWidth(), active.getScaledHeight());
    active.set({
      cornerSize: visibleSize / displayScale,
      touchCornerSize: touchSize / displayScale,
      padding: Math.max(original.padding, (minControlSpacing / displayScale - shortestSide) / 2),
      borderScaleFactor: original.borderScaleFactor / displayScale,
    });
    if (active.controls.mtr) active.controls.mtr.offsetY = -rotationOffset / displayScale;
    active.setCoords();
    canvas.requestRenderAll();
  }

  const unsubscribe = canvas.on({
    'selection:created': syncControls,
    'selection:updated': syncControls,
    'selection:cleared': syncControls,
    'object:modified': syncControls,
  });
  const observer = new ResizeObserver(syncControls);
  observer.observe(canvas.upperCanvasEl);
  syncControls();

  return () => {
    unsubscribe();
    observer.disconnect();
    restoreActive();
    canvas.uniformScaling = uniformScaling;
    canvas.uniScaleKey = uniScaleKey;
    if (!canvas.disposed) canvas.requestRenderAll();
  };
}

export default function useMobileTransforms(canvasRef, enabled) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (enabled && canvas) return attachMobileControls(canvas);
  }, [canvasRef, enabled]);
}
