import { useCallback, useEffect, useState } from 'react';

import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

const DELAY_SECONDS = 15;

// Explains how to get a catalog book's EPUB from Project Gutenberg and opens the book's page
// in a new tab after DELAY_SECONDS (or right away with the button). Closing the modal cancels the countdown.
export default function GutenbergDownloadModal({ entry, onClose }) {
	const url = entry.source.url;
	const [secondsLeft, setSecondsLeft] = useState(DELAY_SECONDS);
	const [status, setStatus] = useState('waiting'); // waiting | opened | blocked

	const openPage = useCallback(() => {
		const tab = window.open(url, '_blank');
		if (tab) {
			tab.opener = null; // the new page must not be able to reach this one
			setStatus('opened');
		} else {
			setStatus('blocked'); // the browser refused a tab that wasn't opened by a click
		}
	}, [url]);

	useEffect(() => {
		if (status !== 'waiting') return;
		const timer = setTimeout(() => {
			if (secondsLeft <= 1) openPage();
			else setSecondsLeft(secondsLeft - 1);
		}, 1000);
		return () => clearTimeout(timer);
	}, [status, secondsLeft, openPage]);

	return (
		<Modal show centered onHide={onClose} contentClassName="gutenberg-modal">
			<Modal.Header closeButton closeLabel="Cerrar">
				<Modal.Title as="h5">Aún no tienes «{entry.title}»</Modal.Title>
			</Modal.Header>
			<Modal.Body className="text-start">
				<p>Este libro no está en tu biblioteca. Para leerlo, descarga el EPUB gratis y luego impórtalo aquí:</p>
				<ol className="ps-4">
					<li>En la página de Project Gutenberg, busca la tabla <strong>Download This eBook</strong>.</li>
					<li>Pulsa un enlace <strong>EPUB</strong>. Cualquiera sirve; <em>EPUB (no images)</em> pesa menos y la app no muestra imágenes.</li>
					<li>Vuelve a esta pestaña y elige el archivo descargado en <strong>Elige un archivo EPUB</strong>.</li>
				</ol>

				{status === 'waiting' && (
					<p className="muted-text mb-0">Abriremos Project Gutenberg en otra pestaña en {secondsLeft} s.</p>
				)}
				{status === 'opened' && (
					<p className="muted-text mb-0">Project Gutenberg se abrió en otra pestaña.</p>
				)}
				{status === 'blocked' && (
					<Alert variant="warning" className="mb-0">
						Tu navegador bloqueó la pestaña nueva. Pulsa «Abrir ahora».
					</Alert>
				)}
			</Modal.Body>
			<Modal.Footer>
				<Button variant="brand-outline" onClick={onClose}>Cerrar</Button>
				<Button variant="brand" onClick={openPage}>{status === 'opened' ? 'Abrir de nuevo' : 'Abrir ahora'}</Button>
			</Modal.Footer>
		</Modal>
	);
}
