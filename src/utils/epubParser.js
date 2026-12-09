import { unzipSync } from 'fflate';
import { htmlToBlocks, plainText } from './sanitizeHtml';

/*
EPUB -> { info, chapters, notes, fingerprint }, entirely in the browser.

Pipeline: unzip -> container.xml -> OPF (metadata, manifest, spine) -> every spine document
turned into sanitized blocks (one long reading-order list) -> Project Gutenberg header/footer
trimmed -> split into chapters (TOC first, then headings, then spine files).

Messages in EpubError are shown to the user as they are.
*/

export class EpubError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'EpubError';
		this.code = code;
	}
}

const NS_OPS = 'http://www.idpf.org/2007/ops';
const GUTENBERG_START = /\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG (?:EBOOK|E-BOOK)/i;
const GUTENBERG_END = /\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG (?:EBOOK|E-BOOK)|^End of (?:the )?Project Gutenberg(?:'s)? (?:Etext|EBook|E-text)/i;
const ABOUT_TITLE = 'About this edition';
const MIN_FRONT_MATTER_CHARS = 200; // shorter untitled material before the first chapter is just a title page

const tick = () => new Promise(resolve => setTimeout(resolve, 0)); // let the UI repaint between steps
const countWords = (text) => (text ? text.split(' ').length : 0);

/* ---------- small helpers ---------- */

function parseXml(text, what) {
	let doc;
	try {
		doc = new DOMParser().parseFromString(text, 'application/xml');
	} catch {
		throw new EpubError('bad-structure', `El EPUB está dañado (no se pudo leer ${what}).`);
	}
	if (doc.getElementsByTagName('parsererror').length) {
		throw new EpubError('bad-structure', `El EPUB está dañado (no se pudo leer ${what}).`);
	}
	return doc;
}

// XHTML first (keeps self-closing tags right); plain HTML parsing if the XML is not well formed.
function parseContent(text) {
	try {
		const doc = new DOMParser().parseFromString(text, 'application/xhtml+xml');
		if (!doc.getElementsByTagName('parsererror').length) return doc;
	} catch { /* fall through */ }
	return new DOMParser().parseFromString(text, 'text/html');
}

const byName = (root, name) => Array.from(root.getElementsByTagNameNS('*', name));
const textOf = (el) => plainText(el.textContent || '');
const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

function resolvePath(baseDir, href) {
	const parts = (baseDir ? baseDir.split('/') : []).concat(safeDecode(href).split('/'));
	const out = [];
	for (const p of parts) {
		if (p === '..') out.pop();
		else if (p && p !== '.') out.push(p);
	}
	return out.join('/');
}
const dirOf = (path) => path.split('/').slice(0, -1).join('/');

/* ---------- identifiers ---------- */

function isbn13Valid(d) {
	let sum = 0;
	for (let i = 0; i < 12; i++) sum += Number(d[i]) * (i % 2 ? 3 : 1);
	return (10 - (sum % 10)) % 10 === Number(d[12]);
}

function isbn10To13(d) {
	const base = '978' + d.slice(0, 9);
	let sum = 0;
	for (let i = 0; i < 12; i++) sum += Number(base[i]) * (i % 2 ? 3 : 1);
	return base + ((10 - (sum % 10)) % 10);
}

function readIdentifiers(strings) {
	const ids = { isbn: [], gutenbergId: null, other: [] };
	for (const raw of strings) {
		const g = raw.match(/gutenberg\.org\/(?:ebooks|files|cache\/epub)\/(\d+)/i);
		if (g) { ids.gutenbergId ??= g[1]; continue; }
		const compact = raw.replace(/[\s-]/g, '');
		const mentionsIsbn = /isbn/i.test(raw);
		const digits = compact.replace(/^(?:urn:)?(?:isbn:?)?/i, '');
		let isbn = null;
		if (/^97[89]\d{10}$/.test(digits) && isbn13Valid(digits)) isbn = digits;
		else if (mentionsIsbn && /^\d{9}[\dXx]$/.test(digits)) {
			isbn = isbn10To13(digits); // ISBN-10 stored as ISBN-13 so both forms compare equal
		}
		if (isbn) { if (!ids.isbn.includes(isbn)) ids.isbn.push(isbn); }
		else ids.other.push(raw);
	}
	return ids;
}

/* ---------- OPF / TOC ---------- */

function readOpf(opf, opfDir) {
	const metadata = byName(opf, 'metadata')[0];
	const meta = (name) => (metadata ? byName(metadata, name).map(textOf).filter(Boolean) : []);

	const manifest = new Map();
	for (const item of byName(opf, 'item')) {
		const id = item.getAttribute('id');
		const href = item.getAttribute('href');
		if (!id || !href) continue;
		manifest.set(id, {
			path: resolvePath(opfDir, href),
			type: item.getAttribute('media-type') || '',
			properties: item.getAttribute('properties') || '',
		});
	}

	const spineEl = byName(opf, 'spine')[0];
	const itemrefs = spineEl ? byName(spineEl, 'itemref') : [];
	let spine = itemrefs.filter(r => r.getAttribute('linear') !== 'no').map(r => r.getAttribute('idref'));
	if (!spine.length) spine = itemrefs.map(r => r.getAttribute('idref'));

	return {
		title: meta('title')[0] || '',
		authors: meta('creator'),
		language: meta('language')[0] || '',
		identifiers: readIdentifiers([...meta('identifier'), ...meta('source')]),
		manifest,
		spine: spine.filter(id => manifest.has(id)),
		ncxId: spineEl?.getAttribute('toc') || null,
	};
}

// Returns [{ title, path, fragment }] in TOC order (EPUB3 nav document, or EPUB2 NCX).
function readToc(opfData, readText) {
	const { manifest, ncxId } = opfData;
	const entries = [];
	const add = (title, href, tocPath) => {
		if (!href || /^[a-z][a-z0-9+.-]*:/i.test(href)) return; // external links
		const [file, ...frag] = href.split('#');
		const path = file ? resolvePath(dirOf(tocPath), file) : tocPath;
		entries.push({ title: plainText(title), path, fragment: safeDecode(frag.join('#')) });
	};

	const navItem = [...manifest.values()].find(m => m.properties.split(/\s+/).includes('nav'));
	if (navItem) {
		const text = readText(navItem.path);
		if (text) {
			const doc = parseContent(text);
			const navs = Array.from(doc.getElementsByTagName('nav'));
			const toc = navs.find(n => (n.getAttributeNS(NS_OPS, 'type') || n.getAttribute('epub:type') || '').split(/\s+/).includes('toc')) || navs[0];
			if (toc) toc.querySelectorAll('a[href]').forEach(a => add(a.textContent, a.getAttribute('href'), navItem.path));
		}
	}
	if (entries.length >= 2) return entries;

	entries.length = 0;
	const ncxItem = manifest.get(ncxId) || [...manifest.values()].find(m => m.type === 'application/x-dtbncx+xml');
	if (ncxItem) {
		const text = readText(ncxItem.path);
		if (text) {
			try {
				const doc = parseXml(text, 'el índice');
				byName(doc, 'navPoint').forEach(point => {
					const label = byName(point, 'text')[0];
					const content = byName(point, 'content')[0];
					if (label && content) add(label.textContent, content.getAttribute('src'), ncxItem.path);
				});
			} catch { /* an unreadable TOC just means we use the fallback */ }
		}
	}
	return entries;
}

/* ---------- Project Gutenberg ---------- */

// Indexes of the START / END marker blocks, or null when a marker isn't found.
function findGutenbergMarkers(blocks) {
	const start = blocks.findIndex(b => GUTENBERG_START.test(b.text));
	const from = start === -1 ? 0 : start + 1;
	const end = blocks.findIndex((b, i) => i >= from && GUTENBERG_END.test(b.text));
	return { start: start === -1 ? null : start, end: end === -1 ? null : end };
}

/* ---------- chapter building ---------- */

const isHeading = (b) => /^h[1-6]$/.test(b.tag) || b.tag === 'hr';

function segmentText(blocks) {
	return blocks.map(b => b.text).filter(Boolean).join(' ');
}

// segments: [{ title|null, front?, blocks }] in reading order -> chapters, without empty ones.
function finalizeChapters(segments, bookTitle) {
	const kept = [];
	let carry = []; // heading-only segments (e.g. a "Part I" page) are prepended to what follows
	for (const seg of segments) {
		const blocks = [...carry, ...seg.blocks];
		carry = [];
		const text = segmentText(blocks);
		if (!text) continue;
		if (seg.front) {
			if (text.length < MIN_FRONT_MATTER_CHARS) continue; // just a title page
		} else if (blocks.every(isHeading)) {
			carry = blocks;
			continue;
		}
		kept.push({ title: seg.title, front: seg.front, blocks });
	}
	if (carry.length && kept.length) kept[kept.length - 1].blocks.push(...carry);

	return kept.map((ch, n) => {
		const heading = ch.blocks.find(b => /^h[1-6]$/.test(b.tag) && b.text);
		const title = ch.title
			|| (heading && heading.text)
			|| (ch.front ? 'Front matter' : kept.length === 1 ? bookTitle : `Section ${n + 1}`);
		return {
			title: title.slice(0, 200),
			content: ch.blocks.map(b => b.html).join('\n'),
			words: countWords(segmentText(ch.blocks)),
		};
	});
}

function splitAt(blocks, lo, hi, boundaries, titles) {
	// boundaries: ascending block indexes in [lo, hi); titles: parallel array (string | null)
	const segments = [];
	if (!boundaries.length || boundaries[0] > lo) {
		segments.push({ title: null, front: boundaries.length > 0, blocks: blocks.slice(lo, boundaries.length ? boundaries[0] : hi) });
	}
	boundaries.forEach((start, i) => {
		const end = i + 1 < boundaries.length ? boundaries[i + 1] : hi;
		segments.push({ title: titles[i] || null, front: false, blocks: blocks.slice(start, end) });
	});
	return segments;
}

function chaptersFromToc(blocks, lo, hi, tocEntries, anchors, docStart, docEnd, bookTitle) {
	const resolved = [];
	for (const e of tocEntries) {
		if (!docStart.has(e.path) || docEnd.get(e.path) === docStart.get(e.path)) continue; // not in the spine, or no text
		const index = e.fragment && anchors.has(`${e.path}#${e.fragment}`)
			? anchors.get(`${e.path}#${e.fragment}`)
			: docStart.get(e.path);
		if (index >= lo && index < hi) resolved.push({ title: e.title, index });
	}
	resolved.sort((a, b) => a.index - b.index);
	const unique = resolved.filter((e, i) => i === 0 || e.index !== resolved[i - 1].index);
	if (unique.length < 2) return [];
	const segments = splitAt(blocks, lo, hi, unique.map(e => e.index), unique.map(e => e.title));
	return finalizeChapters(segments, bookTitle);
}

function chaptersFromStructure(blocks, lo, hi, docStart, bookTitle) {
	const range = blocks.slice(lo, hi);
	// 1) split on h1 or h2, whichever is used at least twice (the highest such level)
	for (const tag of ['h1', 'h2']) {
		if (range.filter(b => b.tag === tag).length >= 2) {
			const boundaries = [];
			range.forEach((b, i) => { if (b.tag === tag) boundaries.push(lo + i); });
			return { kind: 'headings', chapters: finalizeChapters(splitAt(blocks, lo, hi, boundaries, boundaries.map(() => null)), bookTitle) };
		}
	}
	// 2) one chapter per spine file; files that don't start with a heading continue the previous one
	const starts = [...new Set([...docStart.values()])].filter(s => s >= lo && s < hi).sort((a, b) => a - b);
	const leadingHeading = (s) => /^h[1-3]$/.test(blocks[s].tag);
	const anyHeaded = starts.some(leadingHeading);
	const boundaries = starts.filter((s, i) => i === 0 || !anyHeaded || leadingHeading(s));
	return { kind: 'files', chapters: finalizeChapters(splitAt(blocks, lo, hi, boundaries, boundaries.map(() => null)), bookTitle) };
}

/* ---------- main entry point ---------- */

export function fingerprintOf(bytes) {
	let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
	for (let i = 0; i < bytes.length; i++) {
		h1 = Math.imul(h1 ^ bytes[i], 2654435761);
		h2 = Math.imul(h2 ^ bytes[i], 1597334677);
	}
	h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
	h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
	const hex = (n) => (n >>> 0).toString(16).padStart(8, '0');
	return `${bytes.length}-${hex(h2)}${hex(h1)}`;
}

export async function parseEpub(file, onProgress = () => {}) {
	const step = async (pct, label) => { onProgress({ pct, label }); await tick(); };
	const notes = [];

	await step(5, 'Leyendo el archivo…');
	let bytes;
	try {
		bytes = ArrayBuffer.isView(file)
			? new Uint8Array(file.buffer, file.byteOffset, file.byteLength)
			: new Uint8Array(await file.arrayBuffer());
	} catch {
		throw new EpubError('unreadable', 'No se pudo leer el archivo. Inténtalo de nuevo.');
	}

	await step(15, 'Descomprimiendo…');
	let files;
	try {
		files = unzipSync(bytes, { filter: f => !/\.(jpe?g|png|gif|webp|svg|ttf|otf|woff2?|mp3|mp4|m4a|ogg|webm)$/i.test(f.name) });
	} catch {
		throw new EpubError('not-epub', 'Este archivo no es un EPUB válido o está dañado.');
	}
	const lower = new Map(Object.keys(files).map(k => [k.toLowerCase(), k]));
	const readText = (path) => {
		const data = files[path] ?? files[lower.get(path.toLowerCase())];
		return data ? new TextDecoder('utf-8').decode(data) : null;
	};

	await step(25, 'Leyendo la estructura del libro…');
	const container = readText('META-INF/container.xml');
	if (!container) throw new EpubError('not-epub', 'Este archivo no parece un EPUB (falta META-INF/container.xml).');
	const rootfile = byName(parseXml(container, 'container.xml'), 'rootfile')[0];
	const opfPath = rootfile && rootfile.getAttribute('full-path');
	const opfText = opfPath && readText(safeDecode(opfPath));
	if (!opfText) throw new EpubError('bad-structure', 'El EPUB está dañado (no se encontró el archivo de contenido).');

	const encryption = readText('META-INF/encryption.xml');
	if (encryption && /CipherReference[^>]*URI="[^"]*\.(x?html?|xml|ncx|opf)"/i.test(encryption)) {
		throw new EpubError('drm', 'Este EPUB está protegido con DRM y no se puede importar.');
	}

	const opfDir = dirOf(safeDecode(opfPath));
	const opfData = readOpf(parseXml(opfText, 'el archivo de contenido'), opfDir);
	const docs = opfData.spine
		.map(id => opfData.manifest.get(id))
		.filter(m => /xhtml|html|xml/.test(m.type) && m.type !== 'application/x-dtbncx+xml');
	if (!docs.length) throw new EpubError('bad-structure', 'El EPUB no contiene capítulos legibles.');

	// Every spine document -> blocks, kept as one reading-order list.
	const blocks = [];
	const docStart = new Map();
	const docEnd = new Map();
	const anchors = new Map();
	for (let i = 0; i < docs.length; i++) {
		await step(30 + Math.round((i / docs.length) * 45), `Procesando capítulos (${i + 1} de ${docs.length})…`);
		const text = readText(docs[i].path);
		if (text === null) continue;
		const docBlocks = htmlToBlocks(parseContent(text));
		docStart.set(docs[i].path, blocks.length);
		docBlocks.forEach(b => {
			b.ids.forEach(id => { const key = `${docs[i].path}#${id}`; if (!anchors.has(key)) anchors.set(key, blocks.length); });
			blocks.push(b);
		});
		docEnd.set(docs[i].path, blocks.length);
	}
	if (!segmentText(blocks)) {
		throw new EpubError('no-text', 'Este EPUB no contiene texto que se pueda leer (¿es un libro de imágenes?).');
	}

	await step(80, 'Detectando capítulos…');
	const { start, end } = findGutenbergMarkers(blocks);
	const lo = start === null ? 0 : start + 1;
	const hi = end === null ? blocks.length : end;
	const bookTitle = opfData.title || (file.name ? file.name.replace(/\.epub$/i, '') : '') || 'Sin título';

	let chapters = chaptersFromToc(blocks, lo, hi, readToc(opfData, readText), anchors, docStart, docEnd, bookTitle);
	if (chapters.length) {
		notes.push('Capítulos detectados a partir del índice del libro.');
	} else {
		const found = chaptersFromStructure(blocks, lo, hi, docStart, bookTitle);
		chapters = found.chapters;
		notes.push(found.kind === 'headings'
			? 'El libro no tiene un índice fiable: los capítulos se detectaron por sus títulos.'
			: 'El libro no tiene un índice fiable: se usó un capítulo por cada archivo del libro.');
	}

	if (start !== null) {
		const about = blocks.slice(0, start);
		if (segmentText(about)) {
			chapters.unshift({
				title: ABOUT_TITLE,
				content: about.map(b => b.html).join('\n'),
				words: countWords(segmentText(about)),
			});
		}
		notes.push(`Se detectó un libro de Project Gutenberg: su información inicial está en el capítulo «${ABOUT_TITLE}».`);
	}
	if (end !== null) notes.push('Se omitió la licencia final de Project Gutenberg.');

	if (!chapters.length) {
		throw new EpubError('no-text', 'No se pudo encontrar texto legible en este EPUB.');
	}

	await step(95, 'Casi listo…');
	return {
		info: {
			title: opfData.title || bookTitle,
			authors: opfData.authors,
			language: opfData.language,
			identifiers: opfData.identifiers,
			isGutenberg: start !== null || opfData.identifiers.gutenbergId !== null,
		},
		chapters,
		notes,
		fingerprint: fingerprintOf(bytes),
		fileName: file.name || '',
	};
}