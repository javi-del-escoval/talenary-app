import { useNavigate } from 'react-router';

import ProgressBar from 'react-bootstrap/ProgressBar';
import Card from 'react-bootstrap/Card';

import { writeOpenBook } from '../hooks/useBookStorage';

// onOpen: what a click does. Default: open this book in the reader.
function BookCover({bookId, bookTitle, level, progress=0, onOpen}) {
  const navigate = useNavigate();

  const openBook = () => {
    writeOpenBook(bookId);
    navigate('/reader');
  };
  const handleOpen = onOpen ?? openBook;
  // One tint per level family (A, B, C), see Explorer.css
  const tone = /^[ABC]/i.test(level ?? '') ? ` lv-${level[0].toLowerCase()}` : '';

  return (
	<Card
    className={`book-cover${tone}`}
    role='button'
    tabIndex={0}
    onClick={handleOpen}
    onKeyDown={(event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleOpen();
      }
    }}
  >
      <Card.Header>
        <div className="d-flex justify-content-between align-items-end">
          <span></span>
          {level&&<code className='flag'>{level}</code>}
        </div>
      </Card.Header>
      <Card.Text className='overflow-y-hidden flex-grow-1'>
        {bookTitle}
      </Card.Text>
      <Card.Footer className='m-0 p-1'>{(progress>0)&&<ProgressBar variant="book" now={progress}/>}</Card.Footer>
  </Card>
  )
}

export default BookCover
