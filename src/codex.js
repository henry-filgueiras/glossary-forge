import { pace } from './hand.js';
// The codex is written from the live engine: every example is generated, none is typed in.
const T = {
  type: { alphabet: 'Every consonant and vowel has its own letter.', abugida: 'Letters are consonants with a built-in “a”. Marks change the vowel; one special mark silences it.', abjad: 'Letters are consonants. Vowels are left out in ordinary writing and added as marks only for teaching.', block: 'Sounds are stacked into one square per syllable: opening consonant left, vowel right, closing consonant below.' },
  dir: { ltr: 'left to right', rtl: 'right to left', ttb: 'top to bottom, columns running right to left' },
};
export function sections(c) {
  const { p, L, S, I, names: N } = c, w = L.words, ex = f => L.say(f).map(x => x.f).join(' '), A = L.affixes, mk = (f, g) => `“${ex(f)}”, ${g}`;
  const before = p['grammar.modifier'] === 'before', G = [];
  const rule = (h, t) => G.push([h, t]);
  rule('Word order', `Sentences run ${[...p['grammar.order']].map(k => ({ S: 'subject', O: 'object', V: 'verb' }[k])).join(', ')}: ${mk({ v: 'keep', s: 'we', o: 'law' }, 'we keep the law')}.`);
  rule('Describing words', `Adjectives, numbers and owners come ${before ? 'before' : 'after'} the noun: ${mk({ np: { n: 'city', adj: 'old' } }, 'old city')}; ${mk({ np: { n: 'hand', of: 'mother' } }, 'mother’s hand')}.`);
  rule('Place words', p['grammar.cases'] === 'full' ? `“To” and “in” are ${p['grammar.morph'] === 'particle' ? 'marker words' : 'noun endings'.replace('endings', p['grammar.morph'] === 'prefix' ? 'prefixes' : 'endings')} (${A.to}, ${A.in}). “From” and “with” are separate words placed ${p['grammar.adposition'] === 'pre' ? 'before' : 'after'} the noun.` : `“In”, “to”, “from” and “with” stand ${p['grammar.adposition'] === 'pre' ? 'before' : 'after'} the noun: ${w.in}, ${w.to}, ${w.from}, ${w.with}.`);
  rule('Marks', { suffix: 'Grammatical marks attach to the end of the word.', prefix: 'Grammatical marks attach to the front of the word.', particle: 'Grammatical marks are separate short words that follow the word they modify.' }[p['grammar.morph']] + (p['grammar.cases'] === 'none' ? ' Objects are unmarked, so order alone shows who does what.' : ` Objects take ${A.object}.`));
  rule('Time', `Past ${A.past}, future ${A.future}, command ${A.command}. The present is unmarked. ${mk({ v: 'come', s: 'child', t: 'past', ev: 'witnessed' }, 'the child came')}.`);
  if (p['grammar.evidential'] === 'yes') rule('Evidence', `Every past statement says how the speaker knows: ${A.witnessed} for things seen, ${A.reported} for things heard. Leaving it off is an error.`);
  rule('Plural', { none: 'Nouns have no plural. Numbers and context do the work.', mark: `Plural is marked with ${A.plural}: ${mk({ np: { n: 'bird', pl: 1 } }, 'birds')}.`, double: `Plural is made by saying the noun twice: ${mk({ np: { n: 'bird', pl: 1 } }, 'birds')}.` }[p['grammar.plural']]);
  rule('Negation and questions', `“Not” is ${w.not}, before the verb. A yes, no or “who” question adds ${w.question} at the ${p['grammar.order'].endsWith('V') ? 'end' : 'start'}.`);
  rule('Numbers', `Counting is in base ${p['grammar.base']}: ${Array.from({ length: p['grammar.base'] }, (_, i) => w['#' + i]).join(', ')}, then ${w['#base']} for ${p['grammar.base']}.`);
  if (L.harmony) rule('Vowel harmony', 'Front vowels (e, i, ü, ö) and back vowels (o, u, ë) never share a word. Marks change their vowel to match.');
  const X = [], cl = S.pairs.slice(0, 3).map(q => `${q[1]} and ${q[2]}`);
  const mol = p['script.style'] === 'molecule';
  X.push(T.type[S.type] + ` It is written ${T.dir[S.dir]}.`);
  if (mol) X.push('Consonants are rings, and the ring shows where in the mouth the sound is made. Voiced consonants carry double bonds. Vowels are zigzag chains. The letters of a word are bonded together, so each word is one molecule. ' + (p['script.grow'] === 'free' ? 'Words grow in every direction: start at the open circle and follow the bonds from letter to letter. Letters never rotate, and nothing touches that is not bonded. ' : '') + 'The shapes are invented. Words are kept away from the outlines of about fifty famous molecules, but one may still match something real.');
  else X.push({ carved: 'Made for a blade on wood: no curves, and no horizontal strokes, because a cut along the grain splits the plank.', woven: 'Made for thread: only horizontal, vertical and 45-degree strokes, all one thickness.', brush: 'Made for a brush: strokes start heavy and thin out, so very small text fills in.', reed: `Made for a broad pen held at ${p['script.nib']} degrees: thickness depends on direction.` }[p['script.medium']]);
  if (p['script.thrift']) X.push(`${p['script.thrift'] === 1 ? 'The letters used most have the quickest shapes' : 'Letters used often lean toward quicker shapes'}${mol ? ', among the vowels' : p['script.pairs'] === 'alike' ? '' : ', so related sounds need not look alike'}.`);
  if (S.families.length) {
    const f0 = S.families[0].means, seen = new Set(S.families.flatMap(f => f.members.filter(m => m.usual).map(m => L.consonants.find(c => c.id === m.id).manner))), SAY = { stop: 'stops', nasal: 'nasals', hiss: 'hisses', liquid: 'l sounds', burst: 'bursts, such as ch', trill: 'trills', glide: 'glides', catch: 'catches', side: 'side sounds' }, own = S.families.flatMap(f => f.own);
    G.push(['Letter families', `Sounds made in the same place share one shape. The turn shows how each is made: ${[...seen].map(m => `${SAY[m]} ${f0[m][1] ? 'half size' : f0[m][0]}`).join(', ')}. ${S.families.map(f => f.members.map(m => m.id).join(' ')).filter(Boolean).join('; ')}.`]);
    const odd = S.families.flatMap(f => f.members.filter(m => !m.usual).map(m => m.id)); X.push([odd.length && `Letters that take an unusual turn: ${odd.join(', ')}.`, own.length && `Letters with a shape of their own: ${own.join(', ')}.`, 'Mirrored letters are known to be hard for new readers, as b and d are.'].filter(Boolean).join(' '));
  }
  if (S.twins.length) X.push(`${S.twins.map(t => `${t[1]} is ${t[0]}`).join(', ')}, plus ${p['script.medium'] === 'carved' ? 'a nick' : 'a dot'}. Lose the mark and the pair cannot be told apart.`);
  if (p['sound.ease']) X.push('Common words lean toward sounds that are easy to say.');
  X.push(`Easiest letters to confuse: ${cl.join('; ')}.` + (N.mirror.length ? ` Mirror twins, a trap for learners: ${N.mirror.slice(0, 4).join(', ')}.` : ''));
  X.push(`Below about ${N.minpx} pixels tall, some letters merge.`);
  if (S.type === 'abjad') X.push(N.homographs.length ? `Unmarked spelling is ambiguous. ${N.homographs.slice(0, 3).map(h => h.join(' and ')).join('; ')} are written the same.` : 'Unmarked spelling loses vowels, but no two basic words currently collide.');
  const codas = [...L.codaOk]; X.push(codas.length ? `A syllable may close only with ${codas.join(', ')}. Foreign words get reshaped to fit.` : 'Syllables never close with a consonant, so foreign words gain extra vowels.');
  X.push(p['sound.clusters'] > 0 ? 'Two consonants open a syllable only as a stop plus l or r.' : 'No syllable opens with two consonants.');
  for (const r of c.redrawn || []) X.push(`The letter ${r.id} was redrawn, because ${r.word} had the outline of ${r.like}.`);
  for (const n of c.notes) X.push(`${n.gene} was ${n.from} in the genome but is expressed as ${n.to}: ${n.why}.`);
  return { grammar: G, limits: X };
}
export function codex(c) {
  const { p, L, S } = c, s = sections(c), o = [`# ${L.name}`, `“${L.endonymGloss}” · seed ${c.g.seed} · score ${c.score.toFixed(2)} · ${c.valid ? 'valid' : 'INVALID'}`, '', '## Sounds', '| Letter | IPA | As in |', '|---|---|---|', ...[...L.consonants, ...L.vowels].map(x => `| ${x.id} | ${x.ipa} | ${x.hint} |`), `\nStress falls on the ${{ initial: 'first', penult: 'second-to-last', final: 'last' }[p['sound.stress']]} syllable.`, '', '## Grammar', ...s.grammar.map(([h, t]) => `- **${h}.** ${t}`), '', '## Limits', ...s.limits.map(t => `- ${t}`), '', '## Writing by hand', (h => `About ${h.mean.toFixed(1)} seconds a letter with a pen, by estimate. Quickest ${h.letters[0].id} (${h.letters[0].s.toFixed(1)}), slowest ${h.letters.at(-1).id} (${h.letters.at(-1).s.toFixed(1)}).`)(pace(S)), '', '## Samples'];
  for (const x of c.samples) o.push(`\n**${x.kind}.** ${x.en}`, `> ${x.words.map(w => w.f).join(' ')}  `, `> /${x.words.map(w => L.ipa(w.f)).join(' ')}/  `, `> ${x.words.map(w => w.morphs.map(m => m[0]).join('-') + ' (' + w.morphs.map(m => m[1]).join('-') + ')').join(' ')}`);
  o.push('', '## Places', ...L.places.map(x => `- ${x.name}, “${x.gloss}”`), '', '## Vocabulary', L.vocabulary.map(k => `${k} ${L.words[k]}`).join(' · '), '', '## Presence', '| Place | Shows nothing | Likely carriers |', '|---|---|---|', ...c.presence.table.map(t => `| ${t.place} | ${Math.round(t.nothing * 100)}% | ${Object.entries(t.carriers).filter(q => q[1] > .02).map(q => `${q[0]} ${Math.round(q[1] * 100)}%`).join(', ')} |`), '', '## Checks', ...c.checks.map(x => `- ${x.ok ? 'pass' : x.hard ? 'FAIL' : 'weak'} · ${x.id}: ${x.say}`));
  return o.join('\n') + '\n';
}
