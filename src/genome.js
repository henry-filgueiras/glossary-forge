// Genome = { seed, genes, salts }. Everything downstream is a pure function of it.
// Every random decision draws from its own named stream, so editing one part
// does not reshuffle the others. That locality is what makes the edit loop usable.
import { isKin, isMolecule, isGrown, DIALS, PULL, favour, spread } from './kin.js';
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
export class Rng {
  constructor(a) { this.a = a >>> 0; }
  f() { // mulberry32
    let t = (this.a = (this.a + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(n) { return Math.floor(this.f() * n); }
  range(a, b) { return a + (b - a) * this.f(); }
  chance(p) { return this.f() < p; }
  pick(xs) { return xs[this.int(xs.length)]; }
  weighted(xs, ws) {
    let r = this.f() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < xs.length; i++) if ((r -= ws[i]) < 0) return xs[i];
    return xs[xs.length - 1];
  }
}
export const stream = (g, path) => new Rng(hash(`${g.seed}|${path}|${g.salts?.[path] || 0}`));

const E = (key, opts, doc, w) => ({ key, kind: 'enum', opts, w: w || opts.map(() => 1), doc });
const N = (key, min, max, step, doc) => ({ key, kind: 'num', min, max, step, doc });
export const SCHEMA = [
  E('script.type', ['alphabet', 'abugida', 'abjad', 'block'], 'how glyphs map to sounds', [3, 3, 1.5, 2]),
  { ...E('script.style', ['strokes', 'molecule'], 'free strokes, or rings and chains joined by bonds'), still: 'strokes', hand: true },
  { ...E('script.grow', ['row', 'free'], 'molecule words only: along a line, or in every direction from a starting circle'), still: 'row', hand: true },
  E('script.direction', ['ltr', 'rtl', 'ttb'], 'reading direction', [4, 2, 2]),
  E('script.medium', ['carved', 'brush', 'reed', 'woven'], 'original writing medium; limits which strokes exist'),
  N('script.curve', 0, 1, .05, 'share of curved strokes, where the medium allows them'),
  N('script.strokes', 2, 4.5, .25, 'average strokes per letter'),
  { ...N('script.pace', 0, 1.2, .1, 'seconds to draw a letter by hand; 0 leaves it to the other genes, and under .3 letters cannot stay distinct; stroke letters top out near .9, molecules near 1.2'), still: 0, hand: true },
  { ...E('script.pairs', ['loose', 'alike', 'families'], 'alike: a voiced consonant is always its partner plus a mark, as g to k; families: sounds made in the same place also share one shape, turned'), still: 'loose', hand: true },
  { ...N('script.thrift', 0, 1, .1, 'how far the most used letters get the quickest shapes; 0 leaves shapes where they fell'), still: 0, hand: true },
  N('script.weight', .05, .13, .005, 'stroke thickness, in em'),
  N('script.contrast', 0, 1, .05, 'thick-to-thin variation'),
  N('script.nib', 0, 90, 5, 'pen angle in degrees (reed only)'),
  N('script.slant', -12, 12, 2, 'slant in degrees'),
  E('script.headline', ['none', 'top', 'base'], 'continuous bar joining the letters of a word', [4, 1, .6]),
  E('script.terminal', ['plain', 'dot', 'serif'], 'treatment of free stroke ends', [3, 1, 1]),
  N('script.coherence', 0, 1, .05, 'how often related sounds share a letter skeleton'),
  N('script.motif', .1, .9, .05, 'how strongly letters reuse the house motif'),
  N('sound.consonants', 8, 22, 1, 'consonant count'),
  N('sound.vowels', 3, 7, 1, 'vowel count'),
  { ...N('sound.ease', 0, 1, .1, 'how far common words lean toward sounds that are easy to say; changes the words'), still: 0, hand: true },
  { ...N('sound.throat', 0, 1, .05, 'lean toward sounds made far back in the throat; 0.5 is neutral'), still: .5 },
  N('sound.coda', 0, 1, .05, 'how often syllables end in a consonant'),
  E('sound.codaset', ['sonorant', 'any'], 'which consonants may end a syllable'),
  N('sound.clusters', 0, 1, .05, 'how often a consonant plus liquid opens a syllable'),
  E('sound.voicing', ['yes', 'no'], 'p/b, t/d, s/z contrast', [3, 1]),
  E('sound.harmony', ['no', 'yes'], 'front and back vowels do not mix in a word', [3, 1]),
  E('sound.stress', ['initial', 'penult', 'final'], 'which syllable is stressed'),
  E('grammar.order', ['SOV', 'SVO', 'VSO', 'VOS', 'OVS'], 'basic word order', [5, 4.5, 1.5, .5, .3]),
  E('grammar.modifier', ['before', 'after'], 'adjective, number and owner relative to the noun'),
  E('grammar.adposition', ['pre', 'post'], 'place words before or after the noun'),
  E('grammar.morph', ['suffix', 'prefix', 'particle'], 'how grammatical marks attach', [5, 1.5, 2]),
  E('grammar.cases', ['none', 'object', 'full'], 'which roles are marked on nouns'),
  E('grammar.evidential', ['no', 'yes'], 'past statements must mark witnessed or reported', [3, 1]),
  E('grammar.plural', ['none', 'mark', 'double'], 'plural strategy', [1, 3, 1]),
  E('grammar.base', [6, 8, 10, 12], 'number base', [1, 1.5, 4, 1.5]),
  E('culture.biome', ['coast', 'river', 'mountain', 'steppe', 'forest', 'desert'], 'tilts place names and sayings'),
  N('culture.hue', 0, 355, 5, 'main colour'),
  E('culture.accent', [40, 90, 150, 180, 270], 'accent hue offset in degrees'),
  N('culture.fold', 2, 8, 1, 'rotational symmetry of the sigil'),
  E('culture.field', ['plain', 'fess', 'pale', 'hoist', 'chevron', 'border', 'saltire'], 'flag division'),
  E('culture.arch', ['flat', 'round', 'pointed', 'stepped'], 'gateway opening'),
  E('culture.sign', ['slab', 'pointer', 'arched', 'notched'], 'road sign board'),
  N('culture.civic', .1, 1, .05, 'how much public places display identity'),
  N('culture.home', 0, .6, .05, 'how much private rooms display identity'),
];
export const BY_KEY = Object.fromEntries(SCHEMA.map(s => [s.key, s]));
const snap = (s, v) => +(Math.round((Math.min(s.max, Math.max(s.min, v)) - s.min) / s.step) * s.step + s.min).toFixed(4);

// The shared dials behind a kin seed, 0 to 1 each; null for every other seed.
export const dialsOf = seed => !isKin(seed) ? null : Object.fromEntries(Object.keys(DIALS).map(k => [k, spread(stream({ seed }, 'dial:' + k).f())]));
// A gene with `still` was added later: it keeps that value unless the dials move it, so older seeds never change.
export function random(seed) {
  const g = { v: 1, seed: String(seed), genes: {}, salts: {} }, dials = dialsOf(g.seed);
  for (const s of SCHEMA) {
    const r = stream(g, 'gene:' + s.key), pull = dials && PULL[s.key]?.(dials), like = dials && favour(s.key, dials);
    if (s.key === 'script.style') g.genes[s.key] = isMolecule(g.seed) ? 'molecule' : s.still;
    else if (s.key === 'script.grow') g.genes[s.key] = isGrown(g.seed) ? 'free' : s.still;
    else if (s.kind === 'enum' && s.hand) g.genes[s.key] = s.still;
    else if (s.kind === 'enum') g.genes[s.key] = r.weighted(s.opts, like ? s.w.map((w, i) => w * like(s.opts[i])) : s.w);
    else if (s.still !== undefined && !pull) g.genes[s.key] = s.still;
    else { const v = r.range(s.min, s.max); g.genes[s.key] = snap(s, pull ? v + (s.min + pull[0] * (s.max - s.min) - v) * pull[1] : v); }
  }
  return g;
}
// Fills missing genes, so genomes saved before a gene existed still load.
export function normalise(g) {
  const base = random(g.seed);
  for (const s of SCHEMA) if (g.genes && s.key in g.genes) base.genes[s.key] = coerce(s, g.genes[s.key]);
  if (g.salts && typeof g.salts === 'object') for (const k in g.salts) base.salts[k] = g.salts[k] | 0;
  return base;
}
export function coerce(s, v) {
  if (s.kind === 'num') { if (!Number.isFinite(+v)) throw Error(`${s.key} needs a number`); return snap(s, +v); }
  const o = s.opts.find(x => String(x) === String(v));
  if (o === undefined) throw Error(`${s.key} must be one of ${s.opts.join(', ')}`);
  return o;
}
export function set(g, key, v) {
  if (!BY_KEY[key]) throw Error(`unknown gene ${key}`);
  return { ...g, genes: { ...g.genes, [key]: coerce(BY_KEY[key], v) } };
}
export const reroll = (g, path) => ({ ...g, salts: { ...g.salts, [path]: (g.salts[path] || 0) + 1 } });

const REROLL = { script: ['motif', 'skeletons', 'letters'], sound: ['inventory'], grammar: ['affixes'], culture: ['sigil', 'names'], words: ['lexicon'] };
export const GROUPS = Object.keys(REROLL);
export function mutate(g, rng, { locks = [], rate = 2 } = {}) {
  const locked = k => locks.some(l => k === l || k.startsWith(l + '.'));
  const genes = SCHEMA.filter(s => !s.hand && !locked(s.key));
  const rolls = Object.entries(REROLL).filter(([k]) => !locks.includes(k)).flatMap(([, v]) => v);
  let out = { ...g, genes: { ...g.genes }, salts: { ...g.salts } }; const log = [];
  const n = 1 + rng.int(rate * 2);
  for (let i = 0; i < n; i++) {
    if (rolls.length && (!genes.length || rng.chance(.25))) { const p = rng.pick(rolls); out = reroll(out, p); log.push(`reroll ${p}`); continue; }
    if (!genes.length) break;
    const s = rng.pick(genes), was = out.genes[s.key];
    const v = s.kind === 'enum' ? rng.weighted(s.opts, s.w) : snap(s, was + rng.range(-.3, .3) * (s.max - s.min));
    if (v !== was) { out.genes[s.key] = v; log.push(`${s.key} ${was} → ${v}`); }
  }
  return { genome: out, log };
}
const ROLLED = SCHEMA.filter(s => !s.hand); // `hand` genes are only ever set by a person
export function distance(a, b) {
  let d = 0;
  for (const s of ROLLED) { const x = a.genes[s.key], y = b.genes[s.key]; d += s.kind === 'enum' ? +(x !== y) : Math.abs(x - y) / (s.max - s.min); }
  return d / ROLLED.length;
}
// Genes that contradict each other are resolved here, in the open, and reported.
export function express(g) {
  const p = { ...g.genes }, notes = [];
  const fix = (k, v, why) => { if (p[k] !== v) { notes.push({ gene: k, from: p[k], to: v, why }); p[k] = v; } };
  if (p['script.style'] === 'molecule') {
    fix('script.type', 'alphabet', 'every sound is its own ring or chain, bonded in a row');
    if (['carved', 'woven'].includes(p['script.medium'])) fix('script.medium', 'reed', 'rings need angles a blade or loom cannot follow');
    if (p['script.direction'] === 'ttb') fix('script.direction', 'ltr', 'bonds join letters side by side');
    fix('script.curve', 0, 'bonds are straight'); fix('script.contrast', 0, 'bonds are all one thickness'); fix('script.slant', 0, 'rings stand upright');
    fix('script.headline', 'none', 'the bonds already join the letters'); fix('script.terminal', 'plain', 'loose ends carry atoms instead');
    fix('culture.fold', 6, 'the emblem grows like a ring');
  }
  else p['script.grow'] = 'row'; // means nothing without bonds
  if (p['script.medium'] === 'carved') {
    fix('script.curve', 0, 'a blade cannot turn in wood');
    fix('script.headline', 'none', 'a cut along the grain splits the plank');
    if (p['script.strokes'] > 3.25) fix('script.strokes', 3.25, 'without horizontals, crowded letters all look alike');
  }
  if (p['script.medium'] === 'woven') {
    fix('script.curve', 0, 'thread steps on a grid');
    fix('script.slant', 0, 'thread steps on a grid');
    if (![2, 4, 8].includes(p['culture.fold'])) fix('culture.fold', p['culture.fold'] < 4 ? 2 : p['culture.fold'] < 7 ? 4 : 8, 'a loom only turns by quarter and eighth');
  }
  if (p['script.direction'] === 'ttb') fix('script.headline', 'none', 'vertical text has no shared line to hang from');
  if (p['script.type'] === 'block') fix('script.headline', 'none', 'stacked syllables have no shared line to hang from');
  if (p['sound.harmony'] === 'yes' && p['sound.vowels'] === 4) fix('sound.vowels', 5, 'harmony needs paired vowels');
  return { p, notes };
}
