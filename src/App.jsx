
import { useEffect, useRef } from "react";
import { Routes, Route } from "react-router";
import { useInstallPWA } from "./hooks/useInstallPWA";
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container"
import "./index.css";
import "./App.css";
import NotFound from "./pages/NotFound";
import Explorer from "./pages/Explorer";
import Reader from "./pages/Reader";
import Menu from "./components/Menu";

function App() {
  const { canInstall, install } = useInstallPWA();
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let timeout;
    let touchStartY = 0;

    const triggerOverscroll = () => {
      container.classList.add("overscroll-bottom");

      clearTimeout(timeout);

      timeout = setTimeout(() => {
        container.classList.remove("overscroll-bottom");
      }, 250);
    };

    const isAtBottom = () => {
      return (
        Math.ceil(container.scrollTop + container.clientHeight) >=
        container.scrollHeight
      );
    };

    // Desktop scrolling
    const handleWheel = (e) => {
      if (isAtBottom() && e.deltaY > 0) {
        triggerOverscroll();
      }
    };

    // Mobile scrolling
    const handleTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartY - currentY;

      // Finger moving upwards means scrolling down
      if (isAtBottom() && deltaY > 0) {
        triggerOverscroll();
      }

      touchStartY = currentY;
    };

    container.addEventListener("wheel", handleWheel, {
      passive: true,
    });

    container.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });

    container.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    });

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <>

      <Container
        fluid
        ref={containerRef}
        className="view-container overflow-y-scroll no-scrollbar"
      >
        
      {canInstall && (
        <div className="install-banner p-2">
        Añade nuestra App web a tu pantalla de inicio para acceder sin conexión.&emsp;
        <Button
          variant="warning"
          fixed="top"
          sticky="top"
          onClick={install}
        >
          Instalar App
        </Button>
        </div>
      )}
        <Routes>
          <Route index element={<Explorer />} />
          <Route path="/reader" element={<Reader />} />
          <Route path="/vocabulary" element={<NotFound />} />
        </Routes>
      </Container>

      <Menu />
    </>
  );
}

export default App;