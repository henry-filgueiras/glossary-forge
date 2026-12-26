// Letters drawn like structural formulas. Consonants are rings, vowels are zigzag chains, and the letters of a
// word are joined by bonds, so a word reads as one molecule. It is a look, not chemistry: nothing here is a real compound.
// Coordinates are the same 2 by 3 letter grid as script.js. Every letter has a `link` point on each side.
const at = (c, R, deg) => [c[0] + R * Math.cos(deg * Math.PI / 180), c[1] + R * Math.sin(deg * Math.PI / 180)];
const bond = (a, b, more = {}) => ({ a, b, bend: 0, ...more });
const part = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// The second line of a double bond: shorter, set to one side.
const twin = (a, b, toward, gap = .24) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], m = part(a, b, .5), s = (toward[0] - m[0]) * n[0] + (toward[1] - m[1]) * n[1] > 0 ? gap : -gap;
  const mv = q => [q[0] + n[0] * s, q[1] + n[1] * s]; return bond(mv(part(a, b, .16)), mv(part(a, b, .84)), { twin: 1 });
};
// Where a sound is made in the mouth picks its ring, so related sounds look related.
const RING = { lip: 5, ridge: 6, tongue: 4, back: 6, throat: 3 };
function side(r, v, dir, fancy) { // something hanging off a corner
  const L = .74, e = at(v, L, dir), kind = r.pick(fancy ? ['bond', 'atom', 'double', 'wedge', 'elbow', 'elbow atom'] : ['bond', 'atom', 'elbow']);
  if (kind === 'double') return [bond(v, e), twin(v, e, at(v, 1, dir + 90), .2)];
  if (kind === 'wedge') return [bond(v, e, { wedge: 1 })];
  if (kind.startsWith('elbow')) { const f = at(e, .66, dir + r.pick([60, -60])); return [bond(v, e), bond(e, f), ...(kind === 'elbow atom' ? [{ dot: f }] : [])]; }
  return kind === 'atom' ? [bond(v, e), { dot: at(v, L + .08, dir) }] : [bond(v, e)];
}
const few = (r, xs, n) => { const p = [...xs], o = []; while (p.length && o.length < n) o.push(p.splice(r.int(p.length), 1)[0]); return o; };
// `loose` rises as tries fail, and lets a letter leave its family's ring to stay distinct.
export function ring(r, { place, voiced = false, sides = 1, loose = 0 }) {
  const n = place && loose < 60 ? RING[place] : r.pick([3, 4, 5, 6, 6]), R = (n < 5 ? .6 : n === 5 ? .62 : .66) * (loose > 12 ? r.pick([.85, 1, 1.35]) : 1), c = [1, 1.5 + r.pick(loose > 2 ? [-.6, -.3, 0, .3, .6] : [0])], turn = loose > 90 && n % 2 ? 90 : -90;
  const V = Array.from({ length: n }, (_, i) => at(c, R, turn + i * 360 / n)), out = V.map((v, i) => bond(v, V[(i + 1) % n]));
  const low = (a, b, s) => s * (a[0] - b[0]) > 1e-6 || Math.abs(a[0] - b[0]) < 1e-6 && a[1] > b[1] ? a : b, right = V.reduce((a, b) => low(a, b, 1)), left = V.reduce((a, b) => low(a, b, -1));
  if (place === 'back' && n === 6) out.push(bond(V[0], V[3])); // a bridge across the ring
  if (voiced) for (const i of few(r, V.keys(), n > 4 ? 1 + r.int(3) : 1)) out.push(twin(V[i], V[(i + 1) % n], c));
  const taken = few(r, V.filter(v => v !== right && v !== left), sides);
  for (const v of taken) out.push(...side(r, v, Math.atan2(v[1] - c[1], v[0] - c[0]) * 180 / Math.PI, sides > 1 || loose > 8));
  // where the next letter may bond: any corner without a side group, pointing straight out from the ring
  out.ports = V.map(v => ({ at: v, dir: Math.atan2(v[1] - c[1], v[0] - c[0]), free: !taken.includes(v) }));
  out.link = [left, right]; return out;
}
export function chain(r, { sides = 0, loose = 0 }) {
  const n = 2 + r.int(3), up = r.int(2), P = Array.from({ length: n + 1 }, (_, i) => [1 + (i - n / 2) * .52, 1.9 - (i + up) % 2 * .32]), out = P.slice(1).map((q, i) => bond(P[i], q));
  if (r.chance(.3 + loose * .01)) { const i = r.int(n); out.push(twin(P[i], P[i + 1], [P[i][0], 9])); }
  const inner = P.map((q, i) => [q, (i + up) % 2 ? -90 : 90]).slice(1, -1);
  const taken = few(r, inner, Math.min(inner.length, sides)); for (const [q, d] of taken) out.push(...side(r, q, d, true));
  const on = (end, by, way) => ({ at: end, dir: Math.atan2(by[1] - end[1], way), free: true }); // the ends carry the zigzag on
  out.ports = [on(P[0], P[1], -.52), ...inner.map(([q, d]) => ({ at: q, dir: d * Math.PI / 180, free: !taken.some(t => t[0] === q) })), on(P[n], P[n - 1], .52)];
  out.link = [P[0], P[n]]; return out;
}
// Digits stand up instead: a vertical zigzag with side groups, so numbers never look like letters.
export function tower(r, { loose = 0 }) {
  const n = 3 + r.int(3), h = r.pick([.5, .58]), wide = r.pick([.3, .55]), up = r.int(2), y0 = 1.5 - n * h / 2 + r.pick([-.25, 0, .25]), P = Array.from({ length: n + 1 }, (_, i) => [1 + ((i + up) % 2 ? wide : -wide), y0 + i * h]), out = P.slice(1).map((q, i) => bond(P[i], q));
  for (const i of few(r, P.keys(), 1 + r.int(loose > 20 ? 4 : 3))) out.push(...side(r, P[i], (i + up) % 2 ? 0 : 180, true));
  return out;
}
// The emblem's pattern: a straight stem with two side bonds at 60 degrees, so six of them make a snowflake.
// Every arm keeps its stem pointing outward, which is what stops six arms closing into a six-pointed star.
export function spine(r) {
  const foot = [1, 3], tip = [1, .6 + r.range(0, .5)], one = r.pick([.3, .45]), two = r.pick([.7, .85, 1]), dir = r.pick([-30, 30]);
  return [bond(foot, tip), bond(part(foot, tip, one), at(part(foot, tip, one), r.range(.4, .6), dir)), bond(part(foot, tip, two), at(part(foot, tip, two), r.range(.45, .75), -30))];
}
