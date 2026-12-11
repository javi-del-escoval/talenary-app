import { useState, useEffect, useRef } from 'react';
import '../css/Reader.css'

import ClickableText from '../components/ClickableText';
import TranslationOffCanvas from '../components/TranslationOffCanvas';

import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';

import useVocabulary from '../hooks/useVocabulary';
import useBookStorage from '../hooks/useBookStorage';
import useSettingsStorage from '../hooks/useSettingsStorage';

import { getBook, getChapterList, getChapter, saveReadingPosition } from '../utils/bookDB';

function Reader() {
	const [translationPanel, setTranslationPanelVisible] = useState(false);

	const [selectedWord, setSelectedWord] = useState("");
	const [selectedWordSentence, setSelectedWordSentence] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(null); // token index of the clicked word, to highlight it

	const { vocabulary, addWord, removeWord, isSaved } = useVocabulary();

	const { settings } = useSettingsStorage();
	const { native, learning } = settings.language;

	//load open book
	const { openBook } = useBookStorage();
	const [book, setBook] = useState(null);
	const [chapterList, setChapterList] = useState([]);
	const [chapterIndex, setChapterIndex] = useState(0);
	const [chapter, setChapter] = useState(null);

	// 1. open book -> book record + chapter titles, resuming at the last chapter read
	useEffect(() => {
		if (!openBook) return;
		let ignore = false;
		Promise.all([getBook(openBook), getChapterList(openBook)])
			.then(([loadedBook, list]) => {
				if (ignore || !loadedBook) return;
				setBook(loadedBook);
				setChapterList(list);
				setChapterIndex(Math.min(loadedBook.lastChapter ?? 0, list.length - 1));
			})
			.catch(error => console.error('Could not open the book', error));
		return () => { ignore = true; };
	}, [openBook]);

	// 2. chapter index -> chapter content, and save the reading position
	useEffect(() => {
		if (!book) return;
		let ignore = false;
		getChapter(book.id, chapterIndex)
			.then(loaded => { if (!ignore) setChapter(loaded ?? null); })
			.catch(error => console.error('Could not load the chapter', error));
		saveReadingPosition(book.id, chapterIndex)
			.catch(error => console.error('Could not save progress', error));
		return () => { ignore = true; };
	}, [book, chapterIndex]);

	// scroll up on chapter change
	const readerRef = useRef(null);

	useEffect(() => {
		if (chapter) {
			readerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
		}
	}, [chapter]);
	
	const chapter_title = chapter?.title ?? '';
	const page_content = chapter?.content ?? '';
	const hasPrev = chapterIndex > 0;
	const hasNext = chapterIndex < chapterList.length - 1;

	
const getSentenceFromTokenIndex = (tokenIndex, html = page_content, locale = 'en') => {
	const doc = new DOMParser().parseFromString(html, 'text/html');
	const text = doc.body.textContent || '';

	const tokens = text.split(/(\s+)/);

	if (tokenIndex < 0 || tokenIndex >= tokens.length) return null;

	let charIndex = 0;

	for (let i = 0; i < tokenIndex; i++) {
		charIndex += tokens[i].length;
	}

	const segmenter = new Intl.Segmenter(locale, {
		granularity: 'sentence',
	});

	for (const { segment, index } of segmenter.segment(text)) {
		if (charIndex >= index && charIndex < index + segment.length) {
			return segment.trim();
		}
	}

	return null;
	};

	const handleClick = (rawWord, wordIndex) => {
		// Regex to remove punctuation from the start and end of the word
		const cleanedWord = rawWord.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');

		if (cleanedWord) {
			// open translation panel
			setSelectedWord(cleanedWord);
			setSelectedIndex(wordIndex);
			setTranslationPanelVisible(true);
			//find sentence context
			setSelectedWordSentence(getSentenceFromTokenIndex(wordIndex, page_content, learning));
		}
	};
  return (
		<>
			<header className="reader-header">
				<Button variant="icon" aria-label="Capítulo anterior" disabled={!hasPrev} onClick={() => setChapterIndex(i => i - 1)}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
				</Button>

				<Dropdown>
					<Dropdown.Toggle variant="chapter" id="chapter-select">
						<span className="chapter-name">
							{chapter_title}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
						</span>
						<span className="book-name">{book?.title}</span>
					</Dropdown.Toggle>
					<Dropdown.Menu>
						{chapterList.map(item => (
							<Dropdown.Item key={item.id} className="text-wrap" active={item.index === chapterIndex} onClick={() => setChapterIndex(item.index)}>
								{item.title}
							</Dropdown.Item>
						))}
					</Dropdown.Menu>
				</Dropdown>

				<Button variant="icon" aria-label="Capítulo siguiente" disabled={!hasNext} onClick={() => setChapterIndex(i => i + 1)}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
				</Button>
			</header>
			<div ref={readerRef} className={`overflow-y-auto no-scrollbar p-3 reader-container ${translationPanel ? 'translation-open' : ''}`}>
				{/*<h1>{chapter_title}</h1>*/}
				<ClickableText text={page_content} onWordClick={handleClick} isSaved={isSaved} selectedIndex={translationPanel ? selectedIndex : null}/>
			</div>
		<TranslationOffCanvas
			word={selectedWord}
			context={selectedWordSentence}
			book={book?.title ?? ''}
			from={learning} to={native}
			show={translationPanel} setVisible={setTranslationPanelVisible}
			isSaved={isSaved} addWord={addWord} removeWord={removeWord}/>
    </>
  )
}

export default Reader