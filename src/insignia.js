// Flag, sigil, sign, gateway: all built from the same motif, in the same hand as the letters.
import { outline, sample, setText, encode } from './script.js';
import { stream } from './genome.js';
const hex = (L, C, h) => { // oklch to sRGB, chroma reduced until it fits
  for (; ; C -= .01) {
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (C <= 0 || rgb.every(v => v > -.002 && v < 1.002)) return '#' + rgb.map(v => { v = Math.min(1, Math.max(0, v)); v = v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055; return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
  }
};
const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

export function makeInsignia(g, p, S, L) {
  const h = p['culture.hue'], h2 = (h + p['culture.accent']) % 360, r = stream(g, 'sigil');
  const pal = { deep: hex(.34, .13, h), main: hex(.5, .18, h), accent: hex(.78, .16, h2), light: hex(.96, .02, h2), ink: hex(.2, .04, h) };
  const fold = p['culture.fold'], straight = S.motif.filter(s => !s.bend).length >= 2, rolled = r.pick(['none', 'circle', 'polygon', 'double']), ring = fold === 4 && straight && rolled !== 'none' ? 'polygon' : rolled, out = r.range(4, 22), turn = r.pick([0, 180 / fold]), flip = r.chance(.5) && fold % 2 === 0;
  const pts = S.motif.flatMap(s => sample(s)).map(([x, y]) => [x * 30, y * 30]), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const cx = p['script.style'] === 'molecule' ? 30 : (Math.min(...xs) + Math.max(...xs)) / 2, by = Math.max(...ys), mh = by - Math.min(...ys), fit = Math.min(1, 44 / Math.max(1, (Math.max(...xs) - cx) * fold / 5));
  const q = { ...p, 'script.weight': Math.max(.085, p['script.weight']), 'script.slant': 0 }, md = outline(S.motif, q);
const reach = Math.max(...pts.map(([x, y]) => Math.hypot((x - cx) * fit, out + (by - y) * fit))) + q['script.weight'] * 100 * fit + 6, poly = n => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2 + turn * Math.PI / 180, R = reach / Math.cos(Math.PI / n); return `${(R * Math.cos(a)).toFixed(1)},${(R * Math.sin(a)).toFixed(1)}`; }).join(' ');
  const n = Math.max(4, fold), scale = 96 / (ring === 'polygon' ? reach / Math.cos(Math.PI / n) + 4 : ring === 'none' ? reach : reach + 5);
  // Bent arms all turning one way make swastikas, hooked sun wheels, angular three-armed wheels, the
  // Wolfsangel and paired S runes. None of those equals its own mirror image. So an emblem with two or four
  // arms, or with mostly straight strokes, always carries each arm together with its mirror image, and none can
  // form. A straight four-armed emblem also never gets a round frame: a cross in a ring is a hate symbol too.
  const paired = fold === 2 || fold === 4 || straight;
  const arm = (i, m) => `<path d="${md}" transform="rotate(${turn + i * 360 / fold}) translate(0 ${-out}) scale(${m ? -fit : fit} ${fit}) translate(${-cx} ${-by})"/>`;
  let sig = Array.from({ length: fold }, (_, i) => paired ? arm(i, 0) + arm(i, 1) : arm(i, flip && i % 2)).join('');
  if (ring === 'polygon') sig += `<polygon points="${poly(n)}" fill="none" stroke="currentColor" stroke-width="5"/>`;
  else if (ring !== 'none') sig += `<circle r="${reach}" fill="none" stroke="currentColor" stroke-width="5"/>${ring === 'double' ? `<circle r="${Math.max(2.5, out * .4)}"/>` : ''}`;
  const at = (x, y, R, c) => `<g transform="translate(${x} ${y}) scale(${(R / 100 * scale).toFixed(3)})" fill="${c}" color="${c}">${sig}</g>`;
  const svg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
  const { deep, main, accent, light } = pal, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  // Two colour schemes would copy a real flag: a blue emblem between blue bars on white (Israel), and a
  // blue cross on red (the Confederate battle flag). Each swaps one colour.
  const blue = x => x >= 200 && x <= 290, band = blue(h) ? accent : light, cross = (h <= 45 || h >= 340) && blue(h2) ? light : accent;
  const F = { plain: [R(0, 0, 300, 200, main), 150, 100, 74, light], fess: [R(0, 0, 300, 200, main) + R(0, 48, 300, 104, band), 150, 100, 46, deep], pale: [R(0, 0, 300, 200, main) + R(90, 0, 120, 200, light), 150, 100, 50, deep], hoist: [R(0, 0, 300, 200, light) + R(0, 0, 110, 200, main) + R(110, 0, 10, 200, accent), 55, 100, 42, light], chevron: [R(0, 0, 300, 200, light) + R(0, 100, 300, 100, accent) + `<path d="M0 0L170 100L0 200Z" fill="${main}"/>`, 58, 100, 42, light], border: [R(0, 0, 300, 200, accent) + R(18, 18, 264, 164, deep), 150, 100, 62, light], saltire: [R(0, 0, 300, 200, main) + `<path d="M0 0L300 200M300 0L0 200" stroke="${cross}" stroke-width="26"/><circle cx="150" cy="100" r="62" fill="${deep}"/>`, 150, 100, 50, light] }[p['culture.field']];
  const flag = svg(300, 200, F[0] + at(...F.slice(1)));
  const nested = (t, x, y, w, h, c) => { const k = Math.min(w / t.w, h / t.h); return `<g transform="translate(${(x + (w - t.w * k) / 2).toFixed(1)} ${(y + (h - t.h * k) / 2).toFixed(1)}) scale(${k.toFixed(3)})" fill="${c}">${t.inner}</g>`; };
  const D = 4 + r.int(40), word = f => ({ cells: encode(S, L, f) }), vert = S.dir === 'ttb', cells = encode(S, L, L.capital.form), cols = vert ? Math.ceil(cells.length / 4) : 1, per = Math.ceil(cells.length / cols),
    // a long name on a vertical sign breaks into columns of up to four letters
    name = setText(S, Array.from({ length: cols }, (_, i) => ({ cells: cells.slice(i * per, (i + 1) * per) })), vert ? { size: 60, height: 1 } : { size: 60, width: 9999 }), num = setText(S, [{ digits: L.digits(D) }], { size: 60, width: 9999, height: 9999 });
  const v = vert, [sw, sh] = v ? [170, 330] : [360, 150], rt = S.dir === 'rtl';
  const board = { slab: `<rect x="4" y="4" width="${sw - 8}" height="${sh - 8}" rx="10"/>`, pointer: v ? `<path d="M6 6H164V270L85 324L6 270Z"/>` : rt ? '<path d="M354 6H62L6 75L62 144H354Z"/>' : '<path d="M6 6H298L354 75L298 144H6Z"/>', arched: v ? '<path d="M6 326V80Q6 6 85 6Q164 6 164 80V326Z"/>' : '<path d="M6 146V60Q6 6 70 6H290Q354 6 354 60V146Z"/>', notched: v ? '<path d="M30 6H140V30H164V300H140V324H30V300H6V30H30Z"/>' : '<path d="M30 6H330V30H354V120H330V144H30V120H6V30H30Z"/>' }[p['culture.sign']];
  const signBody = `<g fill="${deep}" stroke="${accent}" stroke-width="5" stroke-linejoin="round">${board}</g>` + (v ? nested(name, 26, 34, 118, 192, light) + nested(num, 40, 232, 90, 44, accent) : nested(name, rt ? 120 : 28, 24, 212, 102, light) + nested(num, rt ? 48 : 250, 42, 62, 66, accent));
  const sign = svg(sw, sh, signBody);
  const mw = Math.max(...xs) - Math.min(...xs) + 16, frz = (x, y, w, hh, c) => { const k = hh / (mh + 12), cnt = Math.max(1, Math.floor(w / (mw * k))), step = w / cnt; return Array.from({ length: cnt }, (_, i) => `<path fill="${c}" d="${md}" transform="translate(${(x + step * (i + .5)).toFixed(1)} ${y + hh - 6 * k}) scale(${i % 2 ? -k : k} ${k}) translate(${-cx} ${-by})"/>`).join(''); };
  const frieze = svg(600, 60, R(0, 0, 600, 60, deep) + frz(8, 6, 584, 48, accent));
  const door = { flat: 'M130 280V120H230V280Z', round: 'M130 280V150A50 50 0 0 1 230 150V280Z', pointed: 'M130 280V160Q134 112 180 88Q226 112 230 160V280Z', stepped: 'M130 280V146H146V126H162V106H198V126H214V146H230V280Z' }[p['culture.arch']];
  const gate = svg(360, 290, R(40, 60, 280, 220, main) + `<path d="${{ flat: 'M28 60V34H332V60Z', round: 'M28 60Q180 -34 332 60Z', pointed: 'M28 60L180 4L332 60Z', stepped: 'M28 60V44H80V28H132V12H228V28H280V44H332V60Z' }[p['culture.arch']]}" fill="${deep}"/>` + R(40, 60, 280, 26, light) + frz(46, 61, 268, 24, deep) + `<path d="${door}" fill="${deep}" stroke="${light}" stroke-width="7"/>` + at(85, 160, 27, light) + at(275, 160, 27, light) + R(20, 278, 320, 12, deep));
  return { pal, sigil: svg(200, 200, `<g transform="translate(100 100) scale(${scale.toFixed(3)})" fill="currentColor">${sig}</g>`), flag, sign, frieze, gate, paired, signText: `${L.capital.name}, ${D}`, signGlyphs: cells.length };
}
