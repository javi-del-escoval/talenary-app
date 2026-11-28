import { useState, useEffect } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import Button from 'react-bootstrap/Button';
import { getTranslation } from '../hooks/translationController';
import { useIsMobile } from '../hooks/useIsMobile';

export default function TranslationOffCanvas({show, setVisible, word, context, book, origin, target}) {
	
	const isMobile = useIsMobile();
	
	const {translation, category, synonyms, source} = getTranslation(word, origin, target);

	const listen = () => {
		//read the word outloud???
	}
	// 1. Initialize state of vocabulary from localStorage on first render
	const [vocabulary, setVocabulary] = useState(() => {
	try {
		const saved = localStorage.getItem('vocabulary');
		return saved ? JSON.parse(saved) : [];
	} catch (error) {
		console.error('Failed to parse localStorage array:', error);
		return [];
	}
	});
	
	// 2. Update localStorage whenever 'vocabulary' changes
	useEffect(() => {
	localStorage.setItem('vocabulary', JSON.stringify(vocabulary));
	}, [vocabulary]);

	// 3. Modify the array immutably
	const addWord = (newItem) => {
	setVocabulary((prevItems) => [...prevItems, newItem]);
	};

	const removeWord = (indexToRemove) => {
		console.log('removing word');
	setVocabulary((prevItems) => prevItems.filter((_, index) => index !== indexToRemove));
	};

	const handleClose = () => setVisible(false);

	return (
		<Offcanvas className='translation-panel h-auto' show={show} onHide={handleClose} scroll={true} backdrop={false} placement={isMobile?'bottom':'end'}>
			<Offcanvas.Header className="d-flex justify-content-between align-items-center" closeButton>
				<div>
					<Offcanvas.Title className="inline fw-bolder" style={{display: 'inline-block', color:'#fbbf24'}}>{word}</Offcanvas.Title>
					<Button className='mx-2' variant="listen" onClick={listen}>🔊</Button>
				</div>
			</Offcanvas.Header>
			<Offcanvas.Body className="text-start">
				<p>
					<span className="fw-bold">{translation}</span><br/>
					<code className="rounded-pill">{category}</code><br/>
					<span className="">{synonyms}</span><br/><br/>
					<span className="fst-italic grey-400">"{context}"</span><br/><br/>
					<span className="d-flex justify-content-between">
						<span className="fw-light me-5">{source}</span>
						{vocabulary.some(entry => entry.original === word) ? <Button className="mw-5" variant="primary" onClick={()=>
						{
							removeWord(vocabulary.findIndex(entry => entry.original === word));
						}}>
							Eliminar
						</Button>
						: <Button className="mw-5" variant="primary" onClick={()=>
						{
							addWord({
								original:word,
								translation:translation,
								sentence:context,
								book:book,
								dictionary:source
							});
						}}>
							Guardar
						</Button>}
					</span>
				</p>
			</Offcanvas.Body>
		</Offcanvas>
	);
}