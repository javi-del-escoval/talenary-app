// Values supported by the catalog format (see docs/Catalog Documentation.md) and their Spanish labels.

export const GENRES = [
	{ label: 'Aventura', slug: 'adventure' },
	{ label: 'Misterio & Detectives', slug: 'mystery-detective' },
	{ label: 'Romance', slug: 'romance' },
	{ label: 'Ciencia Ficción', slug: 'science-fiction' },
	{ label: 'Fantasia', slug: 'fantasy' },
	{ label: 'Mitologia & Folklore', slug: 'mythology-folklore' },
	{ label: 'Comedia & Humor', slug: 'comedy-humour' },
	{ label: 'Ficción General & Clasicos', slug: 'general-fiction-classics' },
	{ label: 'Historia', slug: 'history' },
	{ label: 'Filosofía', slug: 'philosophy' },
	{ label: 'Viajes', slug: 'travel' },
	{ label: 'Poesía', slug: 'poetry' },
	{ label: 'Drama & Teatro', slug: 'drama-plays' },
	{ label: 'Literatura Infantil', slug: 'childrens-literature' },
];

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const FORMATS = [
	{ label: 'Novela', slug: 'novel' },
	{ label: 'Cuento', slug: 'short-story' },
	{ label: 'Poesía', slug: 'poetry' },
	{ label: 'Teatro', slug: 'play' },
	{ label: 'Otro', slug: 'other' },
];

export const genreLabel = (slug) => GENRES.find(genre => genre.slug === slug)?.label ?? slug;
export const formatLabel = (slug) => FORMATS.find(format => format.slug === slug)?.label ?? slug;

export function languageName(code) {
	if (!code) return null;
	try {
		const name = new Intl.DisplayNames(['es'], { type: 'language' }).of(code);
		return name ? name.charAt(0).toUpperCase() + name.slice(1) : code;
	} catch {
		return code;
	}
}
