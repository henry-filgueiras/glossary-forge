import { normalise, express, mutate, distance, Rng, hash } from './genome.js';
export { sections } from './codex.js';
import { makeScript, encode, setText, glyphSvg } from './script.js';
import { makeLanguage, samples } from './language.js';
import { makeInsignia } from './insignia.js';
import { check } from './checks.js';
import { lookalikes } from './famous.js';
import { pangram as sentence } from './pangram.js';
export * from './genome.js'; export * as picks from './picks.js'; export { pace, lineTime, timeOf, route } from './hand.js'; export { layout, apart } from './grow.js'; export { describe, PREFIX, MOLECULE, GROW } from './kin.js'; export { WORK } from './language.js'; export { usage, effort, mouth } from './usage.js'; export { pangram, showcase, traits } from './pangram.js'; export { encode, decode, setText, glyphSvg, itemName } from './script.js'; export { codex } from './codex.js';
// Everything a culture is seen to write: its letters, words, names and sample sentences.
export const written = c => [...c.L.consonants.map(x => x.id), ...c.L.vowels.map(x => x.id), ...Object.values(c.L.words), c.L.endonym, ...c.L.places.map(x => x.form), ...[...c.samples.flatMap(s => s.words), ...sentence(c.L).words].map(w => w.f)];
// In the molecule style, a word with the outline of a famous molecule has one letter redrawn, until none is left.
// The genome does not change: the same seed always ends up with the same letters.
function steerClear(g, p, L, samples) {
  const redrawn = [], steer = {}, asked = Object.keys(g.salts).filter(k => k.startsWith('letters:') && g.salts[k]); if (p['script.style'] !== 'molecule') return { S: makeScript(g, p, L), redrawn };
  const all = written({ L, samples }), plain = { ...g, salts: Object.fromEntries(Object.entries(g.salts).filter(([k]) => !k.startsWith('letters:'))) };
  const run = (g0, counts, S) => { for (let t = 0; t < 40; t++) {
    const hit = lookalikes(S, all)[0]; if (!hit) break;
    const [word, like] = hit, id = [...word].reverse().find(x => !L.vset.has(x)) || [...word].at(-1), k = 'letters:' + id; counts[k] = (counts[k] || 0) + 1;
    redrawn.push({ id, word, like }); S = makeScript(g0(), p, L, steer);
  } return S; };
  let S = run(() => plain, steer, makeScript(plain, p, L, steer)); if (!asked.length) return { S, redrawn };
  const salts = { ...g.salts }; S = run(() => ({ ...g, salts }), salts, makeScript({ ...g, salts }, p, L, steer)); // then the letters a person redrew, the same way
  return { S, redrawn };
}
export function build(genome, { checks = true } = {}) {
  const g = normalise(genome), { p, notes } = express(g), L = makeLanguage(g, p), sm = samples(L), { S, redrawn } = steerClear(g, p, L, sm), I = makeInsignia(g, p, S, L);
  const c = { g, p, notes, L, S, I, samples: sm, redrawn };
  c.write = (words, o) => setText(S, words.map(w => w.stop || w.digits ? w : { cells: encode(S, L, w.f || w, o) }), o);
  c.glyph = (id, size) => glyphSvg(S, id, size);
  if (checks) Object.assign(c, check(c));
  return c;
}
// n valid children. Invalid mutants are thrown away and counted, never shown.
export function brood(g, { n = 8, locks = [], rate = 2, salt = 0 } = {}) {
  const r = new Rng(hash(JSON.stringify(g) + salt)), kids = []; let rejected = 0;
  for (let t = 0; t < n * 12 && kids.length < n; t++) {
    const m = mutate(g, r, { locks, rate }); if (!m.log.length) continue;
    const c = build(m.genome); if (!c.valid) { rejected++; continue; } kids.push({ ...m, c });
  }
  return { kids, rejected };
}
// Unattended search: keeps the best scorers that are also unlike each other.
export function evolve(g, { gens = 6, pop = 6, locks = [], rate = 2, novelty = .4 } = {}) {
  let front = [{ genome: normalise(g), c: build(g), log: [] }]; const history = [];
  for (let i = 0; i < gens; i++) {
    const cand = [...front]; for (const f of front) cand.push(...brood(f.genome, { n: Math.ceil(pop * 2 / front.length), locks, rate, salt: i }).kids);
    const next = []; while (next.length < pop && cand.length) {
      const val = x => (x.c.valid ? x.c.score : -1) + novelty * Math.min(.5, ...next.map(y => distance(x.genome, y.genome)));
      cand.sort((a, b) => val(b) - val(a)); next.push(cand.shift());
    }
    front = next; history.push({ gen: i + 1, best: Math.max(...front.map(f => f.c.score)), mean: front.reduce((s, f) => s + f.c.score, 0) / front.length });
  }
  return { front, history };
}
