import { useState } from 'react';
import '../css/Reader.css'

import ClickableText from '../components/ClickableText';
import TranslationOffCanvas from '../components/TranslationOffCanvas';

import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';

import useVocabulary from '../hooks/useVocabulary';
import useSettingsStorage from '../hooks/useSettingsStorage';

import page_content from '../assets/The Camping Trip.txt?raw';

function Reader() {
	const [translationPanel, setTranslationPanelVisible] = useState(false);
	const [selectedWord, setSelectedWord] = useState("");
	const [selectedWordSentence, setSelectedWordSentence] = useState("");
	const { vocabulary, addWord, removeWord, isSaved } = useVocabulary();
	const { settings } = useSettingsStorage();
	const { native, learning } = settings.language;

	const chapter_title = "The Camping Trip";
	//const page_content = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. In viverra nulla in lacinia pellentesque. Cras tortor nisl, commodo ut nisl nec, finibus convallis eros. Nunc a justo sollicitudin, tempor sapien vel, venenatis elit. Nam consectetur, eros ac semper luctus, risus arcu imperdiet ligula, vitae maximus lorem libero at nisl. Cras tristique massa non dapibus pharetra. Curabitur eleifend risus in convallis mattis. Praesent euismod consequat orci eu egestas. Maecenas rhoncus dolor nec tortor tristique blandit. Ut id suscipit lectus, a dignissim lacus. Vestibulum pharetra justo nec aliquet feugiat. Sed imperdiet, magna non rhoncus euismod, diam nisi consequat urna, quis vulputate ipsum lorem sit amet purus. Nullam consectetur a tortor in blandit. Suspendisse potenti. Proin sed ultrices mi. Nam pharetra, magna ut volutpat elementum, libero est congue lacus, et finibus lorem ex eget sem. Ut sit amet mi ligula. Fusce mattis augue ac felis rutrum, et viverra leo egestas. Praesent risus dolor, facilisis vitae varius ut, viverra vel nulla.Lorem ipsum dolor sit amet, consectetur adipiscing elit. In viverra nulla in lacinia pellentesque. Cras tortor nisl, commodo ut nisl nec, finibus convallis eros. Nunc a justo sollicitudin, tempor sapien vel, venenatis elit. Nam consectetur, eros ac semper luctus, risus arcu imperdiet ligula, vitae maximus lorem libero at nisl. Cras tristique massa non dapibus pharetra. Curabitur eleifend risus in convallis mattis. Praesent euismod consequat orci eu egestas. Maecenas rhoncus dolor nec tortor tristique blandit. Ut id suscipit lectus, a dignissim lacus. Vestibulum pharetra justo nec aliquet feugiat. Sed imperdiet, magna non rhoncus euismod, diam nisi consequat urna, quis vulputate ipsum lorem sit amet purus. Nullam consectetur a tortor in blandit. Suspendisse potenti. Proin sed ultrices mi. Nam pharetra, magna ut volutpat elementum, libero est congue lacus, et finibus lorem ex eget sem. Ut sit amet mi ligula. Fusce mattis augue ac felis rutrum, et viverra leo egestas. Praesent risus dolor, facilisis vitae varius ut, viverra vel nulla.";
	const page_title = "Chapter 1";

	const getSentenceFromTokenIndex = (tokenIndex, text=page_content, locale = 'en') => {
		const tokens = text.split(/(\s+)/);
		if (tokenIndex < 0 || tokenIndex >= tokens.length) return null;

		// Sum the lengths of all preceding tokens (including whitespace) to get exact char offset
		let charIndex = 0;
		for (let i = 0; i < tokenIndex; i++) {
			charIndex += tokens[i].length;
		}

		// Find the sentence containing that character offset
		const segmenter = new Intl.Segmenter(locale, { granularity: 'sentence' });
		for (const { segment, index } of segmenter.segment(text)) {
			if (charIndex >= index && charIndex < index + segment.length) {
			return segment.trim();
			}
		}

		return null;
	}


	const handleClick = (rawWord, wordIndex) => {
		// Regex to remove punctuation from the start and end of the word
		const cleanedWord = rawWord.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');

		if (cleanedWord) {
			// open translation panel
			setSelectedWord(cleanedWord);
			setTranslationPanelVisible(true);
			//find sentence context
			setSelectedWordSentence(getSentenceFromTokenIndex(wordIndex, page_content, learning));
		}
	};
  return (
	<>
		<div className={`overflow-y-auto no-scrollbar p-3 reader-container ${translationPanel ? 'translation-open' : ''}`}>
			<h1>{chapter_title}</h1>
			<ClickableText text={page_content} onWordClick={handleClick} isSaved={isSaved}/>
			
		</div>
		<ButtonGroup className='chapter-navigation'>
			<Button variant='chapter'>{"<"}</Button>
			{/*<Button variant='chapter'>{page_title}</Button>*/}
			<Dropdown>
				<Dropdown.Toggle variant="chapter" id="dropdown-basic">{page_title}</Dropdown.Toggle>
				<Dropdown.Menu>
					<Dropdown.Item href="#/1">Chapter 1</Dropdown.Item>
					<Dropdown.Item href="#/2">Chapter 2</Dropdown.Item>
					<Dropdown.Item href="#/3">Chapter 3</Dropdown.Item>
				</Dropdown.Menu>
			</Dropdown>
			<Button variant='chapter'>{">"}</Button>
		</ButtonGroup>
		<TranslationOffCanvas
			word={selectedWord}
			context={selectedWordSentence}
			book='The Camping Trip'
			from={learning} to={native}
			show={translationPanel} setVisible={setTranslationPanelVisible}
			isSaved={isSaved} addWord={addWord} removeWord={removeWord}/>
    </>
  )
}

export default Reader