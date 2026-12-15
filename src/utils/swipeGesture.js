/*
Pure logic of the reader's chapter swipe (no DOM), so it can be tested on its own.

A gesture goes through three phases:
	pending  - the pointer is down but hasn't moved enough to tell what the user wants (so a tap stays a tap)
	swiping  - clearly horizontal: the page follows the finger
	ignored  - clearly vertical (or diagonal): the browser scrolls, the swipe stays out of the way
Once ignored, a gesture never becomes a swipe. A swiping gesture can reverse and come back to the origin.

dx < 0 is a swipe to the left (next chapter), dx > 0 a swipe to the right (previous chapter).
*/

export const SWIPE = {
	INTENT_PX: 10,         // movement needed before the direction is decided
	AXIS_RATIO: 1.5,       // |dx| must exceed |dy| by this factor to count as horizontal
	COMMIT_FRACTION: 0.3,  // distance, as a fraction of the page width, that commits a slow drag
	COMMIT_MIN_PX: 72,     // ...but never less than this
	FLICK_SPEED: 0.5,      // px/ms: a fast flick commits over a shorter distance
	FLICK_MIN_PX: 40,
	RESISTANCE: 0.25,      // how much of the drag shows when there is no chapter in that direction
	SAMPLE_MS: 8,          // velocity is measured over at least this long
};

export const startGesture = (x, y, t) => ({ phase: 'pending', x0: x, y0: y, x, t, dx: 0, dy: 0, vx: 0 });

export function moveGesture(gesture, x, y, t) {
	if (gesture.phase === 'ignored') return gesture;
	const dx = x - gesture.x0;
	const dy = y - gesture.y0;

	let { vx, x: lastX, t: lastT } = gesture;
	if (t - lastT >= SWIPE.SAMPLE_MS) {
		vx = 0.5 * vx + 0.5 * ((x - lastX) / (t - lastT));
		lastX = x;
		lastT = t;
	}

	let phase = gesture.phase;
	if (phase === 'pending' && Math.max(Math.abs(dx), Math.abs(dy)) >= SWIPE.INTENT_PX) {
		phase = Math.abs(dx) >= Math.abs(dy) * SWIPE.AXIS_RATIO ? 'swiping' : 'ignored';
	}
	return { ...gesture, phase, dx, dy, vx, x: lastX, t: lastT };
}

export const directionOf = (dx) => (dx < 0 ? 'next' : dx > 0 ? 'prev' : null);

// How far the page is drawn for a drag of dx: full distance, or a fraction where there is nothing to go to.
export function dragOffset(dx, { hasPrev, hasNext }) {
	const dir = directionOf(dx);
	if (!dir) return 0;
	return (dir === 'next' ? hasNext : hasPrev) ? dx : dx * SWIPE.RESISTANCE;
}

// 'next' | 'prev' when the release commits a chapter change, otherwise 'cancel'.
export function resolveRelease(gesture, { width, hasPrev, hasNext }) {
	if (gesture.phase !== 'swiping') return 'cancel';
	const dir = directionOf(gesture.dx);
	if (!dir || !(dir === 'next' ? hasNext : hasPrev)) return 'cancel';

	const distance = Math.abs(gesture.dx);
	const sameWay = Math.sign(gesture.vx) === Math.sign(gesture.dx);
	const fast = Math.abs(gesture.vx) >= SWIPE.FLICK_SPEED;

	if (fast && !sameWay) return 'cancel';                       // flicked back towards the start
	const far = distance >= Math.max(SWIPE.COMMIT_MIN_PX, width * SWIPE.COMMIT_FRACTION);
	const flick = fast && sameWay && distance >= SWIPE.FLICK_MIN_PX;
	return far || flick ? dir : 'cancel';
}
