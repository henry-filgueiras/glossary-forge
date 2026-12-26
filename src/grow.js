// Molecule words that grow in every direction instead of along a line.
// A word starts at an open circle. From there each letter bonds to the next through any free corner, so the path can
// turn up, down, left or right. Letters never rotate, or they would be hard to recognise, and nothing in a word may
// touch or cross anything it is not bonded to, so following the bonds from the circle always gives the letters in order.
import { Rng, hash } from './genome.js';
const G = 30, CLEAR = 15, REACH = [20, 30, 44, 64, 92, 130, 180]; // units: 100 per em
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const DISC = 8, start = { ring: true, segs: Array.from({ length: 6 }, (_, i) => [0, 1].map(j => [DISC * Math.cos((i + j) * Math.PI / 3), DISC * Math.sin((i + j) * Math.PI / 3)])), ports: Array.from({ length: 12 }, (_, i) => ({ at: [DISC * Math.cos(i * Math.PI / 6), DISC * Math.sin(i * Math.PI / 6)], dir: i * Math.PI / 6 })) };
const boxOf = segs => { const x = segs.flatMap(s => [s[0][0], s[1][0]]), y = segs.flatMap(s => [s[0][1], s[1][1]]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
start.box = boxOf(start.segs);
const piece = gl => gl.piece ||= (() => {
  const scale = q => [q[0] * G, q[1] * G], segs = gl.strokes.map(s => s.dot ? [scale(s.dot), scale(s.dot)] : [scale(s.a), scale(s.b)]);
  return { segs, box: boxOf(segs), ports: gl.strokes.ports.filter(p => p.free).map(p => ({ at: scale(p.at), dir: p.dir, raw: p.at })) };
})();
const toPoint = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
export const apart = ([a, b], [c, d]) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 ? 0 : Math.min(toPoint(a, c, d), toPoint(b, c, d), toPoint(c, a, b), toPoint(d, a, b));
const shift = (segs, o) => segs.map(s => [add(s[0], o), add(s[1], o)]);
const near = (a, b, m) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m;
const grow = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
// How a word is laid out: { parts: [{ id, at }], bonds: [{ a, b, from, to }], box }. The same word always looks the same.
export function layout(S, letters) {
  const key = letters.join(' '), memo = S.grown ||= new Map(); if (memo.has(key)) return memo.get(key);
  let out = null; for (const [ease, width, sharp] of [[1, 6], [.8, 16], [.6, 30], [.45, 60], [.4, 40, 3.2], [.25, 80, 3.2]]) if (out ||= attempt(S, letters, key, ease, width, sharp)) break; // a cramped word gets a wider search and a little less air
  memo.set(key, out); return out;
}
// Does the new bond stay off a letter it is joined to? Strokes meeting at that corner do not count, and the second
// line of a double bond beside it only must not be crossed.
const clean = (bond, end, segs, room) => segs.every(q => { const d = Math.min(Math.hypot(q[0][0] - end[0], q[0][1] - end[1]), Math.hypot(q[1][0] - end[0], q[1][1] - end[1])); return d < 1 || apart(bond, q) >= (d < 14 ? 2.5 : room); });
function attempt(S, letters, key, ease, width, sharp = 1.2) { // `sharp`: how far a bond may bend from the corner's own direction
  const r = new Rng(hash(`${S.seed}|grow|${key}`)), pieces = [start, ...letters.map(id => piece(S.glyphs.get(id)))], ahead = S.dir === 'rtl' ? Math.PI : 0, W = S.p['script.weight'] * 100, clear = (CLEAR + W * .8) * ease, tight = W + 4 * ease;
  let beam = [{ placed: [{ k: 0, at: [0, 0], box: start.box, segs: start.segs }], bonds: [], box: start.box, entry: -1, cost: 0 }];
  for (let k = 1; k < pieces.length; k++) {
    const next = pieces[k], tries = [];
    for (const s of beam) {
      const last = s.placed.at(-1), cur = pieces[k - 1];
      for (let len = 0; len < REACH.length; len++) {
        let found = 0;
        cur.ports.forEach((q, i) => (sharp > 2 ? [0, .5, -.5, 1, -1, 1.4, -1.4] : [0]).forEach(swing => {
          const p = { at: q.at, dir: q.dir + swing }; if (i === s.entry || k === 1 && turn(p.dir, ahead) > 1.1) return;
          const from = add(p.at, last.at), to = add(from, [Math.cos(p.dir) * REACH[len], Math.sin(p.dir) * REACH[len]]);
          next.ports.map((q, j) => [turn(q.dir, p.dir + Math.PI), j]).sort((a, b) => a[0] - b[0]).slice(0, sharp > 2 ? 9 : 2).forEach(([bend, j]) => {
            if (bend > sharp) return; const at = [to[0] - next.ports[j].at[0], to[1] - next.ports[j].at[1]], box = [next.box[0] + at[0], next.box[1] + at[1], next.box[2] + at[0], next.box[3] + at[1]], bond = [from, to], bb = boxOf([bond]); let segs = null;
            // the new letter keeps clear of everything; the new bond of everything but the two letters it joins
            for (const o of s.placed) { if (near(o.box, box, clear)) { segs ||= shift(next.segs, at); for (const a of segs) for (const b of o.segs) if (apart(a, b) < clear) return; } if (o !== last && near(o.box, bb, clear)) for (const b of o.segs) if (apart(bond, b) < clear) return; }
            if (last.k && !clean(bond, from, last.segs, tight) || !clean(bond, to, segs ||= shift(next.segs, at), tight)) return;
            for (const o of s.bonds) { const e = [o.a, o.b]; if (near(boxOf([e]), box, clear)) { segs ||= shift(next.segs, at); for (const a of segs) if (apart(a, e) < clear) return; } if (apart(bond, e) < (o === s.bonds.at(-1) ? tight : clear)) return; }
            const all = grow(s.box, box), w = all[2] - all[0], h = all[3] - all[1]; found++;
            tries.push({ s, at, box, j, bond, all, i, score: Math.max(w * .75, h) + (w + h) * .35 + REACH[len] * .5 + bend * 12 + Math.abs(swing) * 20 + r.f() * 34 });
          });
        }));
        if (found > 3) break;
      }
    }
    if (!tries.length) { beam = []; break; }
    tries.sort((a, b) => a.score - b.score);
    beam = tries.slice(0, width).map(t => ({ placed: [...t.s.placed, { k, at: t.at, box: t.box, segs: shift(next.segs, t.at) }], bonds: [...t.s.bonds, { a: t.bond[0], b: t.bond[1], from: pieces[k - 1].ports[t.i].raw, to: next.ports[t.j].raw }], box: t.all, entry: t.j }));
  }
  const best = beam[0]; return !best ? null : { parts: best.placed.slice(1).map((q, i) => ({ id: letters[i], at: q.at, segs: q.segs })), bonds: best.bonds, box: [best.box[0] - 8, best.box[1] - 8, best.box[2] + 8, best.box[3] + 8] };
}
export const START = DISC;
