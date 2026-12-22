import Card from 'react-bootstrap/Card';
import Dropdown from 'react-bootstrap/Dropdown';
import '../css/Settings.css';

import { Flag } from '@blade-flags/react'
import { circleFlags } from '@blade-flags/core/flags/circle'

import useSettingsStorage from '../hooks/useSettingsStorage'
import { languageName } from '../utils/catalogMeta';
import { LEARNING_LANGUAGES, SPOKEN_LANGUAGES } from '../utils/languages';

const LanguageFlag = ({ code }) => <Flag style={{width:"24px"}} code={code} type='language' flags={circleFlags} />;

// A flag circle that opens the list of languages to choose from.
// `exclude` is the language picked on the other side: it is not offered here.
function LanguagePicker({ label, value, options, exclude, onSelect }) {
	return (
		<Dropdown className='language-picker' onSelect={onSelect}>
			<Dropdown.Toggle variant='flag' aria-label={`${label}: ${languageName(value)}`}>
				<LanguageFlag code={value} />
			</Dropdown.Toggle>
			<Dropdown.Menu>
				{options.filter(code => code !== exclude).map(code => (
					<Dropdown.Item key={code} as='button' eventKey={code} active={code === value}>
						<LanguageFlag code={code} />
						{languageName(code)}
					</Dropdown.Item>
				))}
			</Dropdown.Menu>
		</Dropdown>
	);
}

export default function LanguageCard() {
	const {settings, setLanguage} = useSettingsStorage();
	const { native, learning } = settings.language;

	return (
		<Card className='mx-auto mt-4 language-card text-start'>
			<Card.Body>
				<p className='eyebrow'>Estás aprendiendo</p>
				<p className='language-name'>{languageName(learning)}</p>
				<div className='language-pair'>
					<LanguagePicker label='Idioma que hablas' value={native} options={SPOKEN_LANGUAGES} exclude={learning} onSelect={code => setLanguage({ native: code })} />
					<span>{languageName(native)}</span>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
					<LanguagePicker label='Idioma que aprendes' value={learning} options={LEARNING_LANGUAGES} exclude={native} onSelect={code => setLanguage({ learning: code })} />
					<span>{languageName(learning)}</span>
				</div>
			</Card.Body>
		</Card>
	)
}
