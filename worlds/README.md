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
| Input | a genome of 38 genes, each drawn separately | a seed and four shared dials |
| Strong at | real languages: grammar, lexicon, block scripts, legibility checks | one look across every object, buildings, place names |
| Missing | a skyline; a shared temperament across genes | grammar, sentences, legibility checks |

## Rules
- Same seed, same world. The tests pin worlds people have already seen: 7970 is Xatexa, 11 is Fafsu, 22 is Lulu, and guttural village 23 is Righ. If a change to them is deliberate, update the hashes in the same commit and say why.
- Every element draws from its own named stream, `R(purpose, seed, index)`. Moving a dial then reshapes a world without reshuffling it.
- `register()` reserves the names a story needs first, then draws the rest from unused words, so a village has only one Prancing Pony.
- Each English word's root comes from its exact spelling. Fix a typo and the word changes.

## Known flaws
- `text()` does not check that letters differ: about 4% of worlds have two identical ones. `alphabet()` fixes that, but callers must use it.
- Scripts that are both dense and loose tangle, and heavy ones can clot at small sizes.
- Unlike `src/`, sigils here have no guard against loaded symbols. Look at them before publishing.
