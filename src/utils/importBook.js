import { listBooks, saveBook } from './bookDB';
import { normalizeTitle, sameAuthor } from './catalogMatcher';
import { bookIdFor } from './catalogIndex';

export class ImportError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'ImportError';
		this.code = code;
	}
}

// parsed: result of parseEpub() or parsePdf()
// selection: { entry, catalog } the user chose (catalog: { id, name }), or null for a book outside every catalog
export function buildRecords(parsed, selection) {
	const { info, chapters } = parsed;
	const entry = selection?.entry ?? null;
	const id = entry ? bookIdFor(selection.catalog.id, entry.id) : crypto.randomUUID();
	const book = {
		id,
		title: entry?.title ?? info.title, // a book from a catalog keeps the catalog's title, not the file's
		progress: 0,
		chapterCount: chapters.length,
		metadata: entry ? { ...entry } : null, // catalog metadata only; never file-derived
		source: { // what was extracted from the file itself
			format: parsed.format ?? 'epub',
			fileName: parsed.fileName,
			fingerprint: parsed.fingerprint,
			author: info.authors.join('; '),
			language: info.language,
			identifiers: info.identifiers,
			isGutenberg: info.isGutenberg,
		},
		// Where the metadata came from. The metadata above stays on the book even if this catalog is removed later.
		catalogRef: entry ? { id: selection.catalog.id, name: selection.catalog.name, entryId: entry.id } : null,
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

// The library book that corresponds to a catalog entry: imported with that entry (same book id),
// or imported without matching it but with the same title and author.
export function findImportedBook(entry, books, catalogId) {
	const id = bookIdFor(catalogId, entry.id);
	return books.find(book =>
		book.id === id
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

export async function importBook(parsed, selection = null) {
	const records = buildRecords(parsed, selection);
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