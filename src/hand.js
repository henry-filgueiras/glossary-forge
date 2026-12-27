// How long does it take a person to draw a letter?
// Lines and curves use a measured model: Cao and Zhai, "Modeling human performance of pen stroke gestures",
// CHI 2007 (times in ms, lengths in mm). In it, corners cost almost nothing by themselves; short strokes are
// slow for their length, so many small pieces cost more than one long sweep.
// Lifting the pen was not part of that study. LIFT, AIR and DOT are guesses, and so is the letter height.
export const TALL = 8; // letter height in mm: comfortable handwriting for an unfamiliar script
const LIFT = 100, AIR = .6, DOT = 80, MM = TALL / 3; // the grid is three steps tall
export const line = mm => 68.8 * mm ** .469;
export const arc = (r, angle) => angle * r ** (1 - .586) / .0153;
const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) * MM;
export function stroke(s, k = 1) {
  if (s.dot) return DOT;
  const c = gap(s.a, s.b) * k; if (!s.bend) return line(c);
  const h = Math.abs(s.bend) * c / 2, r = (c * c / 4 + h * h) / (2 * h); // the bend as a circular arc
  return arc(r, 2 * Math.asin(Math.min(1, c / (2 * r))));
}
const flip = s => s.dot ? s : { ...s, a: s.b, b: s.a, bend: -s.bend || 0 };
const ends = s => s.dot ? [s.dot, s.dot] : [s.a, s.b];
// The quickest order and direction in which to draw the strokes. Returns { ms, lifts, steps: [{ stroke, at, ms }] }.
function near(strokes, k) { // for letters of ten strokes or more: from every start, always take the nearest next stroke
  let best = null; const reach = (p, q) => gap(ends(p)[1], ends(q)[0]) * k;
  for (const first of strokes.flatMap(s => [s, flip(s)])) {
    const left = strokes.filter(s => s !== first && !(first.a && s.a === first.b && s.b === first.a) && !(first.dot && s === first)), seq = [first];
    while (left.length) { let w = Infinity, pick, i0; left.forEach((s, i) => { for (const q of [s, flip(s)]) { const v = reach(seq.at(-1), q); if (v < w) { w = v; pick = q; i0 = i; } } }); left.splice(i0, 1); seq.push(pick); }
    let ms = 0, lifts = 0; const steps = seq.map((s, i) => { if (i) { const d = reach(seq[i - 1], s); if (d > .01 || s.dot || seq[i - 1].dot) { lifts++; ms += LIFT + (d > .01 ? AIR * line(d) : 0); } } const x = { stroke: s, at: ms, ms: stroke(s, k) }; ms += x.ms; return x; });
    if (!best || ms < best.ms) best = { ms, lifts, steps };
  }
  return best;
}
export function route(strokes, k = 1) {
  const n = strokes.length; if (!n) return { ms: 0, lifts: 0, steps: [] };
  if (n > 9) return near(strokes, k);
  const both = strokes.map(s => [s, flip(s)]), cost = strokes.map(s => stroke(s, k)), size = 1 << n, best = new Float64Array(size * n * 2).fill(Infinity), from = new Int32Array(size * n * 2).fill(-1);
  const hop = (p, q) => {
    const d = gap(ends(p)[1], ends(q)[0]) * k; if (d > .01) return LIFT + AIR * line(d); if (p.dot || q.dot) return LIFT;
    if (!p.bend && !q.bend) { const u = [p.b[0] - p.a[0], p.b[1] - p.a[1]], v = [q.b[0] - q.a[0], q.b[1] - q.a[1]]; if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-9 && u[0] * v[0] + u[1] * v[1] > 0) { const A = gap(p.a, p.b) * k, B = gap(q.a, q.b) * k; return line(A + B) - line(A) - line(B); } } // carries straight on: one line, not two
    return 0;
  };
  const H = both.map((p, i) => p.map(x => both.map((q, j) => q.map(y => i === j ? 0 : hop(x, y)))));
  for (let i = 0; i < n; i++) for (let d = 0; d < 2; d++) best[((1 << i) * n + i) * 2 + d] = cost[i];
  for (let m = 1; m < size; m++) for (let i = 0; i < n; i++) if (m >> i & 1) for (let d = 0; d < 2; d++) {
    const at = (m * n + i) * 2 + d, v = best[at]; if (v === Infinity) continue;
    for (let j = 0; j < n; j++) if (!(m >> j & 1)) for (let e = 0; e < 2; e++) { const to = ((m | 1 << j) * n + j) * 2 + e, w = v + H[i][d][j][e] + cost[j]; if (w < best[to] - 1e-9) { best[to] = w; from[to] = at; } }
  }
  let at = -1; for (let q = (size - 1) * n * 2; q < size * n * 2; q++) if (at < 0 || best[q] < best[at]) at = q;
  const ms = best[at], steps = []; for (let q = at; q >= 0; q = from[q]) { const i = (q >> 1) % n; steps.unshift({ stroke: both[i][q & 1], at: best[q] - cost[i], ms: cost[i] }); }
  return { ms, lifts: steps.slice(1).filter((s, i) => gap(ends(steps[i].stroke)[1], ends(s.stroke)[0]) > .01 || s.stroke.dot || steps[i].stroke.dot).length, steps };
}
export const MARK = .46; // vowel marks are drawn at this share of full size, as in script.js
export const timeOf = gl => gl.route ||= route(gl.strokes, gl.kind === 'mark' ? MARK : 1);
// Seconds for each letter, quickest first, and their average. Digits and holders are left out.
export function pace(S) {
  const all = [...S.glyphs.values()].filter(q => q.sound && q.kind !== 'mark').map(q => ({ id: q.id, s: timeOf(q).ms / 1000 })).sort((a, b) => a.s - b.s);
  return { mean: all.reduce((t, q) => t + q.s, 0) / all.length, letters: all };
}
// Seconds to write a line of words, moving the pen between letters included.
export function lineTime(S, cells) {
  let ms = 0; const one = id => { if (S.glyphs.has(id)) ms += timeOf(S.glyphs.get(id)).ms + LIFT + AIR * line(4); };
  for (const w of cells) for (const c of w) for (const id of c.on ? [...c.on, c.v, ...c.co] : [c.base, ...c.marks]) one(id);
  return ms / 1000;
}
