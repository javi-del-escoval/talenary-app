import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';

import ProgressBar from 'react-bootstrap/ProgressBar';
import Card from 'react-bootstrap/Card';

import { writeOpenBook } from '../hooks/useBookStorage';

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;

// onOpen: what a click does. Default: open this book in the reader.
// onDetails (library books): right click, long press (touch/pen) or the details button show the book's details.
function BookCover({bookId, bookTitle, level, progress=0, notDownloaded, onOpen, onDetails}) {
  const navigate = useNavigate();
  const press = useRef({ timer: null, x: 0, y: 0, fired: false });

  const cancelPress = () => {
    clearTimeout(press.current.timer);
    press.current.timer = null;
  };
  useEffect(() => cancelPress, []); // unmount

  const openBook = () => {
    writeOpenBook(bookId);
    navigate('/reader');
  };
  const handleOpen = onOpen ?? openBook;
  // One tint per level family (A, B, C), see Explorer.css
  const tone = /^[ABC]/i.test(level ?? '') ? ` lv-${level[0].toLowerCase()}` : '';

  const handlers = onDetails ? {
    onPointerDown: (event) => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return; // a mouse uses the context menu
      cancelPress();
      press.current.fired = false;
      press.current.x = event.clientX;
      press.current.y = event.clientY;
      press.current.timer = setTimeout(() => {
        press.current.timer = null;
        press.current.fired = true;
        onDetails();
      }, LONG_PRESS_MS);
    },
    onPointerMove: (event) => {
      // moving the finger is a scroll, not a long press
      if (press.current.timer && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > MOVE_TOLERANCE_PX) cancelPress();
    },
    onPointerUp: cancelPress,
    onPointerCancel: cancelPress,
    onPointerLeave: cancelPress,
    // Only on this card: the browser's own menu is replaced by the details. The Menu key / Shift+F10 end up here too.
    onContextMenu: (event) => {
      event.preventDefault();
      if (!press.current.fired) onDetails(); // a long press on touch already opened them
    },
  } : {};

  const card = (
	<Card
    className={`book-cover${tone}`}
    role='button'
    tabIndex={0}
    onClick={() => {
      if (press.current.fired) { press.current.fired = false; return; } // the release of a long press is not a tap
      handleOpen();
    }}
    onKeyDown={(event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleOpen();
      }
    }}
    {...handlers}
  >
      <Card.Header>
        <div className="d-flex justify-content-between align-items-end">
          <span>
            {notDownloaded && (
              <span role='img' aria-label='Sin descargar' title='Sin descargar'>
                <svg className='download-flag' viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11" /><path d="M7 11l5 5 5-5" /><path d="M5 20h14" /></svg>
              </span>
            )}
          </span>
          {level&&<code className='flag'>{level}</code>}
        </div>
      </Card.Header>
      <Card.Text className='overflow-y-hidden flex-grow-1'>
        {bookTitle}
      </Card.Text>
      <Card.Footer className='m-0 p-1'>{(progress>0)&&<ProgressBar variant="book" now={progress}/>}</Card.Footer>
  </Card>
  );

  if (!onDetails) return card;
  return (
    <div className='book-cover-wrap'>
      {card}
      <button type='button' className='book-details-btn' aria-label={`Detalles de «${bookTitle}»`} onClick={onDetails}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 11v6" /><path d="M12 7h.01" /></svg>
      </button>
    </div>
  );
}

export default BookCover
