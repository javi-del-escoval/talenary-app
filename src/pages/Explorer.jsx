import { useState } from 'react';
import "../css/Explorer.css";
import BookRow from '../components/BookRow';

import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import ToggleButton from 'react-bootstrap/ToggleButton';

import useSettingsStorage from '../hooks/useSettingsStorage'

import { Flag } from '@blade-flags/react'
import { circleFlags } from '@blade-flags/core/flags/circle'

/* TEST DATA */
const SAMPLE_ITEMS = [
  { id: 1, title: 'Stranger Things', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 2, title: 'Dark', level: 'A2', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 3, title: 'The Witcher', level: 'Int', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
];
const GENRES = [ 'Fantasia', 'Romance', 'Ciencia Ficción', 'Misterio', 'Historico', 'YA']
const LEVELS = [ 'Beginner', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced']
/* END OF TEST DATA */

export default function Explorer() {
	const [selectedGenre, selectGenre] = useState(false);
	const {settings} = useSettingsStorage();

	const displayNames = new Intl.DisplayNames([settings['language'].original], { type: 'language' });

	let text = displayNames.of(settings['language'].original);
	let str = text ? text.trim().split(/\s+/)[0] : '';
	const original_display = str.charAt(0).toUpperCase() + str.slice(1);

	text = displayNames.of(settings['language'].target);
	str = text ? text.trim().split(/\s+/)[0] : '';
	const target_display = str.charAt(0).toUpperCase() + str.slice(1);
	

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
		<Card className='m-auto d-flex align-items-center pt-3 explorer-card'>
			Estas aprendiendo {target_display}
			<Button
				className='d-flex align-items-center gap-2'
				variant='explorer'
			>
				<Flag style={{width:"24px"}} code={settings['language'].original} type='language' flags={circleFlags} /> {'-->'}
				<Flag style={{width:"24px"}} code={settings['language'].target.toLowerCase()} type="language" flags={circleFlags} />
			</Button>
			<Button size='sm' variant="explorer" className='rounded-pill my-1'>{LEVELS[settings['language'].level]}</Button>
			<p style={{fontSize:'0.7rem'}} className='muted-text pb-0'>Cambia el idioma y/o nivel.</p>
			
		</Card>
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