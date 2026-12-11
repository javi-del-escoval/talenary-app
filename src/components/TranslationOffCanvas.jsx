import Offcanvas from 'react-bootstrap/Offcanvas';
import Button from 'react-bootstrap/Button';
import useTranslation from '../hooks/useTranslation';
import useIsMobile from '../hooks/useIsMobile';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The clicked word in bold inside its sentence, so it is easy to find
const emphasize = (sentence, word) => {
	if (!sentence || !word) return sentence;
	const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${escapeRegExp(word)})(?![\\p{L}\\p{N}])`, 'iu');
	return sentence.split(pattern).map((part, index) =>
		part.toLowerCase() === word.toLowerCase() ? <strong key={index}>{part}</strong> : part
	);
};

export default function TranslationOffCanvas({show, setVisible, isSaved, addWord, removeWord, word, context, book, from, to}) {

	const isMobile = useIsMobile();

	const { result, loading } = useTranslation(word, from, to);
	const { translation, category, synonyms = [], source } = result ?? {};

	const listen = () => {
		let utterance = new SpeechSynthesisUtterance(word);
		utterance.lang = from
		window.speechSynthesis.speak(utterance);
	}

	const handleClose = () => setVisible(false);

	return (
		<Offcanvas className='translation-panel h-auto' show={show} onHide={handleClose} scroll={true} backdrop={false} placement={isMobile?'bottom':'end'}>
			<Offcanvas.Header closeButton closeLabel="Cerrar">
				<Offcanvas.Title>{word}</Offcanvas.Title>
				<Button variant="icon-soft" aria-label="Escuchar la pronunciación" onClick={listen}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<path d="M4 9v6h4l5 4V5L8 9H4z" />
						<path d="M16.5 9a4 4 0 010 6" />
						<path d="M19 6.5a8 8 0 010 11" />
					</svg>
				</Button>
			</Offcanvas.Header>
			<Offcanvas.Body className="text-start">
				<p className="panel-translation">{loading ? "…" : translation ?? "Sin traducción"}</p>
				{category && <span className="badge-soft mt-1">{category}</span>}
				{synonyms.length > 0 && <p className="panel-synonyms">{synonyms.join(", ")}</p>}
				{context && <p className="panel-context">“{emphasize(context, word)}”</p>}
				<div className="panel-footer">
					<span className="panel-source">{source}</span>
					{isSaved(word)
						? <Button variant="brand-outline" onClick={() => removeWord(word.toLowerCase())}>
							Eliminar
						</Button>
						: <Button variant="brand" disabled={!result} onClick={() => addWord({
							term: word,
							type: category,
							translation: translation,
							sentence: context,
							book: book,
							dictionary: source
						})}>
							Guardar
						</Button>}
				</div>
			</Offcanvas.Body>
		</Offcanvas>
	);
}