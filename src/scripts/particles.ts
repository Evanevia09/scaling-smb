import { COUNT, DUST, FILAMENT_END, makeClouds } from './constellations';

const vertex = `
precision highp float;
attribute vec4 source, target, seed, meta;
uniform vec2 hubs[4];
uniform float job;
uniform float phase, time, size, turn, bloom, chapter, gain;
uniform vec2 scale, pointer;
uniform vec3 tint;
varying vec3 color;

// Pulses of data rise through the API layer and converge on the agent.
// Animate in local coordinates before morphing to keep other scenes stationary.
vec4 route(vec4 point) {
	if (point.w >= 0.) return point;
	float h=fract(point.y*.89+time*(.16+.09*length(point.xz)));
	float y=mix(-1.55,1.96,h);
	float wave=fract(.53*time-2.*h+.48+point.x*.21+point.z*.51);
	float pulse=exp(-wave*11.);
	point.xz*=1.-.95*smoothstep(0.,2.1,y);
	point.y=y/.89;
	point.w=-point.w*(1.15+6.*pulse);
	return point;
}

void main() {
	float t=smoothstep(.04+.22*seed.x,.78+.22*seed.y,phase);
	float arc=4.*t*(1.-t);
	vec4 particle=mix(route(source),route(target),t);
	float network=1.-smoothstep(0.,1.,abs(chapter-1.));
	float architecture=1.-smoothstep(0.,.95,abs(chapter-2.));
	float logos=1.-smoothstep(0.,1.,abs(chapter-3.));
	float workflow=1.-smoothstep(0.,1.,abs(chapter-4.));
	bool mark=meta.x>=0. && meta.x<4.;
	vec2 hub=hubs[int(clamp(meta.x,0.,3.))];
	vec3 p=particle.xyz;

	float angle=turn+pointer.x*.085+.025*sin(time*.47)+network*.55*sin(time*.24);
	// Rotate the tracer particles along the orbit. Marks float upright.
	if (meta.x==4.) {
		float theta=logos*.55*sin(time*.85);
		p.xy=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xy;
	}
	float disperse=seed.z>.91?1.:0.;
	float portrait=1.-smoothstep(.1,.95,chapter);
	float tail=portrait*max(0.,p.x-.28);
	p*=.89;
	p.y+=.072*tail*sin(p.x*2.+p.y*.8-time*1.08);
	p.x+=tail*.045*sin(time*.9+seed.w*6.);
	p+=vec3(cos(seed.x*50.+time),sin(seed.y*50.+time),0.)*(.005+.065*disperse)*(1.-.7*max(logos,workflow));
	p+=arc*(seed.xyz-.5)*vec3(3.,3.,4.);
	angle+=arc*(seed.w-.5)*1.8;
	p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
	p.y+=pointer.y*p.z*.065+.05*sin(time*.62);
	float perspective=11./(11.-p.z);
	vec2 screen=p.xy*perspective;
	screen.x-=.68*architecture;
	if (mark) screen+=hub*logos;
	gl_Position=vec4(screen*scale,0.,1.);
	float glow=.76+.24*sin(time*1.32+seed.y*44.+p.x*3.);
	float spark=pow(seed.w,24.);
	float energy=particle.w*(.35+.83*seed.z+spark)*glow;
	// Each branch lights up in order as the request is handled.
	if (meta.z>=0.) {
		float pulse=exp(-pow(abs(meta.z-job)*7.,2.));
		energy*=1.+workflow*pulse*12.;
	} else if (meta.z==-1. && floor(job)==meta.y) {
		energy*=1.+workflow*.85;
	}
	float heat=smoothstep(.30,1.32,energy+spark*.31);
	vec3 layer=mix(vec3(.04,.33,1.),vec3(.05,.71,1.),smoothstep(-1.6,0.,p.y));
	layer=mix(layer,vec3(.49,.26,1.),smoothstep(.25,2.55,p.y));
	vec3 brand=meta.x==0.?vec3(.07,1.,.72):meta.x==1.?vec3(.8,.64,1.):meta.x==2.?vec3(.12,.48,1.):vec3(1.,.49,.13);
	vec3 ink=mix(tint,layer,architecture);
	if(mark) ink=mix(ink,brand,logos);
	vec3 lit=mix(ink,vec3(1.,.94,.79),heat);
	color=lit*energy*(1.72-.78*arc)*gain;
	float diameter=(.65+1.07*seed.y+spark*2.45)*perspective*size;
	gl_PointSize=max(1.,diameter)*(1.+bloom*4.);
	color*=mix(1.,.14,bloom);
}
`;
const fragment = `
precision highp float;
varying vec3 color;
uniform float bloom;
void main() {
	vec2 q=2.*gl_PointCoord-1.;
	float d=dot(q,q);
	float alpha=mix(1.-smoothstep(.08,1.,d),exp(-d*4.),bloom);
	gl_FragColor=vec4(color*alpha,1.);
}
`;

function renderer(canvas: HTMLCanvasElement, data: ReturnType<typeof makeClouds>) {
	const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
	if (!gl) return;
	const program = gl.createProgram()!;
	for (const [type, src] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, src);
		gl.compileShader(shader);
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
			throw Error(gl.getShaderInfoLog(shader) || 'Particle shader');
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS))
		throw Error(gl.getProgramInfoLog(program) || 'Particle program failed to link');
	gl.useProgram(program);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE);
	const buffers = [...data.clouds, data.seeds, data.meta].map((points) => {
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
		return buffer;
	});
	const attributes = ['source', 'target', 'seed', 'meta'].map((name) =>
		gl.getAttribLocation(program, name),
	);
	const uniforms = Object.fromEntries(
		[
			'scale',
			'size',
			'gain',
			'phase',
			'time',
			'turn',
			'pointer',
			'bloom',
			'chapter',
			'tint',
			'hubs[0]',
			'job',
		].map((name) => [name, gl.getUniformLocation(program, name)]),
	);
	let last = -1;
	return (
		progress: number,
		seconds: number,
		x: number,
		y: number,
		scale: number,
		tint: number[],
		hubs: Float32Array,
		job: number,
		detail: number,
	) => {
		const index = Math.min(data.clouds.length - 2, Math.floor(progress));
		if (last !== index) {
			for (const [i, buffer] of [
				buffers[index],
				buffers[index + 1],
				buffers[data.clouds.length],
				buffers[data.clouds.length + 1],
			].entries()) {
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
				gl.enableVertexAttribArray(attributes[i]);
				gl.vertexAttribPointer(attributes[i], 4, gl.FLOAT, false, 0, 0);
			}
			last = index;
		}
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.uniform2f(uniforms.scale, (scale * 2) / canvas.width, (scale * 2) / canvas.height);
		// Keep the cloud luminous as the sample count changes.
		const gain = 1 / Math.sqrt(detail);
		gl.uniform1f(uniforms.size, (scale / 119) * Math.sqrt(gain));
		gl.uniform1f(uniforms.gain, gain);
		gl.uniform1f(uniforms.time, seconds);
		gl.uniform1f(uniforms.phase, progress - index);
		gl.uniform1f(uniforms.chapter, progress);
		gl.uniform1f(uniforms.turn, Math.sin(progress * Math.PI * 2) * 0.5);
		gl.uniform3fv(uniforms.tint, tint);
		gl.uniform2fv(uniforms['hubs[0]'], hubs);
		gl.uniform1f(uniforms.job, job);
		gl.uniform2f(uniforms.pointer, x, y);
		gl.uniform1f(uniforms.bloom, 0);
		if (detail === 1) gl.drawArrays(gl.POINTS, 0, COUNT);
		else {
			// Sample each group proportionally so the silhouette stays intact.
			gl.drawArrays(gl.POINTS, 0, Math.round(DUST * detail));
			gl.drawArrays(gl.POINTS, DUST, Math.round((FILAMENT_END - DUST) * detail));
			gl.drawArrays(gl.POINTS, FILAMENT_END, Math.round((COUNT - FILAMENT_END) * detail));
		}
		gl.uniform1f(uniforms.bloom, 1);
		gl.drawArrays(gl.POINTS, DUST, Math.round(22000 * detail));
	};
}

export async function animate(
	canvas: HTMLCanvasElement,
	platforms: HTMLElement,
	workflow: HTMLElement,
	getProgress: () => number,
	motion: MediaQueryList,
) {
	const labels = [...platforms.querySelectorAll('span')];
	const steps = [...workflow.querySelectorAll('span')];
	const hubs = new Float32Array(labels.length * 2);
	let angle = 0,
		elapsed = 0,
		lastStep = -1;
	function placeAgents() {
		labels.forEach((label, i) => {
			const phase = angle + ((i - 1.5) * Math.PI) / 2;
			const x = Math.cos(phase) * 1.67 - 0.09;
			const y = -Math.sin(phase) * 1.62 + 0.16;
			hubs[2 * i] = x;
			hubs[2 * i + 1] = y;
			label.style.setProperty('--x', String(x));
			label.style.setProperty('--y', String(y));
		});
	}
	placeAgents();
	const file = await fetch('/particles/portrait.bin');
	if (!file.ok) throw Error('Missing portrait');
	const packed = new Int16Array(await file.arrayBuffer());
	if (packed.length !== COUNT * 4) return;
	const data = makeClouds(packed);
	const draw = renderer(canvas, data);
	if (!draw) return;
	const palette = [
		[1, 0.236, 0.053],
		[1, 0.55, 0.12],
		[0.095, 0.51, 1],
		[0.59, 0.23, 1],
		[0.05, 0.87, 0.65],
		[1, 0.24, 0.037],
	];
	let x = 0,
		y = 0,
		px = 0,
		py = 0,
		scale = 1;
	let frame = 0,
		lastTime = -100,
		lastProgress = -1,
		restFrameMs = 33;
	function resize() {
		const w = canvas.clientWidth,
			h = canvas.clientHeight;
		const density = Math.min(devicePixelRatio, 2, 2000 / w);
		canvas.width = Math.round(w * density);
		canvas.height = Math.round(h * density);
		scale = Math.min(canvas.width * 0.174, canvas.height * 0.14);
		request();
	}
	function request() {
		if (!frame) frame = requestAnimationFrame(paint);
	}
	function paint(now: number) {
		frame = 0;
		if (!motion.matches) request();
		const progress = getProgress();
		// Match the display refresh rate during a morph. Save GPU time at rest.
		const frameMs = now - lastTime;
		if (progress === lastProgress && !motion.matches) {
			if (frameMs < 30) return;
			if (frameMs < 200) restFrameMs += (frameMs - restFrameMs) * 0.15;
		}
		// On slower GPUs, ease down the particle count only while shapes disperse.
		// Use the settled frame time to avoid changing quality mid-transition.
		const budgetCut = Math.max(0, Math.min(0.75, (restFrameMs - 42) / 25));
		const detail = 1 - budgetCut * Math.sin((progress % 1) * Math.PI);
		lastProgress = progress;
		const dt = Math.min(0.1, frameMs / 1000);
		lastTime = now;
		const i = Math.min(data.clouds.length - 2, Math.floor(progress));
		const tint = palette[i].map((value, j) => value + (palette[i + 1][j] - value) * (progress - i));
		const follow = 1 - Math.exp(-2.5 * dt);
		x += (px - x) * follow;
		y += (py - y) * follow;
		if (motion.matches) angle = 0;
		if (Math.abs(progress - 3) < 1) {
			if (!motion.matches) angle += dt * 0.19;
			placeAgents();
		}
		const showingWorkflow = Math.abs(progress - 4) < 0.05;
		if (!showingWorkflow || motion.matches) elapsed = 0;
		else elapsed += dt;
		const job = motion.matches ? -1 : (elapsed / 1.55) % 4;
		const step = showingWorkflow ? Math.floor(job) : -1;
		if (step !== lastStep) {
			steps.forEach((el, i) => el.classList.toggle('active', step === i));
			lastStep = step;
		}
		draw!(progress, motion.matches ? 0 : now / 1000, x, y, scale, tint, hubs, job, detail);
		canvas.classList.add('ready');
	}
	canvas.addEventListener('webglcontextlost', () => {
		cancelAnimationFrame(frame);
		angle = 0;
		placeAgents();
		canvas.classList.remove('ready');
	});
	window.addEventListener('pointermove', (event) => {
		if (motion.matches) return;
		px = (event.clientX / window.innerWidth) * 2 - 1;
		py = 1 - (event.clientY / window.innerHeight) * 2;
	});
	window.addEventListener('scroll', () => {
		if (motion.matches) request();
	});
	motion.addEventListener('change', request);
	new ResizeObserver(resize).observe(canvas);
	resize();
}
