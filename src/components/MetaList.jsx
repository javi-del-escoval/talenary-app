import { parseHttpsUrl } from '../utils/sourceUrl';

const isEmpty = (value) => value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length);

// Label/value rows. A row without a value is not drawn at all, so missing metadata never leaves an empty label.
// items: [[label, value], ...]; value can be text or any React node.
export default function MetaList({ items }) {
	const rows = items.filter(([, value]) => !isEmpty(value));
	if (!rows.length) return null;
	return (
		<dl className="meta-list">
			{rows.map(([label, value]) => (
				<div key={label}>
					<dt>{label}</dt>
					<dd>{value}</dd>
				</div>
			))}
		</dl>
	);
}

// The source of a book: its name, as a link when the URL is a valid https one.
export function SourceLink({ source }) {
	const url = parseHttpsUrl(source?.url);
	const name = typeof source?.name === 'string' ? source.name.trim() : '';
	if (!url) return name || null;
	return <a href={url.href} target="_blank" rel="noopener noreferrer">{name || url.hostname}</a>;
}
