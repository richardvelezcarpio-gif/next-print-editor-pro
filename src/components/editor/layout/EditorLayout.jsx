import Header from "./Header";
import LeftSidebar from "./LeftSidebar";
import TopToolbar from "./TopToolbar";
import QuickToolbar from "./QuickToolbar";
import RightInspector from "./RightInspector";
import FooterBar from "./FooterBar";
import TemplatePanel from "../panels/TemplatePanel";
import PagesPanel from "../panels/PagesPanel";
import DesignCanvas from "../canvas/DesignCanvas";

export default function EditorLayout() {
  return (
    <div className="editor-app">
      <Header />

      <div className="editor-body">
        <LeftSidebar />

        <TemplatePanel />

        <main className="editor-center">
          <TopToolbar />
          <QuickToolbar />
          <DesignCanvas />
          <FooterBar />
          <PagesPanel />
        </main>

        <RightInspector />
      </div>
    </div>
  );
}