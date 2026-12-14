import { useInstallPWA } from "../hooks/useInstallPWA";
import { Link } from "react-router";
import '../css/Landing.css'
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from "react-bootstrap/Button";

export default function LandingPage() {
  const { canInstall, install } = useInstallPWA();
  return (
    <div className="overflow-hidden">
		<Container className="hero">
			<Row className="align-items-center py-5">
				<Col md={7} lg={6}>
					<div className="brand mb-5">
						<picture>
							<source
								srcSet="./images/logo_dark_text_side.png"
								media="(prefers-color-scheme: dark)"
							/>
							<img
								src="./images/logo_text_side.png"
								alt="Talenary"
								className="brand-logo"
							/>
						</picture>
					</div>
					<p className="text-uppercase small fw-semibold muted-text mb-2">Una forma diferente de aprender</p>
					<h1 className="display-3 fw-bold mb-3">Lee en otro idioma.</h1>
					<h4 className="fw-normal mb-4">Entiende más. Aprende de forma natural.</h4>

					<p className="lead mb-4">Descubre libros, busca palabras que no conozcas y amplía tu vocabulario mientras lees.</p>

                    <div className="landing-actions">
                      {canInstall ? (
                        <Button variant="landing" size="lg" onClick={install}>
                          Instala la App
                        </Button>
                      ) : (
                        <Button variant="landing" size="lg" href="/explore">
                          Explorar
                        </Button>
                      )}
                      <Link className="landing-terms-link" to="/terms">
                        Términos y condiciones
                      </Link>
                    </div>

					<p className="small muted-text mt-3">
					Gratis · Tus libros permanecen en tu dispositivo
					</p>
				</Col>
				<Col md={5} lg={6} className="d-flex justify-content-center align-items-center">
					<img src="/images/Mobile_Mockup.png" alt="Reader Mockup" className="img-fluid hero-image w-auto" style={{maxHeight:"520px"}}/>
				</Col>
			</Row>
      	</Container>

		<section className="wave-container">
			<div className="wave"></div>
		</section>

		<section className="features py-5">
			<Container>
				<h2 className="text-center mb-5">
					Aprende leyendo
				</h2>

				<Row className="g-4 text-center">
					<Col md={4}>
						<svg width="40px" height="40px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><circle stroke="currentColor" strokeWidth="1.5pt" fill="none" cx="9.14" cy="9.14" r="7.64"/><line stroke="currentColor" strokeWidth="1.5pt" fill="none" x1="22.5" y1="22.5" x2="14.39" y2="14.39"/></svg>
						
						<h3>Descubre</h3>
						<p>Encuentra libros adaptados a tu nivel.</p>
					</Col>

					<Col md={4}>
						<svg width="40px" height="40px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M1.5,3.41V16.77H9.14A2.86,2.86,0,0,1,12,19.64V6.27A2.86,2.86,0,0,0,9.14,3.41Z"/><path stroke="currentColor" strokeWidth="1.5pt" fill="none" d="M22.5,3.41V16.77H14.86A2.86,2.86,0,0,0,12,19.64V6.27a2.86,2.86,0,0,1,2.86-2.86Z"/><polyline stroke="currentColor" strokeWidth="1.5pt" fill="none" points="22.5 16.77 22.5 20.59 14.86 20.59 9.14 20.59 1.5 20.59 1.5 16.77"/></svg>
						<h3>Comprende</h3>
						<p>Lee con ayuda contextual.</p>
					</Col>

					<Col md={4}>
						<svg width="40px" height="40px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg"><polygon stroke="currentColor" strokeWidth="1.5pt" fill="none" points="18.67 21.5 12 17.69 5.33 21.5 5.33 1.5 18.67 1.5 18.67 21.5"/><polygon stroke="currentColor" strokeWidth="1.5pt" fill="none" points="12 7.87 12.59 9.06 13.9 9.25 12.95 10.18 13.18 11.49 12 10.87 10.82 11.49 11.05 10.18 10.1 9.25 11.41 9.06 12 7.87"/></svg>
						<h3>Recuerda</h3>
						<p>Guarda el vocabulario útil.</p>
					</Col>
				</Row>

				<p className="text-center mt-5 mb-0">
					Sin rachas. Sin presión. Solo leer.
				</p>
			</Container>
		</section>
    </div>
  );
}