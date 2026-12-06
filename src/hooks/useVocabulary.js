import { useState, useEffect } from 'react';

/*
Word
	+original
	+type
	+translation
	+sentence
	+book
	+dictionary
*/

export default function useVocabulary() {
	const [vocabulary, setVocabulary] = useState(() => {
		try {
			return JSON.parse(localStorage.getItem('talenary-vocabulary')) || [];
		} catch {
			return [];
		}
	});

	useEffect(() => {
		localStorage.setItem('talenary-vocabulary', JSON.stringify(vocabulary));
	}, [vocabulary]);

	const addWord = (word) => {
		setVocabulary(prev => {
			const exists = prev.some(
			item => item.original.toLowerCase() === word.original.toLowerCase()
			);

			return exists ? prev : [...prev, word];
		});
	};

	const removeWord = (original) => {
		setVocabulary(prev =>
			prev.filter(
				word => word.original.toLowerCase() !== original.toLowerCase()
			)
		);
	};

	const isSaved = (word) => {
		return vocabulary.some(
			item => item.original.toLowerCase() === word.toLowerCase()
		);
	};

	return { vocabulary, addWord, removeWord, isSaved };
}