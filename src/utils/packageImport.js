import { unzipSync } from 'fflate';
import { prepareCatalog, validateCatalogName } from './catalogValidator';
import { parseEpub } from './epubParser';
import { parsePdf } from './pdfParser';
import { importBook, ImportError } from './importBook';
import { deleteBook, getCatalog, saveCatalog } from './bookDB';

/*
Bulk import of a package: a ZIP with a catalog and the books (EPUB / text PDF) of some of its entries.
Format: docs/Catalog Documentation.md, section "Paquete de importación".

	talenary-package.json   { "version": 1, "catalog": "catalog.json", "files": [{ "entryId": "...", "path": "books/a.epub" }] }
	catalog.json            a normal Talenary catalog (root array)
	books/a.epub ...

Two phases:
	inspectPackage(file)   everything that can be checked without reading a book: ZIP, manifest, catalog,
	                       paths, extensions, references to entries, sizes. Nothing is saved.
	importPackage(pkg)     books one at a time (one extracted file in memory at once), then the catalog.
	                       If anything fails, the books saved by this run are deleted again: no half-imported package.
	                       Books that are already in the library are skipped and left exactly as they are.

Messages in PackageError are shown to the user as they are.
*/

export class PackageError extends Error {
	constructor(code, message) {
		super(message);
		this.name = 'PackageError';
		this.code = code;
	}
}

export const MANIFEST_NAME = 'talenary-package.json';
export const PACKAGE_LIMITS = {
	maxZipBytes: 500 * 1024 * 1024,
	maxManifestBytes: 1024 * 1024,
	maxBooks: 500,
	maxBookBytes: 100 * 1024 * 1024,        // one book, uncompressed
	maxTotalBookBytes: 1024 * 1024 * 1024,  // all books, uncompressed
};

const BOOK_EXTENSION = /\.(epub|pdf)$/i;
const isPdfPath = (path) => /\.pdf$/i.test(path);
const baseName = (path) => path.slice(path.lastIndexOf('/') + 1);

/* ---------- validation (pure) ---------- */

// A relative path inside the ZIP, written with "/". Rejects everything that could point outside of it.
export function checkPackagePath(path, what) {
	const bad = (why) => new PackageError('bad-path', `${what}: la ruta «${String(path).slice(0, 80)}» ${why}.`);
	if (typeof path !== 'string' || !path.trim()) throw bad('está vacía');
	if (path.length > 255) throw bad('es demasiado larga');
	if ([...path].some(char => char.charCodeAt(0) < 32)) throw bad('contiene caracteres no válidos');
	if (path.includes('\\')) throw bad('debe usar «/» como separador');
	if (path.startsWith('/') || /^[a-zA-Z]:/.test(path)) throw bad('debe ser relativa, no absoluta');
	if (path.endsWith('/')) throw bad('apunta a una carpeta, no a un archivo');
	if (path.split('/').some(part => part === '' || part === '.' || part === '..')) throw bad('no puede contener «.», «..» ni segmentos vacíos');
	return path;
}

// manifest: parsed talenary-package.json; listing: Map(name -> { originalSize }) of the ZIP's files;
// entryIds: ids of the catalog's entries. Returns { catalogPath, files: [{ entryId, path, size }] }.
export function validateManifest(manifest, listing, entryIds) {
	if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
		throw new PackageError('manifest', `${MANIFEST_NAME} debe ser un objeto JSON.`);
	}
	if (manifest.version !== 1) throw new PackageError('manifest', `${MANIFEST_NAME}: la versión del paquete debe ser 1.`);

	const catalogPath = checkPackagePath(manifest.catalog, `${MANIFEST_NAME} («catalog»)`);
	if (!/\.json$/i.test(catalogPath)) throw new PackageError('manifest', 'El catálogo del paquete debe ser un archivo .json.');
	if (!listing.has(catalogPath)) throw new PackageError('missing-file', `No se encontró el catálogo «${catalogPath}» dentro del paquete.`);

	if (!Array.isArray(manifest.files)) throw new PackageError('manifest', `${MANIFEST_NAME}: «files» debe ser una lista.`);
	if (manifest.files.length > PACKAGE_LIMITS.maxBooks) {
		throw new PackageError('too-many', `El paquete tiene demasiados libros (máximo ${PACKAGE_LIMITS.maxBooks}).`);
	}

	const ids = new Set(entryIds);
	const seenEntries = new Set();
	const seenPaths = new Set();
	let total = 0;
	const files = manifest.files.map((item, index) => {
		const where = `${MANIFEST_NAME}, archivo ${index + 1}`;
		if (!item || typeof item !== 'object') throw new PackageError('manifest', `${where}: debe ser un objeto con «entryId» y «path».`);
		if (typeof item.entryId !== 'string' || !item.entryId) throw new PackageError('manifest', `${where}: falta «entryId».`);
		const path = checkPackagePath(item.path, where);

		if (!ids.has(item.entryId)) throw new PackageError('unknown-entry', `${where}: el catálogo no tiene ningún libro con el identificador «${item.entryId}».`);
		if (seenEntries.has(item.entryId)) throw new PackageError('duplicate-entry', `${where}: el libro «${item.entryId}» tiene más de un archivo.`);
		if (!BOOK_EXTENSION.test(path)) throw new PackageError('extension', `${where}: «${path}» no es un archivo .epub ni .pdf.`);
		if (seenPaths.has(path.toLowerCase())) throw new PackageError('duplicate-path', `${where}: la ruta «${path}» está repetida.`);
		if (!listing.has(path)) throw new PackageError('missing-file', `No se encontró «${path}» dentro del paquete.`);
		seenEntries.add(item.entryId);
		seenPaths.add(path.toLowerCase());

		const size = listing.get(path).originalSize;
		if (size > PACKAGE_LIMITS.maxBookBytes) throw new PackageError('too-big', `«${path}» es demasiado grande (máximo ${PACKAGE_LIMITS.maxBookBytes / 1024 / 1024} MB por libro).`);
		total += size;
		return { entryId: item.entryId, path, size };
	});
	if (total > PACKAGE_LIMITS.maxTotalBookBytes) throw new PackageError('too-big', 'Los libros del paquete ocupan demasiado.');
	return { catalogPath, files };
}

/* ---------- ZIP access ---------- */

function listZip(bytes) {
	const listing = new Map();
	try {
		unzipSync(bytes, { filter: (file) => { listing.set(file.name, { originalSize: file.originalSize }); return false; } }); // nothing is extracted
	} catch {
		throw new PackageError('not-zip', 'Este archivo no es un paquete ZIP válido o está dañado.');
	}
	return listing;
}

// One file out of the ZIP; the rest stays compressed.
function extract(bytes, path) {
	let files;
	try {
		files = unzipSync(bytes, { filter: (file) => file.name === path });
	} catch {
		throw new PackageError('bad-zip', `No se pudo descomprimir «${path}»: el paquete está dañado.`);
	}
	if (!files[path]) throw new PackageError('missing-file', `No se encontró «${path}» dentro del paquete.`);
	return files[path];
}

/* ---------- phase 1: inspect ---------- */

// -> { zip, fileName, size, catalog: { id, name, language, entries }, files, withoutFile }
export async function inspectPackage(file) {
	if (file.size > PACKAGE_LIMITS.maxZipBytes) {
		throw new PackageError('too-big', `El paquete es demasiado grande (máximo ${PACKAGE_LIMITS.maxZipBytes / 1024 / 1024} MB).`);
	}
	let zip;
	try {
		zip = new Uint8Array(await file.arrayBuffer());
	} catch {
		throw new PackageError('unreadable', 'No se pudo leer el archivo. Inténtalo de nuevo.');
	}
	const listing = listZip(zip);

	if (!listing.has(MANIFEST_NAME)) {
		throw new PackageError('no-manifest', `Falta ${MANIFEST_NAME} en la raíz del paquete.`);
	}
	if (listing.get(MANIFEST_NAME).originalSize > PACKAGE_LIMITS.maxManifestBytes) {
		throw new PackageError('manifest', `${MANIFEST_NAME} es demasiado grande.`);
	}
	let manifest;
	try {
		manifest = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(extract(zip, MANIFEST_NAME)));
	} catch (error) {
		if (error instanceof PackageError) throw error;
		throw new PackageError('manifest', `${MANIFEST_NAME} no contiene JSON válido (UTF-8).`);
	}

	// The catalog path is needed before the rest of the manifest can be checked against the catalog's entries.
	const catalogPath = checkPackagePath(manifest?.catalog, `${MANIFEST_NAME} («catalog»)`);
	if (!listing.has(catalogPath)) throw new PackageError('missing-file', `No se encontró el catálogo «${catalogPath}» dentro del paquete.`);
	const catalog = await prepareCatalog(extract(zip, catalogPath), file.name); // same validation as a plain catalog

	const { files } = validateManifest(manifest, listing, catalog.entries.map(entry => entry.id));
	if (await getCatalog(catalog.id)) {
		throw new PackageError('catalog-exists', 'Este catálogo ya está importado. Quítalo en Ajustes si quieres volver a importar el paquete.');
	}
	return { zip, fileName: file.name, size: file.size, catalog, files, withoutFile: catalog.entries.length - files.length };
}

/* ---------- phase 2: import ---------- */

// pkg: result of inspectPackage(); name: catalog name chosen by the user.
// -> { catalog: { id, name, entryCount }, imported: [{ entryId, title }], duplicates: [{ entryId, title, message }], withoutFile }
export async function importPackage(pkg, name, onProgress = () => {}) {
	const catalogName = validateCatalogName(name);
	const { catalog, files } = pkg;
	const ref = { id: catalog.id, name: catalogName };
	const entries = new Map(catalog.entries.map(entry => [entry.id, entry]));

	const savedIds = [];
	const imported = [];
	const duplicates = [];
	const rollback = async () => {
		let failed = 0;
		for (const id of savedIds) {
			try { await deleteBook(id); } catch { failed++; }
		}
		return failed;
	};
	const abort = async (error, path) => {
		const failed = await rollback();
		const cause = (error?.name === 'EpubError' || error?.name === 'PdfError' || error?.name === 'ImportError' || error?.name === 'PackageError')
			? error.message : 'Archivo dañado o no compatible.';
		let message = `No se importó nada. Problema con «${path}»: ${cause}`;
		if (failed) message += ` Atención: no se pudieron deshacer ${failed} libros ya guardados; puedes eliminarlos desde tu biblioteca.`;
		throw new PackageError('book-failed', message);
	};

	for (let i = 0; i < files.length; i++) {
		const { entryId, path } = files[i];
		const entry = entries.get(entryId);
		onProgress({ pct: Math.round((i / (files.length + 1)) * 100), label: `Importando libros (${i + 1} de ${files.length}): ${entry.title}` });

		try {
			const data = extract(pkg.zip, path); // the only extracted copy; released when the next iteration starts
			const source = new File([data], baseName(path));
			const parsed = isPdfPath(path) ? await parsePdf(source) : await parseEpub(source);
			if (parsed.format === 'pdf') { // a PDF has no reliable metadata: the catalog entry the package names is the truth
				parsed.info = { ...parsed.info, title: entry.title, authors: [entry.author] };
			}
			const book = await importBook(parsed, { entry, catalog: ref });
			savedIds.push(book.id);
			imported.push({ entryId, title: book.title });
		} catch (error) {
			if (error instanceof ImportError && error.code === 'duplicate') {
				duplicates.push({ entryId, title: entry.title, message: error.message }); // already in the library: left untouched
			} else {
				await abort(error, path);
			}
		}
	}

	onProgress({ pct: 97, label: 'Guardando el catálogo…' });
	try {
		await saveCatalog({
			id: catalog.id,
			name: catalogName,
			language: catalog.language,
			entries: catalog.entries,
			entryCount: catalog.entries.length,
			importedAt: Date.now(),
			source: { kind: 'package', fileName: pkg.fileName, size: pkg.size },
		});
	} catch (error) {
		const failed = await rollback();
		const quota = error?.name === 'QuotaExceededError';
		throw new PackageError('catalog-failed',
			`No se importó nada: ${quota ? 'no hay espacio suficiente en el dispositivo' : 'no se pudo guardar el catálogo'}.`
			+ (failed ? ` Atención: no se pudieron deshacer ${failed} libros ya guardados; puedes eliminarlos desde tu biblioteca.` : ''));
	}

	onProgress({ pct: 100, label: 'Listo' });
	return { catalog: { id: catalog.id, name: catalogName, entryCount: catalog.entries.length }, imported, duplicates, withoutFile: pkg.withoutFile };
}
