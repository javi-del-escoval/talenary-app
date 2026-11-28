import React from 'react'
import { useState, useEffect } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';

function Vocabulary() {
  // 1. Initialize state from localStorage on first render
  const [vocabulary, setVocabulary] = useState(() => {
    try {
      const saved = localStorage.getItem('vocabulary');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to parse localStorage array:', error);
      return [];
    }
  });
  
  // 2. Update localStorage whenever 'vocabulary' changes
  useEffect(() => {
    localStorage.setItem('vocabulary', JSON.stringify(vocabulary));
  }, [vocabulary]);

  // 3. Modify the array immutably
  const addWord = (newItem) => {
    setVocabulary((prevItems) => [...prevItems, newItem]);
  };

  const removeWord = (indexToRemove) => {
    setVocabulary((prevItems) => prevItems.filter((_, index) => index !== indexToRemove));
  };

  // 4. Render
  return (
	<div>
    <h4 className='my-5'>Vocabulary</h4>
    <Container className='vocabulary'>
      {vocabulary.map((word, index) => {
        return (
          <Card key={index} className='text-start'>
            <Card.Body>
              <span className="d-flex justify-content-between align-items-center">
                <span><b>{word.original}</b><span>{word.type}</span></span>
                <Button
                  variant='outline-explorer'
                  onClick={() => { removeWord(index); }}
                  className='mx-2'
                >Eliminar</Button>
              </span>
              <h6>{word.translation}</h6>
              <span className='fst-italic'>"{word.sentence}"</span>
            </Card.Body>
            <Card.Footer>
              <span className='fw-light text-muted'>{word.book} - {word.dictionary}</span>
            </Card.Footer>
          </Card>
        );
      })}
    </Container>
  </div>
  )
}

export default Vocabulary