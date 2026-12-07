import { useState, useEffect } from 'react';

/*
Word
	+term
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
			item => item.term.toLowerCase() === word.term.toLowerCase()
			);

			return exists ? prev : [...prev, word];
		});
	};

	const removeWord = (term) => {
		setVocabulary(prev =>
			prev.filter(
				word => word.term.toLowerCase() !== term.toLowerCase()
			)
		);
	};

	const isSaved = (word) => {
		return vocabulary.some(
			item => item.term.toLowerCase() === word.toLowerCase()
		);
	};

	return { vocabulary, addWord, removeWord, isSaved };
}