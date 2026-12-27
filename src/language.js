// Sounds, words and sentences. One romanised character per sound, so spelling round-trips.
import { stream } from './genome.js';
const C = (id, ipa, place, manner, voiced, weight, hint) => ({ id, ipa, place, manner, voiced: !!voiced, weight, hint });
export const CONSONANTS = [
  C('p', 'p', 'lip', 'stop', 0, 5, 'p in spin'), C('b', 'b', 'lip', 'stop', 1, 4, 'b in bed'), C('t', 't', 'ridge', 'stop', 0, 9, 't in stop'), C('d', 'd', 'ridge', 'stop', 1, 4, 'd in dog'),
  C('k', 'k', 'back', 'stop', 0, 9, 'k in sky'), C('g', 'ɡ', 'back', 'stop', 1, 4, 'g in go'), C('q', 'q', 'throat', 'stop', 0, 1.2, 'k said far back in the throat'), C('ʼ', 'ʔ', 'throat', 'catch', 0, 1.5, 'the catch in uh-oh'),
  C('m', 'm', 'lip', 'nasal', 0, 9, 'm in man'), C('n', 'n', 'ridge', 'nasal', 0, 9, 'n in no'), C('ŋ', 'ŋ', 'back', 'nasal', 0, 1.8, 'ng in sing'),
  C('f', 'f', 'lip', 'hiss', 0, 2.5, 'f in fan'), C('v', 'v', 'lip', 'hiss', 1, 1.8, 'v in van'), C('þ', 'θ', 'tongue', 'hiss', 0, .9, 'th in thin'), C('đ', 'ð', 'tongue', 'hiss', 1, .8, 'th in this'),
  C('s', 's', 'ridge', 'hiss', 0, 7, 's in sun'), C('z', 'z', 'ridge', 'hiss', 1, 1.8, 'z in zoo'), C('š', 'ʃ', 'tongue', 'hiss', 0, 3, 'sh in ship'), C('ž', 'ʒ', 'tongue', 'hiss', 1, 1, 's in measure'),
  C('x', 'x', 'back', 'hiss', 0, 2, 'ch in Scottish loch'), C('ğ', 'ɣ', 'back', 'hiss', 1, .9, 'g in Spanish lago'), C('h', 'h', 'throat', 'hiss', 0, 4, 'h in hat'),
  C('c', 'ts', 'ridge', 'burst', 0, 1.3, 'ts in cats'), C('č', 'tʃ', 'tongue', 'burst', 0, 2.8, 'ch in church'), C('j', 'dʒ', 'tongue', 'burst', 1, 1.8, 'j in jam'),
  C('l', 'l', 'ridge', 'liquid', 0, 6, 'l in let'), C('r', 'r', 'ridge', 'trill', 0, 6, 'rolled r in Spanish perro'), C('ł', 'ɬ', 'ridge', 'side', 0, .7, 'Welsh ll'), C('y', 'j', 'tongue', 'glide', 0, 5, 'y in yes'), C('w', 'w', 'lip', 'glide', 0, 4, 'w in wet'),
];
const V = (id, ipa, hint) => ({ id, ipa, hint });
const VOWELS = { a: V('a', 'a', 'a in father'), i: V('i', 'i', 'ee in see'), u: V('u', 'u', 'oo in food'), e: V('e', 'e', 'e in bed'), o: V('o', 'o', 'o in more'), ë: V('ë', 'ə', 'a in about'), ü: V('ü', 'y', 'ü in German über'), ö: V('ö', 'ø', 'ö in German schön') };
const VSETS = { 3: 'aiu', 4: 'aeiu', 5: 'aeiou', 6: 'aeiouë', 7: 'aeiouüö' };
// How much work each sound is to say, 0 to 1. A ranking by hand, not a measurement: plain stops, nasals and open vowels are
// easy, as they are for babies; sounds from far back, between the teeth or over the sides of the tongue are not.
export const WORK = { t: 0, m: 0, n: 0, p: .1, k: .1, s: .15, y: .15, w: .15, l: .2, d: .2, h: .2, b: .25, g: .35, f: .35, ŋ: .4, š: .4, v: .5, z: .5, č: .5, ʼ: .5, c: .6, j: .6, r: .6, ž: .65, x: .7, þ: .75, đ: .8, q: .85, ğ: .85, ł: .95, a: 0, i: .1, u: .1, e: .2, o: .2, ë: .25, ü: .6, ö: .65 };
const FRONT = 'eiüö', BACK = 'ouë', FLIP = { e: 'o', i: 'u', o: 'e', u: 'i', ü: 'u', ö: 'o', ë: 'e' };
const STOPS = ['stop', 'hiss', 'burst'], SONOR = ['nasal', 'liquid', 'trill'];

// Word list. Order is rough frequency: earlier words come out shorter.
const LEX = `be come go see give take hold keep make speak eat know open close cross remember fear love sleep build
water river sea mountain forest plain desert field road gate bridge house city ship stone iron salt grain bread fire sun moon star night day winter rain wind hand heart mouth child mother friend stranger ruler people word name law horse bird fish tree market bell wall debt song
big small old new good red white black cold deep long quiet`.split('\n').map(l => l.trim().split(' '));
export const [VERBS, NOUNS, ADJS] = LEX;
const FUNCT = ['I', 'you', 'we', 'who', 'and', 'not', 'in', 'to', 'from', 'with', 'question'];
const LATER = ['blue', 'car'];
const AFFIX = ['past', 'future', 'command', 'object', 'to', 'in', 'of', 'plural', 'witnessed', 'reported'];
const COMPOUND = { harbour: ['ship', 'house'], school: ['word', 'house'], capital: ['ruler', 'city'], winterroad: ['winter', 'road'], tollgate: ['debt', 'gate'], lighthouse: ['fire', 'wall'] };
export const BIOMES = { coast: ['sea', 'ship', 'fish'], river: ['river', 'bridge', 'fish'], mountain: ['mountain', 'stone', 'horse'], steppe: ['plain', 'horse', 'grain'], forest: ['forest', 'tree', 'bird'], desert: ['desert', 'star', 'salt'] };

// How far back each sound is made. sound.throat multiplies its chances; at 0.5 the factor is exactly 1.
const DEPTH = { throat: 1, back: .8, ridge: 0, tongue: -.2, lip: -.7 };
export function makeLanguage(g, p) {
  const weigh = c => c.weight * Math.exp((p['sound.throat'] - .5) * 3.2 * (c.manner === 'trill' ? .6 : c.id === 'h' ? 0 : c.manner === 'glide' || c.manner === 'liquid' ? -.8 : DEPTH[c.place]));
  // inventory: each sound has a fixed score, so changing the count only adds or removes at the margin
  const ir = c => stream({ ...g, seed: g.seed + '|snd|' + c.id }, 'inventory');
  const consonants = CONSONANTS.filter(c => p['sound.voicing'] === 'yes' || !c.voiced).map(c => ({ ...c, s: Math.pow(ir(c).f(), 1 / weigh(c)) })).sort((a, b) => b.s - a.s).slice(0, p['sound.consonants']);
  const need = (test, id) => { if (!consonants.some(test)) consonants[consonants.length - 1] = { ...CONSONANTS.find(c => c.id === id), s: 1 }; };
  need(c => STOPS.includes(c.manner), 't'); need(c => SONOR.includes(c.manner), 'n');
  consonants.sort((a, b) => CONSONANTS.findIndex(c => c.id === a.id) - CONSONANTS.findIndex(c => c.id === b.id));
  const vowels = [...VSETS[p['sound.vowels']]].map(v => VOWELS[v]), vset = new Set(vowels.map(v => v.id)), by = Object.fromEntries(consonants.map(c => [c.id, c]));
  const freq = id => { const r = stream({ ...g, seed: g.seed + '|frq|' + id }, 'inventory'); return .25 + r.f() ** 2 * 2; };
  const cw = consonants.map(c => freq(c.id) * Math.sqrt(weigh(c))), vw = vowels.map(v => v.id === 'a' ? 2.2 : freq(v.id));
  const codas = consonants.filter(c => p['sound.codaset'] === 'any' ? c.manner !== 'glide' && c.id !== 'h' : SONOR.includes(c.manner));
  const liquids = consonants.filter(c => c.manner === 'liquid' || c.manner === 'trill'), codaOk = new Set(p['sound.coda'] > 0 ? codas.map(c => c.id) : []);
  const clusterOk = (a, b) => p['sound.clusters'] > 0 && by[a]?.manner === 'stop' && ['liquid', 'trill'].includes(by[b]?.manner) && !(by[a].place === 'ridge' && b === 'l');
  const L = { consonants, vowels, vset, codaOk, clusterOk, p, by, words: {}, affixes: {}, harmony: p['sound.harmony'] === 'yes', biome: BIOMES[p['culture.biome']] };
  const isV = c => vset.has(c);

  L.syllabify = w => {
    const ph = [...w], N = ph.map((c, i) => isV(c) ? i : -1).filter(i => i >= 0), out = []; let start = 0;
    N.forEach((n, k) => {
      const next = N[k + 1] ?? ph.length, between = ph.slice(n + 1, next); let take = between.length;
      if (k < N.length - 1) { const on = between.length >= 2 && clusterOk(between.at(-2), between.at(-1)) ? 2 : Math.min(1, between.length); take = between.length - on; }
      out.push({ on: ph.slice(start, n), v: ph[n], co: between.slice(0, take) }); start = n + 1 + take;
    });
    return out;
  };
  L.violations = w => {
    const bad = [];
    for (const [i, s] of L.syllabify(w).entries()) {
      if (s.on.length > 2 || (s.on.length === 2 && !clusterOk(...s.on))) bad.push(`onset ${s.on.join('')}`);
      if (i && !s.on.length) bad.push('two vowels meet');
      if (s.co.length > 1 || s.co.some(c => !codaOk.has(c))) bad.push(`coda ${s.co.join('')}`);
    }
    const vs = [...w].filter(isV); if (L.harmony && vs.some(v => FRONT.includes(v)) && vs.some(v => BACK.includes(v))) bad.push('mixed harmony');
    return bad;
  };
  const classOf = w => { for (const c of [...w].reverse()) { if (FRONT.includes(c)) return 'F'; if (BACK.includes(c)) return 'B'; } return null; };
  const toClass = (w, cls) => !L.harmony || !cls ? w : [...w].map(c => isV(c) && (cls === 'F' ? BACK : FRONT).includes(c) ? (vset.has(FLIP[c]) ? FLIP[c] : 'a') : c).join('');
  // With ease, common words lean toward sounds that are little work, and toward open, simple syllables. `common` runs from
  // 1 for the smallest words down to 0 for the rarest. The set of sounds never changes, only how often each is used.
  const ease = p['sound.ease'], lean = (xs, ws, k) => k ? xs.map((x, i) => ws[i] * Math.exp(-7 * k * WORK[x.id])) : ws;
  const syl = (r, first, last, coda = p['sound.coda'] * .75, k = 0) => {
    coda *= 1 - .6 * k;
    let on = first && r.chance(.14) ? '' : r.weighted(consonants, lean(consonants, cw, k)).id;
    if (on && by[on].manner === 'stop' && liquids.length && r.chance(p['sound.clusters'] * .45 * (1 - .7 * k))) { const l = r.pick(liquids).id; if (clusterOk(on, l)) on += l; }
    const co = codaOk.size && r.chance(last ? coda : coda * .55) ? r.pick(codas).id : '';
    return on + r.weighted(vowels, lean(vowels, vw, k)).id + co;
  };
  const taken = new Set();
  const coin = (path, id, lens, common = .2) => {
    for (let t = 0; ; t++) {
      const r = stream({ ...g, seed: `${g.seed}|${id}|${t}|${g.salts[path + ':' + id] || 0}`, salts: g.salts }, path), n = r.pick(lens) + (t > 30 ? 1 : 0); let w = '';
      for (let i = 0; i < n; i++) w += syl(r, !i, i === n - 1, undefined, ease * common * Math.max(0, 1 - t / 80)); // the easy words run out
      w = toClass(w, classOf(w));
      if (w.length < 2 && t < 30 || taken.has(w) || /(.)\1/u.test(w) || L.violations(w).length) { if (t < 300) continue; }
      taken.add(w); return w;
    }
  };
  for (const f of FUNCT) L.words[f] = coin('lexicon', 'f:' + f, [1], 1);
  for (const l of [VERBS, NOUNS, ADJS]) l.forEach((w, i) => { L.words[w] = coin('lexicon', w, i < l.length / 3 ? [1, 2, 2] : [2, 2, 2, 3], 1 - .85 * i / l.length); });
  for (let i = 0; i < p['grammar.base']; i++) L.words['#' + i] = coin('lexicon', 'n' + i, [1, 1, 2], .6);
  L.words['#base'] = coin('lexicon', 'nbase', [2]);
  const affTaken = new Set();
  for (const a of AFFIX) for (let t = 0; ; t++) {
    const r = stream({ ...g, seed: `${g.seed}|aff|${a}|${t}` }, 'affixes'), w = syl(r, false, true, codaOk.size && t > 8 ? .5 : 0, ease * Math.max(0, 1 - t / 80)), key = L.harmony ? toClass(w, 'F') : w;
    if ((affTaken.has(key) || w.length > 3 || (p['grammar.morph'] === 'particle' && taken.has(w))) && t < 200) continue;
    affTaken.add(key); L.affixes[a] = w; break;
  }
  const glide = ['y', 'w', 'h', 'ʼ', 'n', 't'].find(c => by[c]) || consonants[0].id;
  L.join = (a, b) => { // repairs illegal seams; harmony spreads from the last vowel of a
    b = toClass(b, classOf(a)); const seams = [a + b, a + glide + b, a + 'a' + b, a + 'a' + glide + b];
    return seams.find(w => !L.violations(w).length && !/(.)\1/u.test(w)) || seams.find(w => !L.violations(w).length) || seams[3];
  };
  const pre = p['grammar.modifier'] === 'before', morph = p['grammar.morph'];
  L.compound = (m, h) => { const a = L.words[m] || L.compoundOf(m), b = L.words[h] || L.compoundOf(h); return pre ? L.join(a, b) : L.join(b, a); };
  L.compoundOf = c => { if (!COMPOUND[c]) throw Error(`no word for ${c}`); return L.compound(...COMPOUND[c]); };
  const late = {}; // words added after the first list. They are coined last and on request, so nothing older changes.
  const learn = m => { if (LATER.includes(m) && !late[m]) for (const x of LATER) late[x] = coin('lexicon', x, [2, 2, 3]); return late[m]; };
  const word = m => { const f = L.words[m] || learn(m) || L.compoundOf(m); return { f, morphs: [[f, m]] }; };
  const attach = (w, aff) => { // returns list of words
    const a = L.affixes[aff], tag = aff.toUpperCase();
    if (morph === 'particle') return [w, { f: a, morphs: [[a, tag]] }];
    if (morph === 'suffix') { const f = L.join(w.f, a); return [{ f, morphs: [...w.morphs, [f.slice(w.f.length), tag]] }]; }
    const h = toClass(a, classOf(w.f) ), f = [h + w.f, h + glide + w.f, h + 'a' + w.f].find(x => !L.violations(x).length && !/(.)\1/u.test(x)) || h + glide + w.f;
    return [{ f, morphs: [[f.slice(0, f.length - w.f.length), tag], ...w.morphs] }];
  };
  const affAll = (w, affs) => { let head = w, tail = []; for (const a of affs) { const [x, ...y] = attach(head, a); head = x; tail.push(...y); } return [head, ...tail]; };
  L.digits = n => { const b = p['grammar.base'], o = []; do { o.unshift(n % b); n = Math.floor(n / b); } while (n); return o; };
  const sayNum = n => { const b = p['grammar.base'], q = Math.floor(n / b), o = []; if (q) { if (q > 1) o.push(['#' + q, q]); o.push(['#base', b]); } if (n % b || !q) o.push(['#' + n % b, n % b]); return o.map(([k, v]) => ({ f: L.words[k], morphs: [[L.words[k], String(v)]] })); };
  const np = (x, role) => {
    if (typeof x === 'string') x = { n: x };
    const affs = [], pron = FUNCT.includes(x.n); let head = word(x.n), extra = [];
    if (x.pl) { if (p['grammar.plural'] === 'mark') affs.push('plural'); else if (p['grammar.plural'] === 'double') extra = [{ ...head, morphs: [[head.f, 'PLURAL']] }]; }
    if (role === 'object' && p['grammar.cases'] !== 'none') affs.push('object');
    if ((role === 'to' || role === 'in') && p['grammar.cases'] === 'full') affs.push(role);
    if (role === 'of') affs.push('of');
    const H = [...extra, ...affAll(head, affs)], mods = [];
    if (x.of) mods.push(np(x.of, 'of')); if (x.num) mods.push(sayNum(x.num)); if (x.adj) mods.push([word(x.adj)]);
    let out = pre ? [...mods.flat(), ...H] : [...H, ...[...mods].reverse().flat()];
    if (['to', 'in', 'from', 'with'].includes(role) && !((role === 'to' || role === 'in') && p['grammar.cases'] === 'full')) out = p['grammar.adposition'] === 'pre' ? [word(role), ...out] : [...out, word(role)];
    return out;
  };
  const clause = c => {
    const ev = c.t === 'past' && p['grammar.evidential'] === 'yes' ? [c.ev || 'reported'] : [], T = { past: 'past', fut: 'future', imp: 'command' }[c.t];
    const v = [...(c.not ? [word('not')] : []), ...affAll(word(c.v), [...(T ? [T] : []), ...ev])];
    const part = { S: c.s ? np(c.s, 'subject') : [], O: c.o ? np(c.o, 'object') : [], V: v }, obl = ['in', 'from', 'with', 'to'].flatMap(k => c[k] ? np(c[k], k) : []);
    let o = [...p['grammar.order']].flatMap(k => k === 'V' && p['grammar.order'].endsWith('V') ? [...obl, ...part.V] : part[k]);
    if (!p['grammar.order'].endsWith('V')) o.push(...obl);
    if (c.q) o = p['grammar.order'].endsWith('V') ? [...o, word('question')] : [word('question'), ...o];
    return o;
  };
  L.say = f => f.np ? np(f.np, 'subject') : [].concat(f).flatMap((c, i) => i ? [word('and'), ...clause(c)] : clause(c));
  L.ipa = w => { const s = L.syllabify(w), k = { initial: 0, penult: Math.max(0, s.length - 2), final: s.length - 1 }[p['sound.stress']]; return s.map((x, i) => (s.length > 1 && i === k ? 'ˈ' : i ? '.' : '') + [...x.on, x.v, ...x.co].map(c => by[c]?.ipa || VOWELS[c].ipa).join('')).join(''); };
  const r = stream(g, 'names'), B = L.biome, cap = w => w[0].toUpperCase() + w.slice(1);
  L.endonym = L.compound(r.pick(B), 'people'); L.name = cap(L.endonym); L.endonymGloss = B.find(b => L.compound(b, 'people') === L.endonym) + ' people';
  const seen = new Set(), places = []; 
  for (let t = 0; t < 200 && places.length < 6; t++) { const m = r.pick([...B, ...B, 'old', 'new', 'red', 'white', 'salt', 'stone']), h = !places.length ? 'city' : r.pick(['city', 'gate', 'bridge', 'house', 'market', B[0]]); if (m === h || seen.has(m + h)) continue; seen.add(m + h); const f = L.compound(m, h); places.push({ form: f, name: cap(f), gloss: `${m} ${h}` }); }
  L.places = places; L.capital = places[0]; L.vocabulary = [...NOUNS, ...VERBS, ...ADJS];
  return L;
}
export function samples(L) {
  const [a, b] = L.biome, S = [];
  const add = (kind, en, frame) => S.push({ kind, en, words: L.say(frame) });
  add('Gate inscription', 'Stranger, give iron and take bread.', [{ v: 'give', s: 'stranger', o: 'iron', t: 'imp' }, { v: 'take', o: 'bread', t: 'imp' }]);
  add('Proverb', `The old ${a} remembers its name.`, { v: 'remember', s: { n: a, adj: 'old' }, o: 'name' });
  add('Oath', 'We keep the law and the law keeps us.', [{ v: 'keep', s: 'we', o: 'law' }, { v: 'keep', s: 'law', o: 'we' }]);
  add('Chronicle', 'The ruler closed the harbour in winter.', { v: 'close', s: 'ruler', o: 'harbour', in: 'winter', t: 'past', ev: 'reported' });
  add('Witness statement', 'I saw three strangers at the gate.', { v: 'see', s: 'I', o: { n: 'stranger', num: 3, pl: 1 }, in: 'gate', t: 'past', ev: 'witnessed' });
  add('Warning notice', 'Do not cross the bridge at night.', { v: 'cross', o: 'bridge', in: 'night', not: 1, t: 'imp' });
  const built = ['ship', 'bridge'].includes(b) ? b : 'wall';
  add('Child’s question', `Who built the big ${built}?`, { v: 'build', s: 'who', o: { n: built, adj: 'big' }, t: 'past', q: 1 });
  add('Lullaby', 'The moon will see the sea, and, child, sleep.', [{ v: 'see', s: 'moon', o: 'sea', t: 'fut' }, { v: 'sleep', s: 'child', t: 'imp' }]);
  return S;
}
