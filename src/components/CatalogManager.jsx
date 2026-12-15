import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import ProgressBar from 'react-bootstrap/ProgressBar';

import { languageName } from '../utils/catalogMeta';
import useSettingsStorage from '../hooks/useSettingsStorage';
import { deleteCatalog, getCatalog, saveCatalog } from '../utils/bookDB';
import { loadAllCatalogs } from '../utils/catalogs';
import { CatalogError, CATALOG_LIMITS, prepareCatalog, validateCatalogName } from '../utils/catalogValidator';
import { importPackage, inspectPackage } from '../utils/packageImport';

const KNOWN_ERRORS = ['CatalogError', 'PackageError'];
const messageOf = (error) => (KNOWN_ERRORS.includes(error?.name) ? error.message : 'No se pudo completar la importación. El archivo puede estar dañado o no haber espacio suficiente.');

// Settings: list of catalogs (the built-in ones can't be removed), import of a catalog file (.json) or of a
// package (.zip: catalog + books). Removing a catalog never deletes books or reading progress.
export default function CatalogManager() {
	const { settings } = useSettingsStorage();
	const [catalogs, setCatalogs] = useState([]);
	const [phase, setPhase] = useState('idle'); // idle | reading | confirm | importing
	const [pending, setPending] = useState(null); // { kind, catalog, pkg?, name }
	const [progress, setProgress] = useState({ pct: 0, label: '' });
	const [message, setMessage] = useState(null); // { variant, text, details? }
	const [nameError, setNameError] = useState('');

	const [reload, setReload] = useState(0);
	const refresh = () => setReload(count => count + 1);
	useEffect(() => {
		let ignore = false;
		loadAllCatalogs()
			.then(list => { if (!ignore) setCatalogs(list); })
			.catch(error => console.error('Could not read the catalogs', error));
		return () => { ignore = true; };
	}, [reload]);

	const fail = (error) => {
		console.error(error);
		setMessage({ variant: 'danger', text: messageOf(error) });
		setPending(null);
		setPhase('idle');
	};

	const chooseCatalog = async (event) => {
		const file = event.target.files[0];
		event.target.value = '';
		if (!file) return;
		setMessage(null); setPhase('reading');
		try {
			if (file.size > CATALOG_LIMITS.maxBytes) throw new CatalogError('too-big', `El archivo es demasiado grande (máximo ${CATALOG_LIMITS.maxBytes / 1024 / 1024} MB).`);
			const catalog = await prepareCatalog(new Uint8Array(await file.arrayBuffer()), file.name);
			if (await getCatalog(catalog.id)) throw new CatalogError('exists', 'Este catálogo ya está importado.');
			setPending({ kind: 'catalog', catalog, name: catalog.name, fileName: file.name, size: file.size });
			setPhase('confirm');
		} catch (error) { fail(error); }
	};

	const choosePackage = async (event) => {
		const file = event.target.files[0];
		event.target.value = '';
		if (!file) return;
		setMessage(null); setPhase('reading');
		try {
			const pkg = await inspectPackage(file);
			setPending({ kind: 'package', catalog: pkg.catalog, pkg, name: pkg.catalog.name });
			setPhase('confirm');
		} catch (error) { fail(error); }
	};

	const confirmImport = async () => {
		let name;
		try { name = validateCatalogName(pending.name); } catch (error) { setNameError(error.message); return; }
		setNameError('');
		setPhase('importing');
		setProgress({ pct: 0, label: 'Empezando…' });
		try {
			if (pending.kind === 'catalog') {
				const { catalog } = pending;
				await saveCatalog({
					id: catalog.id, name, language: catalog.language, entries: catalog.entries,
					entryCount: catalog.entries.length, importedAt: Date.now(),
					source: { kind: 'json', fileName: pending.fileName, size: pending.size },
				});
				setMessage({ variant: 'success', text: `Se importó el catálogo «${name}» (${catalog.entries.length} libros).` });
			} else {
				const result = await importPackage(pending.pkg, name, setProgress);
				const lines = [`Se importó el catálogo «${result.catalog.name}» (${result.catalog.entryCount} libros) y ${result.imported.length} ${result.imported.length === 1 ? 'libro' : 'libros'}.`];
				if (result.duplicates.length) lines.push(`Ya estaban en tu biblioteca y no se modificaron: ${result.duplicates.map(item => `«${item.title}»`).join(', ')}.`);
				if (result.withoutFile) lines.push(`${result.withoutFile} ${result.withoutFile === 1 ? 'libro del catálogo no traía' : 'libros del catálogo no traían'} archivo: podrás importarlos después desde Explorar.`);
				setMessage({ variant: 'success', text: lines.join('\n') });
			}
			setPending(null);
			setPhase('idle');
			refresh();
		} catch (error) {
			if (error?.name === 'ConstraintError') fail(new CatalogError('exists', 'Este catálogo ya está importado.'));
			else if (error?.name === 'QuotaExceededError') fail(new CatalogError('quota', 'No hay espacio suficiente en el dispositivo.'));
			else fail(error);
		}
	};

	const remove = async (catalog) => {
		if (!window.confirm(`¿Quitar el catálogo «${catalog.name}»?\nLos libros que ya importaste y tu progreso se conservan.`)) return;
		try {
			await deleteCatalog(catalog.id);
			setMessage({ variant: 'success', text: `Se quitó el catálogo «${catalog.name}».` });
			refresh();
		} catch (error) { fail(error); }
	};

	const busy = phase !== 'idle';

	return (
		<Card className='mx-auto mt-4 language-card text-start'>
			<Card.Body>
				<p className='eyebrow'>Catálogos</p>
				<p className='small muted-text mb-0'>
					Los catálogos importados se suman al catálogo incluido en Explorar. Solo se muestran los de tu idioma de aprendizaje;
					los demás se conservan por si cambias de idioma.
				</p>

				<ul className='catalog-list'>
					{catalogs.map(catalog => (
						<li key={catalog.id}>
							<div>
								<div className='catalog-name'>{catalog.name}</div>
								<div className='small muted-text'>
									{languageName(catalog.language)} · {catalog.entries.length} libros
									{catalog.builtin && ' · Incluido'}
									{catalog.language !== settings.language.learning && ' · No se muestra (otro idioma)'}
								</div>
							</div>
							{!catalog.builtin && (
								<Button size='sm' variant='brand-outline' disabled={busy} onClick={() => remove(catalog)} aria-label={`Quitar el catálogo ${catalog.name}`}>Quitar</Button>
							)}
						</li>
					))}
				</ul>

				<hr />

				{message && <Alert variant={message.variant} dismissible onClose={() => setMessage(null)} className='catalog-message'>{message.text}</Alert>}

				{phase === 'reading' && <p role='status' className='mb-0'>Comprobando el archivo…</p>}

				{phase === 'importing' && (
					<>
						<p className='mb-2'>{progress.label}</p>
						<ProgressBar variant='book' animated now={progress.pct} aria-label='Progreso de la importación' />
					</>
				)}

				{phase === 'confirm' && pending && (
					<>
						<Form.Group controlId='catalog-name' className='mb-2'>
							<Form.Label>Nombre del catálogo</Form.Label>
							<Form.Control
								value={pending.name} maxLength={CATALOG_LIMITS.maxNameLength} isInvalid={Boolean(nameError)}
								onChange={(event) => setPending({ ...pending, name: event.target.value })}
							/>
							<Form.Control.Feedback type='invalid'>{nameError}</Form.Control.Feedback>
						</Form.Group>
						<p className='small muted-text'>
							{languageName(pending.catalog.language)} · {pending.catalog.entries.length} libros
							{pending.kind === 'package' && ` · ${pending.pkg.files.length} con archivo para importar`}
						</p>
						<div className='d-flex gap-2 justify-content-end'>
							<Button variant='brand-outline' onClick={() => { setPending(null); setNameError(''); setPhase('idle'); }}>Cancelar</Button>
							<Button variant='brand' onClick={confirmImport}>Importar</Button>
						</div>
					</>
				)}

				{phase === 'idle' && (
					<>
						<Form.Group controlId='catalog-file' className='mb-3'>
							<Form.Label>Importar un catálogo (.json)</Form.Label>
							<Form.Control type='file' accept='.json,application/json' onChange={chooseCatalog} />
						</Form.Group>
						<Form.Group controlId='package-file'>
							<Form.Label>Importar un paquete con catálogo y libros (.zip)</Form.Label>
							<Form.Control type='file' accept='.zip,application/zip' onChange={choosePackage} />
						</Form.Group>
						<p className='small muted-text mt-2 mb-0'>
							Todo se procesa en tu dispositivo. Importa solo archivos que tengas derecho a usar. Formato: <Link to='/docs/catalog'>documentación de catálogos</Link>.
						</p>
					</>
				)}
			</Card.Body>
		</Card>
	);
}
