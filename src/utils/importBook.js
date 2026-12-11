import { listBooks, saveBook } from './bookDB';
import { normalizeTitle } from './catalogMatcher';

export class ImportError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'ImportError';
		this.code = code;
	}
}

// parsed: result of parseEpub(); entry: the chosen catalog entry, or null
export function buildRecords(parsed, entry) {
	const { info, chapters } = parsed;
	const id = entry ? entry.id : crypto.randomUUID();
	const book = {
		id,
		title: info.title,
		progress: 0,
		chapterCount: chapters.length,
		metadata: entry ? { ...entry } : null, // catalog metadata only; never EPUB-derived
		source: { // what was extracted from the EPUB itself
			fileName: parsed.fileName,
			fingerprint: parsed.fingerprint,
			author: info.authors.join('; '),
			language: info.language,
			identifiers: info.identifiers,
			isGutenberg: info.isGutenberg,
		},
		addedAt: Date.now(),
	};
	const chapterRecords = chapters.map((chapter, index) => ({
		id: crypto.randomUUID(),
		bookId: id,
		index,
		title: chapter.title,
		content: chapter.content,
	}));
	return { book, chapters: chapterRecords };
}

export function validateRecords({ book, chapters }) {
	const fail = (message) => { throw new ImportError('invalid', `No se pudo importar el libro: ${message}`); };
	if (!book.id) fail('falta el identificador.');
	if (!book.title || !book.title.trim()) fail('falta el título.');
	if (!chapters.length) fail('no se encontró ningún capítulo.');
	if (book.chapterCount !== chapters.length) fail('el número de capítulos no coincide.');
	if (book.progress !== 0) fail('el progreso inicial debe ser 0.');
	chapters.forEach((chapter, i) => {
		if (chapter.index !== i || chapter.bookId !== book.id) fail('el orden de los capítulos es incorrecto.');
		if (!chapter.title || !chapter.content || !chapter.content.trim()) fail(`el capítulo ${i + 1} está vacío.`);
	});
}

// "Austen, Jane" and "Jane Austen" are the same author: compare the sorted name words.
const nameWords = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
const sameAuthor = (a, b) => Boolean(a && b && nameWords(a) && nameWords(a) === nameWords(b));

// The library book that corresponds to a catalog entry: imported with that entry (same id),
// or imported without matching it but with the same title and author.
export function findImportedBook(entry, books) {
	return books.find(book =>
		book.id === entry.id
		|| (normalizeTitle(book.title) === normalizeTitle(entry.title) && sameAuthor(book.source?.author, entry.author)),
	) || null;
}

// An existing book with the same id (same catalog entry), the same file, or the same title and author.
export async function findDuplicate(book) {
	const existing = await listBooks();
	return existing.find(other =>
		other.id === book.id
		|| (book.source.fingerprint && other.source?.fingerprint === book.source.fingerprint)
		|| (normalizeTitle(other.title) === normalizeTitle(book.title) && sameAuthor(other.source?.author, book.source.author)),
	) || null;
}

export async function importBook(parsed, entry = null) {
	const records = buildRecords(parsed, entry);
	validateRecords(records);

	const duplicate = await findDuplicate(records.book);
	if (duplicate) {
		throw new ImportError('duplicate', `«${duplicate.title}» ya está en tu biblioteca. Elimínalo primero si quieres importarlo de nuevo.`);
	}

	try {
		await saveBook(records.book, records.chapters); // one transaction: all or nothing
	} catch (error) {
		if (error?.name === 'ConstraintError') {
			throw new ImportError('duplicate', 'Este libro ya está en tu biblioteca.');
		}
		if (error?.name === 'QuotaExceededError') {
			throw new ImportError('quota', 'No hay espacio suficiente en el dispositivo para guardar este libro.');
		}
		throw new ImportError('save-failed', 'No se pudo guardar el libro. No se ha guardado nada; inténtalo de nuevo.');
	}
	return records.book;
}