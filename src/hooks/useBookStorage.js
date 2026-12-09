import { useState, useEffect, useCallback } from 'react';
import { listBooks, deleteBook, updateProgress } from '../utils/bookDB';
import { seedSampleBooks } from '../utils/seedBooks';
 
/*
Library of imported books, stored in IndexedDB (see utils/bookDb.js).

Book
	+id
	+title
	+progress     0.0-100.0
	+chapterCount
	+metadata     catalog entry, or null
	+source       info extracted from the EPUB
*/

const OPEN_BOOK_KEY = 'talenary-open-book';

// Plain function so a book cover can set the open book without mounting the whole hook (one library read per cover).
export function writeOpenBook(id) {
	try { localStorage.setItem(OPEN_BOOK_KEY, JSON.stringify(id)); } catch { /* storage unavailable */ }
}

export default function useBookStorage() {
	const [books, setBooks] = useState([]);
	const [loading, setLoading] = useState(true);

	const [openBook, setOpenBookState] = useState(() => {
		try { return JSON.parse(localStorage.getItem(OPEN_BOOK_KEY)) || ''; } catch { return ''; }
	});

	const setOpenBook = useCallback((id) => {
		writeOpenBook(id);
		setOpenBookState(id);
	}, []);

	const refresh = useCallback(async () => {
		try {
			setBooks(await listBooks());
		} catch (error) {
			console.error('Could not load the library', error);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		let ignore = false;
		seedSampleBooks()
			.then(listBooks)
			.then(list => { if (!ignore) setBooks(list); })
			.catch(error => console.error('Could not load the library', error))
			.finally(() => { if (!ignore) setLoading(false); });
		return () => { ignore = true; };
	}, []);

	const removeBook = async (id) => {
		await deleteBook(id);
		await refresh();
	};

	const setProgress = async (id, progress) => {
		await updateProgress(id, progress);
		await refresh();
	};

	return { books, loading, openBook, setOpenBook, removeBook, setProgress, refresh };
}