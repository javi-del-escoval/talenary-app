import React from 'react'
import { Link } from 'react-router'
import Button from 'react-bootstrap/Button'

function NotFound() {
  return (
	<main className="not-found">
		<picture>
			<source srcSet="/images/logo_transparent_dark_notext.png" media="(prefers-color-scheme: dark)" />
			<img className="not-found-logo" src="/images/logo_transparent_notext.png" alt="" />
		</picture>
		<p className="not-found-code" aria-hidden="true">404</p>
		<h1 className="page-title">Página no encontrada</h1>
		<p className="muted-text">Esta página no existe o se ha movido.</p>
		<Button as={Link} to="/explore" variant="brand" size="lg">Volver a explorar</Button>
	</main>
  )
}

export default NotFound
