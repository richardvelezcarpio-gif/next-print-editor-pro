import { useContext } from "react";
import FloatingContext from "./FloatingContext";

export default function useFloating() {
  const context = useContext(FloatingContext);

  if (!context) {
    throw new Error(
      "useFloating must be used inside a FloatingProvider"
    );
  }

  return context;
}