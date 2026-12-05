// Port vanilla del modo "roll" de CountUp (motion/react) para números enteros >= 0.
// Cada dígito es una tira vertical que gira hasta su valor, con stagger por columna,
// motion blur vertical (SVG) según la velocidad y entrada/salida de columnas con fundido de ancho.

const CELL = 1.2;
const STAGGER = 0.07;
const SLOT_STYLE = `display:inline-block;height:${CELL}em;line-height:${CELL}em;`;
const SR_ONLY =
	'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (e0: number, e1: number, v: number) => {
	const t = clamp01((v - e0) / (e1 - e0));
	return t * t * (3 - 2 * t);
};
const mod10 = (v: number) => ((v % 10) + 10) % 10;

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
	const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
	const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
	const x = (t: number) => ((ax * t + bx) * t + cx) * t;
	const y = (t: number) => ((ay * t + by) * t + cy) * t;
	return (p: number) => {
		if (p <= 0) return 0;
		if (p >= 1) return 1;
		let lo = 0, hi = 1, t = p;
		for (let i = 0; i < 24; i++) {
			t = (lo + hi) / 2;
			if (x(t) < p) lo = t;
			else hi = t;
		}
		return y(t);
	};
}

const easeOut = cubicBezier(0.33, 1, 0.68, 1);

type Column = { slot: number; index: number; place: number; from: number; to: number; enter: boolean; leave: boolean; delta: number };
type Mark = { char: string; follow?: number };
type Slot = Column | Mark;
const isMark = (s: Slot): s is Mark => 'char' in s;

function buildRoll(a: number, b: number, separator: string) {
	const ia = String(Math.round(Math.abs(a)));
	const ib = String(Math.round(Math.abs(b)));
	const length = Math.max(ia.length, ib.length);
	const slots: Slot[] = [];
	const columns: Column[] = [];
	const digitAt = (s: string, place: number) => {
		const i = s.length - 1 - place;
		return i >= 0 ? Number(s[i]) : null;
	};
	for (let place = length - 1; place >= 0; place--) {
		const start = digitAt(ia, place);
		const end = digitAt(ib, place);
		const column: Column = {
			slot: slots.length,
			index: columns.length,
			place,
			from: start ?? 0,
			to: end ?? 0,
			enter: start === null,
			leave: end === null,
			delta: 0,
		};
		slots.push(column);
		columns.push(column);
		if (separator && place > 0 && place % 3 === 0) slots.push({ char: separator, follow: column.index });
	}
	const up = b >= a;
	columns.forEach((column, index) => {
		const rank = columns.length - 1 - index;
		const base = up ? mod10(column.to - column.from) : -mod10(column.from - column.to);
		const turns = Math.min(Math.floor(Math.abs(b - a) / 10 ** (column.place + 1)), Math.max(0, 3 - rank));
		column.delta = base + (up ? 10 : -10) * turns;
	});
	return { slots, columns };
}

let uidCounter = 0;

export function createRoll(
	host: HTMLElement,
	{ initial = 0, separator = '.', suffix = '', format = (v: number) => String(v) }: {
		initial?: number;
		separator?: string;
		suffix?: string;
		format?: (v: number) => string;
	} = {},
) {
	const uid = `roll${++uidCounter}`;
	const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	host.style.fontVariantNumeric = 'tabular-nums';
	host.textContent = '';

	const visual = document.createElement('span');
	visual.setAttribute('aria-hidden', 'true');
	visual.style.cssText = 'display:inline-flex;white-space:pre;user-select:none;';
	const sr = document.createElement('span');
	sr.style.cssText = SR_ONLY;
	sr.setAttribute('aria-live', 'polite');
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('aria-hidden', 'true');
	svg.setAttribute('width', '0');
	svg.setAttribute('height', '0');
	svg.style.position = 'absolute';
	const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
	svg.append(defs);
	host.append(visual, sr, svg);

	let value = initial;
	let raf = 0;

	function draw(a: number, b: number) {
		const model = buildRoll(a, b, separator);
		const slotNodes: HTMLElement[] = [];
		const blurNodes: SVGFEGaussianBlurElement[] = [];
		visual.textContent = '';
		defs.textContent = '';

		model.slots.forEach((slot) => {
			const box = document.createElement('span');
			if (isMark(slot)) {
				const hidden = slot.follow !== undefined && model.columns[slot.follow].enter;
				box.style.cssText = SLOT_STYLE + 'overflow:hidden;' + (hidden ? 'width:0;opacity:0;' : '');
				box.textContent = slot.char;
			} else {
				box.style.cssText = SLOT_STYLE + 'position:relative;overflow:hidden;' + (slot.enter ? 'width:0;opacity:0;' : '');
				const strip = document.createElement('span');
				strip.style.cssText = `display:flex;flex-direction:column;transform:translateY(${-CELL}em);`;
				for (const offset of [-1, 0, 1, 2]) {
					const cell = document.createElement('span');
					cell.style.height = `${CELL}em`;
					cell.textContent = String(mod10(slot.from + offset));
					strip.append(cell);
				}
				box.append(strip);
			}
			slotNodes.push(box);
			visual.append(box);
		});
		if (suffix) {
			const s = document.createElement('span');
			s.style.cssText = SLOT_STYLE;
			s.textContent = suffix;
			visual.append(s);
		}

		model.columns.forEach((column) => {
			const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
			filter.id = `${uid}-${column.index}`;
			filter.setAttribute('x', '-20%');
			filter.setAttribute('y', '-50%');
			filter.setAttribute('width', '140%');
			filter.setAttribute('height', '200%');
			filter.setAttribute('color-interpolation-filters', 'sRGB');
			const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
			blur.setAttribute('stdDeviation', '0 0');
			filter.append(blur);
			defs.append(filter);
			blurNodes.push(blur);
		});

		return { model, slotNodes, blurNodes };
	}

	function set(target: number, duration = 0.8) {
		target = Math.round(target);
		cancelAnimationFrame(raf);
		sr.textContent = format(target);
		const from = Math.round(value);

		const { model, slotNodes, blurNodes } = draw(from, target);
		if (from === target || duration <= 0 || reduced?.matches) {
			draw(target, target);
			value = target;
			return;
		}

		const total = duration;
		const fontSize = parseFloat(getComputedStyle(host).fontSize) || 16;
		const cellPx = CELL * fontSize;
		const n = model.columns.length;
		const stagger = n > 1 ? Math.min(STAGGER, (total * 0.4) / (n - 1)) : 0;
		const span = Math.max(0.001, total - stagger * (n - 1));

		const columns = model.columns.map((column) => {
			const box = slotNodes[column.slot];
			const strip = box.firstChild as HTMLElement;
			return {
				...column,
				box,
				strip,
				blur: blurNodes[column.index],
				cells: Array.from(strip.childNodes, (node) => node.firstChild as Text),
				width: box.scrollWidth,
				base: Math.floor(column.from),
				sigma: 0,
				presence: column.enter ? 0 : 1,
			};
		});
		const marks = model.slots
			.map((slot, i) => ({ slot, node: slotNodes[i] }))
			.filter((m): m is { slot: Mark & { follow: number }; node: HTMLElement } => isMark(m.slot) && m.slot.follow !== undefined)
			.map((m) => ({ follow: m.slot.follow, node: m.node, width: m.node.scrollWidth }));

		const fade = (node: HTMLElement, width: number, presence: number, settled: boolean) => {
			node.style.width = settled ? '' : `${(presence * width).toFixed(2)}px`;
			node.style.opacity = settled ? '' : presence.toFixed(3);
		};

		const render = (t: number) => {
			columns.forEach((column, index) => {
				const u = clamp01((t - index * stagger) / span);
				const pos = column.from + column.delta * easeOut(u);
				const base = Math.floor(pos);
				if (base !== column.base) {
					column.base = base;
					column.cells.forEach((node, offset) => {
						node.nodeValue = String(mod10(base + offset - 1));
					});
				}
				column.strip.style.transform = `translateY(${(-(1 + pos - base) * CELL).toFixed(4)}em)`;

				const u0 = Math.max(0, u - 0.004);
				const u1 = Math.min(1, u + 0.004);
				const speed = u1 > u0 ? (Math.abs(column.delta) * Math.abs(easeOut(u1) - easeOut(u0))) / (u1 - u0) / span : 0;
				const sigma = u > 0 && u < 1 ? Math.min(cellPx * 0.05, (speed * cellPx) / 600) : 0;
				if (Math.abs(sigma - column.sigma) > 0.05 || (sigma === 0 && column.sigma !== 0)) {
					column.sigma = sigma;
					if (sigma > 0.2) {
						column.blur.setAttribute('stdDeviation', `0 ${sigma.toFixed(2)}`);
						column.strip.style.filter = `url(#${uid}-${index})`;
					} else {
						column.strip.style.filter = '';
					}
				}

				if (column.enter || column.leave) {
					column.presence = column.enter ? smooth(0, 0.45, u) : 1 - smooth(0.55, 1, u);
					fade(column.box, column.width, column.presence, column.enter && u >= 1);
				}
			});

			marks.forEach((mark) => {
				const column = columns[mark.follow];
				if (column.enter || column.leave) fade(mark.node, mark.width, column.presence, column.enter && column.presence >= 1);
			});

			value = from + (target - from) * easeOut(clamp01(t / total));
		};

		const start = performance.now();
		const tick = (now: number) => {
			const t = (now - start) / 1000;
			if (t >= total) {
				// Redibuja limpio: quita columnas que salieron y estilos intermedios.
				draw(target, target);
				value = target;
				return;
			}
			render(t);
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
	}

	draw(value, value);
	sr.textContent = format(value);

	return { set, get value() { return value; } };
}
