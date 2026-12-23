import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import '../css/Reader.css'

import ClickableText from '../components/ClickableText';
import TranslationOffCanvas from '../components/TranslationOffCanvas';

import Button from 'react-bootstrap/Button';
import Dropdown from 'react-bootstrap/Dropdown';

import useVocabulary from '../hooks/useVocabulary';
import useBookStorage from '../hooks/useBookStorage';
import useSettingsStorage from '../hooks/useSettingsStorage';
import useChapterSwipe from '../hooks/useChapterSwipe';

import { getBook, getChapterList, getChapter, saveReadingPosition } from '../utils/bookDB';

const SAVE_DELAY_MS = 300;

// 0..1. A chapter that fits on screen, or is scrolled to the end, counts as read.
const scrollFraction = ({ scrollTop, scrollHeight, clientHeight }) => {
	const max = scrollHeight - clientHeight;
	return max - scrollTop <= 2 ? 1 : scrollTop / max;
};
const savePosition = ({ bookId, index, scroll }) =>
	saveReadingPosition(bookId, index, scroll).catch(error => console.error('Could not save progress', error));

function Reader() {
	const [translationPanel, setTranslationPanelVisible] = useState(false);

	const [selectedWord, setSelectedWord] = useState("");
	const [selectedWordSentence, setSelectedWordSentence] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(null); // token index of the clicked word, to highlight it

	const { addWord, removeWord, isSaved } = useVocabulary();

	const { settings } = useSettingsStorage();
	const { native, learning } = settings.language;

	//load open book
	const { openBook } = useBookStorage();
	const [book, setBook] = useState(null);
	const [chapterList, setChapterList] = useState([]);
	const [chapterIndex, setChapterIndex] = useState(0);
	const [chapter, setChapter] = useState(null);
	const resume = useRef(null); // position to restore once the chapter of a just opened book is on screen
	const unsaved = useRef(null); // latest scroll position not written yet
	const saveTimer = useRef(null);

	// 1. open book -> book record + chapter titles, resuming at the last chapter read
	useEffect(() => {
		if (!openBook) return;
		let ignore = false;
		Promise.all([getBook(openBook), getChapterList(openBook)])
			.then(([loadedBook, list]) => {
				if (ignore || !loadedBook) return;
				setBook(loadedBook);
				setChapterList(list);
				const index = Math.min(loadedBook.lastChapter ?? 0, list.length - 1);
				resume.current = { bookId: loadedBook.id, index, scroll: loadedBook.lastScroll ?? 0 };
				setChapterIndex(index);
			})
			.catch(error => console.error('Could not open the book', error));
		return () => { ignore = true; };
	}, [openBook]);

	// 2. chapter index -> chapter content
	useEffect(() => {
		if (!book) return;
		let ignore = false;
		getChapter(book.id, chapterIndex)
			.then(loaded => { if (!ignore) setChapter(loaded ?? null); })
			.catch(error => console.error('Could not load the chapter', error));
		return () => { ignore = true; };
	}, [book, chapterIndex]);

	const readerRef = useRef(null);

	const flushPosition = useCallback(() => {
		clearTimeout(saveTimer.current);
		saveTimer.current = null;
		if (unsaved.current) savePosition(unsaved.current);
		unsaved.current = null;
	}, []);
	useEffect(() => flushPosition, [flushPosition]); // leaving the reader

	// New chapter on screen: scroll to the top, or to where the book was left, and save the position
	useLayoutEffect(() => {
		const element = readerRef.current;
		if (!chapter || !element) return;
		const saved = resume.current;
		const scroll = saved?.bookId === chapter.bookId && saved.index === chapter.index ? saved.scroll : 0;
		resume.current = null;
		element.scrollTo({ top: scroll * (element.scrollHeight - element.clientHeight), behavior: 'instant' });
		clearTimeout(saveTimer.current);
		saveTimer.current = null;
		unsaved.current = null;
		savePosition({ bookId: chapter.bookId, index: chapter.index, scroll: scrollFraction(element) });
	}, [chapter]);

	const handleScroll = (event) => {
		if (!chapter) return;
		unsaved.current = { bookId: chapter.bookId, index: chapter.index, scroll: scrollFraction(event.currentTarget) };
		saveTimer.current ??= setTimeout(flushPosition, SAVE_DELAY_MS);
	};
	
	const chapter_title = chapter?.title ?? '';
	const page_content = chapter?.content ?? '';
	const hasPrev = chapterIndex > 0;
	const hasNext = chapterIndex < chapterList.length - 1;

	// Swipe between chapters: while dragging, the adjacent chapter is previewed next to the current one.
	const pageRef = useRef(null);
	const previewRef = useRef(null);
	const [preview, setPreview] = useState(null); // { dir: 'next' | 'prev', chapter }
	const previewToken = useRef(0); // ignores a preview that arrives after the gesture moved on

	const loadPreview = useCallback((dir) => {
		const token = ++previewToken.current;
		if (!dir || !book) { setPreview(null); return; }
		getChapter(book.id, chapterIndex + (dir === 'next' ? 1 : -1))
			.then(loaded => { if (token === previewToken.current) setPreview(loaded ? { dir, chapter: loaded } : null); })
			.catch(error => console.error('Could not load the chapter preview', error));
	}, [book, chapterIndex]);

	const commitSwipe = (dir) => {
		previewToken.current++;
		const shown = preview?.dir === dir ? preview.chapter : null;
		// flushSync: the new chapter must be on screen in the same frame in which the slide ends
		flushSync(() => {
			setChapter(shown);
			setPreview(null);
			setChapterIndex(i => i + (dir === 'next' ? 1 : -1));
		});
		readerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
	};

	useChapterSwipe({
		pageRef, previewRef, hasPrev, hasNext,
		previewDir: preview?.dir ?? null,
		onPreview: loadPreview,
		onCommit: commitSwipe,
	});

	
const getSentenceFromTokenIndex = (tokenIndex, html = page_content, locale = 'en') => {
	const doc = new DOMParser().parseFromString(html, 'text/html');
	const text = doc.body.textContent || '';

	const tokens = text.split(/(\s+|[–—]+|-{2,})/);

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
		const cleanedWord = rawWord.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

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
			<div className="reader-pages">
				<div ref={pageRef} className="reader-page">
					<div ref={readerRef} onScroll={handleScroll} className={`overflow-y-auto no-scrollbar p-3 reader-container ${translationPanel ? 'translation-open' : ''}`}>
						{/*<h1>{chapter_title}</h1>*/}
						<ClickableText text={page_content} onWordClick={handleClick} isSaved={isSaved} selectedIndex={translationPanel ? selectedIndex : null}/>
					</div>
				</div>
				{preview && (
					<div key={preview.dir} ref={previewRef} className="reader-page reader-preview" aria-hidden="true" inert>
						<div className={`overflow-y-auto no-scrollbar p-3 reader-container ${translationPanel ? 'translation-open' : ''}`}>
							<ClickableText text={preview.chapter.content} />
						</div>
					</div>
				)}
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