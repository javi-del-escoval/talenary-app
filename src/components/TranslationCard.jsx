import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { getTranslation } from '../hooks/translationController';

export default function TranslationCard ({setVisible, word, context, origin, target}) {
	
	const {translation, category, synonyms, source} = getTranslation(word, origin, target);

	const listen = () => {
		//read the word outloud???
	}
	
	return (
		<Card className='translation-panel'>
			<Card.Header className="d-flex justify-content-between align-items-center">
				<div>
					<Card.Title className="inline fw-bolder" style={{display: 'inline-block', color:'#fbbf24'}}>{word}</Card.Title>
					<Button className='mx-2' variant="listen" onClick={listen}>🔊</Button>
				</div>
				<Button variant="close" onClick={() => {setVisible(false)}}/>
			</Card.Header>
			<Card.Body className="text-start">
				<Card.Text>
					<span className="fw-bold">{translation}</span><br/>
					<span className="flag rounded-pill">{category}</span><br/>
					<span className="">{synonyms}</span><br/><br/>
					<span className="fst-italic grey-400">"{context}"</span><br/><br/>
					<span className="d-flex justify-content-between">
						<span className="fw-light me-5">{source}</span>
						<Button className="mw-5" variant="primary">Guardar</Button>
					</span>
				</Card.Text>
			</Card.Body>
		</Card>
	);
}