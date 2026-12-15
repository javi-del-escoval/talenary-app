import { Routes, Route } from "react-router";
import "./css/index.css";
import "./css/App.css";
import NotFound from "./pages/NotFound";
import LandingPage from "./pages/LandingPage";
import Explorer from "./pages/Explorer";
import ImportBook from "./pages/ImportBook";
import BookDetails from "./pages/BookDetails";
import Vocabulary from "./pages/Vocabulary";
import Reader from "./pages/Reader";
import Settings from "./pages/Settings";
import CatalogDocs from "./pages/CatalogDocs";
import Terms from "./pages/Terms";
import HelperManual from "./pages/HelperManual";

import AppLayout from "./components/AppLayout";

export default function App() {

   return (
    <Routes>
      <Route index element={<LandingPage />} />

      <Route element={<AppLayout />}>
        <Route path="/explore" element={<Explorer />} />
        <Route path="/book/:catalogId/:entryId" element={<BookDetails />} />
        <Route path="/import" element={<ImportBook />} />
        <Route path="/reader" element={<Reader />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="/docs/catalog" element={<CatalogDocs />} />
      <Route path="/docs/catalog-helper-manual" element={<HelperManual />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}