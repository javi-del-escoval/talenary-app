import { useEffect, useRef } from 'react';
import { startGesture, moveGesture, dragOffset, directionOf, resolveRelease } from '../utils/swipeGesture';

const SETTLE_MS = 220;

/*
Horizontal swipe between chapters, anywhere on the screen except the translation panel.

While the finger moves, the current page (pageRef) and the preview of the adjacent chapter (previewRef) are
moved directly through their style, so dragging never re-renders the reader. React is only told about:
	onPreview(dir | null) - which adjacent chapter is needed for the preview ('next' | 'prev'), or none
	onCommit(dir)         - the swipe was released past the threshold: go to that chapter

Touch and pen only: with a mouse, the header buttons and the keyboard already do the job and dragging would
fight with text selection. Vertical scrolling is left to the browser (touch-action: pan-y in Reader.css).
Listeners are on the document and are removed on unmount; no pointer capture is used (touch pointers are
captured implicitly), so there is nothing to release.
*/
export default function useChapterSwipe({ pageRef, previewRef, hasPrev, hasNext, previewDir, onPreview, onCommit }) {
	const latest = useRef({ hasPrev, hasNext, previewDir, onPreview, onCommit });
	useEffect(() => {
		latest.current = { hasPrev, hasNext, previewDir, onPreview, onCommit };
	});

	useEffect(() => {
		let gesture = null;
		let pointerId = null;
		let width = 0;
		let shownDir = null;
		let settling = false;
		let swallowClick = false;
		const timers = new Set();
		const later = (fn, ms) => {
			const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
			timers.add(id);
		};
		const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

		// Puts the page at x and the preview next to it, on the side of `side`.
		const place = (x, side, animate) => {
			const page = pageRef.current;
			const preview = previewRef.current;
			const transition = animate ? `transform ${SETTLE_MS}ms ease-out` : 'none';
			if (page) {
				page.style.transition = transition;
				page.style.transform = `translate3d(${x}px, 0, 0)`;
			}
			if (preview) {
				preview.style.transition = transition;
				preview.style.visibility = side && side === latest.current.previewDir ? 'visible' : 'hidden';
				preview.style.transform = `translate3d(${x + (side === 'next' ? width : -width)}px, 0, 0)`;
			}
		};

		const clearStyles = () => {
			for (const element of [pageRef.current, previewRef.current]) {
				if (element) {
					element.style.transition = '';
					element.style.transform = '';
					element.style.visibility = '';
				}
			}
		};

		const finish = (result, dx) => {
			settling = true;
			shownDir = null;
			const side = directionOf(dx);
			const target = result === 'next' ? -width : result === 'prev' ? width : 0;
			const instant = reducedMotion();
			place(target, side, !instant);
			const done = () => {
				clearStyles();
				settling = false;
				if (result === 'cancel') latest.current.onPreview(null);
				else latest.current.onCommit(result);
			};
			if (instant) done();
			else later(done, SETTLE_MS + 30);
		};

		const onDown = (event) => {
			if (gesture && event.pointerId !== pointerId) { // a second finger (pinch): give up the swipe
				const { dx } = gesture;
				const wasSwiping = gesture.phase === 'swiping';
				gesture = null;
				pointerId = null;
				if (wasSwiping) finish('cancel', dx);
				return;
			}
			if (settling || gesture || !event.isPrimary || event.pointerType === 'mouse') return;
			if (event.target instanceof Element && event.target.closest('.translation-panel')) return;
			pointerId = event.pointerId;
			gesture = startGesture(event.clientX, event.clientY, event.timeStamp);
		};

		const onMove = (event) => {
			if (!gesture || event.pointerId !== pointerId) return;
			gesture = moveGesture(gesture, event.clientX, event.clientY, event.timeStamp);
			if (gesture.phase === 'ignored') { gesture = null; pointerId = null; return; } // vertical: the browser scrolls
			if (gesture.phase !== 'swiping') return;

			if (!width) width = pageRef.current?.offsetWidth || window.innerWidth;
			const state = latest.current;
			const dir = directionOf(gesture.dx);
			if (dir !== shownDir) { // started, or reversed through the origin
				shownDir = dir;
				const available = dir === 'next' ? state.hasNext : dir === 'prev' ? state.hasPrev : false;
				state.onPreview(available ? dir : null);
			}
			place(dragOffset(gesture.dx, state), dir, false);
		};

		const onUp = (event) => {
			if (!gesture || event.pointerId !== pointerId) return;
			const last = moveGesture(gesture, event.clientX, event.clientY, event.timeStamp);
			gesture = null;
			pointerId = null;
			if (last.phase !== 'swiping') return; // a tap, or a vertical scroll
			swallowClick = true; // the release must not also "click" the button or word it ended on
			later(() => { swallowClick = false; }, 400);
			const { hasPrev: prev, hasNext: next } = latest.current;
			finish(resolveRelease(last, { width, hasPrev: prev, hasNext: next }), last.dx);
		};

		const onCancel = (event) => {
			if (!gesture || event.pointerId !== pointerId) return;
			const { dx, phase } = gesture;
			gesture = null;
			pointerId = null;
			if (phase === 'swiping') finish('cancel', dx);
		};

		const onClick = (event) => {
			if (!swallowClick) return;
			swallowClick = false;
			event.preventDefault();
			event.stopPropagation();
		};

		document.addEventListener('pointerdown', onDown);
		document.addEventListener('pointermove', onMove);
		document.addEventListener('pointerup', onUp);
		document.addEventListener('pointercancel', onCancel);
		document.addEventListener('click', onClick, true);
		return () => {
			document.removeEventListener('pointerdown', onDown);
			document.removeEventListener('pointermove', onMove);
			document.removeEventListener('pointerup', onUp);
			document.removeEventListener('pointercancel', onCancel);
			document.removeEventListener('click', onClick, true);
			timers.forEach(clearTimeout);
			timers.clear();
			clearStyles();
		};
	}, [pageRef, previewRef]);
}
