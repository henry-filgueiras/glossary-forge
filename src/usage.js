// How hard does each letter work? The same few hundred plain sentences are said in every language, and the letters counted.
// Which words are common is a fixed assumption: the word list runs from common to rare, and the nth word is used about
// 1/n as often as the first, as in real languages. What each word sounds like, and so which letters it needs, is the culture's.
import { Rng, hash } from './genome.js';
import { VERBS, NOUNS, ADJS, WORK } from './language.js';
import { encode } from './script.js';
import { timeOf } from './hand.js';
const SENTENCES = 500, tail = l => l.map((_, i) => 1 / (i + 2)), W = new Map(); // i + 2 keeps the first word from drowning the rest
const pick = (r, l) => { if (!W.has(l)) W.set(l, tail(l)); return r.weighted(l, W.get(l)); };
let frames; const talk = () => frames ||= (r => Array.from({ length: SENTENCES }, () => {
  const thing = () => ({ n: pick(r, NOUNS), adj: r.chance(.2) ? pick(r, ADJS) : undefined, of: r.chance(.1) ? pick(r, NOUNS) : undefined, pl: r.chance(.25), num: r.chance(.04) ? 1 + r.int(3) : undefined });
  const one = () => { const t = r.weighted(['past', '', 'fut', 'imp'], [5, 4, 1.2, 1]), c = { v: pick(r, VERBS), t, ev: r.pick(['witnessed', 'reported']), not: r.chance(.1), q: t !== 'imp' && r.chance(.08) };
    if (t !== 'imp') c.s = r.chance(.5) ? r.weighted(['I', 'you', 'we', 'who'], [5, 4, 2, .5]) : thing(); if (r.chance(.6)) c.o = thing(); if (r.chance(.4)) c[r.weighted(['in', 'to', 'from', 'with'], [4, 3, 1.5, 1.5])] = thing(); return c; };
  return r.chance(.2) ? [one(), one()] : one();
}))(new Rng(hash('plain talk')));
const said = L => L.said ||= (m => { for (const f of talk()) for (const w of L.say(f)) m.set(w.f, (m.get(w.f) || 0) + 1); return m; })(new Map());
// S needs only { type, inherent }, so this can be asked before any letter is drawn. Returns id -> share of all letters written.
export function usage(S, L) {
  const n = new Map(); let all = 0;
  for (const [f, k] of said(L)) for (const c of encode(S, L, f)) for (const id of c.on ? [...c.on, c.v, ...c.co] : [c.base, ...c.marks]) { n.set(id, (n.get(id) || 0) + k); all += k; }
  return new Map([...n].sort((a, b) => b[1] - a[1]).map(([id, k]) => [id, k / all]));
}
// Seconds a letter takes on average in running text, which is not the plain average: common letters count for more.
export const effort = (S, L) => { let s = 0; for (const [id, k] of usage(S, L)) s += k * timeOf(S.glyphs.get(id)).ms / 1000; return s; };
// The same for the mouth: average work per sound in running text, 0 to 1. Marks and holders that stand for no sound are left out.
export const mouth = (S, L) => { let s = 0, n = 0; for (const [id, k] of usage(S, L)) if (id in WORK) { s += k * WORK[id]; n += k; } return s / n; };
// Who gets which shape? Both lists are ranked, and `thrift` slides each letter from the rank its own shape has (0: nothing
// moves) to the rank its usage earns (1: the most used letter gets the quickest shape). Returns the shapes, in letter order.
export function deal(n, ms, use, thrift) {
  const I = Array.from({ length: n }, (_, i) => i), quick = [...I].sort((a, b) => ms[a] - ms[b] || a - b), busy = [...I].sort((a, b) => use[b] - use[a] || a - b), own = [], due = [], out = [];
  quick.forEach((x, k) => own[x] = k); busy.forEach((x, k) => due[x] = k);
  [...I].sort((a, b) => (own[a] - own[b]) * (1 - thrift) + (due[a] - due[b]) * thrift || own[a] - own[b]).forEach((x, k) => out[x] = quick[k]); return out;
}
