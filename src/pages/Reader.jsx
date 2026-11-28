import { useState } from 'react';
import ClickableText from '../components/ClickableText';
import TranslationOffCanvas from '../components/TranslationOffCanvas';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';
import useVocabulary from '../hooks/useVocabulary';
import page_content from '../assets/The Camping Trip.txt?raw';

function Reader() {
	const [translationPanel, setTranslationPanelVisible] = useState(false);
	const [selectedWord, setSelectedWord] = useState("");
	const { vocabulary, addWord, removeWord, isSaved } = useVocabulary();

	const chapter_title = "The Camping Trip";
	//const page_content = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. In viverra nulla in lacinia pellentesque. Cras tortor nisl, commodo ut nisl nec, finibus convallis eros. Nunc a justo sollicitudin, tempor sapien vel, venenatis elit. Nam consectetur, eros ac semper luctus, risus arcu imperdiet ligula, vitae maximus lorem libero at nisl. Cras tristique massa non dapibus pharetra. Curabitur eleifend risus in convallis mattis. Praesent euismod consequat orci eu egestas. Maecenas rhoncus dolor nec tortor tristique blandit. Ut id suscipit lectus, a dignissim lacus. Vestibulum pharetra justo nec aliquet feugiat. Sed imperdiet, magna non rhoncus euismod, diam nisi consequat urna, quis vulputate ipsum lorem sit amet purus. Nullam consectetur a tortor in blandit. Suspendisse potenti. Proin sed ultrices mi. Nam pharetra, magna ut volutpat elementum, libero est congue lacus, et finibus lorem ex eget sem. Ut sit amet mi ligula. Fusce mattis augue ac felis rutrum, et viverra leo egestas. Praesent risus dolor, facilisis vitae varius ut, viverra vel nulla.Lorem ipsum dolor sit amet, consectetur adipiscing elit. In viverra nulla in lacinia pellentesque. Cras tortor nisl, commodo ut nisl nec, finibus convallis eros. Nunc a justo sollicitudin, tempor sapien vel, venenatis elit. Nam consectetur, eros ac semper luctus, risus arcu imperdiet ligula, vitae maximus lorem libero at nisl. Cras tristique massa non dapibus pharetra. Curabitur eleifend risus in convallis mattis. Praesent euismod consequat orci eu egestas. Maecenas rhoncus dolor nec tortor tristique blandit. Ut id suscipit lectus, a dignissim lacus. Vestibulum pharetra justo nec aliquet feugiat. Sed imperdiet, magna non rhoncus euismod, diam nisi consequat urna, quis vulputate ipsum lorem sit amet purus. Nullam consectetur a tortor in blandit. Suspendisse potenti. Proin sed ultrices mi. Nam pharetra, magna ut volutpat elementum, libero est congue lacus, et finibus lorem ex eget sem. Ut sit amet mi ligula. Fusce mattis augue ac felis rutrum, et viverra leo egestas. Praesent risus dolor, facilisis vitae varius ut, viverra vel nulla.";
	const page_title = "Chapter 1";

	const handleClick = (rawWord) => {
		// Regex to remove punctuation from the start and end of the word
		const cleanedWord = rawWord.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');

		if (cleanedWord) {
			// open translation panel
			setSelectedWord(cleanedWord);
			setTranslationPanelVisible(true);
			//find sentence context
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
			context="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
			book='The Camping Trip'
			origin='es-LA'
			target='en-US'
			show={translationPanel} setVisible={setTranslationPanelVisible}
			isSaved={isSaved} addWord={addWord} removeWord={removeWord}/>
    </>
  )
}

export default Reader