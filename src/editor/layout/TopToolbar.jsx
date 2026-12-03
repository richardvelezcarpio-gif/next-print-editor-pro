import Header from "./Header";
import LeftSidebar from "./LeftSidebar";
import TopToolbar from "./TopToolbar";
import TemplatePanel from "../panels/TemplatePanel";
import DesignCanvas from "../../components/editor/canvas/DesignCanvas";

export default function EditorLayout() {
  return (
    <>
      <Header />
      <LeftSidebar />
      <TemplatePanel />

      <TopToolbar />

      <DesignCanvas />
    </>
  );
}