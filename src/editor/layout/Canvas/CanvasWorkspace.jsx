import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CanvasEngine from "../../../components/editor/canvas/CanvasEngine";
import { useEditorStore } from "../../../store/editorStore.js";
import Rulers from "./Rulers";
import Grid from "./Grid";
import Guides from "./Guides";
import MiniMap from "./MiniMap";
import SelectionOverlay from "./SelectionOverlay";
import WorkspaceBackground from "./WorkspaceBackground";
import ZoomControls from "./ZoomControls";

const MIN_ZOOM = 25;
const MAX_ZOOM = 220;
const ZOOM_STEP = 10;
const DEFAULT_ZOOM = 85;
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 520;
const WORLD_PADDING_X = 1600;
const WORLD_PADDING_Y = 1100;
const ACTIVE_PAGE_ID = "page-1";
const DOCUMENT_NAME = "NextPrint Canvas";
const SELECTION_MIN_SIZE = 12;
const SELECTION_MIN_WIDTH = 40;
const SELECTION_MIN_HEIGHT = 20;

const WORKSPACE_PAGES = [
  {
    id: ACTIVE_PAGE_ID,
    label: "Page 1",
    x: 0,
    y: 0,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  },
];

const WORLD_BOUNDS = {
  x: -WORLD_PADDING_X,
  y: -WORLD_PADDING_Y,
  width: CANVAS_WIDTH + WORLD_PADDING_X * 2,
  height: CANVAS_HEIGHT + WORLD_PADDING_Y * 2,
};

const clampZoom = (value) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));

const isEditableTarget = (target) => {
  if (typeof HTMLElement === "undefined" || !(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
};

const isWorkspaceOverlayTarget = (target) => {
  if (typeof HTMLElement === "undefined" || !(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.closest(
      ".workspace-minimap, .professional-zoom-controls, .workspace-toggles, .selection-overlay"
    )
  );
};

const isSelectableCanvasObject = (object) =>
  Boolean(
    object &&
      object.visible !== false &&
      object.selectable !== false &&
      object.evented !== false
  );

const isTextCanvasObject = (object) =>
  isSelectableCanvasObject(object) &&
  String(object.type || "").toLowerCase().includes("text");

const getCanvasObjectKey = (object, index = 0) =>
  object?.id || object?.name || `${object?.type || "object"}-${index}`;

const normalizeSelectionBounds = (bounds) => {
  if (!bounds) return null;

  const rawX = Number.isFinite(bounds.x) ? bounds.x : bounds.left || 0;
  const rawY = Number.isFinite(bounds.y) ? bounds.y : bounds.top || 0;
  const rawWidth = Number.isFinite(bounds.width) ? bounds.width : SELECTION_MIN_SIZE;
  const rawHeight = Number.isFinite(bounds.height)
    ? bounds.height
    : SELECTION_MIN_SIZE;

  const x = Math.max(0, Math.min(CANVAS_WIDTH - SELECTION_MIN_SIZE, rawX));
  const y = Math.max(0, Math.min(CANVAS_HEIGHT - SELECTION_MIN_SIZE, rawY));
  const width = Math.min(
    Math.max(SELECTION_MIN_SIZE, rawWidth),
    CANVAS_WIDTH - x
  );
  const height = Math.min(
    Math.max(SELECTION_MIN_SIZE, rawHeight),
    CANVAS_HEIGHT - y
  );

  return {
    height,
    width,
    x,
    y,
  };
};

const getCanvasObjectBounds = (object) => {
  if (!isSelectableCanvasObject(object)) return null;

  const scaledWidth =
    object.getScaledWidth?.() ||
    (object.width || SELECTION_MIN_SIZE) * (object.scaleX || 1);
  const scaledHeight =
    object.getScaledHeight?.() ||
    (object.height || SELECTION_MIN_SIZE) * (object.scaleY || 1);

  if (
    Number.isFinite(object.left) &&
    Number.isFinite(object.top) &&
    Number.isFinite(scaledWidth) &&
    Number.isFinite(scaledHeight)
  ) {
    return normalizeSelectionBounds({
      height: scaledHeight,
      width: scaledWidth,
      x: object.left,
      y: object.top,
    });
  }

  try {
    object.setCoords?.();
    const coords = object.getCoords?.() || [];
    if (coords.length) {
      const points = coords.map((point) => ({
        x: point.x ?? point.left ?? 0,
        y: point.y ?? point.top ?? 0,
      }));
      const minX = Math.min(...points.map((point) => point.x));
      const maxX = Math.max(...points.map((point) => point.x));
      const minY = Math.min(...points.map((point) => point.y));
      const maxY = Math.max(...points.map((point) => point.y));

      return normalizeSelectionBounds({
        height: maxY - minY,
        width: maxX - minX,
        x: minX,
        y: minY,
      });
    }
  } catch {
    // Fall through to Fabric's scalar properties when corner coords are unavailable.
  }

  let rect = null;

  try {
    rect = object.getBoundingRect?.() || null;
  } catch {
    rect = null;
  }

  return normalizeSelectionBounds({
    height: scaledHeight || rect?.height,
    width: scaledWidth || rect?.width,
    x: Number.isFinite(object.left) ? object.left : rect?.left,
    y: Number.isFinite(object.top) ? object.top : rect?.top,
  });
};

const createSelectionSnapshot = (object, index = 0) => {
  const bounds = getCanvasObjectBounds(object);
  if (!bounds) return null;

  return {
    ...bounds,
    sourceKey: getCanvasObjectKey(object, index),
  };
};

const findObjectSelectionAtPoint = (point, objects) => {
  for (let index = objects.length - 1; index >= 0; index -= 1) {
    const object = objects[index];
    const bounds = getCanvasObjectBounds(object);

    if (!bounds) continue;

    const isInside =
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height;

    if (isInside) {
      return createSelectionSnapshot(object, index);
    }
  }

  return null;
};

const findCurrentTextSelection = (objects, selectedObject) => {
  if (isTextCanvasObject(selectedObject)) {
    return createSelectionSnapshot(selectedObject, objects.indexOf(selectedObject));
  }

  const textIndex = objects.findIndex(isTextCanvasObject);
  return textIndex >= 0 ? createSelectionSnapshot(objects[textIndex], textIndex) : null;
};

const areSelectionSnapshotsEqual = (first, second) => {
  if (!first && !second) return true;
  if (!first || !second) return false;

  return (
    first.sourceKey === second.sourceKey &&
    Math.round(first.x) === Math.round(second.x) &&
    Math.round(first.y) === Math.round(second.y) &&
    Math.round(first.width) === Math.round(second.width) &&
    Math.round(first.height) === Math.round(second.height)
  );
};

const resizeSelectionBox = (startBox, handle, deltaX, deltaY) => {
  const startRight = startBox.x + startBox.width;
  const startBottom = startBox.y + startBox.height;

  let x = startBox.x;
  let y = startBox.y;
  let right = startRight;
  let bottom = startBottom;

  if (handle.includes("left")) {
    x = Math.min(
      startRight - SELECTION_MIN_WIDTH,
      Math.max(0, startBox.x + deltaX)
    );
  }

  if (handle.includes("right")) {
    right = Math.max(
      startBox.x + SELECTION_MIN_WIDTH,
      Math.min(CANVAS_WIDTH, startRight + deltaX)
    );
  }

  if (handle.includes("top")) {
    y = Math.min(
      startBottom - SELECTION_MIN_HEIGHT,
      Math.max(0, startBox.y + deltaY)
    );
  }

  if (handle.includes("bottom")) {
    bottom = Math.max(
      startBox.y + SELECTION_MIN_HEIGHT,
      Math.min(CANVAS_HEIGHT, startBottom + deltaY)
    );
  }

  return {
    ...startBox,
    height: bottom - y,
    width: right - x,
    x,
    y,
  };
};

export default function CanvasWorkspace() {
  const stageRef = useRef(null);
  const canvasFrameRef = useRef(null);
  const cameraRootRef = useRef(null);
  const cameraRef = useRef({ x: 0, y: 0, zoom: DEFAULT_ZOOM });
  const spacePressedRef = useRef(false);
  const panningRef = useRef(false);
  const resizingSelectionRef = useRef(null);

  const canvas = useEditorStore((state) => state.canvas);
  const objects = useEditorStore((state) => state.objects);
  const selectedObject = useEditorStore((state) => state.selectedObject);
  const setSelectedObject = useEditorStore((state) => state.setSelectedObject);

  const [camera, setCamera] = useState(cameraRef.current);

  const [grid, setGrid] = useState(true);
  const [rulers, setRulers] = useState(true);
  const [safeArea, setSafeArea] = useState(true);
  const [bleedArea, setBleedArea] = useState(true);
  const [trimArea, setTrimArea] = useState(true);

  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isMiniMapCollapsed, setIsMiniMapCollapsed] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [selectedBox, setSelectedBox] = useState(null);
  const [temporarySelection, setTemporarySelection] = useState(null);
  const [hoverSelection, setHoverSelection] = useState(null);
  const [isResizingSelection, setIsResizingSelection] = useState(false);

  const panStartRef = useRef({
    mouseX: 0,
    mouseY: 0,
    cameraX: 0,
    cameraY: 0,
  });

  const zoom = camera.zoom;
  const scale = zoom / 100;

  const visibleHoverSelection = useMemo(() => {
    if (!hoverSelection) return null;

    return hoverSelection.sourceKey === selectedBox?.sourceKey
      ? null
      : hoverSelection;
  }, [hoverSelection, selectedBox?.sourceKey]);

  const setNextHoverSelection = useCallback((nextSelection) => {
    setHoverSelection((currentSelection) =>
      areSelectionSnapshotsEqual(currentSelection, nextSelection)
        ? currentSelection
        : nextSelection
    );
  }, []);

  const getDocumentPointFromClientPoint = useCallback((clientX, clientY) => {
    const frame = canvasFrameRef.current;
    if (!frame) return null;

    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }, []);

  const getDocumentPointFromEvent = useCallback((event) => {
    const frame = canvasFrameRef.current;
    if (!frame) return null;

    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!isInside) return null;

    return getDocumentPointFromClientPoint(event.clientX, event.clientY);
  }, [getDocumentPointFromClientPoint]);

  const clearWorkspaceSelection = useCallback(() => {
    setSelectedBox(null);
    setTemporarySelection(null);
    setNextHoverSelection(null);
    setSelectedObject(null);

    if (canvas) {
      canvas.discardActiveObject?.();
      canvas.requestRenderAll?.();
    }
  }, [canvas, setNextHoverSelection, setSelectedObject]);

  const setTemporarySelectionFromPoint = useCallback(
    (point) => {
      const hitSelection = findObjectSelectionAtPoint(point, objects);
      const fallbackTextSelection = findCurrentTextSelection(objects, selectedObject);
      const nextSelection = hitSelection || fallbackTextSelection;

      setTemporarySelection(nextSelection);
      if (!selectedObject) {
        setSelectedBox(nextSelection);
      }
    },
    [objects, selectedObject]
  );

  const handleSelectionResizeStart = useCallback(
    (handle, event) => {
      if (!selectedBox) return;

      const pointerPoint = getDocumentPointFromClientPoint(
        event.clientX,
        event.clientY
      );
      if (!pointerPoint) return;

      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture?.(event.pointerId);

      resizingSelectionRef.current = {
        handle,
        object: selectedObject,
        startBox: selectedBox,
        startPoint: pointerPoint,
        startScaleX: selectedObject?.scaleX || 1,
        startScaleY: selectedObject?.scaleY || 1,
      };

      setIsResizingSelection(true);
      setNextHoverSelection(null);
    },
    [
      getDocumentPointFromClientPoint,
      selectedBox,
      selectedObject,
      setNextHoverSelection,
    ]
  );

  const getCameraViewport = useCallback(() => {
    const stage = stageRef.current;
    const cameraRoot = cameraRootRef.current;
    if (!stage || !cameraRoot) return null;

    const stageRect = stage.getBoundingClientRect();
    const rootRect = cameraRoot.getBoundingClientRect();

    return {
      height: stageRect.height,
      offsetX: stageRect.left - rootRect.left,
      offsetY: stageRect.top - rootRect.top,
      width: stageRect.width,
    };
  }, []);

  const updateStageSize = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return null;

    const { width, height } = stage.getBoundingClientRect();
    const nextSize = {
      height,
      width,
    };

    setStageSize((currentSize) => {
      if (
        Math.round(currentSize.width) === Math.round(nextSize.width) &&
        Math.round(currentSize.height) === Math.round(nextSize.height)
      ) {
        return currentSize;
      }

      return nextSize;
    });

    return nextSize;
  }, []);

  const clampCameraToWorld = useCallback((nextCamera) => {
    const viewport = getCameraViewport();
    if (!viewport) return nextCamera;

    const { height, offsetX, offsetY, width } = viewport;
    if (width <= 0 || height <= 0) return nextCamera;

    const nextZoom = clampZoom(nextCamera.zoom);
    const nextScale = nextZoom / 100;

    const scaledWorldWidth = WORLD_BOUNDS.width * nextScale;
    const scaledWorldHeight = WORLD_BOUNDS.height * nextScale;

    const minX =
      offsetX + width - (WORLD_BOUNDS.x + WORLD_BOUNDS.width) * nextScale;
    const maxX = offsetX - WORLD_BOUNDS.x * nextScale;
    const minY =
      offsetY + height - (WORLD_BOUNDS.y + WORLD_BOUNDS.height) * nextScale;
    const maxY = offsetY - WORLD_BOUNDS.y * nextScale;

    const x =
      scaledWorldWidth <= width
        ? offsetX + (width - scaledWorldWidth) / 2 - WORLD_BOUNDS.x * nextScale
        : Math.min(maxX, Math.max(minX, nextCamera.x));

    const y =
      scaledWorldHeight <= height
        ? offsetY + (height - scaledWorldHeight) / 2 - WORLD_BOUNDS.y * nextScale
        : Math.min(maxY, Math.max(minY, nextCamera.y));

    return {
      ...nextCamera,
      x,
      y,
      zoom: nextZoom,
    };
  }, [getCameraViewport]);

  const syncCamera = useCallback((nextCamera) => {
    const nextZoom =
      nextCamera.zoom == null ? cameraRef.current.zoom : clampZoom(nextCamera.zoom);

    const requestedCamera = {
      ...cameraRef.current,
      ...nextCamera,
      zoom: nextZoom,
    };
    const updatedCamera = clampCameraToWorld(requestedCamera);

    cameraRef.current = updatedCamera;
    setCamera(updatedCamera);
  }, [clampCameraToWorld]);

  const centerCanvas = useCallback(
    (targetZoom = cameraRef.current.zoom) => {
      const viewport = getCameraViewport();
      if (!viewport) return;

      const nextZoom = clampZoom(targetZoom);
      const scale = nextZoom / 100;

      const nextX =
        viewport.offsetX + (viewport.width - CANVAS_WIDTH * scale) / 2;
      const nextY =
        viewport.offsetY + (viewport.height - CANVAS_HEIGHT * scale) / 2;

      syncCamera({
        x: nextX,
        y: nextY,
        zoom: nextZoom,
      });
    },
    [getCameraViewport, syncCamera]
  );

  const fitToScreen = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const { width, height } = stage.getBoundingClientRect();
    const scaleX = width / CANVAS_WIDTH;
    const scaleY = height / CANVAS_HEIGHT;
    const fitZoom = Math.floor(Math.min(scaleX, scaleY) * 100);

    centerCanvas(fitZoom);
  }, [centerCanvas]);

  const resetView = useCallback(() => {
    centerCanvas(DEFAULT_ZOOM);
  }, [centerCanvas]);

  const focusWorldPoint = useCallback(
    ({ x, y }) => {
      const viewport = getCameraViewport();
      if (!viewport) return;

      const nextScale = cameraRef.current.zoom / 100;

      syncCamera({
        x: viewport.offsetX + viewport.width / 2 - x * nextScale,
        y: viewport.offsetY + viewport.height / 2 - y * nextScale,
      });
    },
    [getCameraViewport, syncCamera]
  );

  const zoomToPoint = useCallback(
    (nextZoomValue, clientX, clientY) => {
      const stage = stageRef.current;
      if (!stage) return;

      const cameraRoot = cameraRootRef.current;
      if (!cameraRoot) return;

      const rootRect = cameraRoot.getBoundingClientRect();

      const currentZoom = cameraRef.current.zoom / 100;
      const nextZoom = clampZoom(nextZoomValue);
      const targetZoom = nextZoom / 100;

      const pointerX = clientX - rootRect.left;
      const pointerY = clientY - rootRect.top;

      const worldX = (pointerX - cameraRef.current.x) / currentZoom;
      const worldY = (pointerY - cameraRef.current.y) / currentZoom;

      const nextX = pointerX - worldX * targetZoom;
      const nextY = pointerY - worldY * targetZoom;

      syncCamera({
        x: nextX,
        y: nextY,
        zoom: nextZoom,
      });
    },
    [syncCamera]
  );

  const zoomIn = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();

    zoomToPoint(
      cameraRef.current.zoom + ZOOM_STEP,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
  }, [zoomToPoint]);

  const zoomOut = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();

    zoomToPoint(
      cameraRef.current.zoom - ZOOM_STEP,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
  }, [zoomToPoint]);

  const handleWheel = useCallback(
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;

      event.preventDefault();

      const direction = Math.sign(event.deltaY) > 0 ? -1 : 1;
      const nextZoom = cameraRef.current.zoom + direction * ZOOM_STEP;

      zoomToPoint(nextZoom, event.clientX, event.clientY);
    },
    [zoomToPoint]
  );

  const handlePointerDown = useCallback(
    (event) => {
      if (isResizingSelection) return;
      if (isWorkspaceOverlayTarget(event.target)) return;

      const shouldPan = spacePressedRef.current || event.button === 1;
      if (shouldPan) {
        event.preventDefault();
        event.stopPropagation();

        panningRef.current = true;
        setIsPanning(true);
        event.currentTarget.setPointerCapture?.(event.pointerId);

        panStartRef.current = {
          mouseX: event.clientX,
          mouseY: event.clientY,
          cameraX: cameraRef.current.x,
          cameraY: cameraRef.current.y,
        };

        return;
      }

      if (event.button !== 0) return;

      const documentPoint = getDocumentPointFromEvent(event);
      if (!documentPoint) {
        clearWorkspaceSelection();
        return;
      }

      setTemporarySelectionFromPoint(documentPoint);
    },
    [
      clearWorkspaceSelection,
      getDocumentPointFromEvent,
      isResizingSelection,
      setTemporarySelectionFromPoint,
    ]
  );

  const handlePointerMove = useCallback(
    (event) => {
      if (isResizingSelection) return;

      if (!panningRef.current) {
        if (isWorkspaceOverlayTarget(event.target)) {
          setNextHoverSelection(null);
          return;
        }

        const documentPoint = getDocumentPointFromEvent(event);
        if (!documentPoint) {
          setNextHoverSelection(null);
          return;
        }

        setNextHoverSelection(findObjectSelectionAtPoint(documentPoint, objects));
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const deltaX = event.clientX - panStartRef.current.mouseX;
      const deltaY = event.clientY - panStartRef.current.mouseY;

      syncCamera({
        x: panStartRef.current.cameraX + deltaX,
        y: panStartRef.current.cameraY + deltaY,
      });
    },
    [
      getDocumentPointFromEvent,
      isResizingSelection,
      objects,
      setNextHoverSelection,
      syncCamera,
    ]
  );

  const stopPanning = useCallback((event) => {
    if (!panningRef.current) return;

    panningRef.current = false;
    setIsPanning(false);

    if (
      event?.currentTarget?.hasPointerCapture?.(event.pointerId) &&
      event.currentTarget.releasePointerCapture
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const handlePointerLeave = useCallback(
    (event) => {
      if (isResizingSelection) return;

      setNextHoverSelection(null);
      stopPanning(event);
    },
    [isResizingSelection, setNextHoverSelection, stopPanning]
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isEditableTarget(event.target)) return;

      if (event.code === "Space") {
        event.preventDefault();
        spacePressedRef.current = true;
        setIsSpacePressed(true);
      }

      if ((event.metaKey || event.ctrlKey) && event.key === "0") {
        event.preventDefault();
        resetView();
      }

      if ((event.metaKey || event.ctrlKey) && event.key === "1") {
        event.preventDefault();
        fitToScreen();
      }

      if (
        (event.metaKey || event.ctrlKey) &&
        (event.key === "=" || event.key === "+")
      ) {
        event.preventDefault();
        zoomIn();
      }

      if ((event.metaKey || event.ctrlKey) && event.key === "-") {
        event.preventDefault();
        zoomOut();
      }
    };

    const handleKeyUp = (event) => {
      if (event.code === "Space") {
        spacePressedRef.current = false;
        panningRef.current = false;
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    const handleWindowBlur = () => {
      spacePressedRef.current = false;
      panningRef.current = false;
      setIsSpacePressed(false);
      setIsPanning(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [fitToScreen, resetView, zoomIn, zoomOut]);

  useEffect(() => {
    if (isResizingSelection) return;

    if (!selectedObject) {
      setSelectedBox(temporarySelection);
      return;
    }

    setTemporarySelection(null);
    setSelectedBox(
      createSelectionSnapshot(selectedObject, objects.indexOf(selectedObject))
    );
  }, [isResizingSelection, objects, selectedObject, temporarySelection]);

  useEffect(() => {
    if (!isResizingSelection) return undefined;

    const applyBoxToObject = (nextBox, resizeState) => {
      const object = resizeState.object;

      if (
        !object ||
        resizeState.startBox.width <= 0 ||
        resizeState.startBox.height <= 0
      ) {
        setTemporarySelection(nextBox);
        return;
      }

      object.set({
        left: nextBox.x,
        scaleX:
          resizeState.startScaleX *
          (nextBox.width / resizeState.startBox.width),
        scaleY:
          resizeState.startScaleY *
          (nextBox.height / resizeState.startBox.height),
        top: nextBox.y,
      });

      object.setCoords?.();
      canvas?.requestRenderAll?.();
    };

    const handleGlobalPointerMove = (event) => {
      const resizeState = resizingSelectionRef.current;
      if (!resizeState) return;

      const pointerPoint = getDocumentPointFromClientPoint(
        event.clientX,
        event.clientY
      );
      if (!pointerPoint) return;

      event.preventDefault();

      const nextBox = resizeSelectionBox(
        resizeState.startBox,
        resizeState.handle,
        pointerPoint.x - resizeState.startPoint.x,
        pointerPoint.y - resizeState.startPoint.y
      );

      setSelectedBox(nextBox);
      applyBoxToObject(nextBox, resizeState);
    };

    const handleGlobalPointerUp = (event) => {
      const resizeState = resizingSelectionRef.current;

      if (resizeState?.object) {
        resizeState.object.setCoords?.();
        canvas?.requestRenderAll?.();
        canvas?.fire?.("object:modified", { target: resizeState.object });
      }

      resizingSelectionRef.current = null;
      setIsResizingSelection(false);
      event.preventDefault();
    };

    window.addEventListener("pointermove", handleGlobalPointerMove);
    window.addEventListener("pointerup", handleGlobalPointerUp);
    window.addEventListener("pointercancel", handleGlobalPointerUp);

    return () => {
      window.removeEventListener("pointermove", handleGlobalPointerMove);
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", handleGlobalPointerUp);
    };
  }, [canvas, getDocumentPointFromClientPoint, isResizingSelection]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    stage.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      stage.removeEventListener("wheel", handleWheel);
    };
  }, [handleWheel]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const frame = requestAnimationFrame(() => {
      updateStageSize();
      resetView();
    });

    if (typeof ResizeObserver === "undefined") {
      return () => cancelAnimationFrame(frame);
    }

    const resizeObserver = new ResizeObserver(() => {
      updateStageSize();
      centerCanvas(cameraRef.current.zoom);
    });

    resizeObserver.observe(stage);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [centerCanvas, resetView, updateStageSize]);

  const infiniteCanvasStyle = useMemo(
    () => ({
      height: WORLD_BOUNDS.height,
      left: WORLD_BOUNDS.x,
      top: WORLD_BOUNDS.y,
      width: WORLD_BOUNDS.width,
    }),
    []
  );

  const cameraTransform = useMemo(
    () => `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${zoom / 100})`,
    [camera.x, camera.y, zoom]
  );

  const stageStyle = useMemo(
    () => ({
      "--workspace-camera-x": `${camera.x}px`,
      "--workspace-camera-y": `${camera.y}px`,
      "--workspace-zoom": scale,
      "--workspace-grid-small": `${24 * scale}px`,
      "--workspace-grid-large": `${120 * scale}px`,
      "--workspace-document-center-x": `${camera.x + (CANVAS_WIDTH / 2) * scale}px`,
      "--workspace-document-center-y": `${camera.y + (CANVAS_HEIGHT / 2) * scale}px`,
      "--workspace-ruler-step": `${40 * scale}px`,
      "--workspace-ruler-substep": `${10 * scale}px`,
      "--selection-handle-size": `${10 / scale}px`,
      "--selection-handle-hit-size": `${24 / scale}px`,
      "--selection-handle-radius": `${3 / scale}px`,
      "--selection-glow-size": `${18 / scale}px`,
      "--selection-handle-shadow-y": `${3 / scale}px`,
      "--selection-handle-shadow-blur": `${8 / scale}px`,
      "--selection-outline-width": `${1.5 / scale}px`,
      "--selection-rotate-distance": `${34 / scale}px`,
      "--selection-rotate-shadow-y": `${4 / scale}px`,
      "--selection-rotate-shadow-blur": `${10 / scale}px`,
      "--selection-rotate-size": `${12 / scale}px`,
    }),
    [camera.x, camera.y, scale]
  );

  const workspaceToggles = [
    {
      active: grid,
      label: "Grid",
      onClick: () => setGrid((current) => !current),
    },
    {
      active: rulers,
      label: "Rulers",
      onClick: () => setRulers((current) => !current),
    },
    {
      active: safeArea,
      label: "Safe",
      onClick: () => setSafeArea((current) => !current),
    },
    {
      active: bleedArea,
      label: "Bleed",
      onClick: () => setBleedArea((current) => !current),
    },
    {
      active: trimArea,
      label: "Trim",
      onClick: () => setTrimArea((current) => !current),
    },
  ];

  return (
    <section className="canvas-workspace professional-workspace">
      <div className="workspace-top professional-workspace-top">
        <div className="workspace-title-block">
          <h2>Workspace</h2>
          <span className="workspace-title-divider" aria-hidden="true" />
          <span>Professional print canvas</span>
        </div>

        <div className="workspace-toggles" aria-label="Workspace visibility controls">
          {workspaceToggles.map((toggle) => (
            <button
              key={toggle.label}
              type="button"
              className={`workspace-toggle ${toggle.active ? "active" : ""}`}
              aria-pressed={toggle.active}
              aria-label={`${toggle.label}: ${toggle.active ? "on" : "off"}`}
              onClick={toggle.onClick}
            >
              <span className="workspace-toggle-check" aria-hidden="true" />
              <span>{toggle.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stageRef}
        className={`canvas-stage professional-canvas-stage has-minimap ${
          isSpacePressed || isPanning ? "is-hand-mode" : ""
        } ${isPanning ? "is-panning" : ""} ${
          isMiniMapCollapsed ? "is-minimap-collapsed" : ""
        } ${zoom <= 55 ? "is-wide-view" : ""} ${
          isResizingSelection ? "is-resizing-selection" : ""
        }`}
        style={stageStyle}
        onPointerDownCapture={handlePointerDown}
        onPointerMoveCapture={handlePointerMove}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
        onPointerLeave={handlePointerLeave}
      >
        <WorkspaceBackground />

        {rulers && (
          <>
            <Rulers zoom={zoom} camera={camera} />
            <div className="ruler-center-mark ruler-center-mark-x" aria-hidden="true" />
            <div className="ruler-center-mark ruler-center-mark-y" aria-hidden="true" />
          </>
        )}
        {grid && <Grid zoom={zoom} camera={camera} />}

        <div ref={cameraRootRef} className="camera-root">
          <div
            className="infinite-canvas-layer"
            style={{ transform: cameraTransform }}
            aria-hidden="true"
          >
            <div className="infinite-canvas-plane" style={infiniteCanvasStyle} />
          </div>

          <div className="camera-layer" style={{ transform: cameraTransform }}>
            <div
              ref={canvasFrameRef}
              className="canvas-frame professional-canvas-frame document-frame"
            >
              <Guides safeArea={safeArea} bleedArea={bleedArea} trimArea={trimArea} />
              <CanvasEngine />
              <SelectionOverlay
                height={CANVAS_HEIGHT}
                hoverSelection={visibleHoverSelection}
                isResizing={isResizingSelection}
                onResizeStart={handleSelectionResizeStart}
                selectedSelection={selectedBox}
                width={CANVAS_WIDTH}
              />
            </div>
          </div>
        </div>

        <ZoomControls
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetView}
          onFit={fitToScreen}
        />

        <div className="navigation-hint">
          <span>Space + Drag</span>
          <span>Cmd/Ctrl + Scroll</span>
          <span>Cmd/Ctrl + 1 Fit</span>
          <span>Cmd/Ctrl + 0 Reset</span>
        </div>

        <MiniMap
          activePageId={ACTIVE_PAGE_ID}
          camera={camera}
          collapsed={isMiniMapCollapsed}
          documentName={DOCUMENT_NAME}
          onCollapsedChange={setIsMiniMapCollapsed}
          onNavigate={focusWorldPoint}
          onResetCamera={resetView}
          pages={WORKSPACE_PAGES}
          stageSize={stageSize}
          worldBounds={WORLD_BOUNDS}
          zoom={zoom}
        />
      </div>
    </section>
  );
}