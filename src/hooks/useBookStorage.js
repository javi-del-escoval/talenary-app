import { useState, useEffect, useCallback } from 'react';
import { listBooks, deleteBook, updateProgress } from '../utils/bookDb';
 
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

export default function useBookStorage() {
	const [books, setBooks] = useState([]);
	const [loading, setLoading] = useState(true);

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
		listBooks()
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

	return { books, loading, removeBook, setProgress, refresh };
}