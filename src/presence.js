// Identity is not screen coverage. Each kind of place has a chance of carrying each carrier,
// and many places carry nothing. The useful question is: after how many places visited
// does an observer know which culture they are in?
import { stream, Rng, hash, random, express } from './genome.js';
// carrier: which traits it reveals, and how reliably an observer reads them at a glance
export const CARRIERS = {
  flag: { traits: ['hue', 'field', 'fold'], read: .95 }, sigil: { traits: ['fold', 'motif'], read: .85 }, sign: { traits: ['sign', 'type', 'direction', 'medium'], read: .8 },
  gateway: { traits: ['arch', 'motif'], read: .85 }, frieze: { traits: ['motif', 'hue'], read: .7 }, writing: { traits: ['type', 'direction', 'medium'], read: .75 },
};
// [chance at full display, which gene scales it]. World-building assumptions: edit these.
export const PLACES = {
  'main road': { share: .22, civic: { sign: .5, flag: .05, writing: .15 } }, 'market street': { share: .2, civic: { writing: .75, flag: .15, frieze: .3, sign: .25 } },
  'civic building': { share: .08, civic: { flag: .85, sigil: .8, gateway: .9, frieze: .7, writing: .6 } }, 'house front': { share: .2, civic: { gateway: .45 }, home: { frieze: .5, sigil: .15 } },
  'private room': { share: .2, home: { writing: .5, frieze: .35, sigil: .2, flag: .06 } }, 'open country': { share: .1, civic: { sign: .06 } },
};
const CARD = { hue: 12, field: 7, fold: 7, motif: 24, sign: 4, type: 4, direction: 3, medium: 4, arch: 4 };
export function traitsOf(g) {
  const { p } = express(g);
  return { hue: Math.floor(p['culture.hue'] / 30), field: p['culture.field'], fold: p['culture.fold'], motif: hash(`${g.seed}|${g.salts.motif || 0}`) % 24, sign: p['culture.sign'], type: p['script.type'], direction: p['script.direction'], medium: p['script.medium'], arch: p['culture.arch'] };
}
export function rates(p) {
  return Object.entries(PLACES).map(([place, d]) => {
    const c = {}; for (const [k, v] of Object.entries(d.civic || {})) c[k] = v * p['culture.civic'];
    for (const [k, v] of Object.entries(d.home || {})) c[k] = 1 - (1 - (c[k] || 0)) * (1 - v * p['culture.home']);
    return { place, share: d.share, carriers: c, nothing: Object.values(c).reduce((s, v) => s * (1 - v), 1) };
  });
}
export function observe(g, p, { rivals = ['r1', 'r2', 'r3', 'r4', 'r5'].map(random), runs = 160, limit = 60, sure = .95 } = {}) {
  const table = rates(p), me = traitsOf(g), all = [me, ...rivals.filter(x => x.seed !== g.seed).map(traitsOf)], seen = [];
  for (let n = 0; n < runs; n++) {
    const r = stream({ ...g, seed: `${g.seed}|walk|${n}`, salts: {} }, 'walk'), logp = all.map(() => 0); let k = 1;
    for (; k <= limit; k++) {
      const pl = r.weighted(table, table.map(t => t.share));
      for (const c in pl.carriers) if (r.chance(pl.carriers[c])) for (const t of CARRIERS[c].traits) {
        const q = CARRIERS[c].read, ok = r.chance(q), miss = r.int(1e6);
        // a misread trait looks like nobody in particular unless it happens to match a rival
        const got = ok ? me[t] : (() => { const o = all.map(a => a[t]).filter(v => v !== me[t]); return o.length && miss / 1e6 < o.length / CARD[t] ? o[miss % o.length] : '?'; })();
        all.forEach((a, i) => { logp[i] += Math.log(a[t] === got ? q : (1 - q) / (CARD[t] - 1)); });
      }
      const m = Math.max(...logp), z = logp.reduce((s, v) => s + Math.exp(v - m), 0); if (Math.exp(logp[0] - m) / z >= sure) break;
    }
    seen.push(k);
  }
  seen.sort((a, b) => a - b);
  return { median: seen[runs >> 1], p90: seen[Math.floor(runs * .9)], quiet: table.reduce((s, t) => s + t.share * t.nothing, 0), table };
}
