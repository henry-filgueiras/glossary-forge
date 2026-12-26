// "The quick brown fox jumps over the lazy dog", twice over.
// pangram(L): a sentence in one culture's own language that uses every one of its letters.
// showcase(): a few cultures that between them use every option the forge has.
import { random, express, dialsOf, SCHEMA, Rng, hash } from './genome.js';
import { PREFIX } from './kin.js';
import { makeLanguage } from './language.js';
import { makeScript } from './script.js';
import { makeInsignia } from './insignia.js';

const DOES = { see: 'sees', take: 'takes', hold: 'holds', keep: 'keeps', eat: 'eats', know: 'knows', open: 'opens', close: 'closes', cross: 'crosses', remember: 'remembers', fear: 'fears', love: 'loves', build: 'builds', make: 'makes' };
const NOUNS = 'river sea mountain forest desert field road gate bridge house city ship stone moon star winter wind hand heart child mother friend stranger ruler name horse bird fish tree market bell wall debt song water plain salt grain bread fire sun night rain mouth word law'.split(' ');
const ADJS = 'big small old new good red white black cold deep long quiet'.split(' ');
const PREPS = ['in', 'from', 'with'];
const SLOTS = [ADJS, NOUNS, Object.keys(DOES), ADJS, NOUNS, PREPS, NOUNS];
export function pangram(L, seed = L.name) {
  const ids = [...L.consonants, ...L.vowels].map(x => x.id), bit = Object.fromEntries(ids.map((x, i) => [x, 1 << i])), mask = {};
  const of = w => mask[w] ??= [...L.words[w]].reduce((m, c) => m | bit[c], 0), count = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  const reach = SLOTS.flat().reduce((m, w) => m | of(w), 0), r = new Rng(hash(seed + '|pangram')); let best = null;
  // one clause if it can be done, then two, then three; within that, the fewest letters written
  for (let k = 1; k <= 3 && !(best?.gap === 0); k++) {
    const slots = Array.from({ length: k }, () => SLOTS).flat();
    for (let t = 0; t < 60; t++) {
      const pick = slots.map(o => r.pick(o)); let low = Infinity;
      for (let turn = 0; turn < 8; turn++) {
        let better = false;
        slots.forEach((opts, i) => {
          const rest = pick.reduce((m, w, j) => j === i ? m : m | of(w), 0), taken = new Set(pick.filter((_, j) => j !== i)), long = pick.reduce((n, w, j) => j === i ? n : n + L.words[w].length, 0);
          for (const w of opts) { if (!PREPS.includes(w) && taken.has(w)) continue; const c = count(reach & ~(rest | of(w))) * 1000 + long + L.words[w].length; if (c < low) { low = c; pick[i] = w; better = true; } }
        });
        if (!better) break;
      }
      const gap = Math.floor(low / 1000); if (!best || gap < best.gap || (gap === best.gap && k === best.k && low < best.low)) best = { gap, low, k, pick: [...pick] };
    }
  }
  const C = Array.from({ length: best.k }, (_, i) => best.pick.slice(i * 7, i * 7 + 7));
  const words = L.say(C.map(([sa, s, v, oa, o, p, n]) => ({ v, s: { n: s, adj: sa }, o: { n: o, adj: oa }, [p]: n }))), used = new Set(words.flatMap(w => [...w.f]));
  const said = C.map(([sa, s, v, oa, o, p, n]) => `the ${sa} ${s} ${DOES[v]} the ${oa} ${o} ${p} the ${n}`).join(', and ');
  return { words, en: said[0].toUpperCase() + said.slice(1) + '.', letters: ids.length, missing: ids.filter(x => !used.has(x)) };
}

// Everything a culture shows, after contradictions are settled. Colour counts as eight parts of the wheel.
export function traits(g) {
  const { p } = express(g), d = dialsOf(g.seed), out = SCHEMA.filter(s => s.kind === 'enum' && s.key !== 'culture.accent').map(s => `${s.key}=${p[s.key]}`);
  out.push(`fold=${p['culture.fold']}`, `colour=${Math.floor(p['culture.hue'] / 45)}`);
  for (const k in d) if (d[k] < .25 || d[k] > .75) out.push(`${k}=${d[k] < .5 ? 'low' : 'high'}`);
  return out;
}
// Demos are the public face, so two families of look-alikes are kept out by rule, and the rest by eye.
// Neither is removed from the engine: anyone breeding cultures can still meet them.
export function awkward(g) {
  const { p } = express(g), L = makeLanguage(g, p), I = makeInsignia(g, p, makeScript(g, p, L), L);
  if (p['script.curve'] < .5 && (I.spins || p['culture.fold'] > 5)) return 'an angular wheel or hooked arms: too close to extremist sun wheels and hooked crosses';
  if (p['culture.field'] === 'fess' && p['culture.hue'] >= 200 && p['culture.hue'] <= 280) return 'a blue emblem between blue bars: the flag of Israel';
  return REFUSED[g.seed] || null;
}
export const REFUSED = { 'kin-557': 'reads as the biohazard sign', 'kin-381': 'two matching S strokes', 'kin-309': 'red bars either side of a biohazard-like emblem' };
const complete = g => !pangram(makeLanguage(g, express(g).p)).missing.length;
export function showcase({ n = 8, from = 1200 } = {}) {
  // cultures that miss a letter or look awkward are set aside, and the search runs again
  for (const aside = new Set(); ;) {
    const s = cover(n, from, aside), short = s.genomes.filter(g => !complete(g) || awkward(g));
    if (!short.length) return s;
    for (const g of short) aside.add(g.seed);
  }
}
function cover(n, from, aside) {
  const all = Array.from({ length: from }, (_, i) => random(PREFIX + (i + 1))).filter(g => !aside.has(g.seed)), T = all.map(traits), names = [...new Set(T.flat())].sort(), at = new Map(names.map((x, i) => [x, i])), I = T.map(t => t.map(x => at.get(x)));
  const r = new Rng(hash('showcase')); let best = null;
  for (let t = 0; t < 40 && !(best?.got === names.length); t++) {
    const set = Array.from({ length: n }, () => r.int(all.length)), have = new Int16Array(names.length); let got = 0;
    const add = i => { for (const x of I[i]) if (!have[x]++) got++; }, drop = i => { for (const x of I[i]) if (!--have[x]) got--; };
    set.forEach(add);
    for (let moved = true; moved;) { moved = false; for (let j = 0; j < n; j++) { const was = set[j]; drop(was); let b = was, top = -1; for (let i = 0; i < all.length; i++) { let v = 0; for (const x of I[i]) if (!have[x]) v++; if (v > top || (v === top && i === was)) { top = v; b = i; } } const before = I[was].filter(x => !have[x]).length; set[j] = b; add(b); if (top > before) moved = true; } }
    if (!best || got > best.got) best = { got, set: [...set] };
  }
  const have = new Set(best.set.flatMap(i => T[i]));
  return { genomes: best.set.map(i => all[i]), total: names.length, shown: best.got, missing: names.filter(x => !have.has(x)) };
}
