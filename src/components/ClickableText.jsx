
import { createElement, useMemo } from 'react';

const ALLOWED_TAGS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'ul', 'ol', 'li', 'pre', 'hr',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
  'caption', 'dl', 'dt', 'dd',
  'em', 'strong', 'i', 'b', 'u', 's', 'sup', 'sub',
  'small', 'code', 'cite', 'q', 'abbr', 'mark', 'br',
]);

const VOID_TAGS = new Set(['br', 'hr']);

const cleanWord = word =>
  word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

export default function ClickableText({ text = '', onWordClick, isSaved, selectedIndex = null }) {
  const doc = useMemo(
    () => new DOMParser().parseFromString(text, 'text/html'),
    [text]
  );

  let tokenIndex = 0;

  const renderNode = (node, key) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent.split(/(\s+|[–—]+|-{2,})/).map((part, index) => {
        const currentIndex = tokenIndex++;

        if (/^\s+$/.test(part)) {
          return <span key={`${key}-${index}`}>{part}</span>;
        }

        const word = cleanWord(part);

        if (!word) {
          return <span key={`${key}-${index}`}>{part}</span>;
        }

        return (
          <span
            key={`${key}-${index}`}
            onClick={() => onWordClick?.(word, currentIndex)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onWordClick?.(word, currentIndex);
              }
            }}
            role="button"
            tabIndex={0}
            className={`clickable-word${isSaved?.(word) ? ' saved-word' : ''}${
              currentIndex === selectedIndex ? ' selected-word' : ''
            }`}
          >
            {part}
          </span>
        );
      });
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const tag = node.localName.toLowerCase();

    const children = Array.from(node.childNodes).map((child, index) =>
      renderNode(child, `${key}-${index}`)
    );

    if (!ALLOWED_TAGS.has(tag)) return children;

    return createElement(
      tag,
      { key },
      VOID_TAGS.has(tag) ? undefined : children
    );
  };

  return (
    <div className="reader-text text-start">
      {Array.from(doc.body.childNodes).map((node, index) =>
        renderNode(node, `node-${index}`)
      )}
    </div>
  );
}
