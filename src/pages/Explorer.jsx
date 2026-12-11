import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import "../css/Explorer.css";
import BookRow from '../components/BookRow';

import ToggleButton from 'react-bootstrap/ToggleButton';
import Button from 'react-bootstrap/Button';

import useSettingsStorage from '../hooks/useSettingsStorage'
import useBookStorage, { writeOpenBook } from '../hooks/useBookStorage'
import { exportBookAsSample } from '../utils/exportBook';
import { listBooks } from '../utils/bookDB';
import { findImportedBook } from '../utils/importBook';

const GENRES = [
	{ label: 'Adventure', slug: 'adventure' },
	{ label: 'Mystery & Detective', slug: 'mystery-detective' },
	{ label: 'Romance', slug: 'romance' },
	{ label: 'Science Fiction', slug: 'science-fiction' },
	{ label: 'Fantasy', slug: 'fantasy' },
	{ label: 'Mythology & Folklore', slug: 'mythology-folklore' },
	{ label: 'Comedy & Humour', slug: 'comedy-humour' },
	{ label: 'General Fiction & Classics', slug: 'general-fiction-classics' },
	{ label: 'History', slug: 'history' },
	{ label: 'Philosophy', slug: 'philosophy' },
	{ label: 'Travel', slug: 'travel' },
	{ label: 'Poetry', slug: 'poetry' },
	{ label: 'Drama & Plays', slug: 'drama-plays' },
	{ label: "Children's Literature", slug: 'childrens-literature' },
];

// One catalog per learning language: src/data/<lang>_catalog.json
const catalogs = import.meta.glob('../data/*_catalog.json', { eager: true, import: 'default' });
const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const levelRank = (level) => { const i = LEVEL_ORDER.indexOf(level); return i < 0 ? LEVEL_ORDER.length : i; };

// Catalog books may not be in the library yet: clicking one is handled by openCatalogBook (see Explorer below).
const catalogItem = (entry, onOpen) => ({
	id: entry.id,
	title: entry.title,
	level: entry.level,
	onOpen: () => onOpen(entry),
});

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(null); // genre slug, or null = all genres
	const {settings} = useSettingsStorage();
	const {books} = useBookStorage();
	const navigate = useNavigate();

	// Already imported: read it. Otherwise: the import page, which explains how to get the EPUB.
	// The library is read at click time, so the answer is current even before useBookStorage has loaded.
	const openCatalogBook = async (entry) => {
		let imported = null;
		try {
			imported = findImportedBook(entry, await listBooks());
		} catch (error) {
			console.error('Could not read the library', error);
		}
		if (imported) {
			writeOpenBook(imported.id);
			navigate('/reader');
		} else {
			navigate('/import', { state: { catalogId: entry.id } });
		}
	};

	const catalog = catalogs[`../data/${settings.language.learning}_catalog.json`] ?? [];
	const visibleGenres = selectedGenre ? GENRES.filter(genre => genre.slug === selectedGenre) : GENRES;
	const booksOf = (slug) => catalog
		.filter(entry => entry.genres?.includes(slug))
		.sort((a, b) => levelRank(a.level) - levelRank(b.level))
		.map(entry => catalogItem(entry, openCatalogBook));

	const toItem = (book) => ({ id: book.id, title: book.title, level: book.metadata?.level, progress: book.progress });
	const inProgress = books
		.filter(book => book.progress > 0 && book.progress < 100)
		.sort((a, b) => (b.lastReadAt ?? 0) - (a.lastReadAt ?? 0));

	return (
	<>
		<div className='page-head'>
			<h1 className='page-title'>Explorar</h1>
			<Button as={Link} to='/import' variant='brand-outline'>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
				Importar EPUB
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
	</>
	)
}