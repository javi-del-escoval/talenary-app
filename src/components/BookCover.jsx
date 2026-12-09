import { useNavigate } from 'react-router';

import ProgressBar from 'react-bootstrap/ProgressBar';
import Card from 'react-bootstrap/Card';

import { writeOpenBook } from '../hooks/useBookStorage';

function BookCover({bookId, bookTitle, level, progress=0, href}) {
  const navigate = useNavigate();

  const openBook = () => {
    writeOpenBook(bookId);
    navigate('/reader');
  };
  return (
	<Card
    className='book-cover'
    {...(href
      ? { as: 'a', href, target: '_blank', rel: 'noopener noreferrer' } // catalog book: Project Gutenberg page
      : { onClick: openBook })}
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