import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/App.css";
import { Nav } from "./components/landing/Nav";
import { Footer } from "./components/landing/Footer";
import Home from "./pages/Home";
import ToolPage from "./pages/ToolPage";
import ToolSummaryPage from "./pages/ToolSummaryPage";
import WorkspacePage from "./pages/WorkspacePage";

const ScrollTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, anchors: { offset: -90 } });
    window.lenis = lenis;
    let id;
    const raf = (t) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      window.lenis = undefined;
    };
  }, []);

  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollTop />
        <div className="App grain min-h-screen bg-paper font-body text-ink">
          <Nav />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/app" element={<WorkspacePage />} />
            <Route path="/tools/:slug/summary" element={<ToolSummaryPage />} />
            <Route path="/tools/:slug" element={<ToolPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
