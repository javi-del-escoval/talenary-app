import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import { isGutenbergUrl, parseHttpsUrl } from '../utils/sourceUrl';

// Explains how to get the file of a catalog book that is not in the library yet. The source page is opened only
// by the person, with the link button: nothing opens on its own (no popup blockers, no surprise navigation).
// Project Gutenberg gets its specific steps; any other source gets generic ones; no valid link, no button.
export default function ImportInstructionsModal({ entry, onClose }) {
	const url = parseHttpsUrl(entry.source?.url);
	const gutenberg = isGutenbergUrl(entry.source?.url);
	const sourceName = typeof entry.source?.name === 'string' ? entry.source.name.trim() : '';
	const provider = gutenberg ? 'Project Gutenberg' : sourceName || url?.hostname || '';

	return (
		<Modal show centered onHide={onClose} contentClassName="app-modal">
			<Modal.Header closeButton closeLabel="Cerrar">
				<Modal.Title as="h5">Aún no tienes «{entry.title}»</Modal.Title>
			</Modal.Header>
			<Modal.Body className="text-start">
				{!url && (
					<p className="mb-0">
						Este libro no está en tu biblioteca y su entrada del catálogo no tiene un enlace de origen válido.
						Si ya tienes el archivo (EPUB, o PDF con texto), elígelo en <strong>Elige un archivo EPUB o PDF</strong>.
					</p>
				)}
				{url && (
					<>
						<p>
							Este libro no está en tu biblioteca. Para leerlo, consigue el archivo en la página de {provider} e impórtalo aquí:
						</p>
						{gutenberg ? (
							<ol className="ps-4">
								<li>En la página de Project Gutenberg, busca la tabla <strong>Download This eBook</strong>.</li>
								<li>Pulsa un enlace <strong>EPUB</strong>. Cualquiera sirve; <em>EPUB (no images)</em> pesa menos y la app no muestra imágenes.</li>
								<li>Vuelve a esta pestaña y elige el archivo descargado en <strong>Elige un archivo EPUB o PDF</strong>.</li>
							</ol>
						) : (
							<ol className="ps-4">
								<li>Abre la página de {provider} con el botón de abajo.</li>
								<li>Busca la descarga y elige un archivo compatible: <strong>EPUB</strong>, o <strong>PDF</strong> con texto seleccionable, si el sitio ofrece alguno.</li>
								<li>Vuelve a esta pestaña y elige el archivo descargado en <strong>Elige un archivo EPUB o PDF</strong>.</li>
							</ol>
						)}
						<p className="muted-text small mb-0">
							La página se abre en una pestaña nueva solo cuando pulsas el botón.
							{!gutenberg && ' Si el sitio no ofrece un EPUB ni un PDF con texto, Talenary no puede importar este libro desde allí.'}
						</p>
					</>
				)}
			</Modal.Body>
			<Modal.Footer>
				<Button variant="brand-outline" onClick={onClose}>Cerrar</Button>
				{url && (
					<Button as="a" variant="brand" href={url.href} target="_blank" rel="noopener noreferrer">
						Abrir la página de origen
					</Button>
				)}
			</Modal.Footer>
		</Modal>
	);
}
