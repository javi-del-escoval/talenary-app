// A valid https URL as a URL object, or null. Anything else (http:, javascript:, garbage, missing) is "no link".
export function parseHttpsUrl(value) {
	if (typeof value !== 'string') return null;
	try {
		const url = new URL(value.trim());
		return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url : null;
	} catch {
		return null;
	}
}

// Decided by the parsed hostname, never by a substring: "https://gutenberg.org.evil.com/" or
// "https://evil.com/?u=gutenberg.org" are not Project Gutenberg.
export function isGutenbergUrl(value) {
	const url = parseHttpsUrl(value);
	if (!url) return false;
	const host = url.hostname.toLowerCase();
	return host === 'gutenberg.org' || host.endsWith('.gutenberg.org');
}
