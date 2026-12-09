import { useState } from 'react';
import { Link } from 'react-router';
import "../css/Explorer.css";
import BookRow from '../components/BookRow';

import ToggleButton from 'react-bootstrap/ToggleButton';
import Button from 'react-bootstrap/Button';

import useSettingsStorage from '../hooks/useSettingsStorage'
import useBookStorage from '../hooks/useBookStorage'
import { exportBookAsSample } from '../utils/exportBook';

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

// Catalog books are not in the library: the cover links to the book's Project Gutenberg page.
const catalogItem = (entry) => ({
	id: entry.id,
	title: entry.title,
	level: entry.level,
	href: entry.source?.url?.startsWith('https://www.gutenberg.org/') ? entry.source.url : undefined,
});

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(null); // genre slug, or null = all genres
	const {settings} = useSettingsStorage();
	const {books} = useBookStorage();

	const catalog = catalogs[`../data/${settings.language.learning}_catalog.json`] ?? [];
	const visibleGenres = selectedGenre ? GENRES.filter(genre => genre.slug === selectedGenre) : GENRES;
	const booksOf = (slug) => catalog
		.filter(entry => entry.genres?.includes(slug))
		.sort((a, b) => levelRank(a.level) - levelRank(b.level))
		.map(catalogItem);

	const toItem = (book) => ({ id: book.id, title: book.title, level: book.metadata?.level, progress: book.progress });
	const inProgress = books
		.filter(book => book.progress > 0 && book.progress < 100)
		.sort((a, b) => (b.lastReadAt ?? 0) - (a.lastReadAt ?? 0));

	return (
	<>
		<h4>Explora Libros</h4>
		{/* Genre Selector */}
		<div className='d-flex gap-2 overflow-auto no-scrollbar p-2 m-auto'>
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
		<Button as={Link} to='/import' size='sm' variant='explorer' className='rounded-pill my-3'>Importa un libro <code className='rounded-pill'>EPUB</code></Button>
		{books.length > 0 && (
			<BookRow title="Mi Biblioteca" items={books.map(toItem)} />
		)}
		{import.meta.env.DEV && books.map(book => (
			<Button key={book.id} size='sm' variant='outline-secondary' className='m-1' onClick={() => exportBookAsSample(book.id)}>
				Export “{book.title}” as sample
			</Button>
		))}
		{/* Keep Reading */}
		{inProgress.length > 0 && (
			<BookRow title="Continua Leyendo" items={inProgress.map(toItem)} />
		)}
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