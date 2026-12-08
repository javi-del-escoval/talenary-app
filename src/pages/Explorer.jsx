import { useState } from 'react';
import "../css/Explorer.css";
import BookRow from '../components/BookRow';

import ToggleButton from 'react-bootstrap/ToggleButton';

import useSettingsStorage from '../hooks/useSettingsStorage'


/* TEST DATA */
const SAMPLE_ITEMS = [
  { id: 1, title: 'Stranger Things', language:'en', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 2, title: 'Dark', level: 'A2', language:'en', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 3, title: 'The Witcher', level: 'Int', language:'en', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
];
const GENRES = [ "Adventure", "Mystery & Detective", "Romance", "Science Fiction", "Fantasy", "Mythology & Folklore", "Comedy & Humour", "General Fiction & Classics", "History", "Philosophy", "Travel", "Poetry", "Drama & Plays", "Children's Literature"]
const LEVELS = [ 'Beginner', 'Intermediate', 'Upper Intermediate', 'Advanced']
/* END OF TEST DATA */

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(false);
	const {settings} = useSettingsStorage();	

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