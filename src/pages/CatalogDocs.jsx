import catalogDocumentation from "../../docs/Catalog Documentation.md?raw";
import DocumentPage from "../components/DocumentPage";

export default function CatalogDocs() {
  return <DocumentPage content={catalogDocumentation} path_back="/settings" />;
}
