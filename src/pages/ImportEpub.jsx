import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import '../css/Import.css';

import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import ProgressBar from 'react-bootstrap/ProgressBar';

import useSettingsStorage from '../hooks/useSettingsStorage';
import GutenbergDownloadModal from '../components/GutenbergDownloadModal';

const catalogs = import.meta.glob('../data/*_catalog.json', { eager: true, import: 'default' });

import {parseEpub} from '../utils/epubParser';
import {matchCatalog} from '../utils/catalogMatcher';
import {importBook} from '../utils/importBook';

const LEVEL_LABEL = { exact: 'Coincidencia exacta', likely: 'Coincidencia probable', possible: 'Posible coincidencia' };
const NO_MATCH = 'none';

const describe = (entry) => [entry.title, [].concat(entry.authors ?? entry.author ?? []).join(', ')].filter(Boolean).join(' — ');
const formatSize = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// EpubError / ImportError messages are written for the user; anything else gets a generic text.
const messageOf = (error) => (error?.name === 'EpubError' || error?.name === 'ImportError')
	? error.message
	: 'No se pudo leer el archivo. Puede estar dañado o no ser un EPUB válido.';

export default function ImportEpub() {
  const { settings } = useSettingsStorage();
  const catalog = catalogs[`../data/${settings.language.learning}_catalog.json`] ?? [];

	// Arriving from a catalog book that isn't in the library: show how to download it (see Explorer.openCatalogBook).
	const location = useLocation();
	const navigate = useNavigate();
	const [requestedId, setRequestedId] = useState(() => location.state?.catalogId ?? null);
	const requested = catalog.find(entry => entry.id === requestedId);
	const downloadEntry = requested?.source?.url?.startsWith('https://www.gutenberg.org/') ? requested : null;

	// Forget the history state, so reloading this page doesn't show the modal (and open a tab) again.
	useEffect(() => {
		if (location.state?.catalogId) navigate(location.pathname, { replace: true, state: null });
	}, [location, navigate]);
	
  const [phase, setPhase] = useState('idle'); // idle | processing | preview | saving | done | error
	const [file, setFile] = useState(null);
	const [progress, setProgress] = useState({ pct: 0, label: '' });
	const [parsed, setParsed] = useState(null);
	const [match, setMatch] = useState(null);
	const [choice, setChoice] = useState(NO_MATCH); // catalog entry id, or NO_MATCH
	const [error, setError] = useState('');
	const [savedTitle, setSavedTitle] = useState('');

	const reset = () => {
		setPhase('idle'); setFile(null); setParsed(null); setMatch(null);
		setChoice(NO_MATCH); setError(''); setSavedTitle('');
	};

	const handleFile = async (event) => {
		const selected = event.target.files[0];
		event.target.value = ''; // allows picking the same file again after an error
		if (!selected) return;

		setFile(selected);
		setProgress({ pct: 0, label: 'Empezando…' });
		setPhase('processing');
		try {
			const result = await parseEpub(selected, setProgress);
			const found = matchCatalog(result.info, catalog);
			setParsed(result);
			setMatch(found);
			setChoice(found.selected ? found.selected.id : NO_MATCH);
			setPhase('preview');
		} catch (err) {
			console.error(err);
			setError(messageOf(err));
			setPhase('error');
		}
	};

	const handleImport = async () => {
		setPhase('saving');
		try {
			const entry = catalog.find(item => item.id === choice) || null;
			const book = await importBook(parsed, entry);
			setSavedTitle(book.title);
			setPhase('done');
		} catch (err) {
			console.error(err);
			setError(messageOf(err));
			setPhase('error');
		}
	};

	const info = parsed?.info;
	const totalWords = parsed ? parsed.chapters.reduce((sum, chapter) => sum + chapter.words, 0) : 0;
	const candidateIds = new Set((match?.candidates || []).map(c => c.entry.id));

	return (
		<div className="import-page px-3 pt-4">
			<h1 className="page-title mb-1">Importar EPUB</h1>

			{downloadEntry && (
				<GutenbergDownloadModal entry={downloadEntry} onClose={() => setRequestedId(null)} />
			)}

			{file && phase !== 'idle' && (
				<p className="muted-text small mb-3">{file.name} · {formatSize(file.size)}</p>
			)}

			{phase === 'idle' && (
				<Card className="import-card p-3 m-auto">
					<Form.Group controlId="epub-file">
						<Form.Label>Elige un archivo EPUB de tu dispositivo</Form.Label>
						<Form.Control type="file" accept=".epub,application/epub+zip" onChange={handleFile} />
					</Form.Group>
					<p className="muted-text small mt-2 mb-0">
						El libro se procesa en tu dispositivo y se guarda para leerlo sin conexión.
					</p>
				</Card>
			)}

			{(phase === 'processing' || phase === 'saving') && (
				<Card className="import-card p-3 m-auto">
					<p className="mb-2">{phase === 'saving' ? 'Guardando el libro…' : progress.label}</p>
					<ProgressBar variant="book" animated now={phase === 'saving' ? 100 : progress.pct} aria-label="Progreso de la importación" />
				</Card>
			)}

			{phase === 'error' && (
				<Card className="import-card p-3 m-auto">
					<Alert variant="danger" className="text-start">{error}</Alert>
					<Button variant="brand" onClick={reset}>Elegir otro archivo</Button>
				</Card>
			)}

			{phase === 'done' && (
				<Card className="import-card p-3 m-auto">
					<Alert variant="success" className="text-start">«{savedTitle}» se añadió a tu biblioteca.</Alert>
					<div className="d-flex gap-2 justify-content-center">
						<Button as={Link} to="/explore" variant="brand">Ver mi biblioteca</Button>
						<Button variant="brand-outline" onClick={reset}>Importar otro</Button>
					</div>
				</Card>
			)}

			{phase === 'preview' && parsed && (
				<Card className="import-card p-3 m-auto text-start">
					<h5 className="mb-0">{info.title}</h5>
					<p className="muted-text mb-1">{info.authors.join(', ') || 'Autor desconocido'}</p>
					<p className="muted-text small mb-3">
						{info.language ? `Idioma: ${info.language}` : 'Idioma desconocido'}
						{info.isGutenberg && ' · Project Gutenberg'}
					</p>

					<h6>Catálogo</h6>
					{match.status === 'none' && (
						<p className="small">No coincide con ningún libro del catálogo. Se importará como libro nuevo.</p>
					)}
					{match.status === 'matched' && (
						<p className="small">Este libro coincide con una entrada del catálogo. Confírmala o cámbiala.</p>
					)}
					{match.status === 'confirm' && (
						<p className="small">Hay posibles coincidencias en el catálogo. Elige la correcta o importa el libro como nuevo.</p>
					)}
					<div className="choice-list">
						{match.candidates.map(({ entry, level }) => (
							<Form.Check
								key={entry.id} type="radio" name="catalog-choice" id={`choice-${entry.id}`}
								label={
									<span className="d-flex flex-column align-items-start gap-1">
										<span className="fw-semibold">{describe(entry)}</span>
										<span className="badge-soft">{LEVEL_LABEL[level]}</span>
									</span>
								}
								checked={choice === entry.id} onChange={() => setChoice(entry.id)}
							/>
						))}
						{match.candidates.length > 0 && (
							<Form.Check
								type="radio" name="catalog-choice" id="choice-none"
								label="Ninguno: importar como libro nuevo"
								checked={choice === NO_MATCH} onChange={() => setChoice(NO_MATCH)}
							/>
						)}
					</div>
					{catalog.length > 0 && (
						<Form.Select
							size="sm" className="my-2" aria-label="Elegir otro libro del catálogo"
							value={candidateIds.has(choice) || choice === NO_MATCH ? '' : choice}
							onChange={(e) => e.target.value && setChoice(e.target.value)}
						>
							<option value="">Elegir otro libro del catálogo…</option>
							{catalog.filter(entry => !candidateIds.has(entry.id)).map(entry => (
								<option key={entry.id} value={entry.id}>{describe(entry)}</option>
							))}
						</Form.Select>
					)}

					<h6 className="mt-3">Capítulos</h6>
					<p className="small mb-1">{parsed.chapters.length} capítulos · {totalWords.toLocaleString()} palabras</p>
					<ol className="chapter-summary small ps-4 mb-3">
						{parsed.chapters.map((chapter, i) => (
							<li key={i}>{chapter.title} <span className="muted-text">({chapter.words.toLocaleString()} palabras)</span></li>
						))}
					</ol>
					{parsed.notes.map(note => <p key={note} className="muted-text small mb-1">{note}</p>)}

					<div className="d-flex gap-2 justify-content-end mt-3">
						<Button variant="brand-outline" onClick={reset}>Cancelar</Button>
						<Button variant="brand" onClick={handleImport}>Importar libro</Button>
					</div>
				</Card>
			)}
		</div>
	);
}