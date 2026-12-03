export function getDockZone(pointer, workspaceRect) {
  if (!workspaceRect) {
    return null;
  }

  const EDGE_SIZE = 120;

  const { x, y } = pointer;

  if (
    x < workspaceRect.left ||
    x > workspaceRect.right ||
    y < workspaceRect.top ||
    y > workspaceRect.bottom
  ) {
    return null;
  }

  if (
    x <= workspaceRect.left + EDGE_SIZE
  ) {
    return "left";
  }

  if (
    x >= workspaceRect.right - EDGE_SIZE
  ) {
    return "right";
  }

  if (
    y >= workspaceRect.bottom - EDGE_SIZE
  ) {
    return "bottom";
  }

  return null;
}