import { listCatalogs, listCatalogsByLanguage } from './bookDB';
import { builtinCatalogId } from './catalogIndex';

// Built-in catalogs: one per learning language, src/data/<lang>_catalog.json, bundled with the app.
const bundled = import.meta.glob('../data/*_catalog.json', { eager: true, import: 'default' });

const byImportDate = (a, b) => (a.importedAt ?? 0) - (b.importedAt ?? 0);

export function builtinCatalogFor(language) {
	const entries = bundled[`../data/${language}_catalog.json`];
	return entries ? { id: builtinCatalogId(language), name: 'Talenary', language, builtin: true, entries } : null;
}

export const builtinCatalogs = () => Object.keys(bundled)
	.map(path => builtinCatalogFor(path.match(/\/([^/]+)_catalog\.json$/)[1]))
	.filter(Boolean);

// Catalogs of one language, in priority order: the built-in one, then the imported ones, oldest first.
// If the database can't be read, the built-in catalog is still returned.
export async function loadCatalogsFor(language) {
	const builtin = builtinCatalogFor(language);
	let imported = [];
	try {
		imported = (await listCatalogsByLanguage(language)).sort(byImportDate);
	} catch (error) {
		console.error('Could not read the imported catalogs', error);
	}
	return builtin ? [builtin, ...imported] : imported;
}

// Everything, for the settings screen: built-in first, then imported, oldest first.
export async function loadAllCatalogs() {
	return [...builtinCatalogs(), ...(await listCatalogs()).sort(byImportDate)];
}
