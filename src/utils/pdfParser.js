import { fingerprintOf } from './epubParser';

/*
PDF with a text layer -> { info, chapters, notes, fingerprint, fileName, format: 'pdf' }, entirely in the browser
(Mozilla PDF.js, loaded only when a PDF is imported). The same shape parseEpub() returns, so the rest of the
import pipeline is shared.

One chapter per page, titled "Página N" (the page label when the PDF has one). Text comes out in the order of the
PDF's text layer: that is reading order for most books, but multi-column or heavily designed pages can mix up.
No OCR: a PDF without a text layer (a scan) is rejected. Pages are never rendered or stored as images.

Messages in PdfError are shown to the user as they are.
*/

export class PdfError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'PdfError';
		this.code = code;
	}
}

export const PDF_LIMITS = {
	maxBytes: 100 * 1024 * 1024,
	maxPages: 2000,
	minLettersPerTextPage: 20, // fewer letters than this and a page counts as having no text
	minTextPageShare: 0.2,     // at least this share of the pages must have text
	minLetters: 100,
	minLetterShare: 0.4,       // letters among all non-space characters; far less means broken font encodings
};

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const countLetters = (text) => (text.match(/\p{L}/gu) || []).length;

const escapeHtml = (text) => text
	.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* ---------- text of one page ---------- */

// Text items of one page (pdf.js getTextContent().items) -> paragraphs.
// Lines come from hasEOL or from a change of height; a paragraph starts where the gap between lines is clearly
// larger than the page's usual line spacing. A hyphen at the end of a line is joined to the next word.
export function itemsToParagraphs(items) {
	const lines = []; // { text, y }
	let text = '';
	let y = null;
	let size = 0;
	const endLine = () => {
		const clean = text.replace(/\s+/g, ' ').trim();
		if (clean) lines.push({ text: clean, y });
		text = '';
		y = null;
	};

	for (const item of items) {
		if (typeof item.str !== 'string') continue; // marked-content markers
		const itemY = item.transform?.[5];
		const itemSize = Math.abs(item.height || item.transform?.[3] || 0);
		if (y !== null && typeof itemY === 'number' && Math.abs(itemY - y) > Math.max(size, itemSize) * 0.5 && item.str.trim()) endLine();
		if (y === null && typeof itemY === 'number' && item.str.trim()) { y = itemY; size = itemSize; }
		text += item.str;
		if (item.hasEOL) endLine();
	}
	endLine();
	if (!lines.length) return [];

	const gaps = lines.slice(1).map((line, i) => Math.abs(lines[i].y - line.y)).filter(gap => gap > 0).sort((a, b) => a - b);
	const usual = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0;

	const paragraphs = [];
	let current = lines[0].text;
	for (let i = 1; i < lines.length; i++) {
		const gap = Math.abs(lines[i - 1].y - lines[i].y);
		if (usual && gap > usual * 1.4) {
			paragraphs.push(current);
			current = lines[i].text;
		} else if (/\p{L}-$/u.test(current) && /^\p{Ll}/u.test(lines[i].text)) {
			current = current.slice(0, -1) + lines[i].text;
		} else {
			current += ' ' + lines[i].text;
		}
	}
	paragraphs.push(current);
	return paragraphs;
}

const paragraphsToHtml = (paragraphs) => paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('\n');

/* ---------- is there real text? ---------- */

// pageTexts: plain text of every page. Returns null when the text looks good, otherwise a PdfError.
export function checkExtractedText(pageTexts) {
	const limits = PDF_LIMITS;
	const letters = pageTexts.map(countLetters);
	const totalLetters = letters.reduce((sum, n) => sum + n, 0);
	const textPages = letters.filter(n => n >= limits.minLettersPerTextPage).length;
	const noText = new PdfError('no-text',
		'Este PDF no tiene texto que se pueda seleccionar: parece un documento escaneado o formado por imágenes. '
		+ 'Talenary no incluye reconocimiento de texto (OCR), así que solo puede importar PDF con texto.');

	if (!pageTexts.length || totalLetters < limits.minLetters || textPages === 0) return noText;
	if (textPages / pageTexts.length < limits.minTextPageShare) return noText;

	const nonSpace = pageTexts.reduce((sum, page) => sum + page.replace(/\s/g, '').length, 0);
	if (totalLetters / nonSpace < limits.minLetterShare) {
		return new PdfError('garbled', 'El texto de este PDF no se puede leer correctamente (sus fuentes no tienen una codificación de texto válida).');
	}
	return null;
}

/* ---------- metadata ---------- */

// "Microsoft Word - Chapter1.docx" and friends are not titles.
export function cleanPdfTitle(title, fileName = '') {
	const fromFile = fileName.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').trim();
	const clean = (typeof title === 'string' ? title : '')
		.replace(/^microsoft word\s*-\s*/i, '').replace(/\.(docx?|odt|indd|pdf|tex)$/i, '').replace(/\s+/g, ' ').trim();
	return clean || fromFile || 'Sin título';
}

/* ---------- main entry point ---------- */

const EXCEPTIONS = {
	PasswordException: ['password', 'Este PDF está protegido con contraseña y no se puede importar.'],
	InvalidPDFException: ['malformed', 'Este archivo no es un PDF válido o está dañado.'],
	MissingPDFException: ['malformed', 'Este archivo no es un PDF válido o está dañado.'],
	FormatError: ['malformed', 'Este archivo no es un PDF válido o está dañado.'],
};

async function loadPdfJs() {
	// Dynamic imports: the parser is its own chunk, downloaded only the first time a PDF is imported.
	// The legacy build runs on older browsers too; the worker file is emitted by Vite with a hashed name.
	const [pdfjs, worker] = await Promise.all([
		import('pdfjs-dist/legacy/build/pdf.mjs'),
		import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
	]);
	pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
	return pdfjs;
}

export async function parsePdf(file, onProgress = () => {}) {
	const step = async (pct, label) => { onProgress({ pct, label }); await tick(); };

	if (file.size > PDF_LIMITS.maxBytes) {
		throw new PdfError('too-big', `El PDF es demasiado grande (máximo ${PDF_LIMITS.maxBytes / 1024 / 1024} MB).`);
	}
	if (file.size === 0) throw new PdfError('empty', 'El archivo está vacío.');

	await step(3, 'Leyendo el archivo…');
	let bytes;
	try {
		bytes = new Uint8Array(await file.arrayBuffer());
	} catch {
		throw new PdfError('unreadable', 'No se pudo leer el archivo. Inténtalo de nuevo.');
	}
	const fingerprint = fingerprintOf(bytes); // before pdf.js takes over the buffer

	await step(8, 'Preparando el lector de PDF…');
	let pdfjs;
	try {
		pdfjs = await loadPdfJs();
	} catch (error) {
		console.error(error);
		throw new PdfError('engine', 'No se pudo cargar el lector de PDF. Si no tienes conexión, ábrelo una vez con internet para que quede disponible sin conexión.');
	}

	let pdf;
	let task;
	try {
		task = pdfjs.getDocument({
			data: bytes,
			isEvalSupported: false, // no code generated at runtime
			disableFontFace: true,  // text only: no fonts are loaded for drawing
			verbosity: 0,
		});
		pdf = await task.promise;
	} catch (error) {
		task?.destroy?.();
		const known = EXCEPTIONS[error?.name];
		if (known) throw new PdfError(known[0], known[1]);
		console.error(error);
		throw new PdfError('unreadable', 'No se pudo leer el PDF. Puede estar dañado.');
	}

	try {
		const pages = pdf.numPages;
		if (!pages) throw new PdfError('empty', 'Este PDF no tiene páginas.');
		if (pages > PDF_LIMITS.maxPages) {
			throw new PdfError('too-big', `El PDF tiene demasiadas páginas (${pages}; máximo ${PDF_LIMITS.maxPages}).`);
		}

		let labels = null;
		let meta = null;
		try { labels = await pdf.getPageLabels(); } catch { /* optional */ }
		try { meta = await pdf.getMetadata(); } catch { /* optional */ }

		const texts = [];     // plain text of every page, for the scan check
		const chapters = [];
		for (let number = 1; number <= pages; number++) {
			if (number % 5 === 1) await step(10 + Math.round(((number - 1) / pages) * 85), `Leyendo páginas (${number} de ${pages})…`);
			const page = await pdf.getPage(number);
			const content = await page.getTextContent();
			page.cleanup();
			const paragraphs = itemsToParagraphs(content.items);
			const plain = paragraphs.join('\n');
			texts.push(plain);
			if (!plain.trim()) continue; // blank or image-only page: no chapter
			chapters.push({
				title: `Página ${labels?.[number - 1] || number}`,
				content: paragraphsToHtml(paragraphs),
				words: plain.split(/\s+/).filter(Boolean).length,
			});
		}

		const problem = checkExtractedText(texts);
		if (problem) throw problem;

		const skipped = pages - chapters.length;
		const notes = ['Cada página del PDF es un capítulo.'];
		if (skipped) notes.push(`${skipped} ${skipped === 1 ? 'página sin texto se omitió' : 'páginas sin texto se omitieron'}.`);
		notes.push('Los PDF suelen traer el título y el autor incompletos: revísalos antes de importar.');

		await step(97, 'Casi listo…');
		const info = meta?.info ?? {};
		const author = typeof info.Author === 'string' ? info.Author.trim() : '';
		return {
			info: {
				title: cleanPdfTitle(info.Title, file.name),
				authors: author ? [author] : [],
				language: (typeof info.Language === 'string' && info.Language) || meta?.metadata?.get?.('dc:language') || '',
				identifiers: { isbn: [], gutenbergId: null },
				isGutenberg: false,
			},
			chapters,
			notes,
			fingerprint,
			fileName: file.name || '',
			format: 'pdf',
		};
	} catch (error) {
		if (error instanceof PdfError) throw error;
		const known = EXCEPTIONS[error?.name];
		if (known) throw new PdfError(known[0], known[1]);
		console.error(error);
		throw new PdfError('unreadable', 'No se pudo leer el PDF. Puede estar dañado.');
	} finally {
		await task.destroy().catch(() => {}); // also stops the worker and frees the PDF
	}
}
