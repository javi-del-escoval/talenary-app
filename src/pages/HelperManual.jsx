import catalogDocumentation from "../../docs/USER MANUAL.md?raw";
import DocumentPage from "../components/DocumentPage";

export default function CatalogDocs() {
  return <DocumentPage content={catalogDocumentation} path_back="/docs/catalog" />;
}
