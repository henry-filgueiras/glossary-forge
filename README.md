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

## Edit loop
1. Change code. `sweep` shows which checks got worse, with example seeds.
2. `new <seed>` or type that seed into the workbench to see it.
3. Fix the generator, or add a rule in `express()` (genome.js) with its reason.

## Rules that keep it workable
- Every random choice uses its own named stream, `stream(g, 'path')`. Never share one between features.
- Contradicting genes are resolved only in `express()`, and each override is reported in the codex.
- The codex is generated from the engine, examples included.
- Hard checks reject; soft checks score.

## To add a world feature
Add genes to `SCHEMA`, a module that reads them (insignia.js is the model), a carrier in `presence.js`, and a check.

## Known limits
- The distinctness check compares blurred shapes. It is a stand-in for human confusion, not a measurement of it.
- Display rates and reading accuracy in presence.js are invented starting values. The rivals are five fixed random cultures; related neighbours will be harder to tell apart.
- The score rewards legibility and restraint, not beauty.
- Languages are independent. There are no families, loanwords or sound change yet.
