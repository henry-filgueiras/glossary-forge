# glossary-forge

One genome (seed, genes, salts) in; a script, sounds, lexicon, grammar, translated samples, insignia and codex out. Plain JavaScript, no dependencies, Node 18+.

    node cli.mjs new coast1                         # writes coast1.json, prints checks
    node cli.mjs set coast1.json script.medium=reed grammar.order=VSO
    node cli.mjs reroll coast1.json letters:k       # redraw one letter
    node cli.mjs reroll coast1.json lexicon:water   # recoin one word
    node cli.mjs brood coast1.json --n 12 --lock script,sound   # brood/sheet.html
    node cli.mjs evolve coast1.json --gens 6 --pop 6
    node cli.mjs build coast1.json --o out/coast1   # codex.md, SVG glyphs, samples, insignia
    node cli.mjs sweep 1000                         # failure census over random seeds
    node cli.mjs pangram demos/narama.json          # a sentence using every letter
    node cli.mjs pace demos/narama.json             # seconds to draw each letter by hand
    node cli.mjs set coast1.json script.pace=0.6    # aim for 0.6 seconds a letter
    node cli.mjs showcase                           # search again for the demo set
    npm run watch                                   # tests on every save
    python3 -m http.server                          # then open index.html, the workbench

**[See the demo cultures](https://henry-filgueiras.github.io/glossary-forge/)** or [open the workbench](https://henry-filgueiras.github.io/glossary-forge/workbench.html).

## Edit loop
1. Change code. `sweep` shows which checks got worse, with example seeds.
2. `new <seed>` or type that seed into the workbench to see it.
3. Fix the generator, or add a rule in `express()` (genome.js) with its reason.

## Shared dials: seeds that start with `kin-`
`random('kin-x')` first rolls four dials (angle, density, symmetry, weight) and lets them tilt the genes, so a culture looks like the work of one people: curvy scripts get a round gateway about 80% of the time, against 25% by chance. Any other seed rolls each gene on its own, exactly as before; a test pins that. The tilts are the two tables in `src/kin.js`. Grammar and colour are left alone. The result is an ordinary genome, so everything else works on it unchanged. "New culture" in the workbench rolls `kin-` seeds; type a seed without the prefix for separate rolls.

## Molecule letters: seeds that start with `mol-`
`script.style=molecule` writes like structural formulas (`src/molecule.js`). Consonants are rings, and the ring shows where in the mouth the sound is made; voiced ones carry double bonds; vowels are zigzag chains; the letters of a word are bonded into one molecule. `mol-` seeds use it, with the same four dials as `kin-` seeds. Any other culture can be switched with `set F script.style=molecule` or the workbench button. No seed that existed before uses it. The shapes are invented. `src/famous.js` keeps every word and letter away from the bare outlines of about fifty well-known molecules (caffeine, dopamine, THC and so on): when one matches, a letter is redrawn, always the same way for the same seed, and the codex says so. Left alone, about one culture in six would have one. The check ignores atom types and double bonds, looks at whole words only, and is a list of famous shapes, not all of chemistry. Each structure on the list was checked against its formula. Its distinctness floor is .18, not .24, because the blurred comparison cannot tell a ring from an open chain; that number was picked by eye.

### Branching words: seeds that start with `grow-`
`script.grow=free` lets a molecule word turn up, down, left and right (`src/grow.js`) instead of running along a line. Each word starts at an open circle, and following the bonds from there gives its letters in order. Letters never rotate, and nothing touches or crosses anything it is not bonded to. The same word always takes the same shape in the same culture. The words themselves still run left to right or right to left.

## Molecules of meaning

`rosetta.html` shows several cultures saying one sentence in their own words and order, then folding it into one molecule. `src/meaning.js` holds it: 23 pieces, 89 words built from them ("ship: a house that goes on water"), and links that say who does what, so word order leaves no trace. The skeleton is the same in every culture. A culture only changes the hand: weight, lean, curve, stretch, medium, and mirror image if it writes right to left. Pieces never turn. It takes the same frames as `L.say`, so any sentence a culture can say, it can also draw. "Blue" and "car" were added to the word list for this; they are coined last and only on request, so no older word moved.

## Drawing time
`src/hand.js` estimates how long a person takes to draw a letter: it finds the quickest order for the strokes, then times lines and curves with the model from Cao and Zhai, "Modeling human performance of pen stroke gestures" (CHI 2007). In that study corners cost next to nothing by themselves, but short strokes are slow for their length. Pen lifts, dots and the letter height (8 mm) are **guesses**, and the study measured longer strokes than most of ours. The workbench lets people trace letters and compare; those timings stay in their browser.

`script.pace` is the knob: seconds per letter, 0.3 to 1.2, or 0 to leave it alone. Staying distinct always beats hitting the pace. Below 0.3 letters cannot stay distinct (0.6 for molecules, since a ring has many sides), and stroke letters top out near 0.9, because the rules below leave no room for more (molecules reach 1.2). It is off for every seed until a person sets it, and mutation never touches it. Carving and weaving would be far slower; the estimate is for copying with a pen.

## Busy letters, quick shapes
`node cli.mjs usage FILE` lists how often each letter is written and how long it takes to draw; the workbench shows the same under "Which letters work hardest". To count, `src/usage.js` says the same 500 plain sentences in every language. Which words are common is an assumption: the word list runs from common to rare, and the nth word is used about 1/n as often as the first.

`script.thrift` is the knob, 0 to 1. At 1 the most used letter gets the quickest shape, the next gets the next, and so on; between, letters lean that way. Letters only trade shapes, so nothing gets muddier or harder to tell apart, and everyday writing is about 14% quicker at 1. The price is that related sounds, such as k and g, stop looking alike, unless pairs are kept alike. Letters with the voicing sign trade only with each other, digits stay put, and in molecules only vowels trade, because a ring shows how its consonant is said. It is 0 for every seed until a person sets it.

`script.pairs=alike` makes each voiced consonant its partner plus a mark, always: g is k with a dot. The pair then queues as one letter with the work of both, and redrawing either redraws both. Left `loose`, pairs only sometimes share a skeleton. A pair differs by its mark alone, so it is exempt from the usual distance check; the mark must instead keep clear of the letter.

`script.pairs=families` goes further: sounds made in the same place in the mouth share one shape, and the turn shows how each is made. In one culture stops might stand upright, nasals upside down and hisses a quarter turned, in every family alike. There are eight turns and two sizes, one exactly half the other. Three rules keep it readable:
- Two families should not be the same graph of strokes. If both would be a V, one looks for another shape, and if it must stay a V it has to look very different.
- No unrelated letter may be any turn of a family's shape, so there is only ever one trident.
- Exceptions are fine. A letter whose usual turn is unclear takes another turn or the small size, and if none works it breaks away and gets its own shape. About one in seven does, more in carved scripts, because a blade cannot cut every turn. Redrawing a letter makes it break away too.

Canadian Aboriginal syllabics turn letters like this, though there the turn gives the vowel. Mirrored letters are known to be hard for new readers, as b and d are, so this is a trade. With `script.thrift`, whole families queue for the quick shapes.

`sound.ease`, 0 to 1, does the same for the mouth: common words lean toward sounds that are little work (`WORK` in `src/language.js`, a ranking by hand, not a measurement) and toward simple syllables. At 1 everyday speech takes a little over half the work. The set of sounds stays, but the words change, names included.

All three are off for every seed until a person sets them. The workbench has them at the top, under "Shape the language".

## Redrawing a letter
`reroll FILE letters:k` changes k and nothing else, and a new shape is never close to the old one. Order does not matter: the genome only counts redraws. Until 0.12.0 a letter's first redraw moved a neighbour more than half the time, and about one time in nine a neighbour took the old shape, so it looked as if the wrong letter had changed. Genomes with letters redrawn before then may show a different shape for them.

## Clear strokes
Since 0.10.0 every stroke letter obeys three rules, all in `src/script.js` and all aware of stroke width. Before them about 36% of letters broke at least one; now about 1 in 2,000 does.
- **No treading beside a line that is already there** (`tread`): at most 45% of a stroke may run within a sliver of other ink. Crossings, corners and carrying straight on are fine. The old check, `overlaps()`, only caught exact retraces.
- **Loose ends don't bump** (`bumps`): a ball or serif keeps clear of strokes it doesn't belong to.
- **Enclosed areas stay open** (`counters`, `pinch`): each area the bare centre lines enclose must keep a minimum of daylight once inked, 0.35 of a grid square or 3.5 stroke widths squared, whichever is more. Measuring from the centre lines means a hole that has filled in completely still counts.

The limits were set by eye. Telling letters apart still comes first, so they give way when nothing else is left. A muddy try earns another draw, never an extra stroke. This redrew about 60% of the letters of older seeds; their words did not change, nor did molecule letters or emblems.

## Picks: a record of taste
The workbench logs each batch of mutants: which were on screen, which you adopted, passed over or undid. "Copy picks" exports JSON lines. Save them as `picks/<date>.jsonl`, then:

    node cli.mjs picks picks/*.jsonl                # adoption rate per changed gene

Overlapping exports are safe to combine. Each event records the engine version: bump `ENGINE` in picks.js when the same genome starts to look or sound different. Nothing learns from the log yet; it needs about 100 picks first.

## Demos and site
`demos/*.json` work like "The quick brown fox": between them the ten show every option the forge has (each choice in the schema, every sigil fold, eight parts of the colour wheel, both ends of each dial, and both letter styles, in rows and branching), and each has a sentence in its own language that uses all its letters. `showcase()` finds the set, and tests fail if an option you add is not shown. Look at every emblem yourself before publishing. The ninth, Cahaklekete, is the molecule one. The first eight ever made, picked for high scores, are in `demos/early/`, and links to them still work. `npm run site` builds `site/`; `npm run publish-site` pushes it to the `gh-pages` branch. Only the gallery, `rosetta.html`, `people.html`, the workbench, `src/`, the two `worlds/` files the people page needs and the demos are published, never `picks/`.

## Rules that keep it workable
- Every random choice uses its own named stream, `stream(g, 'path')`. Never share one between features.
- Contradicting genes are resolved only in `express()`, and each override is reported in the codex.
- The codex is generated from the engine, examples included.
- Hard checks reject; soft checks score.
- Loaded symbols are designed out, not filtered. An emblem with two or four arms, or with mostly straight strokes, always pairs each arm with its mirror image, so no swastika, hooked sun wheel, Wolfsangel or S runes can form; a straight four-armed one never gets a round frame, so no cross in a ring. (A filter would have thrown away 29% to 47% of rolls.) Two flag colour schemes that copy Israel's and the Confederate battle flag are swapped out. Tests cover all of it. Keep these when you touch `insignia.js`.
- That list is not complete, and letters, names and words are not checked at all. The site says so, and the workbench has a redraw button. Still look at insignia before publishing them.

## To add a world feature
Add genes to `SCHEMA`, a module that reads them (insignia.js is the model), a carrier in `presence.js`, and a check.

## worlds/: a second, smaller engine
`worlds/` is separate from `src/` and shares no code with it. Four dials shape a whole place, skyline included. `people.html` shows its people: the same faces dressed by different places, each with its own idea of what kinds of people there are. See [worlds/README.md](worlds/README.md).

## Known limits
- About one culture in five has a letter its sentence cannot reach. The demo search skips those.
- `src/meaning.js` decides by hand what 23 pieces mean and which pieces make each of 89 words. That is one person's idea of meaning, not a finding about language, and every culture here shares it. Real languages divide the world differently. `rosetta.html` says so too.
- Letters are compared twice: where they stand on the line, and again with position and size taken away. Until 0.8.0 only the first was done, so about one culture in five had two letters that were the same shape at different heights. Fixing that redrew some letters in roughly half of all existing seeds; their words did not change.
- The clear-stroke rules cover letters, not the house motif, so emblems and the full stop can still clot. They also make enclosed shapes rarer (about 7% of letters, from 19%): it is easier to avoid a hole than to make a big one.
- The drawing-time estimate does not charge for care, such as threading a line past another one.
- The distinctness check compares blurred shapes. It is a stand-in for human confusion, not a measurement of it.
- Display rates and reading accuracy in presence.js are invented starting values. The rivals are five fixed random cultures; related neighbours will be harder to tell apart.
- The score rewards legibility and restraint, not beauty.
- Languages are independent. There are no families, loanwords or sound change yet.

## License
MIT, see [LICENSE](LICENSE).
