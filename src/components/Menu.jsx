import React from 'react';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Button from 'react-bootstrap/Button';

function Menu() {
  return (
	<div>
		<ButtonGroup className='floating-menu'>
			{/*<Button variant='menu'></Button>*/}
			{/*<Button href='/' variant='menu'><svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><polyline stroke="currentColor" strokeWidth="1.5pt" fill="none" points="1 12 12 2.83 23 12"/><polyline stroke="currentColor" strokeWidth="1.5pt" fill="none" points="19.33 9.25 19.33 21.17 14.75 21.17 14.75 13.83 9.25 13.83 9.25 21.17 4.67 21.17 4.67 9.25"/></svg></Button>*/}
			<Button href='/explore' variant='menu'><svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><circle stroke="currentColor" strokeWidth="1.5pt" fill="none" cx="9.14" cy="9.14" r="7.64"/><line stroke="currentColor" strokeWidth="1.5pt" fill="none" x1="22.5" y1="22.5" x2="14.39" y2="14.39"/></svg></Button>
			<Button href='/vocabulary' variant='menu'><svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><polygon stroke="currentColor" strokeWidth="1.5pt" fill="none" points="18.67 21.5 12 17.69 5.33 21.5 5.33 1.5 18.67 1.5 18.67 21.5"/><polygon stroke="currentColor" strokeWidth="1.5pt" fill="none" points="12 7.87 12.59 9.06 13.9 9.25 12.95 10.18 13.18 11.49 12 10.87 10.82 11.49 11.05 10.18 10.1 9.25 11.41 9.06 12 7.87"/></svg></Button>
			<Button href='/reader' variant='menu'><svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M1.5,3.41V16.77H9.14A2.86,2.86,0,0,1,12,19.64V6.27A2.86,2.86,0,0,0,9.14,3.41Z"/><path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M22.5,3.41V16.77H14.86A2.86,2.86,0,0,0,12,19.64V6.27a2.86,2.86,0,0,1,2.86-2.86Z"/><polyline stroke="currentColor" strokeWidth="1.5pt" fill="none" points="22.5 16.77 22.5 20.59 14.86 20.59 9.14 20.59 1.5 20.59 1.5 16.77"/></svg></Button>
		</ButtonGroup>
	</div>
  )
}

export default Menu