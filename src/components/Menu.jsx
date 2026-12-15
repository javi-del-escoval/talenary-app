import { Link, useLocation } from 'react-router';

const ICON_PROPS = {
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.6,
	strokeLinecap: 'round',
	strokeLinejoin: 'round',
	'aria-hidden': true,
};

const ITEMS = [
	{
		to: '/explore',
		label: 'Explorar',
		// the import page belongs to this section
		matches: ['/explore', '/import', '/book'],
		icon: (
			<svg {...ICON_PROPS}>
				<circle cx="9.14" cy="9.14" r="7.64" />
				<line x1="22.5" y1="22.5" x2="14.39" y2="14.39" />
			</svg>
		),
	},
	{
		to: '/vocabulary',
		label: 'Vocabulario',
		matches: ['/vocabulary'],
		icon: (
			<svg {...ICON_PROPS}>
				<polygon points="18.67 21.5 12 17.69 5.33 21.5 5.33 1.5 18.67 1.5 18.67 21.5" />
			</svg>
		),
	},
	{
		to: '/settings',
		label: 'Ajustes',
		matches: ['/settings'],
		icon: (
			<svg {...ICON_PROPS}>
				<path d="M20,11.7a4.11,4.11,0,0,1,2-3.3L20.15,5.1a4.15,4.15,0,0,1-6.23-3.6H10.1A4.15,4.15,0,0,1,3.87,5.1L2,8.4A4.13,4.13,0,0,1,4,12,4.13,4.13,0,0,1,2,15.6l1.91,3.3a4.15,4.15,0,0,1,6.23,3.6h3.82a4.15,4.15,0,0,1,6.13-3.6L22,15.6a4.11,4.11,0,0,1-2-3.9Z" />
				<circle cx="12" cy="12" r="3.82" />
			</svg>
		),
	},
];

function Menu() {
	const { pathname } = useLocation();

	return (
		<>
			<div className="menu-fade" aria-hidden="true" />
			<nav className="floating-menu" aria-label="Principal">
				{ITEMS.map(({ to, label, icon, matches }) => {
					const active = matches.some(path => pathname === path || pathname.startsWith(`${path}/`));
					return (
						<Link
							key={to}
							to={to}
							className={`menu-item${active ? ' active' : ''}`}
							aria-current={active ? 'page' : undefined}
						>
							{icon}
							{label}
						</Link>
					);
				})}
			</nav>
		</>
	);
}

export default Menu
