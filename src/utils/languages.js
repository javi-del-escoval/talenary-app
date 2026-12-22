// Languages offered in Settings. Add a code here once its catalog and dictionary are ready.
export const LEARNING_LANGUAGES = ['es', 'en', 'de'];
export const SPOKEN_LANGUAGES = ['es', 'en', 'de'];

// EPUB and PDF files write languages in several ways: "en", "en-US", "eng", "ger"…
const THREE_LETTER = { spa: 'es', eng: 'en', deu: 'de', ger: 'de' };
const languageCode = (value) => {
	const code = String(value ?? '').trim().toLowerCase().split(/[-_]/)[0];
	return code === 'und' ? '' : THREE_LETTER[code] ?? code;
};

// A book whose language is unknown is always shown, so it can't get lost.
export const isBookIn = (book, language) => {
	const code = languageCode(book.metadata?.language || book.source?.language);
	return !code || code === language;
};
