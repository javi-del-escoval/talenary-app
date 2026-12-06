import { useState, useEffect } from 'react';

export default function useSettingsStorage() {
	const [settings, setSettings] = useState(() => {
		try {
			return JSON.parse(localStorage.getItem('talenary-settings')) || {
				language: {
					original: 'es',
					target: 'en-US',
					level: 0
				},
				genres: [],
				user_name: ''
			};
		} catch {
			return {
				language: {
					original: 'es',
					target: 'en-US',
					level: 0
				},
				genres: [],
				user_name: ''
			};
		}
	});

	useEffect(() => { localStorage.setItem('talenary-settings', JSON.stringify(settings)); }, [settings]);

	const setLanguage = (language) => {
		setSettings(prev => ({ ...prev, language: { ...prev.language, ...language } }));
	};

	const setLanguageLevel = (level) => {
		setSettings(prev => ({ ...prev, language: { ...prev.language, level } }));
	};

	const addGenre = (genre) => {
		setSettings(prev => {
			const exists = prev.genres.some( item => item.toLowerCase() === genre.toLowerCase() );
			if (exists) return prev;
			return { ...prev, genres: [...prev.genres, genre] };
		});
	};

	const removeGenre = (genreToRemove) => {
		setSettings(prev => ({ ...prev, genres: prev.genres.filter( genre => genre.toLowerCase() !== genreToRemove.toLowerCase() ) }));
	};

	return { settings, setLanguage, setLanguageLevel, addGenre, removeGenre };
}