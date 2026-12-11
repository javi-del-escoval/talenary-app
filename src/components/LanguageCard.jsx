import React from 'react'
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import '../css/Settings.css';

import { Flag } from '@blade-flags/react'
import { circleFlags } from '@blade-flags/core/flags/circle'

import useSettingsStorage from '../hooks/useSettingsStorage'

export default function LanguageCard() {
	const {settings, setLanguageLevel} = useSettingsStorage();

	const LEVELS = [ 'Principiante', 'Intermedio', 'Intermedio alto', 'Avanzado']

	const displayNames = new Intl.DisplayNames([settings['language'].native], { type: 'language' });

	let text = displayNames.of(settings['language'].native);
	let str = text ? text.trim().split(/\s+/)[0] : '';
	const original_display = str.charAt(0).toUpperCase() + str.slice(1);

	text = displayNames.of(settings['language'].learning);
	str = text ? text.trim().split(/\s+/)[0] : '';
	const target_display = str.charAt(0).toUpperCase() + str.slice(1);

	return (
		<Card className='mx-auto mt-4 language-card text-start'>
			<Card.Body>
				<p className='eyebrow'>Estás aprendiendo</p>
				<p className='language-name'>{target_display}</p>
				<div className='language-pair'>
					<Flag style={{width:"24px"}} code={settings['language'].native.toLowerCase()} type='language' flags={circleFlags} />
					<span>{original_display}</span>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
					<Flag style={{width:"24px"}} code={settings['language'].learning.toLowerCase()} type="language" flags={circleFlags} />
					<span>{target_display}</span>
				</div>

				<hr />

				<Form as='fieldset'>
					<legend className='eyebrow'>Nivel</legend>
					<div className='choice-list'>
						{LEVELS.map((levelName, index) => (
							<Form.Check
								key={levelName}
								type='radio'
								name='language-level'
								id={`level-${index}`}
								label={levelName}
								checked={settings.language.level === index}
								onChange={() => setLanguageLevel(index)}
							/>
						))}
					</div>
				</Form>
			</Card.Body>
		</Card>
	)
}
