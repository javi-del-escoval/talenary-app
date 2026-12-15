import { useEffect, useState } from 'react';
import { loadCatalogsFor } from '../utils/catalogs';

// The catalogs of a learning language (built-in + imported). `loading` is true until the first read ends.
export default function useCatalogs(language) {
	const [state, setState] = useState({ language: null, catalogs: [] });

	useEffect(() => {
		let ignore = false;
		loadCatalogsFor(language).then(catalogs => { if (!ignore) setState({ language, catalogs }); });
		return () => { ignore = true; };
	}, [language]);

	return { catalogs: state.language === language ? state.catalogs : [], loading: state.language !== language };
}
