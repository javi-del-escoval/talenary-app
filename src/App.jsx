
import { useEffect, useRef } from "react";
import { Routes, Route } from "react-router";
import { useInstallPWA } from "./hooks/useInstallPWA";
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container"
import "./index.css";
import "./App.css";
import NotFound from "./pages/NotFound";
import Explorer from "./pages/Explorer";
import Vocabulary from "./pages/Vocabulary";
import Reader from "./pages/Reader";
import TextFileUploader from "./pages/TextFileUploader";
import Menu from "./components/Menu";

function App() {
  const { canInstall, install } = useInstallPWA();

  return (
    <>

      <Container
        fluid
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
          <Route path="/vocabulary" element={<Vocabulary />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Container>

      <Menu />
    </>
  );
}

export default App;