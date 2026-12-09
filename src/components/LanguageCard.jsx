import React from 'react'
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';
import '../css/Settings.css';

import { Flag } from '@blade-flags/react'
import { circleFlags } from '@blade-flags/core/flags/circle'

import useSettingsStorage from '../hooks/useSettingsStorage'

export default function LanguageCard() {
	const {settings, setLanguageLevel} = useSettingsStorage();

	const LEVELS = [ 'Beginner', 'Intermediate', 'Upper Intermediate', 'Advanced']

	const displayNames = new Intl.DisplayNames([settings['language'].native], { type: 'language' });

	let text = displayNames.of(settings['language'].native);
	let str = text ? text.trim().split(/\s+/)[0] : '';
	const original_display = str.charAt(0).toUpperCase() + str.slice(1);

	text = displayNames.of(settings['language'].learning);
	str = text ? text.trim().split(/\s+/)[0] : '';
	const target_display = str.charAt(0).toUpperCase() + str.slice(1);

	return (
		<Card className='m-auto d-flex align-items-center pt-3 language-card'>
			Estas aprendiendo {target_display}
			<Button className='d-flex align-items-center gap-2' variant='settings' disabled >
				<Flag style={{width:"24px"}} code={settings['language'].native.toLowerCase()} type='language' flags={circleFlags} /> {'-->'}
				<Flag style={{width:"24px"}} code={settings['language'].learning.toLowerCase()} type="language" flags={circleFlags} />
			</Button>
			<DropdownButton
				size="sm"
				variant="settings"
				className="my-1 rounded-pill" 
				title={LEVELS[settings.language.level]}
				onSelect={(selectedIndex) => { setLanguageLevel(Number(selectedIndex)); }}
			>
				{LEVELS.map((levelName, index) => (
				<Dropdown.Item key={levelName} eventKey={index} active={settings.language.level === index}>
					{levelName}
				</Dropdown.Item>
				))}
			</DropdownButton>
			<p style={{fontSize:'0.7rem'}} className='muted-text pb-0'>Cambia el idioma y/o nivel.</p>
			
		</Card>
	)
}