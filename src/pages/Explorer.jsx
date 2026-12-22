import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import "../css/Explorer.css";

import BookRow from '../components/BookRow';
import ImportedBookDetails from '../components/ImportedBookDetails';

import Button from 'react-bootstrap/Button';

import useSettingsStorage from '../hooks/useSettingsStorage'
import useBookStorage, { writeOpenBook } from '../hooks/useBookStorage'
import useCatalogs from '../hooks/useCatalogs';
import { isBookIn } from '../utils/languages';

import { exportBookAsSample } from '../utils/exportBook';
import { listBooks } from '../utils/bookDB';
import { findImportedBook } from '../utils/importBook';
import { aggregateCatalogs } from '../utils/catalogIndex';
import { GENRES, LEVELS as LEVEL_ORDER } from '../utils/catalogMeta';

const levelRank = (level) => { const i = LEVEL_ORDER.indexOf(level); return i < 0 ? LEVEL_ORDER.length : i; };

const byLevel = (a, b) => levelRank(a.entry.level) - levelRank(b.entry.level);
const toggle = (list, value) => list.includes(value) ? list.filter(item => item !== value) : [...list, value];

export default function Explorer() {
	const [selectedGenres, setSelectedGenres] = useState([]); // genre slugs, empty = all genres
	const [selectedLevels, setSelectedLevels] = useState([]); // empty = all levels
	const {settings} = useSettingsStorage();
	const {books, loading: loadingBooks} = useBookStorage();
	const navigate = useNavigate();

	const { catalogs, loading: loadingCatalogs } = useCatalogs(settings.language.learning);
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
	const shelf = books.filter(book => isBookIn(book, settings.language.learning));

	// Books matching no catalog have no genres or level, so an active filter hides them.
	const matches = (meta) =>
		(!selectedGenres.length || meta?.genres?.some(genre => selectedGenres.includes(genre)))
		&& (!selectedLevels.length || selectedLevels.includes(meta?.level));

	const toItem = (book) => ({ id: book.id, title: book.title, level: book.metadata?.level, progress: book.progress, onDetails: () => setDetailsBook(book) });

	// Catalog books may not be in the library yet: clicking one is handled by openCatalogBook.
	// The id includes the catalog: entry ids are only unique inside their own catalog.
	const catalogItem = ({ catalog, entry }) => {
		const book = findImportedBook(entry, books, catalog.id);
		return {
			id: `${catalog.id}/${entry.id}`,
			title: entry.title,
			level: entry.level,
			progress: book?.progress,
			notDownloaded: !loadingBooks && !book,
			onDetails: book ? () => setDetailsBook(book) : undefined,
			onOpen: () => openCatalogBook(catalog, entry),
		};
	};

	const visibleGenres = selectedGenres.length ? GENRES.filter(genre => selectedGenres.includes(genre.slug)) : GENRES;
	const booksOf = (slug) => catalogEntries
		.filter(({ entry }) => entry.genres?.includes(slug) && matches(entry))
		.sort(byLevel)
		.map(catalogItem);

	// Imported catalogs and bundles get their own row, with all their books. Their downloaded books are left out
	// of the library; once the catalog is removed, they show up there again.
	const importedCatalogs = catalogs.filter(catalog => !catalog.builtin);
	const importedIds = new Set(importedCatalogs.map(catalog => catalog.id));
	const libraryBooks = loadingCatalogs ? [] : shelf.filter(book => !importedIds.has(book.catalogRef?.id) && matches(book.metadata));
	const rowOf = (catalog) => catalog.entries
		.map(entry => ({ catalog, entry }))
		.filter(({ entry }) => matches(entry))
		.sort(byLevel)
		.map(catalogItem);

	const inProgress = shelf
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
		{/* Genre and level selectors: several of each can be active */}
		<div className='d-flex gap-2 overflow-auto no-scrollbar px-3 pt-3 pb-1'>
			<Button
				variant='explorer'
				className='rounded-pill text-nowrap'
				active={!selectedGenres.length}
				onClick={() => setSelectedGenres([])}
			>Todos</Button>
			{GENRES.map((genre) => (
				<Button
					key={genre.slug}
					variant='explorer'
					className='rounded-pill text-nowrap'
					active={selectedGenres.includes(genre.slug)}
					aria-pressed={selectedGenres.includes(genre.slug)}
					onClick={() => setSelectedGenres(toggle(selectedGenres, genre.slug))}
				>{genre.label}</Button>
			))}
		</div>
		<div className='d-flex gap-2 overflow-auto no-scrollbar px-3 pt-2 pb-1'>
			<Button
				variant='explorer'
				className='rounded-pill text-nowrap'
				active={!selectedLevels.length}
				onClick={() => setSelectedLevels([])}
			>Todos los niveles</Button>
			{LEVEL_ORDER.map((level) => (
				<Button
					key={level}
					variant='explorer'
					className='rounded-pill text-nowrap'
					active={selectedLevels.includes(level)}
					aria-pressed={selectedLevels.includes(level)}
					onClick={() => setSelectedLevels(toggle(selectedLevels, level))}
				>{level}</Button>
			))}
		</div>
		{/* Keep Reading */}
		{inProgress.length > 0 && (
			<BookRow title="Continuar leyendo" items={inProgress.map(toItem)} />
		)}
		{libraryBooks.length > 0 && (
			<BookRow title="Mi biblioteca" items={libraryBooks.map(toItem)} />
		)}
		{import.meta.env.DEV && books.map(book => (
			<Button key={book.id} size='sm' variant='outline-secondary' className='m-1' onClick={() => exportBookAsSample(book.id)}>
				Export “{book.title}” as sample
			</Button>
		))}
		{/* Imported catalogs and bundles */}
		{importedCatalogs.map((catalog) => (
			<BookRow
				key={catalog.id}
				title={catalog.name}
				items={rowOf(catalog)}
				emptyMessage="No hay libros con estos filtros."
			/>
		))}
		{/* Catalog genres */}
		{visibleGenres.map((genre) => (
			<BookRow
				key={genre.slug}
				title={genre.label}
				items={booksOf(genre.slug)}
				emptyMessage={selectedLevels.length ? 'No hay libros con estos filtros.' : 'El catálogo aún no tiene libros en esta categoría.'}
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