import ProgressBar from 'react-bootstrap/ProgressBar';
import Card from 'react-bootstrap/Card';

function BookCover({coverImage, bookTitle, level, progress=0}) {
  return (
	<Card className='book-cover flex-shrink-0'>
    <Card.Img src={coverImage} alt={bookTitle} />
    <Card.ImgOverlay className='book-cover d-flex flex-column overflow-hidden p-2'>
      <Card.Header className="d-flex justify-content-between align-items-end">
        <span></span>
        <code className='flag'>{level}</code>
      </Card.Header>
      <Card.Text className='overflow-y-hidden flex-grow-1'>
        {bookTitle}
      </Card.Text>
      <Card.Footer className='m-0 p-1'>{(progress>0)&&<ProgressBar variant="book" now={progress}/>}</Card.Footer>
    </Card.ImgOverlay>
  </Card>
  )
}

export default BookCover