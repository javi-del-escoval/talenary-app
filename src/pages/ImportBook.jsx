import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import '../css/Import.css';

import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import ProgressBar from 'react-bootstrap/ProgressBar';

import useSettingsStorage from '../hooks/useSettingsStorage';
import useCatalogs from '../hooks/useCatalogs';
import ImportInstructionsModal from '../components/ImportInstructionsModal';

import {parseEpub} from '../utils/epubParser';
import {parsePdf} from '../utils/pdfParser';
import {matchCatalog} from '../utils/catalogMatcher';
import {flattenCatalogs} from '../utils/catalogIndex';
import {importBook} from '../utils/importBook';

const LEVEL_LABEL = { exact: 'Coincidencia exacta', likely: 'Coincidencia probable', possible: 'Posible coincidencia' };
const NO_MATCH = 'none';

const describe = (entry) => [entry.title, [].concat(entry.authors ?? entry.author ?? []).join(', ')].filter(Boolean).join(' — ');
const formatSize = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const isPdfFile = (file) => /\.pdf$/i.test(file.name) || file.type === 'application/pdf';

// EpubError / PdfError / ImportError messages are written for the user; anything else gets a generic text.
const messageOf = (error) => (['EpubError', 'PdfError', 'ImportError'].includes(error?.name))
	? error.message
	: 'No se pudo leer el archivo. Puede estar dañado o no ser un EPUB o PDF válido.';

// The info the book will be imported with: for a PDF, what the person typed.
const infoWith = (parsed, edits) => (parsed.format === 'pdf'
	? { ...parsed.info, title: edits.title.trim(), authors: edits.author.trim() ? [edits.author.trim()] : [] }
	: parsed.info);

export default function ImportBook() {
	const { settings } = useSettingsStorage();
	const { catalogs, loading } = useCatalogs(settings.language.learning);
	// Every entry of every catalog of the learning language: matching considers all of them, duplicates included.
	const options = useMemo(() => flattenCatalogs(catalogs).map((item, index) => ({ ...item, key: String(index) })), [catalogs]);
	const optionOf = useMemo(() => new Map(options.map(option => [option.entry, option])), [options]);
	const hasManyCatalogs = catalogs.length > 1;

	// Arriving from the details page of a catalog book: show how to get its file (see BookDetails).
	const location = useLocation();
	const navigate = useNavigate();
	const [requested, setRequested] = useState(() => location.state?.entry ?? null);

	// Forget the history state, so reloading this page doesn't show the modal again.
	useEffect(() => {
		if (location.state?.entry) navigate(location.pathname, { replace: true, state: null });
	}, [location, navigate]);
	
  const [phase, setPhase] = useState('idle'); // idle | processing | preview | saving | done | error
	const [file, setFile] = useState(null);
	const [progress, setProgress] = useState({ pct: 0, label: '' });
	const [parsed, setParsed] = useState(null);
	const [match, setMatch] = useState(null);
	const [choice, setChoice] = useState(NO_MATCH); // key of an option, or NO_MATCH
	const [edits, setEdits] = useState({ title: '', author: '' }); // PDF only
	const [error, setError] = useState('');
	const [savedTitle, setSavedTitle] = useState('');

	const reset = () => {
		setPhase('idle'); setFile(null); setParsed(null); setMatch(null);
		setChoice(NO_MATCH); setError(''); setSavedTitle(''); setEdits({ title: '', author: '' });
	};

	const handleFile = async (event) => {
		const selected = event.target.files[0];
		event.target.value = ''; // allows picking the same file again after an error
		if (!selected) return;

		setFile(selected);
		setProgress({ pct: 0, label: 'Empezando…' });
		setPhase('processing');
		try {
			const result = await (isPdfFile(selected) ? parsePdf : parseEpub)(selected, setProgress);
			const found = matchCatalog(result.info, options.map(option => option.entry));
			setParsed(result);
			setEdits({ title: result.info.title, author: result.info.authors.join('; ') });
			setMatch(found);
			setChoice(found.selected ? optionOf.get(found.selected).key : NO_MATCH);
			setPhase('preview');
		} catch (err) {
			console.error(err);
			setError(messageOf(err));
			setPhase('error');
		}
	};

	// PDF metadata is often wrong or missing: when it is edited, the catalog matches are worked out again.
	const handleEdit = (patch) => {
		const next = { ...edits, ...patch };
		setEdits(next);
		const found = matchCatalog(infoWith(parsed, next), options.map(option => option.entry));
		setMatch(found);
		setChoice(current => (found.candidates.some(c => optionOf.get(c.entry).key === current) ? current
			: found.selected ? optionOf.get(found.selected).key : NO_MATCH));
	};

	const handleImport = async () => {
		setPhase('saving');
		try {
			const chosen = options.find(option => option.key === choice) || null;
			const selection = chosen && { entry: chosen.entry, catalog: { id: chosen.catalog.id, name: chosen.catalog.name } };
			const book = await importBook({ ...parsed, info: infoWith(parsed, edits) }, selection);
			setSavedTitle(book.title);
			setPhase('done');
		} catch (err) {
			console.error(err);
			setError(messageOf(err));
			setPhase('error');
		}
	};

	const info = parsed?.info;
	const isPdf = parsed?.format === 'pdf';
	const totalWords = parsed ? parsed.chapters.reduce((sum, chapter) => sum + chapter.words, 0) : 0;
	const candidateKeys = new Set((match?.candidates || []).map(c => optionOf.get(c.entry).key));
	const withCatalog = (option) => `${describe(option.entry)}${hasManyCatalogs ? ` · ${option.catalog.name}` : ''}`;

	return (
		<div className="import-page px-3 pt-4">
			<h1 className="page-title mb-1">Importar libro</h1>

			{requested && (
				<ImportInstructionsModal entry={requested} onClose={() => setRequested(null)} />
			)}

			{file && phase !== 'idle' && (
				<p className="muted-text small mb-3">{file.name} · {formatSize(file.size)}</p>
			)}

			{phase === 'idle' && (
				<Card className="import-card p-3 m-auto">
					<Form.Group controlId="book-file">
						<Form.Label>Elige un archivo EPUB o PDF</Form.Label>
						<Form.Control type="file" accept=".epub,application/epub+zip,.pdf,application/pdf" onChange={handleFile} disabled={loading} />
					</Form.Group>
					<p className="muted-text small mt-2 mb-0">
						El libro se procesa en tu dispositivo y se guarda para leerlo sin conexión.
						Los PDF deben tener texto que se pueda seleccionar: los documentos escaneados no se pueden importar.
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
					{isPdf ? (
						<>
							<Form.Group controlId="pdf-title" className="mb-2">
								<Form.Label className="small mb-1">Título</Form.Label>
								<Form.Control value={edits.title} onChange={(e) => handleEdit({ title: e.target.value })} isInvalid={!edits.title.trim()} />
							</Form.Group>
							<Form.Group controlId="pdf-author" className="mb-3">
								<Form.Label className="small mb-1">Autor</Form.Label>
								<Form.Control value={edits.author} onChange={(e) => handleEdit({ author: e.target.value })} />
							</Form.Group>
						</>
					) : (
						<>
							<h5 className="mb-0">{info.title}</h5>
							<p className="muted-text mb-1">{info.authors.join(', ') || 'Autor desconocido'}</p>
							<p className="muted-text small mb-3">
								{info.language ? `Idioma: ${info.language}` : 'Idioma desconocido'}
								{info.isGutenberg && ' · Project Gutenberg'}
							</p>
						</>
					)}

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
						{match.candidates.map(({ entry, level }) => {
							const option = optionOf.get(entry);
							return (
								<Form.Check
									key={option.key} type="radio" name="catalog-choice" id={`choice-${option.key}`}
									label={
										<span className="d-flex flex-column align-items-start gap-1">
											<span className="fw-semibold">{describe(entry)}</span>
											{hasManyCatalogs && <span className="small muted-text">Catálogo: {option.catalog.name}</span>}
											<span className="badge-soft">{LEVEL_LABEL[level]}</span>
										</span>
									}
									checked={choice === option.key} onChange={() => setChoice(option.key)}
								/>
							);
						})}
						{match.candidates.length > 0 && (
							<Form.Check
								type="radio" name="catalog-choice" id="choice-none"
								label="Ninguno: importar como libro nuevo"
								checked={choice === NO_MATCH} onChange={() => setChoice(NO_MATCH)}
							/>
						)}
					</div>
					{options.length > 0 && (
						<Form.Select
							size="sm" className="my-2" aria-label="Elegir otro libro del catálogo"
							value={candidateKeys.has(choice) || choice === NO_MATCH ? '' : choice}
							onChange={(e) => e.target.value && setChoice(e.target.value)}
						>
							<option value="">Elegir otro libro del catálogo…</option>
							{options.filter(option => !candidateKeys.has(option.key)).map(option => (
								<option key={option.key} value={option.key}>{withCatalog(option)}</option>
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
						<Button variant="brand" onClick={handleImport} disabled={!infoWith(parsed, edits).title}>Importar libro</Button>
					</div>
				</Card>
			)}
		</div>
	);
}