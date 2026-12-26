#!/usr/bin/env node
// Builds the public site into site/: a static gallery of demos/, plus the workbench. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { build, codex, pangram, dialsOf, describe } from './src/index.js';
const ORDER = ['wizesemis', 'cahaklekete', 'narama', 'semuvodame', 'qridranuhanar', 'sukuthaal', 'culmahuwe', 'femame', 'muwumavu', 'nakramaeza'], OUT = 'site';
rmSync(OUT, { recursive: true, force: true }); mkdirSync(`${OUT}/demos`, { recursive: true });
cpSync('src', `${OUT}/src`, { recursive: true }); cpSync('index.html', `${OUT}/workbench.html`); cpSync('rosetta.html', `${OUT}/rosetta.html`); cpSync('people.html', `${OUT}/people.html`); for (const x of ['engine.js', 'people.js']) cpSync(`worlds/${x}`, `${OUT}/worlds/${x}`); writeFileSync(`${OUT}/.nojekyll`, '');
cpSync('demos/early', `${OUT}/demos`, { recursive: true }); // so links to the first eight keep working
const fluid = s => s.replace(/ width="\d+" height="\d+"/, ''), DIR = { ltr: 'left to right', rtl: 'right to left', ttb: 'top to bottom' };
const HOW = { alphabet: 'a letter for every sound', abugida: 'consonant letters with vowel marks', abjad: 'consonant letters, with the vowels people usually leave out marked here', block: 'sounds stacked into syllable blocks' };
const bands = ORDER.map((slug, i) => {
  const c = build(JSON.parse(readFileSync(`demos/${slug}.json`, 'utf8'))); if (!c.valid) throw Error(`${slug} no longer passes: ${c.checks.filter(x => x.hard && !x.ok).map(x => x.id)}`);
  const { I, L, p } = c, s = pangram(L), kind = describe(dialsOf(c.g.seed)); if (s.missing.length) throw Error(`${slug}: its sentence misses ${s.missing}`);
  writeFileSync(`${OUT}/demos/${slug}.json`, JSON.stringify(c.g, null, 1) + '\n'); writeFileSync(`${OUT}/demos/${slug}.txt`, codex(c));
  return `<section id="${slug}" style="--deep:${I.pal.deep};--light:${I.pal.light};--accent:${I.pal.accent};--ink:${I.pal.ink}">
<div class="a"><div class="in"><h2>${L.name}</h2><p>/${L.ipa(L.endonym)}/, “${L.endonymGloss}”. ${kind[0].toUpperCase() + kind.slice(1)}. ${p['script.style'] === 'molecule' ? `Molecule script: rings for consonants, chains for vowels, bonded into words${p['script.grow'] === 'free' ? ' that branch in every direction. Start at each open circle and follow the bonds. Words run' : ''}` : `${p['script.medium'][0].toUpperCase() + p['script.medium'].slice(1)} script: ${HOW[p['script.type']]}`}${p['script.grow'] === 'free' ? '' : ','} ${DIR[p['script.direction']]}.</p>
<div class="t ${p['script.direction']}">${c.write([...s.words, { stop: true }], { size: 56, width: 620, height: 400, pointed: true }).svg}</div>
<p class="say">${s.words.map(w => w.f).join(' ')}</p><p>“${s.en}” It uses all ${s.letters} of their letters.</p></div></div>
<div class="fr">${fluid(I.frieze)}</div>
<div class="b"><div class="in"><div class="g">${[['Flag', I.flag], ['Sigil', I.sigil], ['Gateway', I.gate], [`Road sign: ${I.signText}`, I.sign]].map(([t, x]) => `<figure>${fluid(x)}<figcaption>${t}</figcaption></figure>`).join('')}</div>
<nav><a class="go" href="workbench.html#${slug}">Open in the workbench</a><a href="demos/${slug}.txt">Read the full codex</a><a href="demos/${slug}.json">Genome</a></nav></div></div></section>`;
});
writeFileSync(`${OUT}/index.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Glossary forge</title>
<meta name="description" content="Ten invented cultures, each grown from one seed: script, language, flag, sigil, gateway and road sign.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gentium+Book+Plus:wght@400;700&family=Figtree:wght@400;600&display=swap">
<style>
*{box-sizing:border-box;min-width:0}body{margin:0;font:17px/1.5 Figtree,system-ui,sans-serif;background:#16171c;color:#f4f1ec;overflow-x:clip}
h1,h2,.say{font-family:"Gentium Book Plus",Georgia,serif}h1{font-size:clamp(36px,8vw,58px);line-height:1.05;margin:0 0 12px}h2{font-size:clamp(34px,7vw,52px);line-height:1.05;margin:0 0 6px}p{margin:0 0 10px;max-width:64ch}.say{font-size:20px}
.in,header,footer{max-width:1100px;margin:auto;padding:clamp(28px,5vw,56px) max(5vw,16px)}svg{max-width:100%;height:auto;display:block}a{color:inherit}
.a{background:var(--deep);color:var(--light)}.b{background:var(--light);color:var(--ink)}.t{margin:26px 0;max-width:660px}.fr{background:var(--deep)}.fr svg{width:100%}
.g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(16px,3vw,36px);align-items:end;color:var(--deep)}figure{margin:0}figure svg{width:100%;max-height:200px}figure:first-child svg{outline:1.5px solid}figcaption{font-size:14px;margin-top:8px;color:var(--ink)}
nav{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}nav a{border:1.5px solid;border-radius:6px;padding:10px 16px;font-weight:600;text-decoration:none}.go{background:var(--accent);border-color:var(--accent);color:var(--ink)}header nav .go{background:#f4f1ec;color:#16171c;border-color:#f4f1ec}
:focus-visible{outline:3px solid var(--accent,#fff);outline-offset:3px}@media(max-width:640px){.g{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style></head><body>
<header><h1>Glossary forge</h1><p>“The quick brown fox jumps over the lazy dog” shows you every letter in one go. These ten invented cultures do that for the whole forge: between them they use every kind of script, flag, gateway, sign and grammar it can make. Each has its own quick brown fox, too.</p><nav><a class="go" href="rosetta.html">Read three languages at once</a><a href="people.html">Meet the people</a><a href="workbench.html">Make your own</a></nav></header>
<main>${bands.join('\n')}</main>
<footer><p>Four dials, round to sharp, spare to packed, loose to formal and light to heavy, shape each whole culture at once. Letters and emblems also share one stroke pattern. Nothing here was drawn by hand.</p><p><b>Made by chance.</b> Everything here is made at random by a program. It does not choose any name, word, letter, emblem or flag for what it means in the real world, so a likeness to something real is an accident. Emblems are built so that some known hate symbols cannot form, but nothing can rule out every likeness.</p></footer></body></html>
`);
console.log(`${OUT}/ built: ${ORDER.length} cultures`);
