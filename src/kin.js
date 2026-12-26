// Kinship: four shared dials tilt many genes the same way, so a culture looks like the work of one people.
// Only seeds that start with "kin-" use this. Every other seed rolls each gene on its own, exactly as before.
// Grammar and colour are left alone on purpose: a people's look says nothing about its word order.
// "mol-" seeds have the dials too, and write in the molecule style (molecule.js).
// "grow-" seeds do too, and let their words branch in every direction (grow.js).
export const PREFIX = 'kin-', MOLECULE = 'mol-', GROW = 'grow-';
export const isKin = seed => [PREFIX, MOLECULE, GROW].some(x => String(seed).startsWith(x)), isGrown = seed => String(seed).startsWith(GROW), isMolecule = seed => isGrown(seed) || String(seed).startsWith(MOLECULE);
export const DIALS = {
  angle: ['round', 'sharp'], density: ['spare', 'packed'], symmetry: ['loose', 'formal'], weight: ['light', 'heavy'],
};
// Favour the ends over the bland middle, where every culture looks alike.
export const spread = u => u < .5 ? .5 * (2 * u) ** 1.7 : 1 - .5 * (2 - 2 * u) ** 1.7;
// Numeric genes: [where the dials point, 0 to 1; how hard they pull, 0 to 1].
export const PULL = {
  'script.curve': d => [1 - d.angle, .8], 'script.strokes': d => [d.density, .75], 'script.weight': d => [d.weight, .8], 'script.contrast': d => [1 - d.symmetry, .4],
  'script.slant': d => [.5, d.symmetry * .9], 'script.coherence': d => [d.symmetry, .6], 'script.motif': d => [d.symmetry, .4],
  'sound.consonants': d => [d.density, .6], 'sound.vowels': d => [1 - d.angle, .4], 'sound.coda': d => [(d.angle + d.weight) / 2, .65], 'sound.clusters': d => [(d.angle + d.density) / 2, .5],
  'sound.throat': d => [(d.angle + d.weight) / 2, .9], 'culture.fold': d => [d.density, .5], 'culture.civic': d => [d.density, .4], 'culture.home': d => [d.density, .4],
};
// Choices: how much each dial favours an option. a, d, s, w run from -1 to 1. Options left out are neutral.
export const FAVOUR = {
  'script.type': ({ d }) => ({ block: 1.2 * d, abugida: .3 * d, abjad: -d }),
  'script.medium': ({ a, s, w }) => ({ carved: 1.6 * a + w, woven: 1.3 * a + 1.4 * s, brush: -1.6 * a + .5 * w - .8 * s, reed: -1.3 * a - 1.1 * w }),
  'script.headline': ({ d, s }) => ({ top: d + s, base: .5 * d + .5 * s }),
  'script.terminal': ({ a, d, w }) => ({ serif: a + w, dot: d - a }),
  'sound.codaset': ({ a, w }) => ({ any: a + w }), 'sound.voicing': ({ w }) => ({ yes: w }), 'sound.harmony': ({ a, s }) => ({ yes: s - a }),
  'sound.stress': ({ w }) => ({ initial: w, final: -w }),
  'culture.field': ({ a, d, s }) => ({ chevron: a - .5 * s, saltire: a, plain: -1.5 * d, border: d + s, hoist: -s, fess: .7 * s, pale: .7 * s }),
  'culture.arch': ({ a, w }) => ({ round: -2 * a, pointed: 1.6 * a - .5 * w, stepped: a + w, flat: .6 * w }),
  'culture.sign': ({ a, d, w }) => ({ arched: -1.8 * a, pointer: 1.2 * a, notched: a + d, slab: .7 * w - d }),
};
const FORCE = 1.3;
export const favour = (key, dials) => { const c = {}; for (const [k, short] of [['angle', 'a'], ['density', 'd'], ['symmetry', 's'], ['weight', 'w']]) c[short] = dials[k] * 2 - 1; const f = FAVOUR[key]?.(c); return f && (o => Math.exp(FORCE * (f[o] || 0))); };
// "sharp, packed and heavy": only the dials that are clearly to one side.
export function describe(dials) {
  const w = Object.entries(DIALS).map(([k, [lo, hi]]) => dials[k] < .35 ? lo : dials[k] > .65 ? hi : null).filter(Boolean);
  return !w.length ? 'middling in every way' : w.length === 1 ? w[0] : `${w.slice(0, -1).join(', ')} and ${w.at(-1)}`;
}
