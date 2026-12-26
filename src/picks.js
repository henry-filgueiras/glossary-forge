// A record of taste: which mutants were shown, which were actually on screen, which was adopted.
// One JSON object per line. Children are stored as differences from their parent.
export const ENGINE = '0.10.0'; // bump when the same genome starts to look or sound different
const pick = (a, b) => Object.fromEntries(Object.keys(a).filter(k => a[k] !== b?.[k]).map(k => [k, a[k]]));
export const diff = (parent, child) => ({ genes: pick(child.genes, parent.genes), salts: pick(child.salts, parent.salts) });
export const apply = (parent, d) => ({ ...parent, genes: { ...parent.genes, ...d.genes }, salts: { ...parent.salts, ...d.salts } });
export const event = ({ id, at, from, locks, rate, parent, kids, seen, chosen }) => ({ v: 1, id, at, engine: ENGINE, from, locks, rate, parent: { v: 1, seed: parent.seed, genes: parent.genes, salts: parent.salts }, kids: kids.map(k => diff(parent, k.genome)), scores: kids.map(k => +k.c.score.toFixed(3)), seen: [...seen].sort((a, b) => a - b), chosen });
export const toLines = log => log.map(e => JSON.stringify(e)).join('\n') + (log.length ? '\n' : '');
export function parse(text) { // later copies of the same event win, so overlapping exports can be combined
  const m = new Map();
  text.split('\n').forEach((l, i) => { if (!l.trim()) return; let e; try { e = JSON.parse(l); } catch { throw Error(`line ${i + 1} is not JSON`); } if (e.v !== 1 || !e.id || !Array.isArray(e.kids)) throw Error(`line ${i + 1} is not a pick`); m.set(e.id, e); });
  return [...m.values()];
}
// adopted: picked and kept. undone: picked, then taken back. passed: on screen and not picked.
export function summarise(log) {
  const s = { batches: log.length, adopted: 0, undone: 0, passed: 0, unseen: 0, touched: {} };
  for (const e of log) e.kids.forEach((k, i) => {
    const mine = e.chosen === i, seen = mine || e.seen.includes(i);
    if (!seen) { s.unseen++; return; }
    const yes = mine && !e.undone; s[yes ? 'adopted' : mine ? 'undone' : 'passed']++;
    for (const key of [...Object.keys(k.genes), ...Object.keys(k.salts).map(x => 'reroll ' + x)]) { const t = s.touched[key] ||= { shown: 0, adopted: 0 }; t.shown++; if (yes) t.adopted++; }
  });
  return s;
}
