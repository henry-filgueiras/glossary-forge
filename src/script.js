// Letters are strokes on a 3 x 4 node grid. The medium decides which strokes are legal.
import { stream } from './genome.js';
import { route, MARK } from './hand.js';
import { usage, deal } from './usage.js';
import { layout, START } from './grow.js';
import { ring, chain, tower, spine } from './molecule.js';
const COLS = 3, ROWS = 4, U = .3; // grid step in em
export const EM_H = (ROWS - 1) * U;
export const MIN_DIST = .24;
// Blurred shapes cannot tell a closed ring from an open chain, so molecule letters measure closer than they look.
// Pairs at .19 were checked by eye and are plainly different; .18 is a judgement, not a measurement.
// The same floor for bare shapes, also set by eye: under these, two letters look like one letter moved or resized.
export const bareFor = p => p['script.style'] === 'molecule' ? .12 : .1;
export const floorFor = p => p['script.style'] === 'molecule' ? .18 : MIN_DIST;

export function legal(medium, dx, dy) {
  if (!dx && !dy) return false;
  if (medium === 'carved') return dy !== 0;
  if (medium === 'woven') return !dx || !dy || Math.abs(dx) === Math.abs(dy);
  return true;
}
export const illegalStrokes = (medium, strokes) => strokes.filter(s => !s.dot && (!legal(medium, s.b[0] - s.a[0], s.b[1] - s.a[1]) || (s.bend && (medium === 'carved' || medium === 'woven'))));

function moves(medium) {
  const out = [];
  for (let dx = -2; dx <= 2; dx++) for (let dy = -3; dy <= 3; dy++) if (legal(medium, dx, dy)) out.push([dx, dy]);
  return out;
}
const inside = ([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function overlaps(s, t) {
  if (s.dot || t.dot) return false;
  if ((same(s.a, t.a) && same(s.b, t.b)) || (same(s.a, t.b) && same(s.b, t.a))) return (s.bend || 0) === (t.bend || 0) || !s.bend === !t.bend;
  if (s.bend || t.bend) return false;
  const d = [s.b[0] - s.a[0], s.b[1] - s.a[1]], c = q => d[0] * (q[1] - s.a[1]) - d[1] * (q[0] - s.a[0]);
  if (c(t.a) || c(t.b)) return false;
  const L = d[0] ** 2 + d[1] ** 2, u = q => (d[0] * (q[0] - s.a[0]) + d[1] * (q[1] - s.a[1])) / L;
  const [lo, hi] = [u(t.a), u(t.b)].sort((a, b) => a - b);
  return Math.min(1, hi) - Math.max(0, lo) > 1e-6;
}
export function sample(s, n = 8) {
  if (s.dot) return [s.dot];
  const [a, b] = [s.a, s.b], out = [];
  if (!s.bend) { for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return out; }
  const c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * s.bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * s.bend];
  for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; out.push([m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]]); }
  return out;
}
// How much of any one stroke is spent beside ink that is already there: 0 to 1, for a stroke width in em.
// A crossing or a corner is fine. Running alongside another stroke, closer than a sliver of daylight, is not: it makes
// a clot to look at, and a line you have to retread with care to write. Two strokes that only meet end to end don't count.
export const TREAD = .45; // set by eye: above it letters look clotted, below it they look meant
const fine = s => sample(s, Math.max(6, Math.ceil(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) * 12)));
export function tread(strokes, weight, enough = Infinity) { // stops early once past `enough`
  const near = (weight / U * 1.35) ** 2, L = strokes.filter(s => !s.dot && !s.small).map(fine); let worst = 0;
  for (const P of L) {
    let beside = 0, all = 0;
    for (let i = 1; i < P.length; i++) {
      const [px, py] = P[i - 1], ux = P[i][0] - px, uy = P[i][1] - py, x = px + ux / 2, y = py + uy / 2, l = Math.sqrt(ux * ux + uy * uy); let hit = false; all += l;
      for (const Q of L) if (Q !== P && !hit) {
        let bd = Infinity, bj = 0, bt = 0;
        for (let j = 1; j < Q.length; j++) {
          const a = Q[j - 1], b = Q[j], vx = b[0] - a[0], vy = b[1] - a[1], ex = x - a[0], ey = y - a[1], t = (ex * vx + ey * vy) / (vx * vx + vy * vy), u = t < 0 ? 0 : t > 1 ? 1 : t, dx = ex - u * vx, dy = ey - u * vy, d = dx * dx + dy * dy;
          if (d < bd) { bd = d; bj = j; bt = t; }
        }
        if (bd < near && !(bj === 1 && bt < 0) && !(bj === Q.length - 1 && bt > 1)) { const vx = Q[bj][0] - Q[bj - 1][0], vy = Q[bj][1] - Q[bj - 1][1]; hit = Math.abs(ux * vx + uy * vy) > .766 * l * Math.sqrt(vx * vx + vy * vy); } // within 40 degrees counts as alongside
      }
      if (hit) beside += l;
    }
    worst = Math.max(worst, beside / all); if (worst > enough) return worst;
  }
  return worst;
}
// Does a loose end, with its ball or serif, bump into a stroke it doesn't belong to?
export function bumps(strokes, p) {
  const L = strokes.filter(s => !s.dot && !s.small), w = p['script.weight'] / U, cap = { plain: .5, dot: .95, serif: 1.1 }[p['script.terminal']], near = w * (cap + .5 + .25);
  return L.some(s => [s.a, s.b].some(e => !L.some(t => t !== s && (same(t.a, e) || same(t.b, e))) && L.some(t => t !== s && fine(t).some(q => Math.hypot(q[0] - e[0], q[1] - e[1]) < near))));
}
// Every area the strokes enclose, found from their bare centre lines, and how much daylight is left in each once it is
// inked. A hole that has filled in completely still shows up here, with nothing left. Areas are in grid steps squared.
const ROOM = .35; // set by eye: the least daylight an enclosed area may have, or 3.5 stroke widths squared if that is more
const Q = 16, FX = 1.2, FY = 1, FW = Math.ceil((2 + FX * 2) * Q), FH = Math.ceil((3 + FY * 2) * Q); // sixteenths of a grid step
const inked = new Uint8Array(FW * FH), pile = new Int32Array(FW * FH);
export function counters(strokes, p) {
  const L = strokes.filter(s => !s.dot && !s.small), wall = new Uint8Array(FW * FH), ink = inked.fill(0), r = p['script.weight'] / U / 2, out = [];
  const blot = (x, y, r) => { const X = (x + FX) * Q, Y = (y + FY) * Q, R = r * Q; for (let j = Math.max(0, Math.ceil(Y - R - .5)); j < Math.min(FH, Y + R); j++) for (let i = Math.max(0, Math.ceil(X - R - .5)); i < Math.min(FW, X + R); i++) if ((i + .5 - X) ** 2 + (j + .5 - Y) ** 2 <= R * R) ink[j * FW + i] = 1; };
  for (const s of strokes) if (s.dot) blot(...s.dot, r * 1.7);
  for (const s of L) {
    const P = sample(s, Math.ceil(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) * 26));
    P.forEach(([x, y], i) => { wall[Math.floor((y + FY) * Q) * FW + Math.floor((x + FX) * Q)] = 1; if (i % 3 === 0) blot(x, y, r); });
    if (p['script.terminal'] !== 'plain') for (const e of [s.a, s.b]) if (!L.some(t => t !== s && (same(t.a, e) || same(t.b, e)))) blot(...e, r * (p['script.terminal'] === 'dot' ? 1.9 : 1.5));
  }
  const seen = wall; for (let i = 0; i < FW; i++) seen[i] = seen[(FH - 1) * FW + i] = 1; for (let i = 0; i < FH; i++) seen[i * FW] = seen[i * FW + FW - 1] = 1; // a rim, so the flood needs no edge checks
  for (let k = 0, first = true; k < seen.length; k++) if (!seen[k]) {
    let n = 1, open = 0; pile[0] = k; seen[k] = 1;
    for (let h = 0; h < n; h++) {
      const c = pile[h]; if (!ink[c]) open++;
      if (!seen[c - 1]) { seen[c - 1] = 1; pile[n++] = c - 1; } if (!seen[c + 1]) { seen[c + 1] = 1; pile[n++] = c + 1; }
      if (!seen[c - FW]) { seen[c - FW] = 1; pile[n++] = c - FW; } if (!seen[c + FW]) { seen[c + FW] = 1; pile[n++] = c + FW; }
    }
    if (!first && n > 8) out.push({ area: n / Q / Q, open: open / Q / Q }); first = false; // the first region is the outside; specks of a few cells are only corners
  }
  return out;
}
export const roomy = p => Math.max(ROOM, 3.5 * (p['script.weight'] / U) ** 2);
export const pinch = (strokes, p) => Math.min(9, ...counters(strokes, p).map(c => c.open)) / roomy(p); // under 1: some enclosed area is too small to read
const extent = strokes => {
  const e = [9, 9, -9, -9];
  for (const s of strokes) for (const [x, y] of sample(s)) { e[0] = Math.min(e[0], x); e[1] = Math.min(e[1], y); e[2] = Math.max(e[2], x); e[3] = Math.max(e[3], y); }
  return e;
};
const bendOf = (r, curve) => r.chance(curve) ? r.pick([-.55, .55, -.35, .35]) : 0;

export function makeMotif(g, p) {
  const r = stream(g, 'motif'), M = moves(p['script.medium']);
  for (let t = 0; t < 200; t++) {
    let at = [r.int(COLS), r.int(ROWS)]; const strokes = [];
    for (let i = 0; i < 3; i++) {
      const [dx, dy] = r.pick(M), b = [at[0] + dx, at[1] + dy], s = { a: at, b, bend: bendOf(r, p['script.curve']) };
      if (!inside(b) || Math.abs(dx) + Math.abs(dy) > 3 || strokes.some(q => overlaps(q, s))) break;
      strokes.push(s); at = b;
    }
    const e = strokes.length && extent(strokes);
    if (strokes.length === 3 && e[2] - e[0] >= 1 && e[3] - e[1] >= 1 && e[0] > -.6 && e[2] < 2.6) return strokes;
  }
  return [{ a: [0, 3], b: [0, 1], bend: 0 }, { a: [0, 1], b: [1, 0], bend: 0 }, { a: [1, 0], b: [2, 1], bend: 0 }]; // legal in every medium
}
function walk(r, p, motif, n, start = []) {
  const M = moves(p['script.medium']), strokes = [...start];
  const vocab = motif.map(s => ({ d: [s.b[0] - s.a[0], s.b[1] - s.a[1]], bend: s.bend }));
  const nodes = strokes.filter(s => !s.dot).flatMap(s => [s.a, s.b]);
  let at = nodes.length ? r.pick(nodes) : [r.int(COLS), r.int(ROWS)];
  for (let t = 0; t < 60 && strokes.length < n + start.length; t++) {
    if (nodes.length && r.chance(.35)) at = r.pick(nodes);
    let d, bend;
    if (r.chance(p['script.motif'])) {
      const v = r.pick(vocab), fx = r.pick([1, -1]), fy = r.pick([1, -1]);
      d = [v.d[0] * fx, v.d[1] * fy]; bend = v.bend * fx * fy;
    } else { d = r.pick(M); bend = bendOf(r, p['script.curve']); }
    const b = [at[0] + d[0], at[1] + d[1]], s = { a: at, b, bend: bend || 0 };
    if (!inside(b) || strokes.some(q => overlaps(q, s))) continue;
    const e = extent([s]); if (e[0] < -.7 || e[2] > 2.7 || e[1] < -.5 || e[3] > 3.5) continue;
    strokes.push(s); nodes.push(at, b); at = b;
  }
  return strokes;
}
function letter(r, p, motif, n) {
  let best;
  for (let i = 0; i < 12; i++) {
    best = walk(r, p, motif, n);
    const e = extent(best); if (best.length && e[3] - e[1] >= 2 && e[2] - e[0] >= .8) return best;
  }
  return best;
}
// Voicing is always the same visible sign: a dot, or a nick where dots cannot be cut.
function voiceMark(strokes, medium) {
  const pts = strokes.flatMap(s => sample(s, 12)); let best, bd = -1;
  for (const x of [0, .5, 1, 1.5, 2]) for (const y of [.5, 1, 1.5, 2, 2.5]) {
    let d = Infinity; for (const q of pts) { d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); if (d <= bd) break; }
    if (d > bd + 1e-9) { bd = d; best = [x, y]; }
  }
  return medium === 'carved' ? { a: [best[0], best[1] - .3], b: [best[0], best[1] + .3], bend: 0, small: 1 } : { dot: best };
}
const RW = 14, RH = 18;
export function raster(strokes, w = RW, h = RH) {
  const g = new Float64Array(w * h);
  for (const s of strokes) {
    const L = s.dot ? 0 : Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), P = sample(s, Math.max(2, Math.ceil(L * 8))), k = s.dot ? 5 : 1;
    for (const [x, y] of P) {
      const u = (x + .8) / 3.6 * (w - 1), v = (y + .8) / 4.6 * (h - 1), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
      for (const [a, b, c] of [[0, 0, (1 - fu) * (1 - fv)], [1, 0, fu * (1 - fv)], [0, 1, (1 - fu) * fv], [1, 1, fu * fv]])
        if (i + a >= 0 && i + a < w && j + b >= 0 && j + b < h) g[(j + b) * w + i + a] += c * k;
    }
  }
  const o = new Float64Array(w * h); let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let q = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) q += Math.min(1.5, g[(y + b) * w + x + a]) * (a && b ? .25 : a || b ? .5 : 1);
    o[y * w + x] = q; n += q * q;
  }
  n = Math.sqrt(n) || 1; for (let i = 0; i < o.length; i++) o[i] /= n;
  return o;
}
// The same strokes with position and size taken away: centred, and scaled until the longer side fills the box.
// Writing slides every letter into place, and branching words put it anywhere, so neither can tell two letters apart.
export function bare(strokes) {
  const P = strokes.flatMap(s => s.dot ? [s.dot] : sample(s, s.bend ? 8 : 2)), xs = P.map(q => q[0]), ys = P.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = 3 / Math.max(x1 - x0, y1 - y0, .3), r = v => Math.round(v * 1e4) / 1e4, f = q => [r(1 + (q[0] - (x0 + x1) / 2) * k), r(1.5 + (q[1] - (y0 + y1) / 2) * k)];
  return raster(strokes.map(s => s.dot ? { ...s, dot: f(s.dot) } : { ...s, a: f(s.a), b: f(s.b) }), 22, 28);
}
export const dist = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += a[i] * b[i]; return 1 - d; };

export const itemName = (id, kind) => kind === 'carrier' ? 'carrier' : kind === 'digit' ? 'digit' + id.slice(1) : kind === 'mark' ? 'mark:' + id : id; // the X in reroll letters:X
// Eight ways to turn a shape on its centre, and two sizes, one exactly twice the other. Nothing in between: a shape seen
// at some third size or angle would look like a mistake, not a different letter.
export const TURNS = { upright: [1, 0, 0, 1], 'upside down': [1, 0, 0, -1], mirrored: [-1, 0, 0, 1], 'half turned': [-1, 0, 0, -1], 'turned right': [0, -1, 1, 0], 'turned left': [0, 1, -1, 0], 'tipped over': [0, 1, 1, 0], 'tipped back': [0, -1, -1, 0] };
export function turned(strokes, name, small = false) { // small letters stand on the same line as large ones. A joining bar runs clear of both: letters moved onto it lost their flat strokes in it
  const [a, b, c, d] = TURNS[name], k = small ? .5 : 1, y0 = small ? 2 : 1.5, r = v => Math.round(v * 1e6) / 1e6 || 0, f = ([x, y]) => [r(1 + (a * (x - 1) + b * (y - 1.5)) * k), r(y0 + (c * (x - 1) + d * (y - 1.5)) * k)], sign = a * d - b * c;
  return strokes.map(s => s.dot ? { ...s, dot: f(s.dot) } : { ...s, a: f(s.a), b: f(s.b), bend: s.bend * sign || 0 });
}
// A letter as a bare graph: which strokes meet at which ends, whatever their angles and lengths. Every V has one graph, and
// so has every trident. The answer lists each stroke by how many strokes meet at its two ends.
export function graph(strokes) {
  const L = strokes.filter(s => !s.dot && !s.small), k = q => q.map(v => v.toFixed(2)).join(), deg = {}; for (const s of L) for (const e of [s.a, s.b]) deg[k(e)] = (deg[k(e)] || 0) + 1;
  return L.map(s => [deg[k(s.a)], deg[k(s.b)]].sort().join('')).sort().join(' ');
}
const SAME_GRAPH = 3; // two unrelated letters with one graph must look this many times further apart than others. Set by eye
const middled = st => { const P = st.flatMap(s => [s.a, s.b]), mid = i => (Math.min(...P.map(q => q[i])) + Math.max(...P.map(q => q[i]))) / 2, x = mid(0) - 1, y = mid(1) - 1.5, f = q => [q[0] - x, q[1] - y]; return st.map(s => ({ ...s, a: f(s.a), b: f(s.b) })); };
const boxed = st => { const P = st.flatMap(s => [s.a, s.b]), w = i => Math.max(...P.map(q => q[i])) - Math.min(...P.map(q => q[i])); return w(0) <= 2 && w(1) <= 2 && w(0) + w(1) >= 3; }; // fits a square, so it can turn
export const TWIN = { b: 'p', d: 't', g: 'k', v: 'f', đ: 'þ', z: 's', ž: 'š', ğ: 'x', j: 'č' }; // said the same way, with and without the voice
// `steer` counts redraws made by the program itself, to dodge famous molecules. They are part of how a seed is born.
// Redraws a person asked for (g.salts) come last of all: only the letters they touched change, whatever order they came in.
export function makeScript(genome, p, inv, steer = {}) {
  const asked = Object.fromEntries(Object.entries(genome.salts).filter(([k]) => k.startsWith('letters:'))), born = { ...genome, salts: { ...Object.fromEntries(Object.entries(genome.salts).filter(([k]) => !k.startsWith('letters:'))), ...steer } }; let g = born, again = false;
  const mol = p['script.style'] === 'molecule', floor = floorFor(p), bareFloor = bareFor(p), medium = p['script.medium'], motif = mol ? spine(stream(g, 'motif')) : makeMotif(g, p), glyphs = new Map(), pool = [], markPool = [];
  // With a pace set, it decides how many strokes a letter gets. Around a quarter of a second each, pen lifts included.
  const aim = p['script.pace'] * 1000, want = aim ? Math.min(6, aim / (aim > 700 ? 235 : 270)) : p['script.strokes'], n = k => Math.max(1, Math.round(want + k));
  // Letters redrawn to dodge a molecule are placed last, so they work around the others and not the reverse.
  const queue = [], redrawn = q => steer['letters:' + itemName(q[0], q[1])] ? 1 : 0;
  const add = (...a) => queue.push(a);
  // Two letters must differ where they stand and also as bare shapes. The second distance is put on the first one's scale.
  // With families, two letters of one family may be the same shape at the two sizes, and no unrelated letter may be any
  // turn of another: a trident is one family's trident, whichever way it faces.
  const fam = p['script.pairs'] === 'families' && !mol, turnsOf = q => q.turns ||= Object.keys(TURNS).map(t => bare(turned(q.st, t)));
  const twinly = (P, q) => fam && P.some(o => !o.digit && !(o.fam && o.fam === q.fam) && (o.graph ||= graph(o.st)) === (q.graph ||= graph(q.st)) && turnsOf(o).some(t => dist(t, q.ba) < bareFloor * SAME_GRAPH));
  const apart = (a, b) => {
    const ra = dist(a.ra, b.ra), kin = a.fam && a.fam === b.fam; if (kin && a.small !== b.small) return ra;
    const d = Math.min(ra, dist(a.ba, b.ba) * floor / bareFloor); if (!fam || kin || a.digit || b.digit || d < floor) return d;
    return Math.min(d, ...turnsOf(a).map(t => dist(t, b.ba) * floor / bareFloor));
  };
  // Alike: a voiced consonant is its partner plus the voicing mark, always. Then every shape, with or without a mark, must
  // differ from every other shape, so that any letter can take any shape later. A pair itself differs by its mark alone.
  const alike = p['script.pairs'] !== 'loose' && !mol, look = st => ({ st, ra: raster(st), ba: bare(st) }), voice = st => [...st, voiceMark(st, medium)];
  const partner = {}; if (alike) for (const c of inv.consonants) if (c.voiced) { const u = inv.consonants.find(x => x.id === TWIN[c.id]); if (u) partner[c.id] = u.id; }
  const markFits = st => { const m = voiceMark(st, medium), at = m.dot || [m.a[0], (m.a[1] + m.b[1]) / 2], w = p['script.weight'] / U; return st.every(s => fine(s).every(q => Math.hypot(q[0] - at[0], q[1] - at[1]) >= w * 1.35 + .2)) && (p['script.terminal'] === 'plain' || st.every(s => [s.a, s.b].every(e => Math.hypot(e[0] - at[0], e[1] - at[1]) >= w * 1.8 + .3))); }; // clear of lines, and of balls and serifs
  const gapTo = (P, q, digit) => { // 1 is nothing alike
    q.digit = digit;
    const all = P.flatMap(o => o.twin ? [o, o.twin] : [o]), nearest = (x, d) => { for (const o of all) { d = Math.min(d, apart(o, x)); if (fam && d < floor) return d; } return d; }; let d = nearest(q, 1);
    if (alike && !digit && P !== markPool && d >= floor) { q.twin = { ...look(voice(q.st)), fam: q.fam, small: q.small }; d = nearest(q.twin, d); } return d; };
  // Clear strokes are wanted, but telling letters apart matters more, so the limits give way if nothing else is left.
  const clear = (st, t, twin = false) => { if (mol) return true; if (twin && t < 400 && !markFits(st)) return false; const slack = Math.max(0, aim ? (t - 120) / 40 : (t - 200) / 100); const most = TREAD + slack * .2; return (slack > 1 || !bumps(st, p)) && tread(st, p['script.weight'], most) <= most && pinch(st, p) >= 1 - slack * .5; };
  const find = (make, P, kind) => {
    const digit = kind === 'digit', twin = alike && !digit && P !== markPool; let best, bd = -1, tries = 0, clots = 0;
    if (aim && P !== markPool) { // clear enough comes first, then as close to the pace as can be found
      let off = Infinity;
      for (; tries < 260 && off > .08 + tries * .002; tries++) {
        const st = make(tries, tries - clots); if (!st.length || !mol && st.length > 9) continue; if (!clear(st, tries, twin && tries < 180)) { clots++; continue; }
        const q = look(st), d = gapTo(P, q, digit);
        if (d < floor) { if (off === Infinity && d > bd) { bd = d; best = q; } continue; }
        const o = Math.abs(route(st).ms / aim - 1); if (o < off) { off = o; bd = d; best = q; }
      }
    } else for (; tries < (alike ? 2400 : 600); tries++) {
      const st = make(tries, tries - clots); if (!st.length) continue; if (!clear(st, tries, twin)) { clots++; continue; }
      const q = look(st), d = gapTo(P, q, digit);
      if (fam && !digit && P !== markPool && tries < 400 && d >= floor && twinly(P, q)) continue;
      if (d > bd) { bd = d; best = q; }
      if (d >= floor) break;
    }
    return { ...best, gap: bd, tries: Math.max(0, tries - clots) };
  };
  const place = (id, kind, make, extra = {}, P = pool) => {
    if (glyphs.has(id)) return; // a family already gave it a shape
    const { st, ra, ba, twin, digit, tries } = find(make, P, kind);
    P.push({ id, st, ra, ba, twin, digit }); glyphs.set(id, { id, kind, strokes: st, tries, ...extra });
  };
  const extra = t => Math.max(0, Math.round((aim ? aim / 330 - 1.2 : p['script.strokes'] - 2)) + (t > 6 ? t % 4 - 1 : 0));
  // More strokes are for letters that keep coming out too alike (close). A muddy try earns another draw, never more ink.
  const free = (id, k) => (t, close = t) => mol ? tower(keyed(g, 'letters', id, t), { loose: t }) : letter(keyed(g, 'letters', id, t), close > 12 ? { ...p, 'script.motif': p['script.motif'] * Math.max(0, 1 - (close - 12) / 20) } : p, motif, aim ? Math.max(1, n(k) + (close < 6 ? 0 : close % 3 - 1) + (close > 60 ? close % 2 : 0) + (close > 140 ? close % 3 : 0)) : n(k) + (close > 30) + (close > 90)); // motif yields when it crowds letters together
  // Related sounds share a skeleton (place) and an added stroke (manner), as often as coherence says.
  const skel = {}, skeleton = pl => { for (let t = 0; !skel[pl]; t++) { const st = letter(keyed(g, 'skeletons', pl, t), p, motif, n(-1)); if (clear(st, t * 8)) skel[pl] = st; } return skel[pl]; };
  for (const c of inv.consonants) {
    const derived = keyed(g, 'letters', 'mode:' + c.id, 0).chance(p['script.coherence']);
    if (partner[c.id]) continue; // drawn as its partner, plus the mark
    add(c.id, 'consonant', (t, close = t) => { // close: how many tries were too like another letter, not merely muddy
      // the ring comes from where the sound is made, its first side group from how; voiced sounds carry double bonds
      if (mol) return ring(t || !derived || g.salts['letters:' + c.id] ? keyed(g, 'letters', c.id, t) : keyed(g, 'skeletons', 'manner:' + c.manner, 0), { place: c.place, voiced: c.voiced, sides: extra(t), loose: t });
      if (fam || !derived || close > 15 || t > 60) return free(c.id, 0)(t, close);
      const base = skeleton(c.place), r = again ? keyed(g, 'letters', c.id, t) : keyed(g, 'skeletons', 'manner:' + c.manner, t); // a redrawn letter stays in its family
      const st = c.manner === 'stop' && !t && !again ? [...base] : walk(r, p, motif, 1 + (close > 8 ? 1 : 0), base);
      return c.voiced && !alike ? voice(st) : st;
    }, { derived, sound: c });
  }
  const marks = p['script.type'] === 'abugida' || p['script.type'] === 'abjad';
  const inherent = p['script.type'] === 'abugida' ? 'a' : null;
  const mark = (id, extra) => add(id, 'mark', t => {
    const r = keyed(g, 'letters', 'mark:' + id, t), k = 1 + r.int(t > 12 ? 3 : 2), out = [], M = moves(medium).filter(m => Math.abs(m[0]) <= 2 && Math.abs(m[1]) <= 2);
    if (medium !== 'carved' && r.chance(.3)) out.push({ dot: [r.pick([.5, 1.5]), 1.5] });
    let at = [r.int(3), 1 + r.int(2)];
    for (let i = 0; i < 20 && out.length < k; i++) { const d = r.pick(M), b = [at[0] + d[0], at[1] + d[1]]; const s = { a: at, b, bend: bendOf(r, p['script.curve']) }; if (b[0] >= 0 && b[0] < 3 && b[1] >= 0 && b[1] <= 2 && !out.some(q => overlaps(q, s))) { out.push(s); at = b; } }
    return out;
  }, extra, markPool);
  for (const v of inv.vowels) {
    if (mol) add(v.id, 'vowel', t => chain(keyed(g, 'letters', v.id, t), { sides: Math.min(3, (v.id !== 'a' && 1) + (t > 6 ? t % 3 : 0)), loose: t }), { sound: v });
    else if (!marks) add(v.id, 'vowel', free(v.id, p['script.type'] === 'block' ? -1 : -.5), { sound: v });
    else if (v.id !== inherent) mark(v.id, { sound: v, below: keyed(g, 'letters', 'pos:' + v.id, 0).chance(.3) });
  }
  if (marks || p['script.type'] === 'block') add('∅', 'carrier', free('carrier', -1));
  if (inherent) mark('×', { below: true });
  for (let i = 0; i < p['grammar.base']; i++) add('#' + i, 'digit', free('digit' + i, -.75));
  // Families: one shape for each place in the mouth, turned to show how the sound is made. Stops stand upright; which turn
  // means what is the culture's choice, but it means the same in every family. Where a turn is not clear, a letter takes
  // another turn or the small size, and where none is, it breaks away and gets a shape of its own.
  const families = [], thrift = p['script.thrift'], pairOf = Object.fromEntries(Object.entries(partner).map(([v, u]) => [u, v])), use = thrift ? usage({ type: p['script.type'], inherent }, inv) : new Map(), work = id => (use.get(id) || 0) + (use.get(pairOf[id]) || 0);
  if (fam) {
    const r = stream(g, 'turns'), all = Object.keys(TURNS), plain = all.slice(1, 6).map(t => [r.f(), t]).sort((a, b) => a[0] - b[0]).map(q => [q[1], false]);
    const means = { stop: ['upright', false], nasal: plain[0], hiss: plain[1], liquid: plain[2], burst: plain[3], trill: plain[4], glide: ['upright', true], catch: ['tipped over', false], side: ['tipped back', false] };
    const heads = inv.consonants.filter(c => !partner[c.id]), places = [...new Set(heads.map(c => c.place))].map(pl => [pl, heads.filter(c => c.place === pl)]).filter(q => q[1].length > 1), need = [...new Set(places.flatMap(q => q[1].map(c => c.manner)))];
    const legalTurn = st => !illegalStrokes(medium, st).length && markFits(st), ok = st => legalTurn(st) && !bumps(st, p) && tread(st, p['script.weight'], TREAD) <= TREAD && pinch(st, p) >= 1;
    places.forEach(([pl, own]) => { // the shape that survives the most turns, and does not share its graph with another family
      const mine = new Set(own.map(c => c.manner)), worth = m => thrift || mine.has(m) ? 1 : .4, want = [...need].sort((a, b) => worth(b) - worth(a)), full = want.reduce((a, m) => a + worth(m), 0), rest = families.map(f => f.q); let best, bs = -9; // spare turns are worth something too: they give a letter somewhere to go. With thrift, families may trade shapes, so each must suit them all
      for (let t = 0; t < 320 && bs < full - .01; t++) {
        const st = letter(keyed(g, 'skeletons', 'family:' + pl, t), p, motif, Math.max(2, n(t % 4 - 1))); if (!st.length || !boxed(st)) continue; const mid = middled(st); if (!ok(mid)) continue;
        const cost = rest.some(o => (o.graph ||= graph(o.st)) === graph(mid)) ? 1.5 : 0; if (full - cost <= bs) continue;
        const q = Object.assign(look(mid), { fam: pl, small: false }); if (gapTo(rest, q) < floor || cost && twinly(rest, q)) continue;
        const set = []; let got = 0, left = full; for (const m of want) { if (got + left - cost <= bs) break; left -= worth(m); const s = turned(mid, ...means[m]); if (!(means[m][1] ? ok : legalTurn)(s)) continue; const v = Object.assign(look(s), { fam: pl, small: means[m][1] }); if (gapTo(set, v) >= floor) { set.push(v); got += worth(m); } } // turning changes neither clots nor holes, so only small copies need the full check
        if (got - cost > bs) { bs = got - cost; best = q; }
      }
      if (best) families.push({ place: pl, q: best, members: [], own: [], means });
    });
    const live = families.map(f => places.find(q => q[0] === f.place)), to = deal(live.length, families.map(f => route(f.q.st).ms), live.map(q => q[1].reduce((t, c) => t + work(c.id), 0)), thrift), Q = families.map(f => f.q);
    families.forEach((f, i) => { f.q = Q[to[i]]; }); const taken = families.map(f => ({ ...f.q, fam: f.place, twin: undefined })); // unrelated letters keep clear of every family's shape
    families.forEach((f, i) => {
      const left = [], others = () => [...pool, ...taken.filter((_, j) => j !== i)];
      const take = (c, [t, small], usual) => { const st = turned(f.q.st, t, small); if (!ok(st)) return false; const q = Object.assign(look(st), { fam: f.place, small }); if (gapTo(others(), q) < floor) return false; pool.push({ id: c.id, ...q }); glyphs.set(c.id, { id: c.id, kind: 'consonant', strokes: st, tries: 0, derived: true, sound: c }); f.members.push({ id: c.id, turn: t, small, usual }); return true; };
      const used = new Set(); for (const c of live[i][1]) { if (used.has(c.manner) || !take(c, means[c.manner], true)) left.push(c); used.add(c.manner); }
      for (const c of left) { const m = means[c.manner]; if (![[m[0], !m[1]], ...all.map(t => [t, false]), ...all.map(t => [t, true])].some(x => take(c, x, false))) f.own.push(c.id); }
    });
  }
  for (const q of [...queue].sort((a, b) => redrawn(a) - redrawn(b))) place(...q);
  // With thrift, letters trade shapes, so clarity, distinctness and the look of a page stay exactly as they were.
  // A pair kept alike queues as one letter, with the work of both. Otherwise the price is that related sounds stop looking
  // alike, and letters with the voicing sign trade only with each other, so it stays true.
  // In molecules a ring shows how its consonant is said, so only vowels trade.
  // Families have already queued as whole families by now, so only the letters outside them trade here.
  if (thrift) {
    const signed = q => q.strokes.some(s => s.dot || s.small);
    for (const [P, ok] of [[pool, q => mol ? q.kind === 'vowel' : q.kind !== 'digit' && !signed(q)], [pool, q => !mol && q.kind === 'consonant' && signed(q)], [markPool, () => true]]) {
      const A = P.filter(e => !e.fam && ok(glyphs.get(e.id))), was = A.map(e => ({ ...e, strokes: glyphs.get(e.id).strokes, tries: glyphs.get(e.id).tries })), to = deal(A.length, was.map(e => route(e.strokes, P === markPool ? MARK : 1).ms), A.map(e => work(e.id)), thrift);
      A.forEach((e, i) => { const { st, ra, ba, twin, turns, strokes, tries } = was[to[i]]; Object.assign(e, { st, ra, ba, twin, turns }); Object.assign(glyphs.get(e.id), { strokes, tries }); });
    }
  }
  // Letters a person redrew. Each keeps clear of every shape the script was born with, its own included, so a tap always
  // brings something new, moves nothing else, and never hands the old shape to a neighbour.
  const times = q => (asked['letters:' + itemName(q[0], q[1])] || 0) + (asked['letters:' + pairOf[q[0]]] || 0), touched = queue.filter(times);
  if (touched.length) {
    again = true; g = { ...born, salts: { ...born.salts } }; for (const q of touched) { const k = 'letters:' + itemName(q[0], q[1]); g.salts[k] = (steer[k] || 0) + times(q); }
    const retired = new Set(touched.map(q => q[0]));
    for (const [id, kind, make, , P = pool] of touched) {
      let q = find(make, P, kind); if (q.gap < floor) q = find(make, P.filter(e => !retired.has(e.id)), kind); // too full to avoid the old shapes as well
      P.push({ id: id + '+', st: q.st, ra: q.ra, ba: q.ba, twin: q.twin, digit: q.digit }); Object.assign(glyphs.get(id), { strokes: q.st, tries: q.tries });
      for (const f of families) { const i = f.members.findIndex(m => m.id === id); if (i >= 0) { f.members.splice(i, 1); f.own.push(id); } } // a redrawn letter leaves its family
    }
    for (const P of [pool, markPool]) { const fresh = new Map(P.filter(e => e.id.endsWith('+')).map(e => [e.id.slice(0, -1), e])), keep = P.filter(e => !e.id.endsWith('+')).map(e => fresh.has(e.id) ? { ...fresh.get(e.id), id: e.id } : e); P.length = 0; P.push(...keep); }
  }
  // Now the voicing marks, where a voiced consonant is its partner plus one.
  const twins = [];
  if (alike) for (const c of inv.consonants) if (c.voiced) {
    const u = partner[c.id], from = glyphs.get(u || c.id), e = pool.find(q => q.id === (u || c.id)), v = look(voice(from.strokes));
    if (u) { glyphs.set(c.id, { id: c.id, kind: 'consonant', strokes: v.st, tries: 0, derived: true, sound: c }); pool.push({ id: c.id, ...v, fam: e.fam, small: e.small }); twins.push([u, c.id]); } else { from.strokes = v.st; Object.assign(e, { ...v, turns: undefined }); }
  }
  const order = [...inv.consonants.map(c => c.id), ...queue.filter(q => q[1] !== 'consonant').map(q => q[0])], inOrder = order.map(id => glyphs.get(id)); glyphs.clear(); for (const q of inOrder) glyphs.set(q.id, q);
  const sorted = []; for (const P of [pool, markPool]) for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) if (partner[P[i].id] !== P[j].id && partner[P[j].id] !== P[i].id) sorted.push([apart(P[i], P[j]), P[j].id, P[i].id]);
  sorted.sort((a, b) => a[0] - b[0]);
  const S = { seed: born.seed, type: p['script.type'], dir: p['script.direction'], p, motif, glyphs, pairs: sorted, twins, families: families.map(({ place, q, members, own, means }) => ({ place, strokes: q.st, members, own, means })), inherent, pool, interpunct: medium === 'carved' };
  for (const gl of glyphs.values()) finish(gl, p);
  S.stop = { d: outline(motif, p) };
  return S;
}
// Salts work per family ('letters') and per item ('letters:k'), so one glyph can be redrawn alone.
const keyed = (g, path, id, t) => stream({ seed: `${g.seed}|${id}|${t}|${g.salts[path + ':' + id] || 0}`, salts: { [path]: g.salts[path] || 0 } }, path);

// ---- strokes to outlines (units: 100 per em)
const area = P => P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y; }, 0);
const poly = P => { if (area(P) < 0) P = [...P].reverse(); return 'M' + P.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L') + 'Z'; };
const disc = (x, y, r) => poly(Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]));
export function outline(strokes, p) {
  const med = p['script.medium'], W = p['script.weight'] * 100, c = p['script.contrast'], nib = p['script.nib'] * Math.PI / 180, sk = Math.tan(p['script.slant'] * Math.PI / 180);
  const T = ([x, y]) => [x * U * 100 - (y * U * 100 - EM_H * 50) * sk, y * U * 100], out = [], deg = {};
  const key = q => q.map(v => v.toFixed(2)).join();
  for (const s of strokes) if (!s.dot) for (const q of [s.a, s.b]) deg[key(q)] = (deg[key(q)] || 0) + 1;
  for (const s of strokes) {
    if (s.dot) { const [x, y] = T(s.dot), r = W * .85 + 1; out.push(med === 'woven' ? poly([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]]) : disc(x, y, r)); continue; }
    if (s.wedge) { const a = T(s.a), b = T(s.b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = W * 1.15, x = -(b[1] - a[1]) / l * h, y = (b[0] - a[0]) / l * h; out.push(poly([a, [b[0] + x, b[1] + y], [b[0] - x, b[1] - y]])); continue; }
    let P = sample(s, s.bend ? 14 : 6).map(T); const L = [], R = [], m = P.length - 1;
    if (med === 'woven') { const a = P[0], b = P[m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / l * W / 2, ey = (b[1] - a[1]) / l * W / 2; P = [...P]; P[0] = [a[0] - ex, a[1] - ey]; P[m] = [b[0] + ex, b[1] + ey]; }
    let w0, w1, last;
    P.forEach((q, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], th = Math.atan2(b[1] - a[1], b[0] - a[0]), t = i / m; last = th;
      let w = W;
      if (med === 'reed') w = W * (1 - c * .75 + c * .95 * Math.abs(Math.sin(th + nib)));
      else if (med === 'brush') w = W * (1 + c * .45 * (1 - t) - c * .65 * t * t);
      else if (med === 'carved') w = W * (1 + c * .6 - c * 1.2 * t);
      w = Math.max(w, 2.4); if (!i) w0 = w; w1 = w;
      const nx = -Math.sin(th) * w / 2, ny = Math.cos(th) * w / 2; L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny]);
    });
    out.push(poly([...L, ...R.reverse()]));
    if (med === 'reed' || med === 'brush') { out.push(disc(...P[0], w0 / 2)); out.push(disc(...P[m], w1 / 2)); }
    if (p['script.terminal'] !== 'plain' && !s.small) for (const [q, e, i] of [[s.a, P[0], 0], [s.b, P[m], m]]) if (deg[key(q)] === 1) {
      if (p['script.terminal'] === 'dot') out.push(med === 'carved' || med === 'woven' ? poly([[e[0], e[1] - W], [e[0] + W, e[1]], [e[0], e[1] + W], [e[0] - W, e[1]]]) : disc(...e, W * .95));
      else { const o = P[i ? m - 1 : 1], th = Math.atan2(e[1] - o[1], e[0] - o[0]) + Math.PI / 2, h = W * 1.25, k = Math.max(1.3, W * .28), X = Math.cos(th), Y = Math.sin(th); out.push(poly([[e[0] + X * h - Y * k, e[1] + Y * h + X * k], [e[0] - X * h - Y * k, e[1] - Y * h + X * k], [e[0] - X * h + Y * k, e[1] - Y * h - X * k], [e[0] + X * h + Y * k, e[1] + Y * h - X * k]])); }
    }
  }
  return out.join('');
}
function finish(gl, p) { const e = extent(gl.strokes); gl.x0 = e[0] * U * 100; gl.w = (e[2] - e[0]) * U * 100; gl.d = outline(gl.strokes, p); }

// ---- encoding. A written word is a list of cells: { base, marks } or { on, v, co }.
export function encode(S, lang, word, { pointed = false } = {}) {
  const ph = [...word], isV = c => lang.vset.has(c), cells = [];
  if (S.type === 'alphabet') return ph.map(c => ({ base: c, marks: [] }));
  if (S.type === 'block') return lang.syllabify(word).map(s => ({ on: s.on.length ? s.on : ['∅'], v: s.v, co: s.co }));
  for (let i = 0; i < ph.length; i++) {
    if (isV(ph[i])) cells.push({ base: '∅', marks: S.type === 'abjad' ? [ph[i]] : ph[i] === S.inherent ? [] : [ph[i]] });
    else {
      const v = isV(ph[i + 1]) ? ph[++i] : null, base = v ? ph[i - 1] : ph[i];
      if (S.type === 'abugida') cells.push({ base, marks: v === S.inherent ? [] : [v || '×'] });
      else cells.push({ base, marks: v && pointed ? [v] : [] });
    }
  }
  return cells;
}
export function decode(S, cells) {
  return cells.map(c => {
    if (c.on) return c.on.filter(x => x !== '∅').join('') + c.v + c.co.join('');
    const b = c.base === '∅' ? '' : c.base, m = c.marks[0];
    if (S.type === 'abugida') return b + (m === '×' ? '' : m || S.inherent);
    return b + (m || '');
  }).join('');
}
// ---- setting. words: [{cells} | {digits:[..]} | {stop:true}]. Returns {svg,w,h} with currentColor fill.
const GAP = 18;
function cell(S, c) { // -> {w, h, d:[[path, tx, ty, sx, sy]]}
  const G = id => S.glyphs.get(id), d = [];
  if (c.on) {
    const H = c.co.length ? .56 : .92, vx = 44, put = (ids, x, y, w, h) => ids.forEach((id, i) => { const gl = G(id), cw = w / ids.length, sx = Math.min(cw * .82 / Math.max(gl.w, 30), h / 90); d.push([gl.d, x + cw * i - gl.x0 * sx, y, sx, h / 90]); });
    put(c.on, 0, 0, vx, H * 90); put([c.v], vx + 5, 0, 36, H * 90); if (c.co.length) put(c.co, 14, H * 90 + 10, 54, 90 - H * 90 - 8);
    return { w: 82, h: 94, d };
  }
  const gl = G(c.base), link = gl.strokes.link?.map(([x, y]) => [x * U * 100 - gl.x0, y * U * 100]); d.push([gl.d, -gl.x0, 0, 1, 1]);
  let w = gl.w;
  for (const m of c.marks) { const q = G(m), k = .46, x = w / 2 - (q.x0 + q.w / 2) * k; d.push([q.d, x, q.below ? 100 : -39, k, k]); }
  return { w: Math.max(w, 14), h: 90, d, link };
}
// Words that branch: each is a block of its own size, and the blocks run in the reading direction.
function setGrown(S, words, { size = 40, width = 600 } = {}) {
  const k = size / 100, W = S.p['script.weight'] * 100, max = width / k - 8, SPACE = 46, out = [], lines = [[]]; let x = 0;
  const bar = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * W / 2, ny = (b[0] - a[0]) / l * W / 2; return poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]); };
  const circle = (r, way) => 'M' + Array.from({ length: 16 }, (_, i) => { const a = way * i * Math.PI / 8; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
  const mark = circle(START + W * .35, 1) + circle(Math.max(3.5, START - W * .55), -1);
  for (const w of words) {
    let it; const L = w.cells && layout(S, w.cells.map(c => c.base));
    if (w.stop) it = { w: 27, h: 40, d: [[S.stop.d, 0, 0, .42]], stop: 1 };
    else if (L) it = { w: L.box[2] - L.box[0], h: L.box[3] - L.box[1], d: [[mark, -L.box[0], -L.box[1], 1], ...L.bonds.map(b => [bar(b.a, b.b), -L.box[0], -L.box[1], 1]), ...L.parts.map(q => [S.glyphs.get(q.id).d, q.at[0] - L.box[0], q.at[1] - L.box[1], 1])] };
    else { const cs = (w.digits ? w.digits.map(i => '#' + i) : w.cells.map(c => c.base)).map(id => S.glyphs.get(id)); let u = 0; it = { h: 150, d: [] }; for (const gl of cs) { it.d.push([gl.d, u - gl.x0, 30, 1]); u += gl.w + GAP; } it.w = u - GAP; }
    if (x && x + it.w > max && !it.stop) { lines.push([]); x = 0; } it.x = x; lines.at(-1).push(it); x += it.w + SPACE;
  }
  const long = Math.max(20, ...lines.map(l => l.length ? l.at(-1).x + l.at(-1).w : 0)) + 12; let y = 6;
  for (const l of lines) { const h = Math.max(0, ...l.map(i => i.h)); for (const it of l) { const X = S.dir === 'rtl' ? long - 6 - it.x - it.w : 6 + it.x, Y = y + (h - it.h) / 2; for (const [d, dx, dy, s] of it.d) out.push(`<path d="${d}" transform="matrix(${+(s * k).toFixed(4)} 0 0 ${+(s * k).toFixed(4)} ${+((X + dx) * k).toFixed(2)} ${+((Y + dy) * k).toFixed(2)})"/>`); } y += h + 34; }
  const w = Math.ceil(long * k), h = Math.ceil((y - 28) * k);
  return { w, h, inner: out.join(''), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="currentColor">${out.join('')}</svg>` };
}
export function setText(S, words, { size = 40, width = 600, height = 360 } = {}) {
  if (S.p['script.grow'] === 'free') return setGrown(S, words, { size, width });
  const k = size / 100, vert = S.dir === 'ttb', hasMarks = S.type === 'abugida' || S.type === 'abjad', items = [];
  const mol = S.p['script.style'] === 'molecule', lineH = hasMarks ? 196 : mol ? 172 : 138, top = hasMarks ? 46 : mol ? 42 : 12, bar = S.p['script.headline'], W = S.p['script.weight'] * 100;
  for (const w of words) {
    if (w.stop) { items.push({ cells: [{ w: 27, h: 40, d: [[S.stop.d, 0, vert ? 0 : 25, .42, .42]] }], stop: 1 }); continue; }
    items.push({ digits: !!w.digits, cells: w.digits ? w.digits.map(i => cell(S, { base: '#' + i, marks: [] })) : w.cells.map(c => cell(S, c)) });
  }
  const adv = c => vert ? c.h + (hasMarks ? 78 : 34) : c.w + GAP, space = vert ? 34 : 34, max = (vert ? height : width) / k - 8;
  const lines = [[]]; let x = 0;
  for (const it of items) { const L = it.cells.reduce((s, c) => s + adv(c), 0); if (x && x + L > max && !it.stop) { lines.push([]); x = 0; } lines.at(-1).push({ it, x, L }); x += L + space; }
  const long = Math.max(20, ...lines.map(l => l.at(-1) ? l.at(-1).x + l.at(-1).L : 0)), colW = 118;
  const TW = vert ? lines.length * colW : long + 12, TH = vert ? long + (hasMarks ? 60 : 24) : lines.length * lineH, out = [];
  const put = (d, X, Y, sx, sy) => out.push(`<path d="${d}" transform="matrix(${+(sx * k).toFixed(4)} 0 0 ${+(sy * k).toFixed(4)} ${+(X * k).toFixed(2)} ${+(Y * k).toFixed(2)})"/>`);
  lines.forEach((l, li) => {
    for (const { it, x, L } of l) {
      let u = x, prev = null;
      for (const c of it.cells) {
        const X = vert ? TW - (li + 1) * colW + (colW - c.w) / 2 : S.dir === 'rtl' ? TW - 6 - u - c.w : 6 + u, Y = vert ? u + (hasMarks ? 48 : 14) : li * lineH + top;
        for (const [d, dx, dy, sx, sy] of c.d) put(d, X + dx, Y + dy, sx, sy);
        if (c.link && !it.digits) { const ends = c.link.map(q => [X + q[0], Y + q[1]]); if (prev) { const [a, b] = S.dir === 'rtl' ? [prev[0], ends[1]] : [prev[1], ends[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * W / 2, ny = (b[0] - a[0]) / l * W / 2; put(poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]), 0, 0, 1, 1); } prev = ends; }
        u += adv(c);
      }
      if (bar !== 'none' && !it.stop && !it.digits) { const X = S.dir === 'rtl' ? TW - 6 - x - L + GAP : 6 + x, Y = li * lineH + top + (bar === 'top' ? 0 : 90); put(poly([[-5, -W / 2], [L - GAP + 5, -W / 2], [L - GAP + 5, W / 2], [-5, W / 2]]), X, Y, 1, 1); }
      if (S.interpunct && !it.stop && l.at(-1).it !== it) { const e = x + L + (vert ? 8 : 10); put('M0 -5L5 0L0 5L-5 0Z', vert ? TW - (li + .5) * colW : S.dir === 'rtl' ? TW - 6 - e : 6 + e, vert ? e : li * lineH + top + 48, 1, 1); }
    }
  });
  const w = Math.ceil(TW * k), h = Math.ceil(TH * k);
  return { w, h, inner: out.join(''), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="currentColor">${out.join('')}</svg>` };
}
export function glyphSvg(S, id, size = 64) {
  const gl = S.glyphs.get(id), m = gl.kind === 'mark', pad = S.p['script.style'] === 'molecule' ? 32 : 16;
  // one frame for the whole script, so sizes compare fairly, and big enough that nothing is cut off
  const box = S.frame ||= [...S.glyphs.values()].filter(q => q.kind !== 'mark').map(q => extent(q.strokes).map(v => v * U * 100)).reduce((a, e) => [Math.min(a[0], e[1] - 22), Math.max(a[1], e[3] + 22), Math.max(a[2], e[2] - e[0] + 44)], [-pad, 90 + pad, 60 + pad * 2]);
  const w = box[2], top = -box[0], h = box[1] + top;
  const ghost = m ? `<path d="${S.glyphs.get('∅').d}" opacity=".16" transform="translate(${w / 2 - S.glyphs.get('∅').x0 - S.glyphs.get('∅').w / 2} ${gl.below ? 0 : 44}) scale(1 .85)"/>` : '';
  const t = m ? `translate(${w / 2 - (gl.x0 + gl.w / 2) * .6} ${gl.below ? 82 : 4}) scale(.6)` : `translate(${w / 2 - gl.x0 - gl.w / 2} ${top})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${m ? -18 : 0} ${w} ${h + (m ? 46 : 0)}" height="${size}" fill="currentColor">${ghost}<path d="${gl.d}" transform="${t}"/></svg>`;
}
