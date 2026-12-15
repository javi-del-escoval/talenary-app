/*
Conservative matching of an imported EPUB against the book catalog (src/data/catalog.json).

Catalog entry shape (only `id` and `title` are required; the whole entry is kept as the book's metadata):
	{ id, title, author | authors[], language, isbn | isbn[], gutenbergId, ...anything else }

matchCatalog(info, catalog) -> { status, selected, candidates }
status 'matched' - exactly one strong candidate; `selected` is preselected (the user can still change it)
	status 'confirm' - only weaker or several candidates; nothing is preselected, the user must pick
	status 'none'    - nothing plausible
	candidates: [{ entry, level: 'exact' | 'likely' | 'possible' }], strongest first

Rules: a Gutenberg id match is exact. Otherwise the title must match AND neither the language
nor the author may contradict. Title + author = likely. A title alone, or a fuzzy title with a matching
author, is only possible (the user decides). A similar title never wins against contradicting data.
*/

const ARTICLES = /^(?:the|a|an|el|la|los|las|un|una|le|les|der|die|das|il|lo)\s+/;
const LANG_ALIASES = { eng: 'en', spa: 'es', fra: 'fr', fre: 'fr', deu: 'de', ger: 'de', ita: 'it', por: 'pt' };
const LEVEL_RANK = { exact: 0, likely: 1, possible: 2 };

const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const asArray = (v) => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);

export function normalizeTitle(title) {
	const t = fold(title || '').replace(/&/g, ' and ').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
	return t.replace(ARTICLES, '');
}

const SUBTITLE_SPLIT = /\s*[:;—–(]\s*|\s+-\s+/;
const hasSubtitle = (title) => SUBTITLE_SPLIT.test(title || '');
const mainTitle = (title) => (title || '').split(SUBTITLE_SPLIT)[0];

function titleScore(a, b) {
	const na = normalizeTitle(a);
	const nb = normalizeTitle(b);
	if (!na || !nb) return 0;
	if (na === nb) return 1;
	// "Moby Dick" vs "Moby Dick; or, The Whale": only when exactly one side has a subtitle
	if (hasSubtitle(a) !== hasSubtitle(b)) {
		const [withSub, without] = hasSubtitle(a) ? [a, b] : [b, a];
		if (normalizeTitle(mainTitle(withSub)) === normalizeTitle(without)) return 1;
	}
	const ta = new Set(na.split(' '));
	const tb = new Set(nb.split(' '));
	const shared = [...ta].filter(t => tb.has(t)).length;
	return shared / new Set([...ta, ...tb]).size >= 0.75 ? 0.5 : 0;
}

function authorKey(name) {
	const clean = fold(name).replace(/\(.*?\)/g, ' ').replace(/[^a-z\s,]/g, ' ').replace(/\s+/g, ' ').trim();
	if (!clean) return null;
	const [first, rest] = clean.includes(',') ? [clean.split(',')[1], clean.split(',')[0]] : [clean.split(' ').slice(0, -1).join(' '), clean.split(' ').pop()];
	const surname = rest.trim().split(' ').pop();
	const given = (first || '').trim();
	return surname ? { surname, initial: given ? given[0] : '' } : null;
}

// 'match' | 'unknown' (one side has no author) | 'mismatch'
function compareAuthors(epubAuthors, entry) {
	const a = epubAuthors.map(authorKey).filter(Boolean);
	const b = asArray(entry.authors ?? entry.author).map(authorKey).filter(Boolean);
	if (!a.length || !b.length) return 'unknown';
	const same = a.some(x => b.some(y => x.surname === y.surname && (!x.initial || !y.initial || x.initial === y.initial)));
	return same ? 'match' : 'mismatch';
}

// "Austen, Jane" and "Jane Austen" are the same author: compare the sorted name words.
export const nameWords = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
export const sameAuthor = (a, b) => Boolean(a && b && nameWords(a) && nameWords(a) === nameWords(b));

export function primaryLanguage(code) {
	const c = (code || '').toLowerCase().split(/[-_]/)[0];
	return LANG_ALIASES[c] || c;
}

function levelFor(info, entry) {
	const isbns = asArray(entry.isbn).map(i => String(i).replace(/[\s-]/g, ''));
	if (isbns.some(i => info.identifiers.isbn.includes(i))) return 'exact';
	if (entry.gutenbergId && info.identifiers.gutenbergId === String(entry.gutenbergId)) return 'exact';

	const score = titleScore(info.title, entry.title);
	if (!score) return null;
	const langA = primaryLanguage(info.language);
	const langB = primaryLanguage(entry.language);
	if (langA && langB && langA !== langB) return null;
	const authors = compareAuthors(info.authors, entry);
	if (authors === 'mismatch') return null;

	if (score === 1) return authors === 'match' ? 'likely' : 'possible';
	return authors === 'match' ? 'possible' : null;
}

export function matchCatalog(info, catalog) {
	const candidates = [];
	for (const entry of catalog || []) {
		const level = levelFor(info, entry);
		if (level) candidates.push({ entry, level });
	}
	candidates.sort((x, y) => LEVEL_RANK[x.level] - LEVEL_RANK[y.level]);
	if (!candidates.length) return { status: 'none', selected: null, candidates };

	const best = candidates.filter(c => c.level === candidates[0].level);
	const strong = candidates[0].level !== 'possible';
	if (strong && best.length === 1) return { status: 'matched', selected: best[0].entry, candidates };
	return { status: 'confirm', selected: null, candidates };
}