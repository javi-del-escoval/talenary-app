import { useRef } from 'react';
import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import BookCover from './BookCover';

const BookRow = ({ title, items, emptyMessage }) => {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      // Scroll by 75% of the visible container width
      const scrollAmount = clientWidth * 0.75;
      const targetScroll =
        direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;

      rowRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth',
      });
    }
  };

  if (items.length === 0 && emptyMessage) {
    return (
      <Container fluid className='book-row-container my-4 mx-md-4 px-3 px-md-4'>
        <h5 className="text-start book-row-title">{title}</h5>
        <p className="text-start text-muted">{emptyMessage}</p>
      </Container>
    );
  }
  
  return (
    <Container fluid className='book-row-container position-relative my-4 mx-md-4 px-3 px-md-4'>
      <h5 className="text-start book-row-title">{title}</h5>

      {/* Left Navigation Arrow */}
      <Button
        variant="dark"
        className="slider-arrow left-arrow"
        onClick={() => handleScroll('left')}
        aria-label="Scroll Left"
      >
        {"<"}
      </Button>

      {/* Horizontal Scroll Track */}
      <div
        ref={rowRef}
        className="book-track d-flex flex-nowrap overflow-x-auto overflow-y-hidden no-scrollbar"
      >
        {items.map((item) => {
          return (
			<BookCover
				key={item.id}
        bookId={item.id}
				bookTitle={item.title}
				level={item.level}
				progress={item.progress}
        notDownloaded={item.notDownloaded}
        onOpen={item.onOpen}
        onDetails={item.onDetails}
			/>
          );
        })}
      </div>

      {/* Right Navigation Arrow */}
      <Button
        variant="dark"
        className="slider-arrow right-arrow"
        onClick={() => handleScroll('right')}
        aria-label="Scroll Right"
      >
        {">"}
      </Button>
    </Container>
  );
};

export default BookRow;