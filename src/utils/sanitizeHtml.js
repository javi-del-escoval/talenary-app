/*
Turns an EPUB content document (a parsed DOM) into a flat list of sanitized blocks.

Safe by construction: the output is built only from allow-listed tag names (no attributes at all)
and escaped text, so nothing from the source markup can reach the output except those tags.
Links are unwrapped, images/scripts/styles/etc. are dropped.

Each block: { tag, html, text, ids }
	tag  - top-level tag name ('p', 'h2', 'blockquote', ...)
	html - sanitized markup for that block
	text - plain text (whitespace collapsed)
	ids  - element ids found inside the block's source (used to resolve TOC fragments like "ch2.xhtml#c3")
*/

const LEAF_BLOCKS = new Set([
	'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'ul', 'ol', 'pre', 'hr', 'table', 'dl',
]);
const CONTAINERS = new Set([
	'div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'figure', 'figcaption',
	'details', 'summary', 'address', 'center', 'body', 'html',
]);
const ALLOWED = new Set([
	...LEAF_BLOCKS,
	'li', 'dt', 'dd', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption',
	'em', 'strong', 'i', 'b', 'u', 's', 'sup', 'sub', 'small', 'code', 'cite', 'q', 'abbr', 'mark', 'br',
]);
const DROP = new Set([
	'script', 'style', 'head', 'title', 'meta', 'link', 'svg', 'math', 'object', 'embed', 'iframe',
	'noscript', 'form', 'input', 'button', 'select', 'textarea', 'audio', 'video', 'canvas', 'img',
	'picture', 'nav',
]);
const BLOCK_SELECTOR = [...LEAF_BLOCKS, ...CONTAINERS].filter(t => t !== 'body' && t !== 'html').join(',');

const WS = /[ \t\r\n\f]+/g;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tagOf = (el) => (el.localName || el.nodeName).toLowerCase();

export const plainText = (s) => s.replace(WS, ' ').trim();

function clean(node, pre = false) {
	if (node.nodeType === 3) {
		return esc(pre ? node.nodeValue : node.nodeValue.replace(WS, ' '));
	}
	if (node.nodeType !== 1) return '';
	const tag = tagOf(node);
	if (DROP.has(tag)) return '';
	const inner = Array.from(node.childNodes, c => clean(c, pre || tag === 'pre')).join('');
	if (!ALLOWED.has(tag)) return inner; // unwrap unknown / presentational tags (span, a, font...)
	if (tag === 'br' || tag === 'hr') return `<${tag}>`;
	return `<${tag}>${inner}</${tag}>`;
}

function idsIn(el) {
	const ids = [];
	const own = el.getAttribute('id') || el.getAttribute('name');
	if (own) ids.push(own);
	el.querySelectorAll('[id],a[name]').forEach(e => ids.push(e.getAttribute('id') || e.getAttribute('name')));
	return ids;
}

export function htmlToBlocks(doc) {
	const body = doc.getElementsByTagName('body')[0] || doc.documentElement;
	const blocks = [];
	let pendingIds = [];

	const emit = (tag, html, text, ids) => {
		const all = [...pendingIds, ...ids];
		if (!text && tag !== 'hr') { pendingIds = all; return; } // empty: keep its anchors for the next block
		pendingIds = [];
		blocks.push({ tag, html, text, ids: all });
	};

	// Consecutive inline nodes / text sitting directly inside a container become one paragraph.
	const emitInline = (nodes) => {
		const html = nodes.map(n => clean(n)).join('').trim();
		const text = plainText(nodes.map(n => n.textContent).join(''));
		const ids = nodes.flatMap(n => (n.nodeType === 1 ? idsIn(n) : []));
		emit('p', `<p>${html}</p>`, text, ids);
	};

	const walk = (parent) => {
		let inline = [];
		const flush = () => { if (inline.length) emitInline(inline); inline = []; };
		for (const child of parent.childNodes) {
			if (child.nodeType === 3) { inline.push(child); continue; }
			if (child.nodeType !== 1) continue;
			const tag = tagOf(child);
			if (DROP.has(tag)) { pendingIds.push(...idsIn(child)); continue; }
			if (LEAF_BLOCKS.has(tag)) {
				flush();
				emit(tag, clean(child), plainText(child.textContent), idsIn(child));
			} else if (CONTAINERS.has(tag)) {
				flush();
				if (child.querySelector(BLOCK_SELECTOR)) {
					const own = child.getAttribute('id');
					if (own) pendingIds.push(own);
					walk(child);
				} else {
					emitInline([child]); // a <div> used as a paragraph
				}
			} else {
				inline.push(child);
			}
		}
		flush();
	};

	walk(body);
	return blocks;
}