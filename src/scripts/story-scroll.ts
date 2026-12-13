// A fling can keep producing wheel events long after the animation finishes.
const WHEEL_GAP = 220;
const TRANSITION = 1150;
const PAUSE = 350;

export function initStoryScroll(
	last: number,
	hint: HTMLButtonElement,
	reduced: MediaQueryList,
	render: (position: number) => void,
) {
	const root = document.documentElement;
	const measure = () => Math.max(1, (root.scrollHeight - root.clientHeight) / last);
	const clamp = (value: number) => Math.max(0, Math.min(last, value));
	let distance = measure();
	let position = clamp(scrollY / distance);
	let moving = false;
	let resumeAt = 0;
	let settleTimer: number;
	const busy = () => moving || performance.now() < resumeAt;
	const inDialog = () => document.querySelector('dialog[open]') !== null;

	function show(value: number) {
		position = value;
		window.scrollTo({ top: Math.round(position * distance), behavior: 'instant' });
		render(position);
	}

	function moveTo(target: number) {
		if (busy() || position === target) return;
		clearTimeout(settleTimer);
		const from = position;
		const started = performance.now();
		moving = true;
		function tick(now: number) {
			const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - started) / TRANSITION));
			if (t >= 1) {
				show(target);
				moving = false;
				resumeAt = performance.now() + PAUSE;
				return;
			}
			const eased = (1 - Math.cos(Math.PI * t)) / 2;
			show(from + (target - from) * eased);
			requestAnimationFrame(tick);
		}
		tick(started);
	}

	function step(direction: number) {
		moveTo(clamp(Math.round(position) + direction));
	}
	hint.addEventListener('click', () => step(1));

	let lastWheel = -Infinity;
	let wheelDelta = 0;
	let consumed = false;
	window.addEventListener(
		'wheel',
		(event) => {
			if (event.ctrlKey || event.defaultPrevented || inDialog() || !event.deltaY) return;
			event.preventDefault();
			if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
			if (event.timeStamp - lastWheel > WHEEL_GAP) {
				wheelDelta = 0;
				consumed = busy();
			}
			// Keep extending the gesture even while locked. Never queue momentum.
			lastWheel = event.timeStamp;
			if (consumed) return;
			const unit = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? distance : 1;
			wheelDelta += event.deltaY * unit;
			if (Math.abs(wheelDelta) < 20) return;
			consumed = true;
			step(Math.sign(wheelDelta));
		},
		{ passive: false },
	);

	// Only a fresh, single-finger swipe can advance. Leave pinch zoom and the
	// conversation's own scrolling to the browser.
	let start: { x: number; y: number } | undefined;
	window.addEventListener(
		'touchstart',
		(event) => {
			const finger = event.touches[0];
			start =
				event.touches.length === 1 && !busy() && !inDialog()
					? { x: finger.clientX, y: finger.clientY }
					: undefined;
		},
		{ passive: true },
	);
	window.addEventListener(
		'touchmove',
		(event) => {
			if (event.touches.length !== 1 || (window.visualViewport?.scale ?? 1) > 1 || inDialog())
				return;
			event.preventDefault();
			if (!start) return;
			const finger = event.touches[0];
			const dy = start.y - finger.clientY;
			if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(start.x - finger.clientX)) return;
			start = undefined;
			step(Math.sign(dy));
		},
		{ passive: false },
	);

	window.addEventListener('keydown', (event) => {
		if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || inDialog())
			return;
		if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
		let direction: number;
		if (event.key === 'ArrowDown' || event.key === 'PageDown') direction = 1;
		else if (event.key === 'ArrowUp' || event.key === 'PageUp') direction = -1;
		else if (event.key === ' ') direction = event.shiftKey ? -1 : 1;
		else return;
		event.preventDefault();
		if (!event.repeat) step(direction);
	});

	// Keep native scrollbar dragging, anchor links and history restoration.
	function sync() {
		if (moving) return;
		clearTimeout(settleTimer);
		const value = clamp(scrollY / distance);
		const nearest = Math.round(value);
		const aligned = Math.abs(value - nearest) * distance < 1;
		position = aligned ? nearest : value;
		render(position);
		if (!aligned) {
			settleTimer = window.setTimeout(
				() => moveTo(nearest),
				Math.max(180, resumeAt - performance.now() + 1),
			);
		}
	}
	window.addEventListener('scroll', sync, { passive: true });
	window.addEventListener('resize', () => {
		distance = measure();
		if (!moving) show(Math.round(position));
	});
	reduced.addEventListener('change', () => render(position));
	sync();
}
