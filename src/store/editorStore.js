import { create } from "zustand";

export const useEditorStore = create((set, get) => ({
  // Canvas
  canvas: null,

  // UI
  zoom: 64,
  activeTool: "select",
  activePanel: "templates",
  selectedPage: 1,

  // Selection
  selectedObject: null,
  objects: [],

  // Engine
  editorEngine: null,

  // Setters
  setCanvas: (canvas) => set({ canvas }),

  setEditorEngine: (editorEngine) => set({ editorEngine }),

  setZoom: (zoom) => set({ zoom }),

  setActiveTool: (activeTool) => set({ activeTool }),

  setActivePanel: (activePanel) => set({ activePanel }),

  setSelectedPage: (selectedPage) => set({ selectedPage }),

  setSelectedObject: (selectedObject) => set({ selectedObject }),

  refreshObjects: () => {
    const canvas = get().canvas;

    if (!canvas) return;

    set({
      objects: [...canvas.getObjects()],
    });
  },
}));