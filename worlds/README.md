# worlds

One roll sets four dials: angle, density, symmetry, weight. Name, script, sigil, skyline and road sign all read those dials, each with a little noise of its own, so a place looks like the work of one people. Give every object its own dials (`temper(seed, base, false)`) and it falls apart. That contrast is the point of this engine.

    node worlds/test.mjs        # also runs as part of npm test

    import { roll, temper, naming, sigil, skyline, sign, text } from './worlds/engine.js';
    const seed = 7970, T = temper(seed, roll(seed), true);
    naming(seed, T.name);                                                  // xatexa
    sigil(seed, 100, 100, 80, T.sigil, '#c2342f', '#f6b92f');              // SVG string

## How it differs from src/
| | `src/` | `worlds/` |
|---|---|---|
| Input | a genome of 39 genes; `kin-` seeds tilt them with the same four dials | a seed and four shared dials |
| Strong at | real languages: grammar, lexicon, block scripts, legibility checks | one look across every object, buildings, place names |
| Missing | a skyline | grammar, sentences, legibility checks |

## People: `people.js`
A face is born, dress is worn, and the two never share dice.

    import { customs, portrait, kindOf } from './worlds/people.js';
    const C = customs(79);                 // Boma: three kinds of people, you choose yours, the hat tells which
    portrait(C, 'potboy');                 // SVG string for a 100 x 125 box; any string or number is a person
    portrait(C, 'potboy', { kind: 2 });    // the same face, dressed as another kind
    portrait(C, 'potboy', { ruler: true }) // the crown is for rulers only

- `born(id)` makes the face from the person's own stream. No dial reaches it, so a culture can never have "its" nose. A test compares 40 faces across 60 places.
- `customs(seed)` decides how a culture sorts people: not at all, by birth, by choice or by age; into one to four kinds; shown by the hat, the neck and shoulders, or both. These are separate dice, not dials, so sharp cultures are no stricter than round ones.
- The dials pick a culture's favourite garments and shape them. Which kind gets which is luck. A test over 20,000 places checks that no garment leans to women or to men.
- `child(a, b, id)` mixes two faces. Nothing uses it yet, and nobody has checked that siblings look related.
- Everyone's face shows. Keep it that way: a pointed hood over a face means something terrible.
- `people.html` is the page.

## Rules
- Same seed, same world. The tests pin worlds people have already seen: 7970 is Xatexa, 11 is Fafsu, 22 is Lulu, and guttural village 23 is Righ. If a change to them is deliberate, update the hashes in the same commit and say why.
- Every element draws from its own named stream, `R(purpose, seed, index)`. Moving a dial then reshapes a world without reshuffling it.
- `register()` reserves the names a story needs first, then draws the rest from unused words, so a village has only one Prancing Pony.
- Each English word's root comes from its exact spelling. Fix a typo and the word changes.

## Known flaws
- Women's and men's faces differ only slightly (jaw, brows, neck), so without the clothes most people could not say which is which. There are no beards.
- The 15 hats and 12 other garments are ordinary shapes drawn by hand in code. A roll can still land close to real religious or national dress, and nothing checks for that. Look before publishing.
- `text()` does not check that letters differ: about 4% of worlds have two identical ones. `alphabet()` fixes that, but callers must use it.
- Scripts that are both dense and loose tangle, and heavy ones can clot at small sizes.
- Unlike `src/`, sigils here have no guard against loaded symbols. Look at them before publishing.
