import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import MetaList, { SourceLink } from './MetaList';
import { formatLabel, genreLabel, languageName } from '../utils/catalogMeta';

// Details of a book in the library, from its stored record (not from the catalog, which may be gone by now).
export default function ImportedBookDetails({ book, onClose, onRead }) {
	const meta = book.metadata;
	const source = book.source ?? {};
	const author = meta?.author || source.author;
	const fileKind = source.format === 'pdf' ? 'PDF' : 'EPUB';
	const origin = meta?.source ? <SourceLink source={meta.source} /> : source.isGutenberg ? 'Project Gutenberg' : null;

	return (
		<Modal show centered onHide={onClose} contentClassName="app-modal" aria-labelledby="book-details-title">
			<Modal.Header closeButton closeLabel="Cerrar">
				<Modal.Title as="h5" id="book-details-title">{book.title}</Modal.Title>
			</Modal.Header>
			<Modal.Body className="text-start">
				{meta?.description && <p>{meta.description}</p>}
				<MetaList items={[
					['Autor', author],
					['Fuente', origin],
					['Catálogo', book.catalogRef?.name ?? (meta ? 'Talenary' : null)],
					['Idioma', languageName(meta?.language || source.language)],
					['Nivel', meta?.level],
					['Géneros', meta?.genres?.map(genreLabel).join(', ')],
					['Formato de la obra', meta?.format ? formatLabel(meta.format) : null],
					['Año de publicación', meta?.publicationYear],
					['Archivo importado', `${fileKind}${source.fileName ? ` · ${source.fileName}` : ''}`],
					['Capítulos', book.chapterCount],
					['Progreso', `${Math.round(book.progress ?? 0)} %`],
					['Añadido', book.addedAt ? new Date(book.addedAt).toLocaleDateString('es') : null],
				]} />
			</Modal.Body>
			<Modal.Footer>
				<Button variant="brand-outline" onClick={onClose}>Cerrar</Button>
				<Button variant="brand" onClick={onRead}>Leer</Button>
			</Modal.Footer>
		</Modal>
	);
}
