import { useState, useEffect } from 'react';

/*
Book
	+id
	+title
	+source
	+progress
	+level
*/

export default function useBookStorage() {
  const [books, setBooks] = useState(() => {
	try {
	  return JSON.parse(localStorage.getItem('talenary-books')) || [];
	} catch {
	  return [];
	}
  });

  useEffect(() => {
	localStorage.setItem('talenary-books', JSON.stringify(books));
  }, [books]);

  const addBook = (book) => {
	setBooks(prev => {
	  const exists = prev.some(item => item.id === book.id);
	  return exists ? prev : [...prev, book];
	});
  };

  const removeBook = (id) => {
	setBooks(prev => prev.filter(book => book.id !== id));
  };

  const isSaved = (book) => {
	return books.some(item => item.id === id);
  };

  return { books, addBook, removeBook, isSaved };
}