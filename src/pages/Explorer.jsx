import { useState } from 'react';
import { Link } from 'react-router';
import "../css/Explorer.css";
import BookRow from '../components/BookRow';

import ToggleButton from 'react-bootstrap/ToggleButton';
import Button from 'react-bootstrap/Button';

import useSettingsStorage from '../hooks/useSettingsStorage'
import useBookStorage from '../hooks/useBookStorage'

/* TEST DATA */
const SAMPLE_ITEMS = [
  { id: 1, title: 'Stranger Things', language:'en', level: 'A1', progress:15},
  { id: 2, title: 'Dark', level: 'A2', language:'en', progress:15},
  { id: 3, title: 'The Witcher', level: 'Int', language:'en', progress:15},
];

const GENRES = [ "Adventure", "Mystery & Detective", "Romance", "Science Fiction", "Fantasy", "Mythology & Folklore", "Comedy & Humour", "General Fiction & Classics", "History", "Philosophy", "Travel", "Poetry", "Drama & Plays", "Children's Literature"]

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(false);
	const {settings} = useSettingsStorage();	
	const {books} = useBookStorage();

  	return (
	<>
		<h4>Explora Libros</h4>
		{/* Genre Selector
		<div className='d-flex gap-2 overflow-auto p-2 m-auto'>
			{GENRES.map((genre) => {
				return (
					<Button key={genre} variant='explorer' className='rounded-pill' onClick={() => {selectGenre(genre);}} >{genre}</Button>
				);
			})}
		</div>
		*/}
		<Button as={Link} to='/import' size='sm' variant='explorer' className='rounded-pill my-3'>Importa un libro <code className='rounded-pill'>EPUB</code></Button>
		{books.length > 0 && (
			<BookRow
			title="Mi Biblioteca"
			items={books.map(book => ({ id: book.id, title: book.title, progress: book.progress }))}
			/>
		)}
		{/* Keep Reading */}
		<BookRow
		title="Continua Leyendo"
		items={SAMPLE_ITEMS}
		/>
		{/* 
		{selectedGenre && (<BookRow
		title={selectedGenre}
		items={SAMPLE_ITEMS}
		/>)}
		*/}
	</>
  )
}