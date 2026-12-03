export default function Guides({ bleedArea, trimArea, safeArea }) {
  return (
    <>
      {bleedArea && (
        <div className="print-guide premium-guide bleed-guide">
          <span>Bleed</span>
        </div>
      )}

      {trimArea && (
        <div className="print-guide premium-guide trim-guide">
          <span>Trim</span>
        </div>
      )}

      {safeArea && (
        <div className="print-guide premium-guide safe-guide">
          <span>Safe Area</span>
        </div>
      )}
    </>
  );
}