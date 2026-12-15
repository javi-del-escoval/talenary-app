import { Link } from "react-router";
import MarkdownDocument from "./MarkdownDocument";
import "../css/Documents.css";

export default function DocumentPage({ content, path_back='/' }) {
  return (
    <main className="document-page">
      <div className="document-shell">
        <Link className="document-back-link" to={path_back}>
          <span aria-hidden="true">←</span>
          Volver a Talenary
        </Link>
        <MarkdownDocument content={content} />
      </div>
    </main>
  );
}
