// Books exported with the dev button. Lazy: each JSON is its own chunk,
// downloaded only the first time the library is seeded.
const exported = import.meta.glob('./samples/*.json', { import: 'default' });

export async function loadSampleBooks() {
	const files = await Promise.all(Object.values(exported).map(load => load()));
	return [...files];
}