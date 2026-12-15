import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import '../css/Import.css';

import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

import MetaList, { SourceLink } from '../components/MetaList';
import { writeOpenBook } from '../hooks/useBookStorage';
import { getCatalog, listBooks } from '../utils/bookDB';
import { builtinCatalogs } from '../utils/catalogs';
import { isBuiltinId } from '../utils/catalogIndex';
import { findImportedBook } from '../utils/importBook';
import { formatLabel, genreLabel, languageName } from '../utils/catalogMeta';

// Details of a catalog book: /book/<catalog id>/<entry id>. The entry is looked up in its catalog every time, so
// the address works after a reload or as a link, and an entry that no longer exists is reported instead of
// opening some other book.
export default function BookDetails() {
	const { catalogId, entryId } = useParams();
	const navigate = useNavigate();
	const key = `${catalogId}/${entryId}`;
	const [loaded, setLoaded] = useState({ key: null });

	useEffect(() => {
		let ignore = false;
		(async () => {
			let catalog = null;
			try {
				catalog = isBuiltinId(catalogId)
					? builtinCatalogs().find(item => item.id === catalogId) ?? null
					: (await getCatalog(catalogId)) ?? null;
			} catch (error) {
				console.error('Could not read the catalog', error);
			}
			const entry = catalog?.entries.find(item => item.id === entryId) ?? null;
			let imported = null;
			if (entry) {
				try { imported = findImportedBook(entry, await listBooks(), catalog.id); } catch (error) { console.error('Could not read the library', error); }
			}
			if (!ignore) setLoaded({ key, catalog, entry, imported });
		})();
		return () => { ignore = true; };
	}, [catalogId, entryId, key]);

	if (loaded.key !== key) {
		return <div className="import-page px-3 pt-4"><p className="muted-text" role="status">Cargando…</p></div>;
	}

	const { catalog, entry, imported } = loaded;
	if (!entry) {
		return (
			<div className="import-page px-3 pt-4">
				<Card className="import-card p-3 m-auto text-start">
					<h1 className="page-title h4">No encontramos este libro</h1>
					<p>
						Es posible que el catálogo al que pertenece se haya quitado o que el enlace no sea correcto.
						Los libros que ya importaste siguen en tu biblioteca.
					</p>
					<div><Button as={Link} to="/explore" variant="brand">Volver a Explorar</Button></div>
				</Card>
			</div>
		);
	}

	const authors = [].concat(entry.authors ?? entry.author ?? []).join(', ');
	const read = () => { writeOpenBook(imported.id); navigate('/reader'); };
	const startImport = () => navigate('/import', { state: { entry, catalogId: catalog.id } });

	return (
		<div className="import-page px-3 pt-4">
			<Card className="import-card p-3 m-auto text-start">
				<h1 className="page-title h3 mb-1">{entry.title}</h1>
				{authors && <p className="muted-text mb-3">{authors}</p>}
				{entry.description && <p>{entry.description}</p>}
				<MetaList items={[
					['Fuente', <SourceLink key="source" source={entry.source} />],
					['Catálogo', catalog.name],
					['Idioma', languageName(entry.language)],
					['Nivel', entry.level],
					['Géneros', entry.genres?.map(genreLabel).join(', ')],
					['Formato', entry.format ? formatLabel(entry.format) : null],
					['Año de publicación', entry.publicationYear],
					['Traductor', entry.translator],
				]} />
				<div className="d-flex flex-wrap gap-2 justify-content-end mt-3">
					<Button as={Link} to="/explore" variant="brand-outline">Volver</Button>
					{imported
						? <Button variant="brand" onClick={read}>Leer ahora</Button>
						: <Button variant="brand" onClick={startImport}>Importar libro</Button>}
				</div>
				{!imported && (
					<p className="muted-text small mt-3 mb-0">
						Talenary no incluye los libros: te explicaremos cómo conseguir el archivo y lo importarás desde tu dispositivo.
					</p>
				)}
			</Card>
		</div>
	);
}
