export default function ClickableText({ text, onWordClick, isSaved }) {
  const words = text.split(/(\s+)/);

  return (
    <p className="d-flex flex-wrap reader-text">
      {words.map((word, index) => {
        // If it's just whitespace, render it normally without click handlers
        if (/^\s+$/.test(word)) {
          return <span key={index}>{word}</span>;
        }

        // Render actual words as interactive elements
        const cleanedWord = word.replace(
          /^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''
        );

        return (
          <span
            key={index}
            onClick={() => onWordClick(word.trim())}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onWordClick(word.trim());
              }
            }}
            tabIndex={0}
            className={`clickable-word px-1 ${
              isSaved(cleanedWord) ? 'saved-word' : ''
            }`}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}