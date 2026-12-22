/*
IndexedDB storage for imported books (offline, no backend).

Stores:
	books    - { id, title, progress, chapterCount, metadata, source, catalogRef?, addedAt }   key: id
	           source.format is 'epub' or 'pdf' (records from before PDF support have none: they are EPUBs)
	chapters - { id, bookId, index, title, content }                              key: id
	           index 'bookIndex' on [bookId, index] -> chapters of a book, in reading order
	catalogs - { id, name, language, entries, entryCount, importedAt, source }                key: id
	           imported catalogs only (version 2); index 'language'. Removing one never touches the books.

Each function opens the database, does its work in a single transaction and closes it again.
*/

const DB_NAME = 'talenary';
const DB_VERSION = 2;

// Every upgrade step checks whether its store exists, so a version-1 database keeps all its records
// and a new one gets everything.
function upgrade(request) {
	const db = request.result;
	if (!db.objectStoreNames.contains('books')) {
		const books = db.createObjectStore('books', { keyPath: 'id' });
		books.createIndex('fingerprint', 'source.fingerprint');
	}
	if (!db.objectStoreNames.contains('chapters')) {
		const chapters = db.createObjectStore('chapters', { keyPath: 'id' });
		chapters.createIndex('bookIndex', ['bookId', 'index'], { unique: true });
	}
	if (!db.objectStoreNames.contains('catalogs')) { // version 2
		const catalogs = db.createObjectStore('catalogs', { keyPath: 'id' });
		catalogs.createIndex('language', 'language');
	}
}

function openDb() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);
		let failed = false;
		request.onupgradeneeded = () => upgrade(request);
		request.onblocked = () => { // another tab still has an older connection open
			failed = true;
			reject(new Error('The database upgrade is blocked by another open tab of Talenary. Close the other tabs and reload.'));
		};
		request.onsuccess = () => {
			const db = request.result;
			db.onversionchange = () => db.close(); // never block another tab's upgrade
			if (failed) db.close(); // the upgrade finished after we gave up: don't leave the connection open
			else resolve(db);
		};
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

// Also fixes books saved with their file's title before catalog titles were kept.
const withCatalogTitle = (book) => book && { ...book, title: book.metadata?.title ?? book.title };

export const listBooks = () => run(['books'], 'readonly', async (books) => (await wrap(books.getAll())).map(withCatalogTitle));

export const getBook = (id) => run(['books'], 'readonly', async (books) => withCatalogTitle(await wrap(books.get(id))));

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

// scroll: how far down the chapter the reader is, 0..1
export function saveReadingPosition(id, chapterIndex, scroll = 0) {
	return run(['books'], 'readwrite', async (books) => {
		const book = await wrap(books.get(id));
		if (!book) throw new Error('Book not found');
		const reached = ((chapterIndex + scroll) / book.chapterCount) * 100;
		await wrap(books.put({ ...book, lastChapter: chapterIndex, lastScroll: scroll, lastReadAt: Date.now(), progress: Math.min(100, Math.max(book.progress, reached)) }));
	});
}

export function deleteBook(id) {
	return run(['books', 'chapters'], 'readwrite', async (books, chapters) => {
		const keys = await wrap(chapters.index('bookIndex').getAllKeys(chaptersOf(id)));
		keys.forEach(key => chapters.delete(key));
		books.delete(id);
	});
}

/* ---------- imported catalogs ---------- */

export const listCatalogs = () => run(['catalogs'], 'readonly', (catalogs) => wrap(catalogs.getAll()));

export const listCatalogsByLanguage = (language) =>
	run(['catalogs'], 'readonly', (catalogs) => wrap(catalogs.index('language').getAll(language)));

export const getCatalog = (id) => run(['catalogs'], 'readonly', (catalogs) => wrap(catalogs.get(id)));

// Fails (ConstraintError) if a catalog with this id is already saved.
export const saveCatalog = (catalog) => run(['catalogs'], 'readwrite', (catalogs) => wrap(catalogs.add(catalog)));

// Only the catalog record: books imported from it, their metadata and their progress stay as they are.
export const deleteCatalog = (id) => run(['catalogs'], 'readwrite', (catalogs) => wrap(catalogs.delete(id)));
