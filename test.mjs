import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { check } from './src/checks.js';
import { FAMOUS, parse, match, lookalikes, wordGraph } from './src/famous.js';
import { bare, bareFor, dist, tread, bumps, pinch, counters, TREAD } from './src/script.js';
import * as M from './src/meaning.js';
import { deal } from './src/usage.js'; import { usage, effort, mouth, timeOf, itemName } from './src/index.js'; import { TWIN, TURNS, turned, graph } from './src/script.js';
import { build, random, set, reroll, brood, normalise, codex, picks, pangram, showcase, traits, dialsOf, pace, route, written, layout, apart, Rng } from './src/index.js';
const N = +(process.env.N || 60), t0 = performance.now(); let n = 0;
const test = (name, f) => { const t = performance.now(); f(); n++; console.log(`ok  ${name}  (${(performance.now() - t).toFixed(0)} ms)`); };
const shapes = c => Object.fromEntries([...c.S.glyphs].map(([k, v]) => [k, v.d]));
const same = (a, b) => { const k = Object.keys(a).filter(x => x in b); return k.filter(x => a[x] === b[x]).length / k.length; };
test('same genome, same output, also after a JSON round trip', () => { const g = random('det'); assert.equal(codex(build(g)), codex(build(JSON.parse(JSON.stringify(g))))); assert.deepEqual(shapes(build(g)), shapes(build(g))); });
test(`${N} random seeds pass every hard check`, () => { for (let i = 0; i < N; i++) { const c = build(random('t' + i)); assert.ok(c.valid, `t${i}: ` + c.checks.filter(x => x.hard && !x.ok).map(x => x.id + ' ' + x.say)); } });
test('grammar edits leave every letter and root alone', () => { for (let i = 0; i < 10; i++) { const g = random('loc' + i), a = build(g, { checks: false }), b = build(set(set(g, 'grammar.order', g.genes['grammar.order'] === 'VSO' ? 'SOV' : 'VSO'), 'grammar.plural', 'double'), { checks: false }); assert.deepEqual(shapes(a), shapes(b)); assert.deepEqual(a.L.words, b.L.words); } });
test('hue edits leave everything but colour alone', () => { const g = random('hue'), a = build(g), b = build(set(g, 'culture.hue', (g.genes['culture.hue'] + 90) % 360)); assert.deepEqual(shapes(a), shapes(b)); assert.deepEqual(a.samples, b.samples); assert.notEqual(a.I.flag, b.I.flag); });
test('redrawing a letter changes that letter and nothing else, in any order', () => {
  const at = (c, id) => JSON.stringify(c.S.glyphs.get(id).strokes), bit = q => 'letters:' + itemName(q.id, q.kind), quick = g => build(g, { checks: false }); let n = 0, still = 0;
  for (let i = 0; i < 40; i++) for (const extra of [{}, { 'script.thrift': 1 }, { 'script.pairs': 'alike' }, { 'script.pairs': 'families' }]) {
    const g = Object.entries(extra).reduce((q, [k, v]) => set(q, k, v), random((i % 8 ? 'kin-' : 'mol-') + 'one' + i)), a = quick(g), L = [...a.S.glyphs.values()], x = L[i % L.length], y = L[(i * 7 + 3) % L.length], pair = id => a.S.twins.find(t => t.includes(id)) || [id];
    const b = quick(reroll(g, bit(x))); if (b.redrawn.length === a.redrawn.length) for (const q of L) if (!pair(x.id).includes(q.id)) assert.equal(at(b, q.id), at(a, q.id), `${g.seed}: ${x.id} moved ${q.id}`);
    n++; if (at(b, x.id) === at(a, x.id)) still++;
    if (x.id !== y.id) assert.deepEqual([...quick(reroll(reroll(g, bit(x)), bit(y))).S.glyphs.values()].map(q => q.d), [...quick(reroll(reroll(g, bit(y)), bit(x))).S.glyphs.values()].map(q => q.d), 'order');
  }
  assert.equal(still, 0, 'every tap brings a new shape');
});
test('locks hold through mutation', () => { const g = random('lock'), { kids } = brood(g, { n: 8, locks: ['script', 'sound', 'words'] }); assert.equal(kids.length, 8); for (const k of kids) for (const key in g.genes) if (/^(script|sound)/.test(key)) assert.equal(k.genome.genes[key], g.genes[key]); });
test('old genomes with missing genes load; bad values are refused', () => { const g = random('old'); delete g.genes['script.nib']; assert.deepEqual(normalise(g), random('old')); assert.throws(() => set(g, 'script.type', 'emoji')); assert.throws(() => set(g, 'nope', 1)); });
test('two-armed, four-armed and straight-stroked emblems equal their mirror image, so no hooked cross, sun wheel, Wolfsangel or S runes', () => {
  const seen = { fold: 0, straight: 0, free: 0 };
  for (const pre of ['sw', 'kin-sw']) for (let i = 0; i < 300; i++) {
    const c = build(i < 40 ? set(random(pre + i), 'culture.fold', 4) : random(pre + i), { checks: false }), fold = c.p['culture.fold'], straight = c.S.motif.filter(s => !s.bend).length >= 2;
    if (![2, 4].includes(fold) && !straight) { seen.free++; continue; }
    seen[straight ? 'straight' : 'fold']++; const m = [...c.I.sigil.matchAll(/rotate\(([\d.]+)\)[^"]*?scale\((-?)/g)]; assert.equal(m.length, fold * 2);
    for (const a of new Set(m.map(x => x[1]))) assert.deepEqual(m.filter(x => x[1] === a).map(x => x[2]).sort(), ['', '-']);
    if (fold === 4 && straight) assert.ok(!/<circle r="[\d.]+" fill="none"/.test(c.I.sigil), 'no cross in a ring');
  }
  assert.ok(Object.values(seen).every(n => n > 40), JSON.stringify(seen));
});
test('no blue emblem between blue bars on white, no blue cross on red', () => {
  const flag = (field, hue, accent) => { const c = build(set(set(set(random('fl'), 'culture.field', field), 'culture.hue', hue), 'culture.accent', accent), { checks: false }); return [c.I.flag, c.I.pal]; };
  for (let h = 200; h <= 290; h += 10) { const [f, pal] = flag('fess', h, 180); assert.ok(f.includes(`<rect x="0" y="48" width="300" height="104" fill="${pal.accent}"/>`)); }
  for (const [h, a] of [[0, 270], [20, 270], [355, 270], [40, 180]]) { const [f, pal] = flag('saltire', h, a); assert.ok(f.includes(`stroke="${pal.light}" stroke-width="26"`), `${h} ${a}`); }
  const [f, pal] = flag('saltire', 120, 90); assert.ok(f.includes(`stroke="${pal.accent}" stroke-width="26"`));
});
test('picks survive export and import, rebuild their genomes, and count honestly', () => {
  const parent = random('pick'), { kids } = brood(parent, { n: 4 }), e = picks.event({ id: 'a', at: 't', from: 'breed', locks: [], rate: 2, parent, kids, seen: new Set([2, 0]), chosen: 0 });
  const [b] = picks.parse(picks.toLines([e]) + picks.toLines([e])); assert.deepEqual(b, JSON.parse(JSON.stringify(e)));
  kids.forEach((k, i) => assert.deepEqual(picks.apply(b.parent, b.kids[i]), k.genome));
  const n = l => { const { adopted, undone, passed, unseen } = picks.summarise(l); return [adopted, undone, passed, unseen]; };
  assert.deepEqual(n([b]), [1, 0, 1, 2]); assert.deepEqual(n([{ ...b, undone: true }]), [0, 1, 1, 2]); assert.deepEqual(n([{ ...b, chosen: null }]), [0, 0, 2, 2]); assert.throws(() => picks.parse('nope'));
});
const demos = d => readdirSync(new URL(d, import.meta.url)).filter(x => x.endsWith('.json')).map(x => [x, JSON.parse(readFileSync(new URL(d + x, import.meta.url)))]);
test('the demos, early ones included, are still valid', () => { for (const d of ['demos/', 'demos/early/']) { const f = demos(d); assert.ok(f.length); for (const [x, g] of f) assert.ok(build(g).valid, x); } });
test('the demos between them show every option, each with a sentence that uses every letter', () => {
  const have = new Set(demos('demos/').flatMap(([x, g]) => { const P = pangram(build(g, { checks: false }).L); assert.deepEqual(P.missing, [], x); return traits(g); }));
  const all = new Set(); for (let i = 1; i <= 1200; i++) for (const t of traits(random((i % 6 ? 'kin-' : i % 12 ? 'mol-' : 'grow-') + i))) all.add(t);
  assert.deepEqual([...all].filter(t => !have.has(t)), []);
});
test('plain seeds keep the words they always had, and the letters they have had since 0.10.0', () => {
  const words = createHash('sha1'), letters = createHash('sha1');
  for (let i = 0; i < 40; i++) { const c = build(random('q' + i)); words.update(JSON.stringify([c.L.words, c.L.affixes, c.L.places, c.samples.map(s => s.words.map(w => w.f))])); letters.update([...c.S.glyphs.values()].map(v => v.d).join() + c.I.sign); }
  assert.equal(words.digest('hex'), 'fb5a146eac8b7923524a171db3edecea9dacb609'); assert.equal(letters.digest('hex'), 'd177229fe2142f9b57e426aeb5e6182fa57fe9ba');
});
test('no two letters are one shape moved or resized, in rows, molecules or branching words', () => {
  const sq = [[0, 0], [1, 0], [1, 1], [0, 1]], box = (k, x, y) => sq.map((q, i) => ({ a: [x + q[0] * k, y + q[1] * k], b: [x + sq[(i + 1) % 4][0] * k, y + sq[(i + 1) % 4][1] * k], bend: 0 }));
  assert.ok(dist(bare(box(1, 0, 0)), bare(box(1, .7, 1.2))) < 1e-6, 'moving'); assert.ok(dist(bare(box(1, 0, 0)), bare(box(1.8, 0, .5))) < .02, 'resizing');
  const his = set(set(random('kin-lzuyot'), 'script.style', 'molecule'), 'script.grow', 'free'); // where p and m were one pentagon at two heights
  for (const g of [his, ...['kin-b', 'mol-b', 'grow-b', 'b'].flatMap(s => Array.from({ length: 40 }, (_, i) => random(s + i)))]) {
    const c = build(g, { checks: false }), G = [...c.S.glyphs.values()].filter(q => q.sound || q.id[0] === '#').map(q => [q.id, q.kind === 'mark', bare(q.strokes)]);
    G.forEach((a, i) => G.slice(0, i).forEach(b => { if (a[1] === b[1]) assert.ok(dist(a[2], b[2]) > bareFor(c.p) - 1e-9, `${g.seed}: ${b[0]} and ${a[0]}`); }));
  }
});
test('molecules of meaning: every word has its own formula, and swapping who does what changes the sentence', () => {
  const seen = new Map(); for (const m of M.DICTIONARY) { const f = M.formula(m); assert.ok(!seen.has(f), `${m} and ${seen.get(f)}`); seen.set(f, m); M.wordShape(m); }
  assert.notEqual(M.sentenceFormula({ v: 'fear', s: 'horse', o: 'child' }), M.sentenceFormula({ v: 'fear', s: 'child', o: 'horse' }));
  assert.equal(M.PIECES.length, 23); assert.equal(M.DICTIONARY.length, 89);
});
test('every sentence fits, nothing in it touches what it is not bonded to, and every language can say it', () => {
  const r = new Rng(11), C = ['kin-r49', 'kin-r69', 'kin-r70', 'mol-3', 'q4'].map(s => build(random(s), { checks: false })), orders = new Set();
  for (let i = 0; i < 160; i++) {
    const f = M.anySentence(r, i % 4), L = M.layoutMeaning(f), say = M.english(f); assert.ok(L, say);
    const S = L.words.map(w => M.wordShape(w.m).segs.map(s => s.map(q => [q[0] + w.at[0], q[1] + w.at[1]])));
    S.forEach((a, x) => S.slice(0, x).forEach((b, y) => assert.ok(a.every(s => b.every(t => apart(s, t) > .3)), `${say} ${x} ${y}`)));
    const flat = C.map(c => { const o = M.spoken(f, c.L).map(w => w.node).filter(n => n !== null); assert.deepEqual([...o].sort((a, b) => a - b), M.tree(f).map((_, k) => k), `${c.g.seed}: ${say}`); return o.join(); }); if (i % 4) orders.add(new Set(flat).size > 1);
  }
  assert.deepEqual([...orders], [true]);
});
test('pieces learned in a plain hand are still nearest to themselves in other hands, mirrored or not', () => {
  const hand = k => ({ map: ([x, y]) => [k * x, y], bow: 0, flip: k }), K = M.PIECES.map(id => [id, bare(M.lines(id, hand(1))), bare(M.lines(id, hand(-1)))]); let wrong = 0, all = 0;
  K.forEach((a, i) => K.slice(0, i).forEach(b => assert.ok(Math.min(dist(a[1], b[1]), dist(a[1], b[2])) > .14, `${a[0]} and ${b[0]}`)));
  for (let i = 0; i < 120; i++) { const d = M.dress(build(random('kin-d' + i), { checks: false })); for (const [id] of K) { const b = bare(M.lines(id, d)), near = K.map(x => [Math.min(dist(b, x[1]), dist(b, x[2])), x[0]]).sort((x, y) => x[0] - y[0])[0][1]; all++; wrong += near !== id; } }
  console.log(`      ${wrong} of ${all} pieces look more like another`); assert.ok(wrong / all < .005);
});
test('drawing time: longer, more broken and more numerous strokes take longer, and order is chosen well', () => {
  const s = (a, b, bend = 0) => ({ a, b, bend }), ms = (...x) => route(x).ms;
  assert.ok(ms(s([0, 0], [0, 3])) > ms(s([0, 0], [0, 1]))); assert.ok(ms(s([0, 0], [0, 1]), s([0, 1], [0, 3])) - ms(s([0, 0], [0, 3])) < 1e-6);
  assert.ok(ms(s([0, 0], [0, 3]), s([2, 0], [2, 3])) > ms(s([0, 0], [0, 3]), s([0, 3], [2, 3])));
  const r = route([s([0, 0], [0, 1]), s([2, 2], [2, 1]), s([0, 1], [2, 1])]); assert.equal(r.lifts, 0); assert.equal(r.steps.length, 3);
});
test('strokes keep clear of each other and enclosed areas stay open', () => {
  const s = (a, b, bend = 0) => ({ a, b, bend }), thin = { 'script.weight': .05, 'script.terminal': 'plain' }, fat = { 'script.weight': .105, 'script.terminal': 'dot' };
  // the letter that started it: y in Wizesemis as it was before 0.10.0, four strokes, three of them fanning out of one corner
  const y = [s([2, 0], [2, 3], .35), s([2, 3], [1, 3], -.35), s([2, 3], [1, 1]), s([2, 3], [0, 0], .55)];
  assert.ok(tread(y, .105) > .9); assert.ok(bumps(y, fat)); assert.ok(pinch(y, fat) < 1);
  assert.equal(tread([s([0, 0], [2, 2]), s([2, 0], [0, 2])], .1), 0, 'a crossing is fine'); assert.equal(tread([s([0, 0], [0, 1]), s([0, 1], [0, 3])], .1), 0, 'so is carrying straight on');
  const tri = [s([0, 0], [1, 0]), s([1, 0], [0, 1]), s([0, 1], [0, 0])], box = [s([0, 0], [2, 0]), s([2, 0], [2, 2]), s([2, 2], [0, 2]), s([0, 2], [0, 0])];
  const a = counters(box, thin); assert.equal(a.length, 1); assert.ok(Math.abs(a[0].area - 4) < .3 && a[0].open < a[0].area); assert.ok(pinch(box, fat) > 1); assert.ok(pinch(tri, fat) < 1); assert.equal(counters(tri, { ...fat, 'script.weight': .13 }).length, 1, 'a hole that has filled in still counts');
  assert.equal(counters(tri.slice(0, 2), thin).length, 0, 'nothing enclosed'); assert.equal(counters([s([0, 0], [2, 2]), s([2, 0], [0, 2]), s([0, 0], [2, 0])], thin).length, 1, 'crossings enclose areas too');
  let n = 0, bad = 0; for (let i = 0; i < 80; i++) { const c = build(random((i % 4 ? 'kin-' : '') + 'clear' + i), { checks: false }); for (const q of c.S.glyphs.values()) { n++; if (tread(q.strokes, c.p['script.weight']) > TREAD || bumps(q.strokes, c.p) || pinch(q.strokes, c.p) < 1) bad++; } }
  console.log(`      ${bad} of ${n} letters break a rule`); assert.ok(bad / n < .005);
});
test('thrift hands quick shapes to busy letters and changes nothing else', () => {
  assert.deepEqual(deal(3, [30, 10, 20], [.5, .1, .4], 0), [0, 1, 2], 'off moves nothing'); assert.deepEqual(deal(3, [30, 10, 20], [.5, .1, .4], 1), [1, 0, 2], 'full: busiest gets quickest');
  let saved = 0; const N = 40; for (let i = 0; i < N; i++) {
    const g0 = random('kin-use' + i), a = build(g0), b = build(set(g0, 'script.thrift', 1)), shapes = (c, f) => [...c.S.glyphs.values()].filter(f).map(q => JSON.stringify(q.strokes)).sort().join();
    assert.equal(g0.genes['script.thrift'], 0, 'off until a person sets it'); assert.ok(b.valid, g0.seed); assert.deepEqual(b.L.words, a.L.words); assert.equal(b.I.sigil, a.I.sigil);
    const u = usage(b.S, b.L); assert.ok(Math.abs([...u.values()].reduce((x, y) => x + y) - 1) < 1e-9); assert.deepEqual([...u], [...usage(a.S, a.L)], 'usage does not depend on shapes');
    assert.equal(shapes(b, () => true), shapes(a, () => true), 'the same shapes, dealt again');
    const signed = q => q.strokes.some(s => s.dot || s.small), L = c => [...c.S.glyphs.values()]; assert.deepEqual(L(b).filter(q => q.kind === 'consonant' && signed(q)).map(q => q.id), L(a).filter(q => q.kind === 'consonant' && signed(q)).map(q => q.id), 'the voicing sign stays with its sounds');
    for (const f of [q => q.kind === 'mark', q => q.kind === 'consonant' && signed(q), q => !['mark', 'digit'].includes(q.kind) && !signed(q)]) { const o = L(b).filter(q => f(q) && u.has(q.id)).sort((x, y) => u.get(y.id) - u.get(x.id) || 0); o.slice(1).forEach((q, j) => assert.ok(u.get(q.id) === u.get(o[j].id) || timeOf(q).ms >= timeOf(o[j]).ms - 1e-6, `${g0.seed} ${q.id}`)); }
    saved += 1 - effort(b.S, b.L) / effort(a.S, a.L);
  }
  console.log(`      writing is ${(saved / N * 100).toFixed(1)}% quicker on average`); assert.ok(saved / N > .1);
  const m = random('mol-use'), x = build(m), y = build(set(m, 'script.thrift', 1)); for (const q of x.S.glyphs.values()) if (q.kind === 'consonant' && !y.redrawn.length && !x.redrawn.length) assert.equal(JSON.stringify(q.strokes), JSON.stringify(y.S.glyphs.get(q.id).strokes), 'rings show their sound');
});
test('pairs kept alike: a voiced consonant is its partner plus a mark, whatever else is set', () => {
  let n = 0; for (let i = 0; i < 60; i++) for (const t of [0, 1]) {
    const g = set(set(random('kin-pair' + i), 'script.pairs', 'alike'), 'script.thrift', t), c = build(g); assert.ok(c.valid, g.seed); const sign = s => s.dot || s.small;
    for (const [u, v] of c.S.twins) { n++; assert.equal(TWIN[v], u); const U = c.S.glyphs.get(u).strokes, V = c.S.glyphs.get(v).strokes; assert.deepEqual(V.slice(0, -1), U); assert.ok(sign(V.at(-1)) && !U.some(sign)); }
    for (const q of c.L.consonants) assert.equal(c.S.glyphs.get(q.id).strokes.some(sign), q.voiced, 'the mark means voiced, always'); assert.equal(c.S.glyphs.size, build(random(g.seed), { checks: false }).S.glyphs.size);
  }
  assert.ok(n > 150); assert.equal(random('kin-x').genes['script.pairs'], 'loose');
});
test('families share one shape, turned or at exactly half size, with exceptions', () => {
  const v = [{ a: [0, .5], b: [1, 2.5], bend: .35 }, { a: [1, 2.5], b: [2, 1.5], bend: 0 }], J = JSON.stringify;
  for (const t in TURNS) { const u = turned(v, t); assert.equal(graph(u), graph(v)); assert.ok(u.every((s, i) => Math.abs(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) - Math.hypot(v[i].b[0] - v[i].a[0], v[i].b[1] - v[i].a[1])) < 1e-5)); if (!t.startsWith('turned')) assert.equal(J(turned(u, t)), J(turned(v, 'upright')), t + ' twice is nothing'); }
  assert.equal(new Set(Object.keys(TURNS).map(t => J(turned(v, t)))).size, 8);
  let kept = 0, own = 0, small = 0; for (let i = 0; i < 60; i++) {
    const g = set(random((i % 5 ? 'kin-' : '') + 'fam' + i), 'script.pairs', 'families'), c = build(g), at = id => c.S.glyphs.get(id).strokes, plain = id => at(id).filter(s => !s.dot && !s.small); assert.ok(c.valid, g.seed);
    for (const f of c.S.families) { kept += f.members.length; own += f.own.length; for (const m of f.members) { small += m.small; assert.equal(J(plain(m.id)), J(turned(f.strokes, m.turn, m.small)), `${g.seed} ${m.id}`); const c1 = c.L.consonants.find(q => q.id === m.id); assert.equal(c1.place, f.place); if (m.usual) assert.deepEqual([m.turn, m.small], f.means[c1.manner], 'a turn means the same in every family'); } }
    assert.deepEqual([...c.S.glyphs.keys()], [...build(random(g.seed), { checks: false }).S.glyphs.keys()]);
  }
  console.log(`      ${(own / (own + kept) * 100).toFixed(0)}% of letters break away from their family, ${(small / kept * 100).toFixed(0)}% of the rest are small`); assert.ok(own / (own + kept) < .2 && small > 0);
});
test('ease makes everyday speech easier without changing which sounds exist', () => {
  let a = 0, b = 0; for (let i = 0; i < 60; i++) { const g = random((i % 4 ? 'kin-' : '') + 'ease' + i), x = build(g, { checks: false }), y = build(set(g, 'sound.ease', 1)); assert.equal(g.genes['sound.ease'], 0); assert.ok(y.valid, g.seed); assert.deepEqual(y.L.consonants.map(q => q.id), x.L.consonants.map(q => q.id)); a += mouth(x.S, x.L); b += mouth(y.S, y.L); }
  console.log(`      everyday speech is ${((1 - b / a) * 100).toFixed(0)}% easier`); assert.ok(b < a * .7);
});
test('the pace knob is hit, keeps letters distinct, and is off unless a person sets it', () => {
  for (const aim of [.3, .5, .8, .9]) { const got = []; for (let i = 0; i < 25; i++) { const c = build(set(random('kin-h' + i), 'script.pace', aim)); assert.ok(c.valid, `kin-h${i} at ${aim}`); got.push(pace(c.S).mean); } const m = got.reduce((a, b) => a + b) / got.length; assert.ok(Math.abs(m / aim - 1) < .15, `${aim} gave ${m.toFixed(2)}`); }
  assert.equal(random('x').genes['script.pace'], 0); for (const k of brood(random('kin-x'), { n: 12, rate: 5 }).kids) assert.equal(k.genome.genes['script.pace'], 0);
});
test('molecule letters pass every check, join up within words, and only appear when asked for', () => {
  for (let i = 0; i < 60; i++) {
    const c = build(random('mol-t' + i)), voiced = c.L.consonants.filter(x => x.voiced); assert.ok(c.valid, `mol-t${i}: ` + c.checks.filter(x => x.hard && !x.ok).map(x => x.say));
    for (const x of [...c.L.consonants, ...c.L.vowels]) assert.equal(c.S.glyphs.get(x.id).strokes.link.length, 2);
    const [a, b] = c.L.consonants, one = w => c.write([{ f: w }]).svg.split('<path').length; assert.equal(one(a.id + 'a' + b.id) - one(a.id) - one('a') - one(b.id) + 2, 2); // two bonds join three letters
  }
  const g = random('kin-9'); assert.equal(g.genes['script.style'], 'strokes'); for (const k of brood(g, { n: 12, rate: 5 }).kids) assert.equal(k.genome.genes['script.style'], 'strokes');
});
test('famous molecules are recognised, told apart from near misses, and never left in a culture', () => {
  for (const [name, text] of Object.entries(FAMOUS)) assert.equal(match(parse(text)), name);
  assert.equal(match(parse('C1CCCCC1')), null); // a plain ring is nobody
  assert.equal(match(parse('CCCC1CCC(CC1C)C')), null); // dopamine with one side group moved along
  let redrawn = 0, rtl = 0;
  for (let i = 0; i < 120; i++) { const c = build(random('mol-f' + i)); assert.deepEqual(lookalikes(c.S, written(c)), [], 'mol-f' + i); assert.ok(c.valid, 'mol-f' + i); if (c.redrawn.length) { redrawn++; if (c.S.dir === 'rtl') rtl++; assert.deepEqual(shapes(c), shapes(build(random('mol-f' + i)))); } }
  assert.ok(redrawn > 5 && rtl > 0, `${redrawn} redrawn, ${rtl} right to left`);
  // the graph must be the drawing: in a right-to-left word the next letter hangs off the previous one's left end
  const c = build(set(random('mol-f1'), 'script.direction', 'ltr'), { checks: false }), two = c.L.consonants[0].id + 'a', flat = a => JSON.stringify(a);
  assert.notEqual(flat(wordGraph({ ...c.S, dir: 'rtl' }, [...two])), flat(wordGraph(c.S, [...two])));
});
test('branching words always fit, never cross, bond in reading order, and turn every way', () => {
  const ways = { right: 0, down: 0, left: 0, up: 0 };
  for (let i = 0; i < 12; i++) {
    const c = build(random('grow-t' + i)); assert.ok(c.valid, 'grow-t' + i); assert.deepEqual(lookalikes(c.S, written(c)), []);
    for (const w of new Set(written(c))) {
      const L = layout(c.S, [...w]); assert.ok(L, `no room for ${w} in grow-t${i}`); assert.deepEqual(L.parts.map(q => q.id), [...w]); assert.equal(L.bonds.length, w.length);
      L.parts.forEach((a, x) => L.parts.slice(0, x).forEach(b => { for (const s of a.segs) for (const t of b.segs) assert.ok(apart(s, t) > 5, `${w} touches itself`); }));
      L.bonds.forEach((b, x) => { // bond x arrives at letter x, and stays away from every letter it does not join
        const near = k => Math.min(...L.parts[k].segs.flat().map(q => Math.hypot(q[0] - b.b[0], q[1] - b.b[1]))); assert.ok(near(x) < .01);
        L.parts.forEach((q, k) => { if (k !== x && k !== x - 1) for (const s of q.segs) assert.ok(apart([b.a, b.b], s) > 1); });
        if (x) ways[['right', 'down', 'left', 'up'][Math.round(Math.atan2(b.b[1] - b.a[1], b.b[0] - b.a[0]) / Math.PI * 2 + 4) % 4]]++;
      });
    }
  }
  assert.ok(Object.values(ways).every(n => n > 60), JSON.stringify(ways));
  assert.equal(build(random('mol-3')).p['script.grow'], 'row'); assert.equal(build(set(random('kin-3'), 'script.grow', 'free')).p['script.grow'], 'row');
});
test('the dials tie a culture together, and separate rolls do not', () => {
  const link = pre => { const G = Array.from({ length: 400 }, (_, i) => random(pre + i)), round = f => { const s = G.filter(f); return s.filter(g => g.genes['culture.arch'] === 'round').length / s.length; }; return round(g => g.genes['script.curve'] > .7) - round(g => g.genes['script.curve'] < .3); };
  assert.ok(link('kin-') > .5); assert.ok(Math.abs(link('c')) < .2); assert.equal(dialsOf('c1'), null);
  for (let i = 0; i < 60; i++) assert.ok(build(random('kin-t' + i)).valid, 'kin-t' + i);
});
// The checks must be able to fail, or passing them means nothing.
test('checks catch planted faults', () => {
  const plant = (id, f, g = random('bad')) => { const c = build(g); assert.ok(c.valid); f(c); const r = check(c); assert.deepEqual(r.checks.filter(x => x.hard && !x.ok).map(x => x.id), [id]); };
  plant('letters are distinct', c => { c.S.pairs[0][0] = .05; });
  plant('strokes suit the medium', c => { [...c.S.glyphs.values()][0].strokes.push({ a: [0, 1], b: [2, 1], bend: 0 }); }, set(random('bad'), 'script.medium', 'carved'));
  plant('no two words sound alike', c => { c.L.words.water = c.L.words.river; });
  plant('signs have contrast', c => { c.I.pal.light = c.I.pal.deep; });
  plant('words obey the sound rules', c => { c.L.violations = () => ['planted']; });
plant('writing reads back exactly', c => { const f = c.L.syllabify; c.L.syllabify = w => f(w).map(s => ({ ...s, co: [] })); }, set(set(random('bad'), 'script.type', 'block'), 'sound.coda', .8));
});
console.log(`${n} groups passed in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
