const DEFAULT_MIN_WIDTH = 220;
const DEFAULT_MAX_WIDTH = 460;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getPointerX(event) {
  if (event.touches?.length) {
    return event.touches[0].clientX;
  }

  if (event.changedTouches?.length) {
    return event.changedTouches[0].clientX;
  }

  return event.clientX;
}

function disableDocumentSelection() {
  if (typeof document === "undefined") {
    return;
  }

  document.body.style.userSelect = "none";
  document.body.style.cursor = "col-resize";
}

function restoreDocumentSelection() {
  if (typeof document === "undefined") {
    return;
  }

  document.body.style.userSelect = "";
  document.body.style.cursor = "";
}

export function startPanelResize({
  event,
  panelId,
  position = "right",
  startWidth,
  minWidth = DEFAULT_MIN_WIDTH,
  maxWidth = DEFAULT_MAX_WIDTH,
  onResize,
  onResizeEnd,
}) {
  if (!event || !panelId || !Number.isFinite(startWidth)) {
    return () => {};
  }

  const startingPointerX = getPointerX(event);
  const safeMinWidth = Number.isFinite(minWidth)
    ? minWidth
    : DEFAULT_MIN_WIDTH;
  const safeMaxWidth = Number.isFinite(maxWidth)
    ? maxWidth
    : DEFAULT_MAX_WIDTH;

  let latestWidth = clamp(
    startWidth,
    safeMinWidth,
    safeMaxWidth
  );

  let animationFrameId = null;
  let active = true;

  const calculateWidth = (pointerX) => {
    const deltaX = pointerX - startingPointerX;

    if (position === "left") {
      return clamp(
        startWidth + deltaX,
        safeMinWidth,
        safeMaxWidth
      );
    }

    return clamp(
      startWidth - deltaX,
      safeMinWidth,
      safeMaxWidth
    );
  };

  const emitResize = () => {
    animationFrameId = null;

    if (!active) {
      return;
    }

    onResize?.(panelId, latestWidth);
  };

  const scheduleResize = (width) => {
    latestWidth = width;

    if (animationFrameId !== null) {
      return;
    }

    animationFrameId = window.requestAnimationFrame(
      emitResize
    );
  };

  const handlePointerMove = (moveEvent) => {
    if (!active) {
      return;
    }

    if (moveEvent.cancelable) {
      moveEvent.preventDefault();
    }

    const pointerX = getPointerX(moveEvent);
    const nextWidth = calculateWidth(pointerX);

    scheduleResize(nextWidth);
  };

  const stopResize = () => {
    if (!active) {
      return;
    }

    active = false;

    window.removeEventListener(
      "mousemove",
      handlePointerMove
    );

    window.removeEventListener(
      "mouseup",
      stopResize
    );

    window.removeEventListener(
      "touchmove",
      handlePointerMove
    );

    window.removeEventListener(
      "touchend",
      stopResize
    );

    window.removeEventListener(
      "touchcancel",
      stopResize
    );

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    restoreDocumentSelection();

    onResize?.(panelId, latestWidth);
    onResizeEnd?.(panelId, latestWidth);
  };

  if (event.cancelable) {
    event.preventDefault();
  }

  disableDocumentSelection();

  window.addEventListener(
    "mousemove",
    handlePointerMove
  );

  window.addEventListener(
    "mouseup",
    stopResize
  );

  window.addEventListener(
    "touchmove",
    handlePointerMove,
    {
      passive: false,
    }
  );

  window.addEventListener(
    "touchend",
    stopResize
  );

  window.addEventListener(
    "touchcancel",
    stopResize
  );

  return stopResize;
}

export function resetPanelWidth({
  panelId,
  defaultWidth,
  minWidth = DEFAULT_MIN_WIDTH,
  maxWidth = DEFAULT_MAX_WIDTH,
  onResize,
}) {
  if (!panelId || !Number.isFinite(defaultWidth)) {
    return;
  }

  const safeWidth = clamp(
    defaultWidth,
    minWidth,
    maxWidth
  );

  onResize?.(panelId, safeWidth);
}

export function getPanelResizeCursor() {
  return "col-resize";
}