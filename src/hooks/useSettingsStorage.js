import { useSyncExternalStore } from 'react';

const KEY = 'talenary-settings';
const DEFAULTS = { language: { native: 'es', learning: 'en' }, genres: [] };

// One copy shared by every component, so a change in Settings reaches all of them at once.
const read = () => {
	try { return JSON.parse(localStorage.getItem(KEY)) || DEFAULTS; } catch { return DEFAULTS; }
};
let current = null;
const listeners = new Set();
const getSnapshot = () => (current ??= read());
const subscribe = (listener) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};
const setSettings = (update) => {
	current = update(getSnapshot());
	try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* storage unavailable */ }
	listeners.forEach(listener => listener());
};

export default function useSettingsStorage() {
	const settings = useSyncExternalStore(subscribe, getSnapshot);

	const setLanguage = (language) => {
		setSettings(prev => ({ ...prev, language: { ...prev.language, ...language } }));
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

	return { settings, setLanguage, addGenre, removeGenre };
}