import { GENRES, LEVELS, FORMATS } from './catalogMeta';
import { parseHttpsUrl } from './sourceUrl';

/*
Validation of a catalog file (format: docs/Catalog Documentation.md) before it is saved.
Nothing here touches the DOM or the database. Messages are shown to the user as they are.

prepareCatalog(bytes, fileName) -> { id, name, language, entries }
	bytes: the file's contents. Throws CatalogError if anything is wrong, so nothing is ever saved half valid.
*/

export class CatalogError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'CatalogError';
		this.code = code;
	}
}

export const CATALOG_LIMITS = {
	maxBytes: 2 * 1024 * 1024, // the bundled English catalog is about 0.3 MB
	maxEntries: 2000,
	maxNameLength: 60,
};

const GENRE_SLUGS = new Set(GENRES.map(genre => genre.slug));
const FORMAT_SLUGS = new Set(FORMATS.map(format => format.slug));
const LEVEL_SET = new Set(LEVELS);
const MAX_REPORTED = 5;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isOptional = (value) => value === undefined || value === null;

export function decodeCatalogBytes(bytes) {
	if (bytes.length > CATALOG_LIMITS.maxBytes) {
		throw new CatalogError('too-big', `El archivo es demasiado grande (máximo ${CATALOG_LIMITS.maxBytes / 1024 / 1024} MB).`);
	}
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(bytes); // also drops a leading BOM
	} catch {
		throw new CatalogError('encoding', 'El archivo no está codificado en UTF-8.');
	}
}

export function parseCatalogJson(text) {
	try {
		return JSON.parse(text);
	} catch {
		throw new CatalogError('json', 'El archivo no contiene JSON válido.');
	}
}

function checkEntry(entry, position, problems) {
	const label = `Entrada ${position}${isText(entry?.id) ? ` («${entry.id}»)` : ''}`;
	const problem = (message) => problems.push(`${label}: ${message}`);

	if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return problem('debe ser un objeto.');

	for (const field of ['id', 'title', 'author']) {
		if (!isText(entry[field])) problem(`falta el campo «${field}» o no es un texto.`);
	}
	if (typeof entry.language !== 'string' || !/^[a-z]{2}$/.test(entry.language)) {
		problem('«language» debe ser un código ISO 639-1 en minúsculas (por ejemplo, «en»).');
	}
	if (!Array.isArray(entry.genres) || !entry.genres.length) {
		problem('«genres» debe ser una lista con al menos un género.');
	} else {
		const unknown = entry.genres.filter(genre => !GENRE_SLUGS.has(genre));
		if (unknown.length) problem(`género no admitido: ${unknown.map(genre => `«${genre}»`).join(', ')}.`);
	}
	if (!FORMAT_SLUGS.has(entry.format)) problem(`«format» no es un formato admitido (${[...FORMAT_SLUGS].join(', ')}).`);
	if (!LEVEL_SET.has(entry.level)) problem(`«level» debe ser uno de ${LEVELS.join(', ')}.`);

	const source = entry.source;
	if (!source || typeof source !== 'object' || Array.isArray(source)) {
		problem('falta el objeto «source».');
	} else {
		if (!isText(source.name)) problem('falta «source.name».');
		if (!parseHttpsUrl(source.url)) problem('«source.url» debe ser una URL HTTPS válida.');
		if (!isOptional(source.ebookId) && typeof source.ebookId !== 'string' && typeof source.ebookId !== 'number') {
			problem('«source.ebookId» debe ser un texto o un número.');
		}
	}

	for (const field of ['translator', 'description', 'notes']) {
		if (!isOptional(entry[field]) && typeof entry[field] !== 'string') problem(`«${field}» debe ser un texto.`);
	}
	if (!isOptional(entry.publicationYear) && !Number.isInteger(entry.publicationYear)) problem('«publicationYear» debe ser un número entero.');
	if (!isOptional(entry.isbn)) {
		const list = Array.isArray(entry.isbn) ? entry.isbn : [entry.isbn];
		if (!list.every(isText)) problem('«isbn» debe ser un texto o una lista de textos.');
	}
}

// -> { language, entries }
export function validateCatalogEntries(data) {
	if (!Array.isArray(data)) {
		throw new CatalogError('structure', 'El archivo debe contener una lista (array) de libros.');
	}
	if (!data.length) throw new CatalogError('empty', 'El catálogo está vacío.');
	if (data.length > CATALOG_LIMITS.maxEntries) {
		throw new CatalogError('too-many', `El catálogo tiene demasiados libros (máximo ${CATALOG_LIMITS.maxEntries}).`);
	}

	const problems = [];
	data.forEach((entry, index) => checkEntry(entry, index + 1, problems));

	if (!problems.length) {
		const firstSeen = new Map();
		data.forEach((entry, index) => {
			if (firstSeen.has(entry.id)) problems.push(`El identificador «${entry.id}» está repetido (entradas ${firstSeen.get(entry.id)} y ${index + 1}).`);
			else firstSeen.set(entry.id, index + 1);
		});
		const languages = [...new Set(data.map(entry => entry.language))];
		if (languages.length > 1) {
			problems.push(`Todos los libros deben ser del mismo idioma (hay ${languages.map(code => `«${code}»`).join(' y ')}).`);
		}
	}

	if (problems.length) {
		const shown = problems.slice(0, MAX_REPORTED).map(message => `• ${message}`);
		if (problems.length > MAX_REPORTED) shown.push(`• …y ${problems.length - MAX_REPORTED} problemas más.`);
		throw new CatalogError('invalid', `El catálogo no es válido:\n${shown.join('\n')}`);
	}
	return { language: data[0].language, entries: data };
}

// Stable identity of a catalog: a hash of its entries, so the same catalog always gets the same id (importing it
// twice is detected) and ids from different catalogs never collide. Entry ids only have to be unique inside one catalog.
export async function catalogIdFor(entries) {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(entries)));
	const hex = Array.from(new Uint8Array(digest).slice(0, 12), byte => byte.toString(16).padStart(2, '0')).join('');
	return `c-${hex}`;
}

export function defaultCatalogName(fileName) {
	const name = (fileName || '').replace(/\.[^.]*$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
	return (name || 'Catálogo').slice(0, CATALOG_LIMITS.maxNameLength);
}

export function validateCatalogName(name) {
	const clean = (name || '').trim();
	if (!clean) throw new CatalogError('name', 'Escribe un nombre para el catálogo.');
	if (clean.length > CATALOG_LIMITS.maxNameLength) {
		throw new CatalogError('name', `El nombre es demasiado largo (máximo ${CATALOG_LIMITS.maxNameLength} caracteres).`);
	}
	return clean;
}

export async function prepareCatalog(bytes, fileName) {
	const { language, entries } = validateCatalogEntries(parseCatalogJson(decodeCatalogBytes(bytes)));
	return { id: await catalogIdFor(entries), name: defaultCatalogName(fileName), language, entries };
}
