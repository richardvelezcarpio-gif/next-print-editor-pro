import { useEditorStore } from "../../../store/editorStore";

export default function PagesPanel() {
  const selectedPage = useEditorStore((s) => s.selectedPage);
  const setSelectedPage = useEditorStore((s) => s.setSelectedPage);

  return (
    <section className="pages-panel">
      {[1, 2, 3].map((page) => (
        <button
          key={page}
          onClick={() => setSelectedPage(page)}
          className={selectedPage === page ? "active" : ""}
        >
          <span>{page}</span>
        </button>
      ))}
    </section>
  );
}