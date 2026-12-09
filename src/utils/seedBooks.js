import { saveBook } from './bookDB';
import { loadSampleBooks } from '../data/sampleBooks';

const SEED_VERSION = 1;
const SEED_KEY = 'talenary-seed-version';

let seeding = null; // shared promise, so StrictMode's double effect doesn't seed twice

// Adds the sample books once per SEED_VERSION. Books the user deletes don't come back until the version is bumped.
export function seedSampleBooks() {
	if (seeding) return seeding;
	seeding = (async () => {
		try {
			if (Number(localStorage.getItem(SEED_KEY)) >= SEED_VERSION) return;
		} catch { /* storage unavailable: ConstraintError below keeps it idempotent */ }

		for (const sample of await loadSampleBooks()) {
			const book = {
				id: sample.id, title: sample.title, progress: 0, lastChapter: 0,
				chapterCount: sample.chapters.length, metadata: sample.metadata ?? null,
				source: sample.source ?? { fileName: null, fingerprint: sample.id, author: '', language: sample.language, identifiers: [], isGutenberg: false },
				addedAt: Date.now(),
			};
			const chapters = sample.chapters.map((chapter, index) => ({
				id: `${sample.id}-${index}`, bookId: sample.id, index,
				title: chapter.title, content: chapter.content,
			}));
			try {
				await saveBook(book, chapters);
			} catch (error) {
				if (error?.name !== 'ConstraintError') throw error; // already there: fine
			}
		}
		try { localStorage.setItem(SEED_KEY, String(SEED_VERSION)); } catch { /* ignore */ }
	})().catch((error) => {
		console.error('Could not add the sample books', error);
		seeding = null; // allow a retry on the next load
	});
	return seeding;
}