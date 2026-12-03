export default function Rulers({ visible = true }) {
  if (!visible) return null;

  const horizontalMarks = Array.from({ length: 40 });
  const verticalMarks = Array.from({ length: 30 });

  return (
    <>
      <div className="np-ruler-corner">
        <span />
      </div>

      <div className="np-ruler np-ruler-horizontal">
        {horizontalMarks.map((_, index) => (
          <div key={index} className="np-ruler-mark">
            {index % 4 === 0 && <span>{index}</span>}
          </div>
        ))}
      </div>

      <div className="np-ruler np-ruler-vertical">
        {verticalMarks.map((_, index) => (
          <div key={index} className="np-ruler-mark">
            {index % 4 === 0 && <span>{index}</span>}
          </div>
        ))}
      </div>
    </>
  );
}