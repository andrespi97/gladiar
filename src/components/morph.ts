// Transición especial entre algunas secciones (PAIRS): una pieza de la primera se transforma en otra de la siguiente.
// Usa la View Transitions API: el navegador fotografía la sección de salida y la de llegada, y aquí se anima
// cada pieza (posición, tamaño, fondo y borde) desde la caja que tenía hasta la caja que va a ocupar.

const DURATION = 1250; // ms que dura el viaje de cada pieza
const STAGGER = 70; // ms entre una pieza y la siguiente
const EASE = 'cubic-bezier(0.7, 0, 0.15, 1)';

interface Pair {
	from: string;
	to: string;
	/** Elemento desde el que la sección siguiente se abre en círculo (y en el que se cierra al volver). */
	iris?: string;
}

// Con distinto número de piezas, varias se juntan en una o una se reparte en varias.
const PAIRS: Record<string, Pair[]> = {
	'g-stats>g-pain': [{ from: '.stat', to: '.pain', iris: '.stat [data-rn]' }],
	'g-faq>g-loc': [{ from: '.faq details', to: '[data-pin]', iris: 'details[open] .ico' }],
	'g-loc>g-final': [{ from: '[data-pin]', to: '.form-card', iris: '[data-pin]' }],
};

interface Box { x: number; y: number; w: number; h: number; radius: string }
/** born / dies: la pieza se separa de otra al salir / se funde con otra al llegar. */
interface Piece { from: Box | null; to: Box | null; i: number; born: boolean; dies: boolean }

// La «placa de hielo» que envuelve cada pieza a mitad de camino. En los extremos es transparente: ahí ya se ve la pieza real.
const PLATE = { backgroundColor: 'rgb(238 248 252 / 0.95)', boxShadow: '0 0 0 1px rgb(0 97 143 / 0.55), 0 12px 44px rgb(0 48 73 / 0.18)' };
const NO_PLATE = { backgroundColor: 'rgb(238 248 252 / 0)', boxShadow: '0 0 0 1px rgb(0 97 143 / 0), 0 12px 44px rgb(0 48 73 / 0)' };

function box(el: Element): Box | null {
	const r = el.getBoundingClientRect();
	const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
	if (!r.width || !r.height || seen < Math.min(r.height, innerHeight) * 0.25) return null; // fuera de pantalla
	const radius = el instanceof SVGElement ? `${r.width / 2}px` : getComputedStyle(el).borderTopLeftRadius;
	return { x: r.left, y: r.top, w: r.width, h: r.height, radius };
}
const centre = (el: Element | null | undefined) => {
	const b = el && box(el);
	return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.min(b.w, b.h) / 2 } : null;
};

function reveal(el: Element) {
	const sel = '[data-reveal], [data-reveal-stagger]';
	for (const x of [el.closest(sel), ...(el.matches(sel) ? [el] : []), ...el.querySelectorAll(sel)]) x?.classList.add('is-in');
}

let active: ViewTransition | null = null;
/** Termina de golpe la transformación en marcha: la página ya está en la sección de llegada. */
export const skipMorph = () => active?.skipTransition();

/** ¿Hay transformación entre estas dos secciones (en cualquier sentido)? Si no, la página solo se desliza. */
export const hasMorph = (a: string, b: string) =>
	'startViewTransition' in document && (`${a}>${b}` in PAIRS || `${b}>${a}` in PAIRS);

/** Pasa de la sección A a la B. `swap` coloca la página en B. Se resuelve cuando la animación ha terminado. */
export async function morph(A: HTMLElement, B: HTMLElement, swap: () => void) {
	const html = document.documentElement;
	const back = !PAIRS[`${A.id}>${B.id}`] && !!PAIRS[`${B.id}>${A.id}`];
	const pairs: Pair[] = PAIRS[`${A.id}>${B.id}`]
		?? PAIRS[`${B.id}>${A.id}`]?.map((p) => ({ ...p, from: p.to, to: p.from }))
		?? [];
	const dir = A.compareDocumentPosition(B) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1;

	const pieces: Piece[] = [];
	const named: HTMLElement[] = [];
	const name = (el: Element, n: number) => {
		if (!(el instanceof HTMLElement)) return; // el punto del mapa (SVG) solo presta su posición
		el.style.viewTransitionName = `piece-${n}`;
		named.push(el);
	};
	const unname = () => { named.splice(0).forEach((el) => { el.style.viewTransitionName = ''; }); };

	// --- piezas de salida
	const groups = pairs.map((p) => ({ p, src: [...A.querySelectorAll(p.from)].map((el) => ({ el, b: box(el) })).filter((s) => s.b) }));
	let n = 0;
	const starts = groups.map((g) => {
		const first = n;
		g.src.forEach((s, k) => name(s.el, first + k));
		n += 100; // hueco de nombres por grupo
		return first;
	});
	const irisSel = pairs.find((p) => p.iris)?.iris;
	let iris = irisSel && !back ? centre(lastVisible(A, irisSel)) : null;

	html.classList.add('is-morph');
	const vt = active = document.startViewTransition(() => {
		unname();
		swap();
		groups.forEach((g, gi) => {
			const all = [...B.querySelectorAll(g.p.to)];
			all.forEach(reveal);
			const dst = all.map((el) => ({ el, b: box(el) })).filter((d) => d.b);
			const count = Math.max(g.src.length, dst.length);
			for (let k = 0; k < count; k++) {
				const s = g.src[Math.min(k, g.src.length - 1)], d = dst[Math.min(k, dst.length - 1)];
				if (k < dst.length) name(dst[k].el, starts[gi] + k);
				pieces[starts[gi] + k] = { from: s?.b ?? null, to: d?.b ?? null, i: k,
					born: k > 0 && k >= g.src.length, dies: (k > 0 && k >= dst.length) || !(d?.el instanceof HTMLElement) };
			}
		});
		if (irisSel && back) iris = centre(lastVisible(B, irisSel));
	});

	const running: Animation[] = [];
	try {
		await vt.ready;
		animate(running, pieces, iris, back, dir);
	} catch { /* el navegador ha descartado la animación (p. ej. pestaña oculta): la página ya está en su sitio */ }
	try { await vt.finished; } catch { /* igual */ }
	// sin cancelarlas, el estado final de cada pieza se aplicaría a la que lleve su nombre en la transición siguiente
	active = null;
	running.forEach((x) => x.cancel());
	unname();
	html.classList.remove('is-morph');
}

function lastVisible(root: Element, sel: string) {
	return [...root.querySelectorAll(sel)].filter((el) => box(el)).pop() ?? null;
}

function animate(running: Animation[], pieces: Piece[], iris: { x: number; y: number; r: number } | null, back: boolean, dir: number) {
	const run = (pseudo: string, frames: Keyframe[], o: KeyframeAnimationOptions = {}) => {
		running.push(document.documentElement.animate(frames, { duration: DURATION, easing: EASE, fill: 'both', ...o, pseudoElement: `::view-transition-${pseudo}` }));
	};

	// --- fondo: se abre en círculo desde una pieza, o se funde
	run('old(root)', [{ opacity: 1 }, { opacity: 1 }]);
	run('new(root)', [{ opacity: 1 }, { opacity: 1 }]);
	if (iris) {
		const R = Math.hypot(Math.max(iris.x, innerWidth - iris.x), Math.max(iris.y, innerHeight - iris.y));
		const small = `circle(${back ? 0 : iris.r}px at ${iris.x}px ${iris.y}px)`, big = `circle(${R}px at ${iris.x}px ${iris.y}px)`;
		if (back) {
			run('old(root)', [{ clipPath: big, zIndex: 1 }, { clipPath: small, zIndex: 1 }]);
		} else {
			run('new(root)', [{ clipPath: small }, { clipPath: big }]);
		}
	} else {
		run('old(root)', [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${-dir * 5}vh` }], { duration: DURATION * 0.5, easing: 'ease-in' });
		run('new(root)', [{ opacity: 0, translate: `0 ${dir * 5}vh` }, { opacity: 1, translate: '0 0' }],
			{ duration: DURATION * 0.65, delay: DURATION * 0.4, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
	}

	// --- piezas
	pieces.forEach((p, n) => {
		const a = p.from ?? shrink(p.to), b = p.to ?? shrink(p.from);
		if (!a || !b) return;
		const delay = p.i * STAGGER;
		const at = (o: Box) => ({ transform: `translate(${o.x}px, ${o.y}px)`, width: `${o.w}px`, height: `${o.h}px` });
		const group = `group(piece-${n})`;
		run(group, [at(a), at(b)], { delay });
		run(group, [
			{ ...NO_PLATE, borderRadius: a.radius },
			{ ...PLATE, borderRadius: '22px', offset: 0.28 },
			{ ...PLATE, borderRadius: '22px', offset: 0.6 },
			{ ...NO_PLATE, borderRadius: b.radius },
		], { delay, easing: 'linear' });
		if (p.born) run(group, [{ opacity: 0 }, { opacity: 1 }], { delay: delay + DURATION * 0.12, duration: DURATION * 0.15 });
		if (p.dies) run(group, [{ opacity: 1 }, { opacity: 0 }], { delay: delay + DURATION * 0.62, duration: DURATION * 0.22 });
		// los contenidos se cruzan a mitad de camino: la placa nunca se queda vacía
		run(`old(piece-${n})`, [{ opacity: 1 }, { opacity: 0 }], { delay: delay + DURATION * 0.12, duration: DURATION * 0.4, easing: 'ease-in-out' });
		run(`new(piece-${n})`, [{ opacity: 0 }, { opacity: 1 }], { delay: delay + DURATION * 0.4, duration: DURATION * 0.42, easing: 'ease-in-out' });
	});
}

function shrink(b: Box | null): Box | null {
	return b && { ...b, x: b.x + b.w * 0.1, y: b.y + b.h * 0.1, w: b.w * 0.8, h: b.h * 0.8 };
}
