import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import "../css/Explorer.css";

import BookRow from '../components/BookRow';
import ImportedBookDetails from '../components/ImportedBookDetails';

import Button from 'react-bootstrap/Button';

import useSettingsStorage from '../hooks/useSettingsStorage'
import useBookStorage, { writeOpenBook } from '../hooks/useBookStorage'
import useCatalogs from '../hooks/useCatalogs';

import { exportBookAsSample } from '../utils/exportBook';
import { listBooks } from '../utils/bookDB';
import { findImportedBook } from '../utils/importBook';
import { aggregateCatalogs } from '../utils/catalogIndex';
import { GENRES, LEVELS as LEVEL_ORDER } from '../utils/catalogMeta';

const levelRank = (level) => { const i = LEVEL_ORDER.indexOf(level); return i < 0 ? LEVEL_ORDER.length : i; };

// Catalog books may not be in the library yet: clicking one is handled by openCatalogBook (see Explorer below).
// The id includes the catalog: entry ids are only unique inside their own catalog.
const catalogItem = ({ catalog, entry }, onOpen) => ({
	id: `${catalog.id}/${entry.id}`,
	title: entry.title,
	level: entry.level,
	onOpen: () => onOpen(catalog, entry),
});

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(null); // genre slug, or null = all genres
	const {settings} = useSettingsStorage();
	const {books} = useBookStorage();
	const navigate = useNavigate();

	const { catalogs } = useCatalogs(settings.language.learning);
	const [detailsBook, setDetailsBook] = useState(null); // library book whose details are open

	// Already imported: read it. Otherwise: its details page, from where the book can be imported.
	// The library is read at click time, so the answer is current even before useBookStorage has loaded.
	const openCatalogBook = async (catalog, entry) => {
		let imported = null;
		try {
			imported = findImportedBook(entry, await listBooks(), catalog.id);
		} catch (error) {
			console.error('Could not read the library', error);
		}
		if (imported) {
			writeOpenBook(imported.id);
			navigate('/reader');
		} else {
			navigate(`/book/${encodeURIComponent(catalog.id)}/${encodeURIComponent(entry.id)}`);
		}
	};

	// Built-in catalog plus the imported ones of this language; the same book in two catalogs is shown once.
	const catalogEntries = useMemo(() => aggregateCatalogs(catalogs), [catalogs]);
	const visibleGenres = selectedGenre ? GENRES.filter(genre => genre.slug === selectedGenre) : GENRES;
	const booksOf = (slug) => catalogEntries
		.filter(({ entry }) => entry.genres?.includes(slug))
		.sort((a, b) => levelRank(a.entry.level) - levelRank(b.entry.level))
		.map(item => catalogItem(item, openCatalogBook));

	const toItem = (book) => ({ id: book.id, title: book.title, level: book.metadata?.level, progress: book.progress, onDetails: () => setDetailsBook(book) });
	const inProgress = books
		.filter(book => book.progress > 0 && book.progress < 100)
		.sort((a, b) => (b.lastReadAt ?? 0) - (a.lastReadAt ?? 0));

	return (
	<>
		<div className='page-head'>
			<h1 className='page-title'>Explorar</h1>
			<Button as={Link} to='/import' variant='brand-outline'>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
				Importar libro
			</Button>
		</div>
		{/* Genre Selector */}
		<div className='d-flex gap-2 overflow-auto no-scrollbar px-3 pt-3 pb-1'>
			<Button
				variant='explorer'
				className='rounded-pill text-nowrap'
				active={selectedGenre === null}
				onClick={() => selectGenre(null)}
			>Todos</Button>
			{GENRES.map((genre) => (
				<Button
					key={genre.slug}
					variant='explorer'
					className='rounded-pill text-nowrap'
					active={selectedGenre === genre.slug}
					onClick={() => selectGenre(selectedGenre === genre.slug ? null : genre.slug)}
				>{genre.label}</Button>
			))}
		</div>
		{/* Keep Reading */}
		{inProgress.length > 0 && (
			<BookRow title="Continuar leyendo" items={inProgress.map(toItem)} />
		)}
		{books.length > 0 && (
			<BookRow title="Mi biblioteca" items={books.map(toItem)} />
		)}
		{import.meta.env.DEV && books.map(book => (
			<Button key={book.id} size='sm' variant='outline-secondary' className='m-1' onClick={() => exportBookAsSample(book.id)}>
				Export “{book.title}” as sample
			</Button>
		))}
		{/* Catalog genres */}
		{visibleGenres.map((genre) => (
			<BookRow
				key={genre.slug}
				title={genre.label}
				items={booksOf(genre.slug)}
				emptyMessage="El catálogo aún no tiene libros en esta categoría."
			/>
		))}
		{detailsBook && (
			<ImportedBookDetails
				book={detailsBook}
				onClose={() => setDetailsBook(null)}
				onRead={() => { writeOpenBook(detailsBook.id); navigate('/reader'); }}
			/>
		)}
	</>
	)
}