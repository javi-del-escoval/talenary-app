import React from 'react';

export default function ClickableText({ text, onWordClick }) {
  const words = text.split(/(\s+)/);

  return (
    <p className="d-flex flex-wrap reader-text">
      {words.map((word, index) => {
        // If it's just whitespace, render it normally without click handlers
        if (/^\s+$/.test(word)) {
          return <span key={index}>{word}</span>;
        }

        // Render actual words as interactive elements
        return (
          <span key={index} onClick={() => onWordClick(word.trim())}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onWordClick(word.trim());
              }
            }}
            role="button" tabIndex={0} className="clickable-word px-1">
            {word}
          </span>
        );
      })}
    </p>
  );
}