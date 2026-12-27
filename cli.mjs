#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { build, random, set, reroll, brood, evolve, codex, normalise, picks, showcase, pangram, dialsOf, describe, pace, lineTime, encode, usage, effort, timeOf } from './src/index.js';
const [cmd, ...rest] = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < rest.length; i++) rest[i].startsWith('--') ? (opt[rest[i].slice(2)] = rest[++i]) : pos.push(rest[i]);
const load = f => normalise(JSON.parse(readFileSync(f, 'utf8'))), save = (f, g) => writeFileSync(f, JSON.stringify(g, null, 1) + '\n'), locks = (opt.lock || '').split(',').filter(Boolean);
const line = c => `${c.valid ? 'ok  ' : 'FAIL'} ${c.score.toFixed(3)}  ${c.L.name.padEnd(14)} ${[c.p['script.type'], c.p['script.medium'], c.p['script.direction'], c.p['grammar.order'], c.p['culture.biome']].join(' ')}`;
const report = c => { console.log(line(c)); for (const x of c.checks) console.log(`  ${x.ok ? 'pass' : x.hard ? 'FAIL' : 'weak'}  ${x.id}: ${x.say}`); for (const n of c.notes) console.log(`  note  ${n.gene} ${n.from} → ${n.to}: ${n.why}`); };
const sheet = (f, items) => writeFileSync(f, `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Contact sheet</title><style>body{font:14px system-ui;margin:16px;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}svg{max-width:100%;height:auto}</style>` + items.map(({ c, label }) => `<div><div style="padding:12px;background:${c.I.pal.deep};color:${c.I.pal.light}">${c.write(c.samples[2].words, { size: 24, width: 240, height: 200 }).svg}</div>${c.I.flag.replace('<svg', '<svg style="width:90px"')}<br><b>${c.L.name}</b> ${c.score.toFixed(2)}<br>${label}</div>`).join(''));
const need = f => { if (!f) { console.error('missing file'); process.exit(2); } return f; };
const cmds = {
  new() { const g = random(pos[0] || Math.random().toString(36).slice(2, 8)), f = opt.o || `${g.seed}.json`; save(f, g); report(build(g)); console.log('→', f); },
  set() { let g = load(need(pos[0])); for (const kv of pos.slice(1)) g = set(g, ...kv.split('=')); save(pos[0], g); report(build(g)); },
  reroll() { let g = load(need(pos[0])); for (const k of pos.slice(1)) g = reroll(g, k); save(pos[0], g); report(build(g)); },
  check() { const c = build(load(need(pos[0]))); report(c); process.exitCode = c.valid ? 0 : 1; },
  build() {
    const c = build(load(need(pos[0]))), d = opt.o || `out/${c.g.seed}`; mkdirSync(`${d}/glyphs`, { recursive: true }); mkdirSync(`${d}/samples`, { recursive: true });
    writeFileSync(`${d}/codex.md`, codex(c)); save(`${d}/genome.json`, c.g);
    let i = 0; const index = {}; for (const id of c.S.glyphs.keys()) { const f = `glyphs/${String(i++).padStart(2, '0')}.svg`; index[id] = f; writeFileSync(`${d}/${f}`, c.glyph(id, 256)); } writeFileSync(`${d}/glyphs/index.json`, JSON.stringify(index, null, 1));
    c.samples.forEach((s, i) => writeFileSync(`${d}/samples/${i}.svg`, c.write([...s.words, { stop: true }], { size: 64, width: 900, height: 700 }).svg)); for (const k of ['sigil', 'flag', 'sign', 'frieze', 'gate']) writeFileSync(`${d}/${k}.svg`, c.I[k]);
    report(c); console.log('→', d);
  },
  brood() { const g = load(need(pos[0])), d = opt.o || 'brood'; mkdirSync(d, { recursive: true }); const { kids, rejected } = brood(g, { n: +(opt.n || 8), rate: +(opt.rate || 2), locks, salt: opt.salt || 0 }); kids.forEach((k, i) => { save(`${d}/${i}.json`, k.genome); console.log(i, line(k.c), '|', k.log.join('; ')); }); sheet(`${d}/sheet.html`, kids.map((k, i) => ({ c: k.c, label: `${i}: ${k.log.join('; ')}` }))); console.log(`${rejected} invalid mutants discarded → ${d}/sheet.html`); },
  evolve() { const { front, history } = evolve(load(need(pos[0])), { gens: +(opt.gens || 6), pop: +(opt.pop || 6), locks }); for (const h of history) console.log(`gen ${h.gen}  best ${h.best.toFixed(3)}  mean ${h.mean.toFixed(3)}`); const d = opt.o || 'evolved'; mkdirSync(d, { recursive: true }); front.forEach((f, i) => { save(`${d}/${i}.json`, f.genome); console.log(i, line(f.c)); }); sheet(`${d}/sheet.html`, front.map((f, i) => ({ c: f.c, label: String(i) }))); },
  showcase() { // the demo set: every option the forge has, in as few cultures as --n allows
    const s = showcase({ n: +(opt.n || 8), from: +(opt.from || 1200) }), d = opt.o || 'demos'; mkdirSync(d, { recursive: true });
    const plain = { þ: 'th', đ: 'd', ł: 'l', ŋ: 'ng', ʼ: '' };
    for (const g of s.genomes) { const c = build(g), f = `${d}/${c.L.name.toLowerCase().replace(/[þđłŋʼ]/g, x => plain[x]).normalize('NFD').replace(/[^a-z]/g, '')}.json`; save(f, g); console.log(line(c), '|', describe(dialsOf(g.seed)), '→', f); }
    console.log(`${s.shown} of ${s.total} options shown${s.missing.length ? '; missing ' + s.missing.join(', ') : ''}. Look at every emblem before publishing.`);
  },
  pangram() { const P = pangram(build(load(need(pos[0])), { checks: false }).L); console.log(P.words.map(w => w.f).join(' ')); console.log(P.en); console.log(P.missing.length ? `misses ${P.missing.join(', ')} of ${P.letters} letters` : `uses all ${P.letters} letters`); },
  usage() { // how often each letter is written, and how long it takes; change it with: forge set F script.thrift=1
    const c = build(load(need(pos[0])), { checks: false }); for (const [id, k] of usage(c.S, c.L)) console.log(`${id}\t${(k * 100).toFixed(1)}%\t${(timeOf(c.S.glyphs.get(id)).ms / 1000).toFixed(2)} s`);
    console.log(`An average letter in running text takes ${effort(c.S, c.L).toFixed(2)} s`);
  },
  pace() { // how long each letter takes to draw by hand; set it with: forge set F script.pace=0.6
    const c = build(load(need(pos[0])), { checks: false }), h = pace(c.S), P = pangram(c.L), cells = P.words.map(w => encode(c.S, c.L, w.f, { pointed: true }));
    for (const q of h.letters) console.log(`  ${q.s.toFixed(2)} s  ${q.id}`); console.log(`average ${h.mean.toFixed(2)} s a letter; ${lineTime(c.S, cells).toFixed(0)} s to write “${P.en}”`);
  },
  picks() {
    if (!pos.length) { console.error('usage: forge picks FILE…'); process.exit(2); }
    const s = picks.summarise(picks.parse(pos.map(f => readFileSync(f, 'utf8')).join('\n'))); console.log(`${s.batches} batches: ${s.adopted} adopted, ${s.passed} passed over, ${s.undone} undone, ${s.unseen} never on screen`);
    const base = s.adopted / Math.max(1, s.adopted + s.passed + s.undone); console.log(`base rate ${(base * 100).toFixed(0)}%. Changes seen at least 5 times:`);
    for (const [k, t] of Object.entries(s.touched).filter(([, t]) => t.shown >= 5).sort((a, b) => b[1].adopted / b[1].shown - a[1].adopted / a[1].shown)) console.log(`  ${String(Math.round(t.adopted / t.shown * 100)).padStart(3)}%  ${t.adopted}/${t.shown}  ${k}`);
  },
  sweep() { const n = +(pos[0] || 200), t = performance.now(), bad = {}; let ok = 0, sc = []; for (let i = 0; i < n; i++) { const c = build(random('s' + i)); if (c.valid) ok++; sc.push(c.score); for (const x of c.checks) if (!x.ok) (bad[x.id] ||= []).push('s' + i); } const ms = (performance.now() - t) / n; sc.sort((a, b) => a - b); console.log(`${ok}/${n} valid  median score ${sc[n >> 1].toFixed(3)}  ${ms.toFixed(1)} ms each`); for (const [k, v] of Object.entries(bad).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${String(v.length).padStart(4)}  ${k}  e.g. ${v.slice(0, 4).join(' ')}`); process.exitCode = ok === n ? 0 : 1; },
};
if (!cmds[cmd]) console.log('forge new [seed] | set F gene=value… | reroll F letters:k… | check F | build F [-- o DIR] | brood F [--n 8 --rate 2 --lock script,sound] | evolve F [--gens 6 --pop 6 --lock …] | pangram F | pace F | usage F | showcase [--n 8] | picks F… | sweep [N]'.replace('-- o', '--o')); else cmds[cmd]();
