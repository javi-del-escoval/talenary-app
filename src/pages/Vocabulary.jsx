import React from 'react'
import '../css/Vocabulary.css'

import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';

import useVocabulary from '../hooks/useVocabulary';

export default function Vocabulary() {
  const { vocabulary, removeWord } = useVocabulary();

  return (
	<Container className='vocabulary'>
    <h1 className='page-title page-intro px-0'>Vocabulario</h1>
    {vocabulary.length === 0 && (
      <p className='muted-text mt-3'>Aún no has guardado palabras. Pulsa una palabra mientras lees para guardarla.</p>
    )}
    <div className='vocabulary-list'>
      {vocabulary.map((word) => {
        return (
          <Card key={word.term} className='vocabulary-card'>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="vocab-term">{word.term}</span>
                  {word.type && <span className="badge-soft">{word.type}</span>}
                </div>
                <Button
                  variant='quiet'
                  onClick={() => removeWord(word.term)}
                  className='vocab-remove'
                >Eliminar</Button>
              </div>
              <p className='vocab-translation'>{word.translation}</p>
              <p className='vocab-sentence'>“{word.sentence}”</p>
              <p className='vocab-source muted-text'>{[word.book, word.dictionary].filter(Boolean).join(' · ')}</p>
            </Card.Body>
          </Card>
        );
      })}
    </div>
  </Container>
  )
}
