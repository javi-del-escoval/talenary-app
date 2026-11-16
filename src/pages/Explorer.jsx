import { useState } from 'react';
import BookRow from '../components/BookRow';
import Button from 'react-bootstrap/Button';
import ToggleButton from 'react-bootstrap/ToggleButton';

/* TEST DATA */
const SAMPLE_ITEMS = [
  { id: 1, title: 'Stranger Things', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 2, title: 'Dark', level: 'A2', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 3, title: 'The Witcher', level: 'Int', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 4, title: 'Cyberpunk: Edgerunners', level: 'Str', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 5, title: 'Black Mirror', level: 'Begn', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 6, title: 'Severance', level: 'Elem', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 7, title: 'Stranger Things', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 8, title: 'Dark', level: 'A2', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 9, title: 'The Witcher', level: 'Int', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 10, title: 'Cyberpunk: Edgerunners', level: 'Str', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 11, title: 'Black Mirror', level: 'Begn', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 12, title: 'Severance', level: 'Elem', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
];
const GENRES = [ 'Fantasia', 'Romance', 'Ciencia Ficción', 'Misterio', 'Historico', 'YA']
const LEVELS = [ 'Beginner', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced']
/* END OF TEST DATA */

function Explorer() {
	const [selectedGenre, selectGenre] = useState(false);
	const [selectedLevel, selectLevel] = useState(false);
	const [checked, setChecked] = useState(false);
	
  	return (
	<>
	<div className='d-flex'>
		<div className='d-flex gap-2 overflow-auto p-2 m-auto'>
			{GENRES.map((genre) => {
				return (
					<Button key={genre} variant='explorer' className='rounded-pill' onClick={() => {selectGenre(genre);}} >{genre}</Button>
				);
			})}
		</div>
		<div className='d-flex gap-2 overflow-auto p-2 m-auto'>
			{LEVELS.map((lvl) => {
				return (
					/*<ToggleButton key={lvl} value={lvl} type='checkbox' variant='warning' className='rounded-pill' onClick={() => {selectLevel(lvl);}} >{lvl}</ToggleButton>*/
					<ToggleButton key={lvl}
						className="mb-2"
						id="toggle-check"
						type="checkbox"
						variant="outline-explorer"
						checked={checked}
						value="1"
						onChange={(e) => setChecked(e.currentTarget.checked)}
					>
						Checked
					</ToggleButton>
				);
			})}
		</div>
	</div>
		
		<BookRow
		title="Continua Leyendo"
		items={SAMPLE_ITEMS}
		/>
		{selectedGenre && (<BookRow
		title={selectedGenre}
		items={SAMPLE_ITEMS}
		/>)}
	</>
  )
}

export default Explorer