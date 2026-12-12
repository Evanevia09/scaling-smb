import openai from '../Images/agents/openai.svg?raw';
import grok from '../Images/agents/grokbot.svg?raw';
import deepseek from '../Images/agents/deepseek.svg?raw';
import hermes from '../Images/agents/hermesagent.svg?raw';

// Sample the ink of each vector mark once. The GPU animates the resulting
// individual particles, including their depth, rather than moving an image.
function mask(paths: Path2D[], stroke = false) {
	const canvas = document.createElement('canvas');
	const n = (canvas.width = canvas.height = 288);
	const ctx = canvas.getContext('2d')!;
	ctx.scale(n / 24, n / 24);
	ctx.lineWidth = 1.65;
	ctx.lineJoin = ctx.lineCap = 'round';
	for (const path of paths) {
		if (stroke) ctx.stroke(path);
		else ctx.fill(path, 'evenodd');
	}
	const pixels = ctx.getImageData(0, 0, n, n).data;
	const ink: number[] = [];
	for (let i = 0; i < pixels.length; i += 4) {
		if (pixels[i + 3] > 100) ink.push(i / 4);
	}
	return (random: () => number) => {
		const pixel = ink[Math.floor(random() * ink.length)];
		return [((pixel % n) + random()) / n - 0.5, 0.5 - (Math.floor(pixel / n) + random()) / n];
	};
}

export function logoMasks() {
	return [openai, grok, deepseek, hermes].map((svg) => {
		const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
		return mask(Array.from(doc.querySelectorAll('path'), (p) => new Path2D(p.getAttribute('d')!)));
	});
}

export function workflowMasks() {
	return [
		'M2 5H22V19H2ZM2 5L12 13L22 5',
		'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22',
		'M4 3H20Q22 3 22 5V15Q22 17 20 17H10L4 22V17Q2 17 2 15V5Q2 3 4 3ZM7 8H17M7 12H13',
		'M2 10L22 2L14 22L11 13ZM11 13L22 2',
	].map((path) => mask([new Path2D(path)], true));
}
