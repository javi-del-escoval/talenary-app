import { useState, useEffect } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import Button from 'react-bootstrap/Button';
import getTranslation from '../hooks/translationController';
import useIsMobile from '../hooks/useIsMobile';

export default function TranslationOffCanvas({show, setVisible, isSaved, addWord, removeWord, word, context, book, origin, target}) {
	
	const isMobile = useIsMobile();
	
	const {translation, category, synonyms, source} = getTranslation(word, origin, target);

	const listen = () => {
		let utterance = new SpeechSynthesisUtterance(word);
		utterance.lang = target
		window.speechSynthesis.speak(utterance);
	}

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
						{isSaved(word) ? <Button className="mw-5" variant="primary" onClick={()=>
						{
							removeWord(word.toLowerCase());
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