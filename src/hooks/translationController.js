
export default function getTranslation(word, origin, target)
{
	/*
	word:	the word to translate
	origin:	the original language to translate
	target:	the language to translate to
	*/

	const translation = "translation";
	const category = "category";
	const synonyms = "interpretation, transliteration, metaphrase";
	const source = "placeholder";

	return {translation, category, synonyms, source};
}