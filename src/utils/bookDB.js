/*
IndexedDB storage for imported books (offline, no backend).

Stores:
	books    - { id, title, progress, chapterCount, metadata, source, addedAt }   key: id
	chapters - { id, bookId, index, title, content }                              key: id
	           index 'bookIndex' on [bookId, index] -> chapters of a book, in reading order

Each function opens the database, does its work in a single transaction and closes it again.
*/

const DB_NAME = 'talenary';
const DB_VERSION = 1;

function openDb() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);
		request.onupgradeneeded = () => {
			const db = request.result;
			const books = db.createObjectStore('books', { keyPath: 'id' });
			books.createIndex('fingerprint', 'source.fingerprint');
			const chapters = db.createObjectStore('chapters', { keyPath: 'id' });
			chapters.createIndex('bookIndex', ['bookId', 'index'], { unique: true });
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

const wrap = (request) => new Promise((resolve, reject) => {
	request.onsuccess = () => resolve(request.result);
	request.onerror = () => reject(request.error);
});

// Runs fn(...stores) in one transaction; resolves with fn's result once the transaction has committed.
// If fn throws or any request fails, the whole transaction is aborted (nothing is saved).
async function run(storeNames, mode, fn) {
	const db = await openDb();
	try {
		return await new Promise((resolve, reject) => {
			const tx = db.transaction(storeNames, mode);
			let result;
			tx.oncomplete = () => resolve(result);
			tx.onabort = () => reject(tx.error || new DOMException('Transaction aborted', 'AbortError'));
			Promise.resolve(fn(...storeNames.map(name => tx.objectStore(name)))).then(
				(value) => { result = value; },
				(error) => { reject(error); try { tx.abort(); } catch { /* already finished */ } },
			);
		});
	} finally {
		db.close();
	}
}

const chaptersOf = (bookId) => IDBKeyRange.bound([bookId, 0], [bookId, Infinity]);

export const listBooks = () => run(['books'], 'readonly', (books) => wrap(books.getAll()));

export const getBook = (id) => run(['books'], 'readonly', (books) => wrap(books.get(id)));

// Chapter titles only; contents are not kept in memory.
export function getChapterList(bookId) {
	return run(['chapters'], 'readonly', (chapters) => new Promise((resolve, reject) => {
		const list = [];
		const request = chapters.index('bookIndex').openCursor(chaptersOf(bookId));
		request.onsuccess = () => {
			const cursor = request.result;
			if (!cursor) return resolve(list);
			const { id, index, title } = cursor.value;
			list.push({ id, index, title });
			cursor.continue();
		};
		request.onerror = () => reject(request.error);
	}));
}

// One chapter, with its content.
export const getChapter = (bookId, index) =>
	run(['chapters'], 'readonly', (chapters) => wrap(chapters.index('bookIndex').get([bookId, index])));

// Saves the book and all its chapters atomically. Fails (ConstraintError) if the book id already exists.
export function saveBook(book, chapters) {
	return run(['books', 'chapters'], 'readwrite', async (bookStore, chapterStore) => {
		await wrap(bookStore.add(book));
		for (const chapter of chapters) await wrap(chapterStore.add(chapter));
	});
}

// Only touches the book record, never the chapters.
export function updateProgress(id, progress) {
	return run(['books'], 'readwrite', async (books) => {
		const book = await wrap(books.get(id));
		if (!book) throw new Error('Book not found');
		await wrap(books.put({ ...book, progress: Math.min(100, Math.max(0, progress)) }));
	});
}

export function saveReadingPosition(id, chapterIndex) {
	return run(['books'], 'readwrite', async (books) => {
		const book = await wrap(books.get(id));
		if (!book) throw new Error('Book not found');
		const reached = ((chapterIndex + 1) / book.chapterCount) * 100;
		await wrap(books.put({ ...book, lastChapter: chapterIndex, lastReadAt: Date.now(), progress: Math.min(100, Math.max(book.progress, reached)) }));
	});
}

export function deleteBook(id) {
	return run(['books', 'chapters'], 'readwrite', async (books, chapters) => {
		const keys = await wrap(chapters.index('bookIndex').getAllKeys(chaptersOf(id)));
		keys.forEach(key => chapters.delete(key));
		books.delete(id);
	});
}