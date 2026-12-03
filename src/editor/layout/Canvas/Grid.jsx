export default function Grid({ visible = true }) {
  if (!visible) return null;

  return <div className="np-workspace-grid" />;
}