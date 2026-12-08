import React from 'react';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Button from 'react-bootstrap/Button';

function Menu() {
  return (
	<div>
		<ButtonGroup className='floating-menu'>
			<Button href='/explore' variant='menu'>
				<svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg">
					<circle stroke="currentColor" strokeWidth="1.5pt" fill="none" cx="9.14" cy="9.14" r="7.64"/>
					<line stroke="currentColor" strokeWidth="1.5pt" fill="none" x1="22.5" y1="22.5" x2="14.39" y2="14.39"/>
				</svg>
			</Button>

			<Button href='/vocabulary' variant='menu'>
				<svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg">
					<polygon stroke="currentColor" strokeWidth="1.5pt" fill="none" points="18.67 21.5 12 17.69 5.33 21.5 5.33 1.5 18.67 1.5 18.67 21.5"/>
				</svg>
			</Button>

			<Button href='/settings' variant='menu'>
				<svg width="30" height="30" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg">
					<path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M20,11.7a4.11,4.11,0,0,1,2-3.3L20.15,5.1a4.15,4.15,0,0,1-6.23-3.6H10.1A4.15,4.15,0,0,1,3.87,5.1L2,8.4A4.13,4.13,0,0,1,4,12,4.13,4.13,0,0,1,2,15.6l1.91,3.3a4.15,4.15,0,0,1,6.23,3.6h3.82a4.15,4.15,0,0,1,6.13-3.6L22,15.6a4.11,4.11,0,0,1-2-3.9Z"/>
					<circle stroke="currentColor" strokeWidth="1.5pt" fill="none" cx="12" cy="12" r="3.82"/>
				</svg>
			</Button>
			{/*
			<Button href='/reader' variant='menu'>
				<svg width="30px" height="30px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg">
					<path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M1.5,3.41V16.77H9.14A2.86,2.86,0,0,1,12,19.64V6.27A2.86,2.86,0,0,0,9.14,3.41Z"/>
					<path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M22.5,3.41V16.77H14.86A2.86,2.86,0,0,0,12,19.64V6.27a2.86,2.86,0,0,1,2.86-2.86Z"/>
					<polyline stroke="currentColor" strokeWidth="1.5pt" fill="none" points="22.5 16.77 22.5 20.59 14.86 20.59 9.14 20.59 1.5 20.59 1.5 16.77"/>
				</svg>
			</Button>
			*/}
		</ButtonGroup>
	</div>
  )
}

export default Menu