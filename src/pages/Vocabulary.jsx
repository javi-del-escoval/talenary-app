import React from 'react'
import { useState, useEffect } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';
import useVocabulary from '../hooks/useVocabulary';

function Vocabulary() {
  const { vocabulary, removeWord } = useVocabulary();
  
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
                  onClick={() => removeWord(word.original)}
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