// Does a molecule word happen to have the outline of a famous real molecule?
// Our letters carry no real atoms, so this compares bare outlines: which points are joined to which, ignoring what
// the atoms are and which bonds are double. Only whole words and whole letters count. Finding a plain ring
// inside a longer word means nothing: a hexagon is inside half of chemistry.
// The outlines are written as SMILES with every atom as C. This is a list of about fifty molecules people might
// recognise, not all of chemistry, so a word can still match something real that is not here.
export const FAMOUS = {
  'caffeine': 'CC1CCC2C1C(C)C(C(C)C2C)C',
  'theobromine': 'CC1CCC2C1C(C)CC(C)C2C',
  'nicotine': 'CC1CCCC1C2CCCCC2',
  'dopamine': 'C1CC(C(CC1CCC)C)C',
  'serotonin': 'C1CC2C(CC1C)C(CC2)CCC',
  'adrenaline': 'CCCC(C1CC(C(CC1)C)C)C',
  'noradrenaline': 'C1CC(C(CC1C(CC)C)C)C',
  'melatonin': 'CC(C)CCCC1CCC2C1CC(CC2)CC',
  'histamine': 'C1C(CCC1)CCC',
  'aspirin': 'CC(C)CC1CCCCC1C(C)C',
  'paracetamol': 'CC(C)CC1CCC(CC1)C',
  'ibuprofen': 'CC(C)CC1CCC(CC1)C(C)C(C)C',
  'amphetamine': 'CC(CC1CCCCC1)C',
  'methamphetamine': 'CC(CC1CCCCC1)CC',
  'MDMA': 'CC(CC1CC2C(CC1)CCC2)CC',
  'mescaline': 'CCC1CC(CC(C1CC)CC)CCC',
  'LSD': 'CCC(CC)C(C)C1CC(C2CC3CCC4CCCC(C34)C2C1)C',
  'psilocybin': 'CC(C)CCC1CCC2C1C(CCC2)CC(C)(C)C',
  'psilocin': 'CC(C)CCC1CCC2C1C(CCC2)C',
  'DMT': 'CC(C)CCC1CCC2CCCCC21',
  'THC': 'CCCCCC1CC(C2C3CC(CCC3C(CC2C1)(C)C)C)C',
  'CBD': 'CCCCCC1CC(C(C(C1)C)C2CC(CCC2C(C)C)C)C',
  'cocaine': 'CC1C2CCC1C(C(C2)CC(C)C3CCCCC3)C(C)CC',
  'heroin': 'CC(C)CC1CCC2C3CC4C5C2(C1CC5C(CC4)CC(C)C)CCC3C',
  'morphine': 'CC1CCC23C4C1CC5C2C(C(CC5)C)CC3C(CC4)C',
  'oxycodone': 'CC1CCC23C4C(C)CCC2(C1CC5C3C(C(CC5)CC)C4)C',
  'fentanyl': 'CCC(C)C(C1CCC(CC1)CCC2CCCCC2)C3CCCCC3',
  'ketamine': 'CCC1(CCCCC1C)C2CCCCC2C',
  'PCP': 'C1CCC(CC1)(C2CCCCC2)C3CCCCC3',
  'methadone': 'CCC(C)C(CC(C)C(C)C)(C1CCCCC1)C2CCCCC2',
  'diazepam': 'CC1C(C)CCC(C2C1CCC(C2)C)C3CCCCC3',
  'methylphenidate': 'CCC(C)C(C1CCCCC1)C2CCCCC2',
  'bupropion': 'CC(C(C)C1CC(CCC1)C)CC(C)(C)C',
  'fluoxetine': 'CCCCC(C1CCCCC1)CC2CCC(CC2)C(C)(C)C',
  'sertraline': 'CCC1CCC(C2CCCCC12)C3CC(C(CC3)C)C',
  'sildenafil': 'CCCC1CC(C2C1CC(CC2C)C3C(CCC(C3)C(C)(C)C4CCC(CC4)C)CCC)C',
  'thalidomide': 'C1CC(C)CC(C)C1C2C(C)C3CCCCC3C2C',
  'lidocaine': 'CCC(CC)CC(C)CC1C(CCCC1C)C',
  'penicillin G': 'CC1(C(C2C(C1)C(C2C)CC(C)CC3CCCCC3)C(C)C)C',
  'testosterone': 'CC12CCC3C(C1CCC2C)CCC4CC(C)CCC34C',
  'estradiol': 'CC12CCC3C(C1CCC2C)CCC4C3CCC(C4)C',
  'cholesterol': 'CC(C)CCCC(C)C1CCC2C1(CCC3C2CCC4C3(CCC(C4)C)C)C',
  'DDT': 'C1CC(CCC1C(C2CCC(CC2)C)C(C)(C)C)C',
  'capsaicin': 'CC(C)CCCCCCC(C)CCC1CC(C(CC1)C)CC',
  'vanillin': 'CCC1C(CCC(C1)CC)C',
  'menthol': 'CC1CCC(C(C1)C)C(C)C',
  'cinnamaldehyde': 'C1CCC(CC1)CCCC',
  'resveratrol': 'C1CC(CCC1CCC2CC(CC(C2)C)C)C',
  'glucose': 'C(C1C(C(C(C(C1)C)C)C)C)C',
  'sucrose': 'C(C1C(C(C(C(C1)CC2(C(C(C(C2)CC)C)C)CC)C)C)C)C',
  'vitamin C': 'C(C(C1C(C(C(C)C1)C)C)C)C',
  'vitamin A': 'CC1C(C(CCC1)(C)C)CCC(CCCC(CCC)C)C',
  'phenylalanine': 'C1CCC(CC1)CC(C(C)C)C',
  'tyrosine': 'C1CC(CCC1CC(C(C)C)C)C',
  'tryptophan': 'C1CCC2C(C1)C(CC2)CC(C(C)C)C',
};
export function parse(text) { // outline text to a graph: a list of neighbours for each point
  const adj = [], stack = [], open = {}; let prev = -1; const join = (a, b) => { adj[a].push(b); adj[b].push(a); };
  for (const c of text) {
    if (c === '(') stack.push(prev); else if (c === ')') prev = stack.pop();
    else if (c === 'C') { adj.push([]); const i = adj.length - 1; if (prev >= 0) join(prev, i); prev = i; }
    else if (c in open) { join(prev, open[c]); delete open[c]; } else open[c] = prev;
  }
  return adj;
}
// A fingerprint that does not depend on the order of the points: each point repeatedly takes in its neighbours' marks.
export function print(adj) {
  let m = adj.map(n => String(n.length));
  for (let t = 0; t < 8; t++) { const next = adj.map((n, i) => m[i] + '(' + n.map(j => m[j]).sort().join() + ')'), ids = new Map([...new Set(next)].sort().map((s, i) => [s, i])); m = next.map(s => String(ids.get(s))); if (t === 7) return `${adj.length}/${adj.reduce((s, n) => s + n.length, 0) / 2}/` + next.sort().join(' '); }
}
// Equal fingerprints are nearly always the same shape. This makes sure, by finding the actual matching.
export function same(A, B) {
  if (A.length !== B.length) return false; const map = Array(A.length).fill(-1), used = new Set(), order = [], seen = new Set();
  for (let s = 0; s < A.length; s++) if (!seen.has(s)) { const q = [s]; seen.add(s); while (q.length) { const v = q.shift(); order.push(v); for (const w of A[v]) if (!seen.has(w)) { seen.add(w); q.push(w); } } }
  const place = k => { if (k === order.length) return true; const v = order[k]; for (let w = 0; w < B.length; w++) if (!used.has(w) && A[v].length === B[w].length && A[v].every(x => map[x] < 0 || B[w].includes(map[x]))) { map[v] = w; used.add(w); if (place(k + 1)) return true; map[v] = -1; used.delete(w); } return false; };
  return place(0);
}
const size = adj => adj.length * 100 + adj.reduce((s, n) => s + n.length, 0) / 2, SIZES = new Set(), KNOWN = new Map(); for (const [name, text] of Object.entries(FAMOUS)) { const g = parse(text), k = print(g); SIZES.add(size(g)); KNOWN.set(k, [...(KNOWN.get(k) || []), [name, g]]); }
export const match = adj => !SIZES.has(size(adj)) ? null : KNOWN.get(print(adj))?.find(([, g]) => same(adj, g))?.[0] || null;

// One letter as a graph. Lines that end at the same place meet; the second line of a double bond adds nothing.
import { layout } from './grow.js';
const letterGraph = gl => gl.graph ||= (() => {
  const P = [], adj = [], point = q => { let i = P.findIndex(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < .1); if (i < 0) { i = P.push(q) - 1; adj.push([]); } return i; };
  for (const s of gl.strokes) if (!s.dot && !s.twin) { const a = point(s.a), b = point(s.b); if (a !== b && !adj[a].includes(b)) { adj[a].push(b); adj[b].push(a); } }
  return { adj, link: gl.strokes.link.map(point), at: q => P.findIndex(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < .1) };
})();
export function wordGraph(S, letters) {
  const grown = S.p['script.grow'] === 'free' && layout(S, letters);
  if (grown) { // bonded wherever the drawing bonds them; the starting circle is a mark, not an atom
    const out = [], L = letters.map(id => letterGraph(S.glyphs.get(id))), off = []; for (const { adj } of L) { off.push(out.length); const n = out.length; for (const x of adj) out.push(x.map(j => j + n)); }
    grown.bonds.slice(1).forEach((b, i) => { const u = off[i] + L[i].at(b.from), v = off[i + 1] + L[i + 1].at(b.to); out[u].push(v); out[v].push(u); }); return out;
  }
  const out = [], [into, from] = S.dir === 'rtl' ? [1, 0] : [0, 1]; let last = -1; // right-to-left words bond at the opposite ends
  for (const id of letters) { const { adj, link } = letterGraph(S.glyphs.get(id)), n = out.length; for (const x of adj) out.push(x.map(j => j + n)); if (last >= 0) { out[last].push(link[into] + n); out[link[into] + n].push(last); } last = link[from] + n; }
  return out;
}
// Every word and letter of a culture that has a famous outline: [[word, molecule], …].
export function lookalikes(S, words) {
  if (S.p['script.style'] !== 'molecule') return [];
  const out = []; for (const w of new Set(words)) { const L = [...w]; if (!L.every(x => S.glyphs.get(x)?.strokes.link)) continue;
    let n = 0, e = L.length - 1; for (const x of L) { const { adj } = letterGraph(S.glyphs.get(x)); n += adj.length; e += adj.reduce((s, v) => s + v.length, 0) / 2; } if (!SIZES.has(n * 100 + e)) continue; // cheap first
    const m = match(wordGraph(S, [...w])); if (m) out.push([w, m]); } return out;
}
