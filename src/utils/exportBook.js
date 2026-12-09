import { getBook, getChapterList, getChapter } from './bookDB';

// Dev tool: downloads a library book as <id>.json, ready to drop into src/data/samples/
export async function exportBookAsSample(id) {
	const book = await getBook(id);
	if (!book) throw new Error('Book not found');
	const list = await getChapterList(id);
	const chapters = [];
	for (const { index } of list) {
		const { title, content } = await getChapter(id, index);
		chapters.push({ title, content });
	}
	const sample = { id: book.id, title: book.title, metadata: book.metadata, source: book.source, chapters };

	const url = URL.createObjectURL(new Blob([JSON.stringify(sample)], { type: 'application/json' }));
	const link = document.createElement('a');
	link.href = url;
	link.download = `${book.id}.json`;
	link.click();
	URL.revokeObjectURL(url);
}