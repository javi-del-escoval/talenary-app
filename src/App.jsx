import { Routes, Route } from "react-router";
import "./css/index.css";
import "./css/App.css";
import NotFound from "./pages/NotFound";
import LandingPage from "./pages/LandingPage";
import Explorer from "./pages/Explorer";
import TextFileUploader from "./pages/TextFileUploader";
import Vocabulary from "./pages/Vocabulary";
import Reader from "./pages/Reader";
import Settings from "./pages/Settings";
import AppLayout from "./components/AppLayout";

export default function App() {

   return (
    <Routes>
      <Route index element={<LandingPage />} />

      <Route element={<AppLayout />}>
        <Route path="/explore" element={<Explorer />} />
        <Route path="/import" element={<TextFileUploader />} />
        <Route path="/reader" element={<Reader />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}