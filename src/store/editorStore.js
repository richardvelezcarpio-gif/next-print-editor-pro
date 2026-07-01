import { create } from "zustand";

export const useEditorStore = create((set) => ({
  zoom: 64,
  activeTool: "select",
  activePanel: "templates",
  selectedPage: 1,

  setZoom: (zoom) => set({ zoom }),
  setActiveTool: (activeTool) => set({ activeTool }),
  setActivePanel: (activePanel) => set({ activePanel }),
  setSelectedPage: (selectedPage) => set({ selectedPage }),
}));