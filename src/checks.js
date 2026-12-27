import { floorFor, illegalStrokes, raster, dist, encode, decode } from './script.js';
import { contrast } from './insignia.js';
import { lookalikes } from './famous.js';
import { observe } from './presence.js';
const band = (v, lo, hi, soft) => v < lo ? Math.max(0, 1 - (lo - v) / soft) : v > hi ? Math.max(0, 1 - (v - hi) / soft) : 1;
export function check(c) {
  const { g, p, S, L, I, samples } = c, MIN = floorFor(p), out = [], N = c.names = {};
  const hard = (id, bad, say) => out.push({ id, hard: true, ok: !bad.length, score: bad.length ? 0 : 1, say: bad.length ? `${bad.length} failing: ${bad.slice(0, 4).join(', ')}` : say });
  const soft = (id, score, say) => out.push({ id, hard: false, ok: score >= .6, score, say });
  const forms = [...Object.values(L.words), ...samples.flatMap(s => s.words.map(w => w.f)), L.endonym, ...L.places.map(x => x.form)];
  hard('letters are distinct', S.pairs.filter(q => q[0] < MIN).map(q => q[1] + '/' + q[2]), `closest pair ${S.pairs[0][1]} and ${S.pairs[0][2]}, distance ${S.pairs[0][0].toFixed(2)} (floor ${MIN})`);
  if (p['script.style'] === 'molecule') { const seen = lookalikes(S, [...forms, ...L.consonants.map(x => x.id), ...L.vowels.map(x => x.id)]); hard('no word is a famous molecule', seen.map(x => x.join(' is ')), 'none shares its outline with about fifty well-known ones'); }
  hard('strokes suit the medium', [...S.glyphs.values()].filter(q => illegalStrokes(p['script.medium'], q.strokes).length).map(q => q.id), `every stroke can be made by ${p['script.medium'] === 'carved' ? 'carving' : p['script.medium'] === 'woven' ? 'weaving' : p['script.medium']}`);
  hard('words obey the sound rules', [...new Set(forms)].filter(w => L.violations(w).length).map(w => `${w} (${L.violations(w)[0]})`), `${new Set(forms).size} forms tested, inflected ones included`);
  const inv = {}; for (const [k, w] of Object.entries(L.words)) (inv[w] ||= []).push(k);
  hard('no two words sound alike', Object.entries(inv).filter(([, k]) => k.length > 1).map(([w]) => w), `${Object.keys(L.words).length} roots`);
  hard('writing reads back exactly', [...new Set(forms)].filter(w => decode(S, encode(S, L, w, { pointed: true })) !== w), S.type === 'abjad' ? 'with vowel marks added' : 'spelling to sound, no loss');
  const cr = contrast(I.pal.deep, I.pal.light); hard('signs have contrast', cr < 4.5 ? [cr.toFixed(1)] : [], `${cr.toFixed(1)} to 1`);
  // legibility: shrink every letter until some pair can no longer be told apart
  const ink = [6, 8, 10, 12, 14, 18, 24].find(h => { const R = S.pool.map(q => raster(S.glyphs.get(q.id).strokes, Math.round(h * .78), h)); const twin = (i, j) => S.twins.some(t => t.includes(S.pool[i].id) && t.includes(S.pool[j].id)); return R.every((a, i) => R.slice(0, i).every((b, j) => twin(i, j) || dist(a, b) > MIN / 2)); }) || 32, dot = S.twins.length ? Math.ceil(1.5 / (1.7 * p['script.weight'])) : 0, px = Math.max(ink, dot); N.minpx = px; // a pair told apart by its mark needs that mark to be about 1.5 pixels wide
  soft('readable when small', band(px, 0, 10, 14), `letters stay distinct down to about ${px} pixels tall`);
  const mir = []; const flip = st => st.map(s => s.dot ? { dot: [2 - s.dot[0], s.dot[1]] } : { ...s, a: [2 - s.a[0], s.a[1]], b: [2 - s.b[0], s.b[1]], bend: -s.bend });
  S.pool.forEach((a, i) => { const m = raster(flip(S.glyphs.get(a.id).strokes)); S.pool.slice(0, i).forEach(b => { if (!(a.fam && a.fam === b.fam) && dist(m, b.ra) < .1) mir.push(`${b.id}/${a.id}`); }); }); N.mirror = mir;
  soft('few mirror twins', band(mir.length, 0, 1, 4), mir.length ? `mirror pairs like b and d: ${mir.slice(0, 5).join(', ')}` : 'no letter is another one reversed');
  const redo = [...S.glyphs.values()].reduce((s, q) => s + q.tries, 0) / S.glyphs.size;
  soft('room for more letters', band(redo, 0, 3, 12), `${redo.toFixed(1)} redraws per letter to keep them distinct`);
  const len = samples.flatMap(s => s.words).reduce((s, w, _, a) => s + L.syllabify(w.f).length / a.length, 0); N.len = len;
  soft('comfortable word length', band(len, 1.6, 3, 1.5), `${len.toFixed(1)} syllables per word in running text`);
  if (S.type === 'abjad') { const h = {}; for (const w of Object.values(L.words)) (h[JSON.stringify(encode(S, L, w))] ||= []).push(w); const amb = Object.values(h).filter(q => q.length > 1); N.homographs = amb; const n = amb.flat().length / Object.keys(L.words).length; soft('few lookalike words', band(n, 0, .25, .5), `${Math.round(n * 100)}% of roots share a spelling without vowel marks`); }
  soft('signs are short', band(I.signGlyphs, 1, 7, 6), `the capital takes ${I.signGlyphs} written units`);
  const o = c.presence = observe(g, p);
  soft('recognisable from sparse cues', band(o.median, 2, 8, 12), `median ${o.median} places to be 95% sure, against five fixed rivals; 9 in 10 observers by ${o.p90}`);
  soft('not plastered everywhere', band(o.quiet, .2, .6, .3), `${Math.round(o.quiet * 100)}% of places show no identity at all`);
  const s = out.filter(x => !x.hard);
  return { checks: out, valid: out.every(x => !x.hard || x.ok), score: s.reduce((a, x) => a + x.score, 0) / s.length };
}
