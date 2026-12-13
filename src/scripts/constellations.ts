import { logoMasks, workflowMasks } from './symbols';

// Each point carries its xyz position in stage space and a relative light intensity.
// Reuse the same indices so the vertex shader can move each particle between scenes.
export const COUNT = 96000;
export const DUST = 3600;
export const FILAMENT_END = 15000;
const tau = Math.PI * 2;

function randomSequence() {
	let seed = 7121;
	return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Shared scene units match the label positions in the homepage. Each layer uses
// its own local tilt, so the database rims and chip face stay visible from above.
function architecture(points: Float32Array, k: number, random: () => number) {
	const part = random(),
		angle = tau * random(),
		sample = random();
	let x, y, z, light;
	if (part < 0.3) {
		// Three stacked database drums with narrow, brighter rims.
		const drum = Math.floor(random() * 3);
		const radius = sample < 0.28 ? 0.82 * Math.sqrt(random()) : 0.82;
		const height =
			sample < 0.28 ? 0.14 : sample < 0.45 ? (random() < 0.5 ? -0.14 : 0.14) : (random() - 0.5) * 0.28;
		x = radius * Math.cos(angle);
		z = radius * Math.sin(angle);
		y = (-2.04 + (drum - 1) * 0.36) * (1 - z / 11) + height - 0.28 * z;
		light = (sample < 0.28 ? 0.12 : sample < 0.45 ? 0.65 : 0.28) * (0.88 + z * 0.48);
	} else if (part < 0.6) {
		// The integration layer is an isometric circuit board. Traces radiate
		// from a central contact pad to the edges along four local axes.
		let a = random() * 2 - 1,
			b = random() * 2 - 1;
		let height = 0.09;
		if (sample < 0.47) {
			if (random() < 0.5) a = Math.sign(a);
			else b = Math.sign(b);
			height = sample < 0.17 ? (random() < 0.5 ? -0.09 : 0.09) : (random() - 0.5) * 0.18;
			light = sample < 0.17 ? 0.54 : 0.26;
		} else if (sample < 0.71) {
			const lane = Math.round(b * 5) / 5;
			b = lane * (0.46 + 0.5 * Math.max(0, Math.min(1, (Math.abs(a) - 0.48) / 0.27)));
			if (random() < 0.5) [a, b] = [b, a];
			light = 0.33;
		} else {
			light = 0.13;
		}
		x = (a + b) * 0.71;
		z = (a - b) * 0.71;
		y = height - z * 0.35;
		light *= 1 + 0.23 * z;
	} else if (part < 0.88) {
		// An agent core surrounded by three intersecting orbital rings.
		if (sample < 0.32) {
			const tilt = (Math.floor(random() * 3) - 1) * 0.89 + 0.18;
			const dx = 0.88 * Math.cos(angle),
				dy = 0.29 * Math.sin(angle);
			x = dx * Math.cos(tilt) - dy * Math.sin(tilt);
			z = 0.81 * Math.sin(angle);
			y = dx * Math.sin(tilt) + dy * Math.cos(tilt);
			light = 0.27 + 0.17 * z;
		} else {
			const cos = random() * 2 - 1,
				sin = Math.sqrt(1 - cos * cos);
			const radius = sample < 0.92 ? 0.52 + 0.035 * Math.sin(7 * angle + cos * 10) : 0.42 * random();
			x = radius * sin * Math.cos(angle);
			z = radius * sin * Math.sin(angle);
			y = radius * cos;
			light = sample < 0.92 ? 0.18 + 0.16 * sin + 0.14 * y : 0.35;
		}
		y += 2.04 * (1 - z / 11);
	} else {
		// Negative intensity marks moving particles. The shader advances their
		// height along one of the strands between the database and agent.
		const strand = Math.floor(random() * 21);
		const azimuth = (strand * tau) / 21;
		const radius = 0.17 + (0.5 * (strand % 4)) / 3;
		x = Math.cos(azimuth) * radius + (random() - 0.5) * 0.036;
		z = Math.sin(azimuth) * radius;
		y = random();
		light = -0.2;
	}
	points[k] = x / 0.89;
	points[k + 1] = y / 0.89;
	points[k + 2] = z / 0.89;
	points[k + 3] = light;
}

// Neighbouring points on a Fibonacci sphere form a connected map of the
// sources of information a business uses every day.
function network() {
	const nodes = Array.from({ length: 118 }, (_, i) => {
		const y = 1 - (i + 0.5) / 59;
		const r = Math.sqrt(1 - y * y);
		return [r * Math.cos(2.4 * i), y, r * Math.sin(2.4 * i)];
	});
	const edges: number[][][] = [];
	for (const [i, a] of nodes.entries()) {
		for (const b of nodes.slice(i + 1)) {
			if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.51) edges.push([a, b]);
		}
	}
	return (out: Float32Array, k: number, random: () => number) => {
		const [a, b] = edges[Math.floor(random() * edges.length)];
		const part = random();
		const t = part < 0.34 ? 0 : random();
		const z = a[2] + t * (b[2] - a[2]);
		const jitter = part < 0.34 ? 0.11 * random() : 0.025;
		const radius = part > 0.85 ? 2.44 + random() * 0.27 : 2.48;
		for (let j = 0; j < 3; j++) {
			out[k + j] = (a[j] + t * (b[j] - a[j])) * radius + jitter * (random() - 0.5);
		}
		out[k + 3] = (part < 0.34 ? 0.48 : part > 0.85 ? 0.1 : 0.29) * (0.7 + 0.53 * z);
	};
}

type Mask = ReturnType<typeof logoMasks>[number];

function orbit(out: Float32Array, k: number, random: () => number, logo?: Mask) {
	if (logo) {
		const [x, y] = logo(random);
		out[k] = x * 1.29;
		out[k + 1] = y * 1.29;
		out[k + 2] = (random() - 0.5) * 0.095;
		out[k + 3] = 0.22 + 0.15 * y;
	} else {
		// A ribbon of sparks traces the orbital path behind the marks.
		const t = random() * tau;
		const band = Math.floor(random() * 4);
		const radius = 1.85 + band * 0.065 + (random() - 0.5) ** 3 * 1.8;
		out[k] = radius * Math.cos(t) - 0.1;
		out[k + 1] = radius * Math.sin(t) * 0.96 + 0.18;
		out[k + 2] = Math.sin(t * 2 + band * 0.7) * 0.32;
		out[k + 3] = 0.105 + 0.055 * Math.cos(t * 4 + band);
	}
}

function taskFlow(
	out: Float32Array,
	meta: Float32Array,
	k: number,
	random: () => number,
	masks: Mask[],
) {
	const id = Math.floor(random() * 4);
	const y = 2.04 - 1.36 * id;
	meta[k + 2] = -2;
	const part = random();
	if (part < 0.46) {
		// Agent at the centre of the workflow, with tilted orbital tracks.
		const t = random() * tau;
		const latitude = random() * 2 - 1;
		const radius = 0.61 + 0.045 * Math.sin(6 * t + latitude * 11);
		const r = radius * Math.sqrt(1 - latitude * latitude);
		let x = r * Math.cos(t),
			dy = latitude * radius,
			z = r * Math.sin(t);
		if (part < 0.14) {
			const tilt = (Math.floor(random() * 3) - 1) * 1.03 + 0.29;
			x = 0.94 * Math.cos(t) * Math.cos(tilt) - 0.29 * Math.sin(t) * Math.sin(tilt);
			dy = 0.94 * Math.cos(t) * Math.sin(tilt) + 0.29 * Math.sin(t) * Math.cos(tilt);
			z = 0.82 * Math.sin(t);
		}
		out[k] = (x - 1.32) / 0.89;
		out[k + 1] = dy / 0.89;
		out[k + 2] = z / 0.89;
		out[k + 3] = 0.24 + 0.14 * z;
	} else if (part < 0.72) {
		const t = random();
		// Curved paths carry the request in and the subsequent actions out.
		meta[k + 2] = id + (id === 0 ? 1 - t : t);
		out[k] = (-1.32 + t * 1.29) / 0.89;
		out[k + 1] = (y * t * t * (3 - 2 * t) + (random() - 0.5) * 0.055) / 0.89;
		out[k + 2] = (random() - 0.5) * 0.12;
		out[k + 3] = 0.12;
	} else {
		const [x, dy] = masks[id](random);
		meta[k + 2] = -1;
		meta[k + 1] = id;
		out[k] = (0.32 + x * 0.69) / 0.89;
		out[k + 1] = (y + dy * 0.69) / 0.89;
		out[k + 2] = (random() - 0.5) * 0.045;
		out[k + 3] = 0.32;
	}
}

// The three ascending strokes of the ScalingSMB mark close the story.
// Sample the faces separately so the sides catch less light.
function brandCloud(seeds: Float32Array) {
	const points = new Float32Array(COUNT * 4);
	const random = randomSequence();
	for (let i = 0; i < COUNT; i++) {
		const k = i * 4;
		const bar = Math.floor(Math.sqrt(random() * 9));
		const height = (bar + 1) * 1.27;
		const y = random() * height;
		let x = (random() - 0.5) * 0.97;
		let z = (random() - 0.5) * 0.85;
		const side = random() < 0.28;
		if (side) x = Math.sign(x) * 0.485;
		else z = Math.sign(z) * 0.425;
		const scatter = Math.max(0, seeds[k + 2] - 0.91) ** 2 * 160;
		points[k] = (bar - 1) * 1.42 + x + (y - 1.92) * 0.32 - z * 0.27 + scatter * (seeds[k] - 0.45);
		points[k + 1] = y - 1.65 - z * 0.24 + x * 0.1 + scatter * (seeds[k + 1] - 0.5);
		points[k + 2] = z + scatter * (seeds[k + 3] - 0.5);
		points[k + 3] = (0.16 + (0.45 * y) / height) * (side ? 0.6 : 1.1);
	}
	return points;
}

export function makeClouds(portrait: Int16Array) {
	const random = randomSequence();
	const clouds = Array.from({ length: 5 }, () => new Float32Array(COUNT * 4));
	const seeds = new Float32Array(COUNT * 4);
	const [head, records, layers, logos, workflow] = clouds;
	const meta = new Float32Array(COUNT * 4);
	const marks = logoMasks(),
		icons = workflowMasks();
	const connections = network();
	for (let i = 0; i < COUNT; i++) {
		const k = i * 4;
		const u = random(),
			v = random(),
			w = random(),
			r = random();
		seeds[k] = u;
		seeds[k + 1] = v;
		seeds[k + 2] = w;
		seeds[k + 3] = r;
		// The back of the portrait scatters into streamlines. Geometry attribution
		// and source are in /particles/credits.txt. Packed xyz/light use 6000 units per 1.
		const x = portrait[k] / 6000,
			y = portrait[k + 1] / 6000,
			z = portrait[k + 2] / 6000;
		const spread = Math.max(0, (x + 0.55) / 2.65) ** 2 + Math.max(0, -y - 1.38) * 0.35;
		const drift = spread * (random() ** 3 * 3.8 + 0.06);
		head[k] = x + drift;
		head[k + 1] = y + drift * (0.38 * Math.sin(y * 3 + drift * 0.8) + 0.38 * (random() - 0.42));
		head[k + 2] = z + drift * (random() - 0.5);
		head[k + 3] = (portrait[k + 3] / 6000) * (1 + 0.82 * spread);

		// Arcing filaments carry loose sparks away from the temple.
		if (i >= DUST && i < FILAMENT_END) {
			const strand = i % 37,
				l = random(),
				origin = strand * 0.151 - 2.52;
			const noise = (random() - 0.5) * (0.015 + l * 0.15);
			head[k] = 0.12 + Math.abs(origin) * 0.2 + l * 3.9;
			head[k + 1] = origin + Math.sin(4 * l + strand * 0.43) * 0.49 + l * 0.6 + noise;
			head[k + 2] = 0.59 + 0.5 * Math.cos(strand * 5) + Math.sin(l * 4) * 0.45;
			head[k + 3] = (0.05 + 0.49 * l) * Math.sin(l * Math.PI) * (0.65 + Math.cos(strand) * 0.32);
		}

		connections(records, k, random);
		architecture(layers, k, random);
		meta[k] = i % 5;
		orbit(logos, k, random, marks[i % 5]);
		taskFlow(workflow, meta, k, random, icons);

		// Fine particles in front of and behind the sculpture.
		if (i < DUST) {
			meta[k] = -1;
			meta[k + 2] = -2;
			for (const cloud of clouds) {
				cloud[k] = (u - 0.6) * 14;
				cloud[k + 1] = (v - 0.5) * 10;
				cloud[k + 2] = (w - 0.5) * 6;
				cloud[k + 3] = 0.06 + 0.24 * random();
			}
		} else if (w > 0.91) {
			for (const cloud of clouds) {
				if (cloud === layers && cloud[k + 3] < 0) continue;
				const scatter = (w - 0.91) ** 2 * (cloud === logos || cloud === workflow ? 38 : 160);
				cloud[k] += scatter * (u - 0.45);
				cloud[k + 1] += scatter * (v - 0.5);
				cloud[k + 2] += scatter * (r - 0.5);
			}
		}
	}
	const brand = brandCloud(seeds);
	brand.set(workflow.subarray(0, DUST * 4));
	clouds.push(brand);
	return { clouds, seeds, meta };
}
