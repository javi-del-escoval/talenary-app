import { normalizeTitle, sameAuthor } from './catalogMatcher';

/*
Identity and aggregation of catalogs (pure, no DOM and no database).

A catalog: { id, name, language, entries, builtin?, importedAt? }
	builtin catalogs ship with the app and have the id `builtin-<language>`.
	imported catalogs have an id derived from their content (see catalogIdFor), which never starts with `builtin-`.
An entry is identified by (catalog id, entry id): entry ids are only unique inside their own catalog.

The book of a catalog entry is stored with the id
	built-in catalog:    the entry id (as before custom catalogs existed, so old records keep working)
	imported catalog:    `<catalog id>:<entry id>`, so equal entry ids from different catalogs cannot collide
*/

const BUILTIN_PREFIX = 'builtin-';

export const builtinCatalogId = (language) => `${BUILTIN_PREFIX}${language}`;
export const isBuiltinId = (catalogId) => typeof catalogId === 'string' && catalogId.startsWith(BUILTIN_PREFIX);
export const bookIdFor = (catalogId, entryId) => (isBuiltinId(catalogId) ? entryId : `${catalogId}:${entryId}`);

export const findEntry = (catalogs, catalogId, entryId) => {
	const catalog = catalogs.find(item => item.id === catalogId);
	const entry = catalog?.entries.find(item => item.id === entryId);
	return catalog && entry ? { catalog, entry } : null;
};

// Every entry of every catalog, in catalog order. Used for matching an imported file, where duplicates are useful.
export const flattenCatalogs = (catalogs) => catalogs.flatMap(catalog => catalog.entries.map(entry => ({ catalog, entry })));

// What the Explorer shows. The same book (same title and author) that appears in several catalogs is shown once,
// from the first catalog in the given order (built-in first, then imported ones by import date).
// Entries of one catalog are never merged with each other.
export function aggregateCatalogs(catalogs) {
	const shown = [];
	const owner = new Map(); // normalized title -> [{ catalogId, author }]
	for (const catalog of catalogs) {
		for (const entry of catalog.entries) {
			const key = normalizeTitle(entry.title);
			const sameBook = (owner.get(key) || []).some(other => other.catalogId !== catalog.id && sameAuthor(other.author, entry.author));
			if (sameBook) continue;
			shown.push({ catalog, entry });
			if (!owner.has(key)) owner.set(key, []);
			owner.get(key).push({ catalogId: catalog.id, author: entry.author });
		}
	}
	return shown;
}
