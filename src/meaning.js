// Molecules that spell meanings, not sounds. The pieces, and which pieces make which word, were chosen by hand and are
// the same for every culture. A culture only changes how they are drawn, so people who share no words can read each
// other. A sentence is one molecule: links say who does what, so word order leaves no trace.
import { stream } from './genome.js';
import { outline, raster } from './script.js';
import { apart } from './grow.js';
const D = Math.PI / 180, star = (n, r, from = -90) => Array.from({ length: n }, (_, i) => [r * Math.cos((from + i * 360 / n) * D), r * Math.sin((from + i * 360 / n) * D)]);
const loop = P => P.map((q, i) => ({ a: q, b: P[(i + 1) % P.length], bow: 1 })), path = (...P) => P.slice(1).map((q, i) => ({ a: P[i], b: q })), out = (P, k = 0) => P.map(q => [q[0], q[1], Math.atan2(q[1] - k, q[0]) / D]);
const hex = star(6, .78);
// Pieces, about one unit to a bond, y down. Each is a different little graph, never one shape moved, turned or resized.
// ports: [x, y, direction in degrees], where another piece may bond.
export const PARTS = {
  person: { say: 'person', lines: [...path([0, -.62], [0, -.25], [0, .15]), ...path([-.42, .9], [0, .15], [.42, .9])], rings: [[0, -.94, .32]], ports: [[0, -.25, 0], [0, -.25, 180], [-.42, .9, 115], [.42, .9, 65], [0, -1.26, -90]] },
  creature: { say: 'creature', lines: [...path([-1.05, -.4], [-.6, 0], [.5, 0], [.95, -.55], [1.4, -.35]), ...path([-.6, 0], [-.6, .8]), ...path([.5, 0], [.5, .8])], ports: [[-1.05, -.4, -150], [1.4, -.35, 10], [-.6, .8, 100], [.5, .8, 80], [-.6, 0, -80]] },
  plant: { say: 'plant', lines: [...path([0, 1], [0, .4], [0, -.25], [0, -.95]), ...path([0, .4], [-.62, -.05]), ...path([0, -.25], [.62, -.7])], ports: [[0, 1, 90], [0, -.95, -90], [-.62, -.05, -160], [.62, -.7, -20], [0, .4, 10], [0, -.25, 190]] },
  water: { say: 'water', lines: path([-1.24, .2], [-.62, -.2], [0, .2], [.62, -.2], [1.24, .2]), ports: [[-1.24, .2, 170], [1.24, .2, 10], [-.62, -.2, -90], [.62, -.2, -90], [0, .2, 90], [0, .2, -90]] },
  fire: { say: 'fire', lines: loop([[0, -1], [.58, .5], [-.58, .5]]), ports: [[0, -1, -90], [.58, .5, 25], [-.58, .5, 155], [.58, .5, 80], [-.58, .5, 100]] },
  ground: { say: 'ground', lines: loop(hex), ports: out(hex) },
  sky: { say: 'sky', lines: [...path([-1.15, .5], [-.6, -.35], [0, -.35], [.6, -.35], [1.15, .5]), ...path([-.78, .5], [-.4, -.06], [0, -.06], [.4, -.06], [.78, .5])], ports: [[0, -.35, -90], [0, -.06, 90], [-.6, -.35, -130], [.6, -.35, -50], [-1.15, .5, 150], [1.15, .5, 30]] },
  light: { say: 'light', lines: star(6, .68).map(q => ({ a: [0, 0], b: q, stem: 1 })), ports: out(star(6, .68)) },
  eye: { say: 'eye', lines: loop([[-1.05, 0], [0, -.56], [1.05, 0], [0, .56]]), dots: [[0, 0]], ports: [[-1.05, 0, 180], [1.05, 0, 0], [0, -.56, -90], [0, .56, 90]] },
  hand: { say: 'hand', lines: [...path([0, 1], [0, .35]), ...path([-.5, -.7], [-.5, .1], [0, .35], [.5, .1], [.5, -.7])], ports: [[0, 1, 90], [-.5, -.7, -95], [.5, -.7, -85], [-.5, .1, 170], [.5, .1, 10]] },
  mouth: { say: 'mouth', lines: [...path([.75, -.7], [-.1, -.7], [-.65, 0], [-.1, .7], [.75, .7]), ...path([.75, -.4], [.06, -.4]), ...path([.75, .4], [.06, .4])], ports: [[-.65, 0, 180], [-.1, -.7, -100], [-.1, .7, 100], [.75, -.7, -20], [.75, .7, 20]] },
  heart: { say: 'heart', lines: [...loop([[0, .85], [-.85, -.1], [-.45, -.7], [0, -.25], [.45, -.7], [.85, -.1]]), ...path([0, -.25], [0, .85])], ports: [[0, .85, 90], [-.85, -.1, 180], [.85, -.1, 0], [-.45, -.7, -100], [.45, -.7, -80]] },
  place: { say: 'house', lines: loop([[0, -.8], [.65, -.2], [.65, .65], [-.65, .65], [-.65, -.2]]), ports: [[0, -.8, -90], [.65, -.2, 0], [-.65, -.2, 180], [.65, .65, 60], [-.65, .65, 120]] },
  road: { say: 'road', lines: [...path([-1.2, -.16], [0, -.16], [1.2, -.16]), ...path([-1.2, .16], [0, .16], [1.2, .16]), ...path([-.6, -.16], [-.6, .16]), ...path([0, -.16], [0, .16]), ...path([.6, -.16], [.6, .16])], ports: [[-1.2, -.16, 180], [1.2, -.16, 0], [0, -.16, -90], [0, .16, 90]] },
  go: { say: 'go', lines: path([-.95, 0], [-.4, 0], [.2, 0]), solids: [[[.85, 0], [.1, -.42], [.1, .42]]], ports: [[-.95, 0, 180], [.85, 0, 0], [-.4, 0, -90], [-.4, 0, 90]] },
  make: { say: 'hammer', lines: [...path([0, 1.05], [0, -.15]), ...loop([[0, -.15], [-.62, -.15], [-.62, -.72], [.62, -.72], [.62, -.15]])], ports: [[0, 1.05, 90], [-.62, -.15, 180], [.62, -.15, 0], [-.62, -.72, -100], [.62, -.72, -80]] },
  time: { say: 'hourglass', lines: loop([[-.55, -.8], [.55, -.8], [0, 0], [.55, .8], [-.55, .8], [0, 0]]).map(s => ({ ...s, bow: 0 })), ports: [[0, 0, 0], [0, 0, 180], [-.55, -.8, -110], [.55, -.8, -70], [-.55, .8, 110], [.55, .8, 70]] },
  big: { say: 'big', lines: [...path([-.6, -1], [0, -1], [.6, -1]), ...path([-.6, 1], [0, 1], [.6, 1]), ...path([0, -1], [0, 0], [0, 1])], ports: [[0, 0, 0], [0, 0, 180], [0, -1, -90], [0, 1, 90]] },
  small: { say: 'small', lines: [], dots: [[0, 0]], ports: out(star(8, .2, 0)) },
  many: { say: 'many', lines: star(3, .66).map(q => ({ a: [0, 0], b: q, stem: 1 })), dots: star(3, .66), ports: [[0, 0, 90], [0, 0, -30], [0, 0, -150]] },
  stop: { say: 'fence', lines: [-.3, .3].flatMap(v => [...path([v, -.85], [v, -.3], [v, .3], [v, .85]), ...path([-.85, v], [-.3, v], [.3, v], [.85, v])]), ports: [[-.85, -.3, 180], [.85, -.3, 0], [-.3, -.85, -90], [.3, .85, 90], [-.85, .3, 180], [.85, .3, 0]] },
  not: { say: 'without', lines: star(4, .62, -45).map(q => ({ a: [0, 0], b: q, stem: 1 })), ports: [[0, 0, 0], [0, 0, 90], [0, 0, 180], [0, 0, -90]] },
  ask: { say: 'question', lines: path([-.55, -.45], [-.2, -.9], [.35, -.85], [.5, -.35], [0, .1], [0, .6]), rings: [[0, .84, .24]], ports: [[-.55, -.45, 160], [.5, -.35, 0], [0, 1.08, 90], [-.2, -.9, -100]] },
};
for (let n = 2; n < 10; n++) PARTS['n' + n] = { say: String(n), count: n, lines: path(...Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * .62, 0])), dots: Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * .62, 0]), ports: [[-(n - 1) * .31, 0, 180], [(n - 1) * .31, 0, 0], ...[90, -90].map(d => [(n % 2 ? 0 : .31), 0, d])] };
// The bare lines of a piece in one hand, for measuring how well it can be told apart.
export const lines = (id, d) => { const q = PARTS[id], f = d.map; return [...segsOf({ ...q, dots: [], lines: [] }).map(s => ({ a: f(s[0]), b: f(s[1]), bend: 0 })), ...q.lines.map((s, i) => ({ a: f(s.a), b: f(s.b), bend: bend(q, s, i, d) })), ...(q.dots || []).map(z => ({ dot: f(z) }))]; };
export const PIECES = Object.keys(PARTS).filter(k => !PARTS[k].count);
// Every word, as a tree of pieces: [piece, …what is bonded to it], with the riddle it makes. A last ^ v < or > asks for a
// side, so a ship sits on its water; it is a matter of looks, not of meaning.
export const WORDS = {
  be: [['place', 'time'], 'to have a home in time'], come: [['go', 'place>'], 'to go towards home'], go: [['go'], 'an arrow'], see: [['eye'], 'an eye'], give: [['hand', 'go>'], 'a hand that lets go of it'], take: [['hand', ['go>', 'place>']], 'a hand carrying it home'], hold: [['hand'], 'a hand'], keep: [['hand', 'time'], 'to hold for a long time'], make: [['make'], 'a hammer'], speak: [['mouth', 'go>'], 'what leaves the mouth'], eat: [['mouth', 'hand'], 'hand to mouth'], know: [['heart', 'eye'], 'seen, and kept in the heart'],
  open: [['stop', 'go'], 'a fence you can go through'], close: [['stop', 'hand'], 'a hand on the fence'], cross: [['go', 'roadv'], 'to go over a road'], remember: [['heart', 'time'], 'a heart with time in it'], fear: [['heart', 'stop'], 'a heart that stops'], love: [['heart', 'heart'], 'two hearts'], sleep: [['eye', 'stop'], 'eyes shut'], build: [['make', 'place>'], 'to hammer a house'],
  water: [['water'], 'a wave'], river: [['water', 'go^'], 'water that goes'], sea: [['water', 'bigv'], 'big water'], mountain: [['ground', 'big'], 'big ground'], forest: [['plant', 'many>'], 'many plants'], plain: [['ground', 'sky^'], 'only ground and sky'], desert: [['ground', ['not', 'water']], 'ground without water'], field: [['ground', 'plant'], 'ground with plants'], road: [['road'], 'a road'], gate: [['stop', 'roadv'], 'a fence across a road'], bridge: [['road', 'water'], 'a road over water'],
  house: [['place'], 'a house'], city: [['place', 'many>'], 'many houses'], ship: [['place', ['go>', 'waterv']], 'a house that goes on water'], car: [['place', ['go>', 'roadv']], 'a house that goes on roads'], stone: [['ground', 'small'], 'a small piece of ground'], iron: [['ground', 'fire'], 'ground that met fire'], salt: [['water', 'groundv'], 'ground that came out of water'], grain: [['plant', 'small'], 'a small piece of a plant'], bread: [['plant', 'small', 'fire'], 'grain that met fire'],
  fire: [['fire'], 'a flame'], sun: [['sky', 'fire^'], 'fire in the sky'], moon: [['light', 'time'], 'the light that keeps time'], star: [['light', 'small'], 'a small light'], night: [['sky', ['not', 'light']], 'sky without light'], day: [['sky', 'light^'], 'sky with light'], winter: [['time', ['not', 'fire']], 'the time without fire'], rain: [['sky', 'waterv'], 'water from the sky'], wind: [['sky', 'go>'], 'sky that goes'],
  hand: [['hand', 'person'], 'a person’s hand'], heart: [['heart'], 'a heart'], mouth: [['mouth', 'big'], 'a wide mouth'], child: [['person', 'small'], 'a small person'], mother: [['person', 'plant'], 'a person who grows others'], friend: [['person', 'heart'], 'a person of the heart'], stranger: [['person', 'road'], 'a person from the road'], ruler: [['person', 'big'], 'a big person'], people: [['person', 'many'], 'many persons'],
  word: [['mouth', 'small>'], 'one small thing from the mouth'], name: [['mouth', 'small>', 'person<'], 'a word for one person'], law: [['mouth', 'stop'], 'a word that stops you'], horse: [['creature', 'road'], 'a road creature'], bird: [['creature', 'sky^'], 'a sky creature'], fish: [['creature', 'water'], 'a water creature'], tree: [['plant', 'big'], 'a big plant'], market: [['hand', 'hand'], 'hand meets hand'], bell: [['ground', 'fire', 'mouth'], 'iron with a mouth'], wall: [['stop', 'ground'], 'a fence of ground'], debt: [['hand', ['not>', 'go>']], 'a hand that has not given'], song: [['mouth', 'heart'], 'the heart, out loud'],
  big: [['big'], 'floor to ceiling'], small: [['small'], 'a dot'], old: [['time', 'big'], 'much time'], new: [['time', 'small'], 'little time'], good: [['heart', 'light'], 'light in the heart'], red: [['eye', 'fire'], 'what the eye sees in fire'], blue: [['eye', 'sky^'], 'what the eye sees in the sky'], white: [['eye', 'light'], 'what the eye sees in light'], black: [['eye', ['not', 'light']], 'what the eye sees without light'], cold: [['not', 'fire'], 'without fire'], deep: [['not', 'ground'], 'without ground below'], long: [['road', 'big'], 'much road'], quiet: [['not', 'mouth'], 'without a mouth'],
  I: [['person', 'mouth'], 'the person speaking'], you: [['person', 'eye'], 'the person I see'], we: [['person', 'mouth', 'many'], 'many, speaking'], who: [['person', 'ask'], 'which person?'], not: [['not'], 'crossed out'], question: [['ask'], 'a question'],
  before: [['time'], 'an hourglass'], after: [['time'], 'an hourglass'], order: [['mouth'], 'a mouth'], harbour: [['place', 'stop', 'water'], 'a house where water stops'],
};
for (let n = 2; n < 10; n++) WORDS['#' + n] = [['n' + n], `${n} dots`];
export const DICTIONARY = Object.keys(WORDS).filter(k => !['before', 'after', 'order', 'harbour'].includes(k) && k[0] !== '#');
const HIDDEN = { before: 'past', after: 'future', order: 'command' }; // meanings that languages say with an ending, not a word
// What a link between two words means. None of these depends on which side a word is drawn.
export const LINKS = {
  tells: { say: 'describes, or does it' }, object: { say: 'has it done to them' }, in: { say: 'where or when' }, to: { say: 'towards' }, from: { say: 'away from' }, with: { say: 'together with' }, of: { say: 'belongs to' }, and: { say: 'and' },
};
// A sentence as a tree of words. Takes the same frames as L.say.
export function tree(frame) {
  const nodes = [], put = (m, up = -1, link = null, want = 0) => nodes.push({ m, up, link, want }) - 1;
  const noun = (x, up, link, want) => { if (typeof x === 'string') x = { n: x }; const i = put(x.n, up, link, want); if (x.adj) put(x.adj, i, 'tells', -90); if (x.num > 1) put('#' + x.num, i, 'tells', want === 180 ? 90 : -90); if (x.of) noun(x.of, i, 'of', 90); return i; };
  if (frame.np) { noun(frame.np, -1, null, 0); return nodes; }
  let last = -1;
  for (const c of [].concat(frame)) {
    const v = put(c.v, last, last < 0 ? null : 'and', 90); last = v;
    if (c.s) noun(c.s, v, 'tells', 180); if (c.o) noun(c.o, v, 'object', 0);
    if (c.t) put({ past: 'before', fut: 'after', imp: 'order' }[c.t], v, { past: 'from', fut: 'to', imp: 'from' }[c.t], -90);
    if (c.not) put('not', v, 'tells', -90); if (c.q && c.s !== 'who') put('question', v, 'tells', -90);
    for (const k of ['in', 'from', 'with', 'to']) if (c[k]) noun(c[k], v, k, 90);
  }
  return nodes;
}
// A fingerprint of the meaning alone, whatever the drawing looks like and whichever word is taken first.
const canon = (nodes, label) => { const N = nodes.map(() => []); nodes.forEach((n, i) => { if (n.up >= 0) { N[i].push([n.up, n.link || '', n.link && n.link !== 'and' && n.link !== 'tells' ? '<' : '']); N[n.up].push([i, n.link || '', n.link && n.link !== 'and' && n.link !== 'tells' ? '>' : '']); } }); const code = (i, from) => label(nodes[i]) + '(' + N[i].filter(q => q[0] !== from).map(q => q[1] + q[2] + code(q[0], i)).sort().join() + ')'; return nodes.map((_, i) => code(i, -1)).sort()[0]; };
const flat = (spec, up = -1, o = []) => { spec = [].concat(spec); const side = '>v<^'.indexOf(spec[0].at(-1)), named = side >= 0 && !PARTS[spec[0]], i = o.push({ m: named ? spec[0].slice(0, -1) : spec[0], up, want: named ? side * 90 : undefined }) - 1; for (const x of spec.slice(1)) flat(x, i, o); return o; };
export const formula = m => canon(flat(WORDS[m][0]), n => n.m), sentenceFormula = frame => canon(tree(frame), n => '[' + formula(n.m) + ']');

// ---- layout. Pieces never turn, or they would be hard to recognise, and nothing touches what it is not bonded to.
const curve = (x, y, r, n = 10) => star(n, r, 0).map((q, i, S) => [[x + q[0], y + q[1]], [x + S[(i + 1) % n][0], y + S[(i + 1) % n][1]]]);
const soft = S => S.map(s => Object.assign(s, { soft: 1 })); // a bond may brush past the dot or circle it ends on
const segsOf = q => [...q.lines.map(s => [s.a, s.b]), ...(q.rings || []).flatMap(([x, y, r]) => soft(curve(x, y, r, 8))), ...(q.dots || []).flatMap(([x, y]) => soft(curve(x, y, .2, 8))), ...(q.solids || []).flatMap(P => P.map((a, i) => [a, P[(i + 1) % P.length]]))];
const boxOf = S => { const b = [9e9, 9e9, -9e9, -9e9]; for (const s of S) for (const [x, y] of s) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
const shift = (s, f) => { const o = s.map(f); if (s.soft) o.soft = 1; return o; }, move = (S, [x, y]) => S.map(s => shift(s, q => [q[0] + x, q[1] + y])), near = (a, b, m) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m, join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const bendBy = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
function assemble(pieces, nodes, { reach, clear, wide, width, tight = clear * .5, pull = 0 }) {
  const reaches = (b, end) => { const m = Math.min(...b.map(e => Math.hypot(e[0] - end[0], e[1] - end[1]))); return m < 1e-6 || b.soft && m < .5; };
  const touch = (A, B, m) => A.some(a => B.some(b => apart(a, b) < m));
  let beam = [{ placed: [{ at: [0, 0], segs: pieces[0].segs, box: pieces[0].box, used: [] }], bonds: [], box: pieces[0].box, score: 0 }];
  for (let k = 1; k < nodes.length; k++) {
    const P = pieces[k], up = nodes[k].up, want = nodes[k].want, tries = [];
    beam.forEach(s => {
      const o = s.placed[up];
      pieces[up].ports.forEach((q, i) => { if (o.used.includes(i)) return;
        const start = [q[0] + o.at[0], q[1] + o.at[1]];
        for (const swing of pull ? [0, 25, -25, 50, -50] : [0, 20, -20]) { let hits = 0;
          for (const len of reach) { if (hits > 1) break; const dir = q[2] + swing, end = [start[0] + Math.cos(dir * D) * len, start[1] + Math.sin(dir * D) * len], bond = [start, end];
            P.ports.forEach((z, j) => { const off = bendBy(z[2], dir + 180); if (off > (pull ? 75 : 50)) return;
              const at = [end[0] - z[0], end[1] - z[1]], box = [P.box[0] + at[0], P.box[1] + at[1], P.box[2] + at[0], P.box[3] + at[1]], all = join(s.box, box), w = all[2] - all[0], h = all[3] - all[1];
              const seen = Math.atan2((box[1] + box[3]) / 2 - (o.box[1] + o.box[3]) / 2, (box[0] + box[2]) / 2 - (o.box[0] + o.box[2]) / 2) / D;
              const score = Math.max(w / wide, h) * 1.6 + (w + h) * .25 + s.bonds.reduce((t, b) => t + b.cost, 0) * 1, cost = len * .5 + off * .012 + Math.abs(swing) * .012 + (want !== undefined ? bendBy(seen, want) * (pull || .02) : 0);
              tries.push({ s, at, box, all, bond, i, j, score: score + cost, cost, k, swing, bb: boxOf([bond]) }); hits += 1 / P.ports.length; });
          } } });
    });
    tries.sort((a, b) => a.score - b.score || a.i - b.i || a.j - b.j); const next = [];
    for (const t of tries) { if (next.length >= width) break;
      let segs = null; const S = () => segs ||= move(P.segs, t.at), o = t.s.placed;
      if (o.some((q, x) => near(q.box, t.box, clear) && touch(S(), q.segs, clear) || near(q.box, t.bb, clear) && q.segs.some(b => { return !(x === up && reaches(b, t.bond[0])) && apart(t.bond, b) < (x === up ? tight : clear); }))) continue;
      if (S().some(b => !reaches(b, t.bond[1]) && apart(t.bond, b) < tight)) continue;
      if (t.s.bonds.some(b => touch(S(), [[b.a, b.b]], clear) || ![b.a, b.b].some(e => Math.hypot(e[0] - t.bond[0][0], e[1] - t.bond[0][1]) < 1e-6) && apart(t.bond, [b.a, b.b]) < (b.up === up || b.k === up ? tight : clear))) continue;
      next.push({ placed: [...o.map((q, x) => x === up ? { ...q, used: [...q.used, t.i] } : q), { at: t.at, segs: S(), box: t.box, used: [t.j] }], bonds: [...t.s.bonds, { a: t.bond[0], b: t.bond[1], up, k, link: nodes[k].link, cost: t.cost }], box: t.all, score: t.score });
    }
    if (!next.length) return null; beam = next;
  }
  return beam[0];
}
const lone = new Map(Object.entries(PARTS).map(([k, q]) => { const segs = segsOf(q); return [k, { segs, box: boxOf(segs), ports: q.ports }]; }));
const words = new Map();
// One word: { pieces: [{ id, at }], bonds, segs, box, ports }. Fixed for good, whatever the sentence or the culture.
export function wordShape(m) {
  if (words.has(m)) return words.get(m);
  const nodes = flat(WORDS[m][0]), P = nodes.map(n => lone.get(n.m)); let L = null;
  for (const clear of [.42, .34, .26]) L ||= assemble(P, nodes, { reach: [.4, .6, .85, 1.2], clear, wide: 1.15, width: 60 });
  if (!L) throw Error(`no room for ${m}`);
  const mid = [(L.box[0] + L.box[2]) / 2, (L.box[1] + L.box[3]) / 2], back = q => [q[0] - mid[0], q[1] - mid[1]];
  const o = { m, pieces: L.placed.map((q, i) => ({ id: nodes[i].m, at: back(q.at) })), bonds: L.bonds.map(b => ({ a: back(b.a), b: back(b.b) })), ports: L.placed.flatMap((q, i) => P[i].ports.filter((_, x) => !q.used.includes(x)).map(z => [...back([z[0] + q.at[0], z[1] + q.at[1]]), z[2]])) };
  o.segs = [...L.placed.flatMap(q => q.segs.map(s => shift(s, back))), ...o.bonds.map(b => [b.a, b.b])]; o.box = boxOf(o.segs); words.set(m, o); return o;
}
const memo = new Map();
export function layoutMeaning(frame, wide = 1.35) {
  const key = JSON.stringify(frame) + wide; if (memo.has(key)) return memo.get(key);
  const nodes = tree(frame), P = nodes.map(n => wordShape(n.m)); let L = null;
  for (const [clear, width] of [[.55, 40], [.45, 80], [.35, 160]]) L ||= assemble(P, nodes, { reach: [1, 1.4, 2, 2.8, 4, 5.5, 7.5], clear, wide, width, pull: .012 });
  const r = L && { nodes, words: L.placed.map((q, i) => ({ m: nodes[i].m, at: q.at })), links: L.bonds, box: L.box }; memo.set(key, r); return r;
}

// ---- how one culture draws it. Everything here bends, leans, stretches or thickens; nothing adds or removes a line.
export function dress(c) {
  const { g, p } = c, r = stream(g, 'dress'), wide = r.range(.93, 1.1), lean = Math.tan(p['script.slant'] * .8 * D), flip = p['script.direction'] === 'rtl' ? -1 : 1;
  const soft = ['brush', 'reed'].includes(p['script.medium']);
  return { map: ([x, y]) => [flip * (x * wide - y * lean), y / wide], bow: soft ? .04 + p['script.curve'] * .1 : 0, // more, and a house and a flame both turn into eggs
     flip, ink: { ...p, 'script.terminal': 'plain', 'script.slant': 0, 'script.weight': .034 + (p['script.weight'] - .05) / .08 * .032 } };
}
const U = 30; // outline() draws one grid step as 30
// Every outline runs the same way round, so overlapping shapes add up instead of cutting holes in each other.
const round = (P, f, hole) => { const Q = P.map(f), area = Q.reduce((s, [x, y], i) => { const [a, b] = Q[(i + 1) % Q.length]; return s + x * b - a * y; }, 0); return 'M' + (area < 0 === !!hole ? Q : Q.reverse()).map(q => q.map(v => +v.toFixed(1)).join(' ')).join('L') + 'Z'; };
export function drawPiece(id, d, at = [0, 0]) {
  const q = PARTS[id], put = v => d.map([v[0] + at[0], v[1] + at[1]]), big = v => put(v).map(x => x * U), R = .15 + d.ink['script.weight'] * 1.3;
  const strokes = q.lines.map((s, i) => ({ a: put(s.a), b: put(s.b), bend: bend(q, s, i, d) }));
  const box = ['woven', 'carved'].includes(d.ink['script.medium']), blob = (x, y, r) => round(star(box ? 4 : 14, box ? r * 1.2 : r, d.ink['script.medium'] === 'woven' ? 45 : 0).map(z => [z[0] + x, z[1] + y]), big);
  const t = d.ink['script.weight'] * 100 / U / 2, ring = ([x, y, r]) => { const f = (k, hole) => round(star(box ? 6 : 18, k).map(z => [z[0] + x, z[1] + y]), big, hole); return f(r + t) + f(Math.max(.05, r - t), true); };
  return outline(strokes, d.ink) + (q.dots || []).map(([x, y]) => blob(x, y, R)).join('') + (q.rings || []).map(ring).join('') + (q.solids || []).map(P => round(P, big)).join('');
}
const bend = (q, s, i, d) => s.stem ? 0 : s.bow ? d.bow * -d.flip * turnOf(q) : d.bow * .9 * (i % 2 ? 1 : -1);
const turnOf = q => Math.sign(q.lines.filter(s => s.bow).reduce((t, s) => t + s.a[0] * s.b[1] - s.b[0] * s.a[1], 0)) || 1;
export function drawWord(m, d) { const w = wordShape(m); return { pieces: w.pieces.map(q => ({ id: q.id, d: drawPiece(q.id, d, q.at) })), bonds: outline(w.bonds.map(b => ({ a: d.map(b.a), b: d.map(b.b), bend: 0 })), d.ink) }; }
// Links are thinner than words, so the eye can tell where a word ends.
export function drawLink(l, d) {
  const a = d.map(l.a).map(v => v * U), b = d.map(l.b).map(v => v * U), n = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / n, y = (b[1] - a[1]) / n, at = (t, o = 0) => [a[0] + x * n * t - y * o, a[1] + y * n * t + x * o].map(v => +v.toFixed(1)).join(' ');
  const line = (o, s = 0, e = 1) => `M${at(s, o)}L${at(e, o)}`, tri = (t, k) => `M${at(t + k * 8 / n)}L${at(t - k * 7 / n, 7.5)}L${at(t - k * 7 / n, -7.5)}Z`, circ = (t, r) => `M${at(t + r / n)}${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `L${at(t + r / n * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4))}`).join('')}Z`;
  if (l.link === 'object') return { line: line(3.4) + line(-3.4) };
  if (l.link === 'of') return { line: [0, .4, .8].map(s => line(0, s, s + .2)).join('') };
  if (l.link === 'in') return { line: line(0, 0, .5 - 7 / n) + line(0, .5 + 7 / n, 1) + circ(.5, 7) };
  if (l.link === 'with') return { line: line(0), fill: circ(.5, 6) };
  if (l.link === 'to' || l.link === 'from') return { line: line(0), fill: tri(.5, l.link === 'to' ? 1 : -1) };
  if (l.link === 'and') return { line: line(0) + `M${at(.5, 7)}L${at(.5, -7)}` };
  return { line: line(0) };
}
// The whole molecule in one culture's hand, ready to place: every word is drawn about its own middle.
export function drawMeaning(frame, c, wide) {
  const L = layoutMeaning(frame, wide), d = dress(c); if (!L) return null;
  const words = L.words.map(w => { const s = wordShape(w.m), B = [0, 2].flatMap(i => [1, 3].map(j => d.map([s.box[i], s.box[j]]))), x = B.map(q => q[0] * U), y = B.map(q => q[1] * U); return { m: w.m, ...drawWord(w.m, d), at: d.map(w.at).map(v => v * U), box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }; });
  const box = words.reduce((b, w) => join(b, [w.box[0] + w.at[0], w.box[1] + w.at[1], w.box[2] + w.at[0], w.box[3] + w.at[1]]), [9e9, 9e9, -9e9, -9e9]);
  return { words, links: L.links.map(l => ({ ...drawLink(l, d), link: l.link, up: l.up, k: l.k })), box: [box[0] - 8, box[1] - 8, box[2] + 8, box[3] + 8] };
}
// The order a language says it in: for each spoken word, which word of the molecule it is, or null for a word that only does grammar.
export function spoken(frame, L) {
  const nodes = tree(frame), left = nodes.map((n, i) => [HIDDEN[n.m] || n.m, i]).filter(q => !['past', 'future', 'command'].includes(q[0]));
  return L.say(frame).map(w => { let node = null; for (const [, m] of w.morphs) { const k = left.findIndex(q => q[0] === m || q[0] === '#' + m); if (k >= 0) { node = left[k][1]; left.splice(k, 1); break; } } return { f: w.f, node, extra: w.morphs.filter(q => /^[A-Z]+$/.test(q[1]) && q[1] !== 'I').map(q => q[1].toLowerCase()), sense: w.morphs.map(q => q[1]) }; });
}
// ---- English for the same frames, and sentences by chance
const THEY = { be: 'is', go: 'goes', cross: 'crosses' }, verb = (v, s) => s && !['I', 'you', 'we'].includes(s) ? THEY[v] || v + 's' : v;
const the = (x, bare) => { if (typeof x === 'string') x = { n: x }; return ['I', 'you', 'we', 'who'].includes(x.n) ? x.n : [bare ? '' : 'the', x.adj, x.n].filter(Boolean).join(' '); };
export const english = f => { const s = f.np ? the(f.np, true) : [the(f.s), verb(f.v, f.s.n || f.s), f.o && the(f.o), f.in && ({ night: 'at night', winter: 'in winter' }[f.in.n || f.in] || 'in ' + the(f.in))].filter(Boolean).join(' '); return f.np ? s : s[0].toUpperCase() + s.slice(1) + '.'; };
export const CHOICES = {
  who: ['child', 'mother', 'friend', 'stranger', 'ruler', 'horse', 'bird', 'fish', 'moon', 'sun', 'sea', 'river', 'mountain', 'wind', 'star'],
  does: ['see', 'remember', 'fear', 'love', 'know', 'hold', 'keep', 'take', 'make', 'build', 'open', 'close', 'cross', 'eat'],
  what: ['car', 'ship', 'bridge', 'house', 'city', 'gate', 'market', 'wall', 'bell', 'road', 'river', 'sea', 'mountain', 'forest', 'desert', 'tree', 'bread', 'iron', 'fire', 'star', 'horse', 'bird', 'fish', 'child', 'friend', 'stranger', 'ruler', 'name', 'word', 'song', 'law', 'debt'],
  like: ['blue', 'red', 'white', 'black', 'big', 'small', 'old', 'new', 'good', 'cold', 'deep', 'long', 'quiet'], where: ['night', 'winter', 'forest', 'city', 'desert', 'field', 'market', 'rain'],
};
// size 0 is a described thing, 1 is who does what, 2 adds a description, 3 adds a second one and a place.
export function anySentence(r, size = 1 + r.int(3)) {
  const o = r.pick(CHOICES.what), adj = r.pick(CHOICES.like); if (!size) return { np: { n: o, adj } };
  let s = r.pick(CHOICES.who); while (s === o) s = r.pick(CHOICES.who); const f = { v: r.pick(CHOICES.does), s, o }, first = r.chance(.5);
  if (size > 1) { if (first) f.s = { n: s, adj }; else f.o = { n: o, adj }; }
  if (size > 2) { let b = r.pick(CHOICES.like); while (b === adj) b = r.pick(CHOICES.like); if (first) f.o = { n: o, adj: b }; else f.s = { n: s, adj: b }; let w = r.pick(CHOICES.where); while (w === o) w = r.pick(CHOICES.where); f.in = w; }
  return f;
}
