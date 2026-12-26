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
    npm run watch                                   # tests on every save
    python3 -m http.server                          # then open index.html, the workbench

**[See the demo cultures](https://henry-filgueiras.github.io/glossary-forge/)** or [open the workbench](https://henry-filgueiras.github.io/glossary-forge/workbench.html).

## Edit loop
1. Change code. `sweep` shows which checks got worse, with example seeds.
2. `new <seed>` or type that seed into the workbench to see it.
3. Fix the generator, or add a rule in `express()` (genome.js) with its reason.

## Picks: a record of taste
The workbench logs each batch of mutants: which were on screen, which you adopted, passed over or undid. "Copy picks" exports JSON lines. Save them as `picks/<date>.jsonl`, then:

    node cli.mjs picks picks/*.jsonl                # adoption rate per changed gene

Overlapping exports are safe to combine. Each event records the engine version: bump `ENGINE` in picks.js when the same genome starts to look or sound different. Nothing learns from the log yet; it needs about 100 picks first.

## Demos and site
`demos/*.json` are the canonical cultures, and tests require them to stay valid. `npm run site` builds `site/`; `npm run publish-site` pushes it to the `gh-pages` branch. Only the gallery, workbench, `src/` and demos are published, never `picks/`.

## Rules that keep it workable
- Every random choice uses its own named stream, `stream(g, 'path')`. Never share one between features.
- Contradicting genes are resolved only in `express()`, and each override is reported in the codex.
- The codex is generated from the engine, examples included.
- Hard checks reject; soft checks score.
- Four-fold sigils are mirror-symmetric on purpose, so a swastika cannot be generated. Other loaded symbols are not detected: look at insignia before publishing them.

## To add a world feature
Add genes to `SCHEMA`, a module that reads them (insignia.js is the model), a carrier in `presence.js`, and a check.

## worlds/: a second, smaller engine
`worlds/` is separate from `src/` and shares no code with it. Four dials shape a whole place, skyline included. See [worlds/README.md](worlds/README.md).

## Known limits
- The distinctness check compares blurred shapes. It is a stand-in for human confusion, not a measurement of it.
- Display rates and reading accuracy in presence.js are invented starting values. The rivals are five fixed random cultures; related neighbours will be harder to tell apart.
- The score rewards legibility and restraint, not beauty.
- Languages are independent. There are no families, loanwords or sound change yet.
