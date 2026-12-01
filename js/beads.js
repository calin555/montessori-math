/* Bead, stamp & category visuals (SVG) */
(function () {
  'use strict';
  const MM = window.MM;
  const C = {
    1: '#d32f2f', 2: '#43a047', 3: '#f48fb1', 4: '#fdd835', 5: '#4fc3f7', 6: '#7b1fa2', 7: '#f4f1ea', 8: '#795548', 9: '#1a2f8a', 10: '#f2b632',
    gold: '#f2b632', black: '#333333', white: '#f4f1ea', grey: '#9e9e9e',
    green: '#2e8b3e', blue: '#1e63c4', red: '#c62828',
    pblue: '#90caf9', ppink: '#f8bbd0', pgreen: '#a5d6a7'
  };
  MM.COLORS = C;
  MM.beadColorName = n => MM.T(['', 'roșu', 'verde', 'roz', 'galben', 'albastru deschis', 'mov', 'alb', 'maro', 'albastru închis', 'auriu'][n], ['', 'red', 'green', 'pink', 'yellow', 'light blue', 'purple', 'white', 'brown', 'dark blue', 'golden'][n]);
  // place-value category colour: 0 units green, 1 tens blue, 2 hundreds red, 3 thousands green ...
  MM.catColor = p => [C.green, C.blue, C.red][((p % 3) + 3) % 3];
  MM.catName = p => MM.T(['unități', 'zeci', 'sute', 'mii', 'zeci de mii', 'sute de mii', 'milioane'][p], ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'][p]);
  MM.catNameOne = p => MM.T(['unitate', 'zece', 'sută', 'mie', 'zece mii', 'sută de mii', 'milion'][p], ['unit', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million'][p]);

  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join(''); }
  MM.shade = shade;

  // gradients in shared <defs>
  function initDefs() {
    const defs = document.getElementById('bead-defs'); if (!defs || defs.childNodes.length) return;
    let s = '';
    Object.keys(C).forEach(k => { const c = C[k]; s += `<radialGradient id="bg-${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${shade(c, 0.65)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></radialGradient>`; });
    s += `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9c48f"/><stop offset="1" stop-color="#c99559"/></linearGradient>`;
    defs.innerHTML = s;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDefs); else initDefs();

  const beadKey = c => (typeof c === 'number' ? c : c);
  function circ(x, y, r, key) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bg-${key})"/>`; }

  // generic bead bar: keys array (colour keys per bead)
  function barSVG(keys, d, dir) {
    const n = keys.length, r = d / 2 - 0.6, L = n * d + 4;
    const w = dir === 'v' ? d : L, h = dir === 'v' ? L : d;
    let s = `<svg class="bead-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
    s += dir === 'v' ? `<line x1="${d / 2}" y1="0" x2="${d / 2}" y2="${L}" stroke="#8a6d3b" stroke-width="1.5"/>` : `<line x1="0" y1="${d / 2}" x2="${L}" y2="${d / 2}" stroke="#8a6d3b" stroke-width="1.5"/>`;
    keys.forEach((k, i) => { const c = 2 + i * d + d / 2; s += dir === 'v' ? circ(d / 2, c, r, k) : circ(c, d / 2, r, k); });
    return s + '</svg>';
  }
  const wrap = (html, cls, title) => { const sp = document.createElement('span'); sp.className = 'bead-wrap ' + (cls || ''); sp.innerHTML = html; if (title) sp.title = title; return sp; };

  MM.beads = {
    // coloured bead bar n (1..10). opts: {d, dir, key}
    bar(n, opts) { opts = opts || {}; const key = opts.key || (n === 10 ? 10 : n); return wrap(barSVG(Array(n).fill(key), opts.d || 16, opts.dir || 'h'), 'bar bar-' + n, String(n)); },
    // black & white bar for the snake game (1-5 black; 6-9 = 5 black + white)
    bwBar(n, opts) { opts = opts || {}; const keys = MM.range(1, n).map(i => (i <= 5 ? 'black' : 'white')); return wrap(barSVG(keys, opts.d || 16, opts.dir || 'h'), 'bar bwbar', String(n)); },
    greyBar(n, opts) { opts = opts || {}; return wrap(barSVG(Array(n).fill('grey'), opts.d || 16, opts.dir || 'h'), 'bar greybar', '−' + n); },
    unit(opts) { opts = opts || {}; const d = opts.d || 18; return wrap(`<svg class="bead-svg" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}">${circ(d / 2, d / 2, d / 2 - 1, opts.key || 'gold')}</svg>`, 'gb-unit'); },
    ten(opts) { opts = opts || {}; return wrap(barSVG(Array(10).fill(opts.key || 'gold'), opts.d || 12, opts.dir || 'v'), 'gb-ten'); },
    hundred(opts) {
      opts = opts || {}; const d = opts.d || 7, L = d * 10 + 4, k = opts.key || 'gold';
      let s = `<svg class="bead-svg" viewBox="0 0 ${L} ${L}" width="${L}" height="${L}"><rect x="0.5" y="0.5" width="${L - 1}" height="${L - 1}" rx="2" fill="#b9892c"/>`;
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) s += circ(2 + j * d + d / 2, 2 + i * d + d / 2, d / 2 - 0.3, k);
      return wrap(s + '</svg>', 'gb-hundred');
    },
    thousand(opts) {
      opts = opts || {}; const s0 = opts.size || 70, off = s0 * 0.32, W = s0 + off, H = s0 + off, d = s0 / 10;
      let s = `<svg class="bead-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
      // top & side faces
      s += `<polygon points="0,${off} ${off},0 ${W},0 ${s0},${off}" fill="#e8b34a" stroke="#9c6f1c" stroke-width="0.8"/>`;
      s += `<polygon points="${s0},${off} ${W},0 ${W},${s0} ${s0},${H}" fill="#c48d22" stroke="#9c6f1c" stroke-width="0.8"/>`;
      s += `<rect x="0" y="${off}" width="${s0}" height="${s0}" fill="#b9892c"/>`;
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) s += circ(j * d + d / 2, off + i * d + d / 2, d / 2 - 0.2, 'gold');
      for (let i = 1; i < 10; i++) { s += `<line x1="${s0 + (off * i) / 10}" y1="${off - (off * i) / 10}" x2="${s0 + (off * i) / 10}" y2="${H - (off * i) / 10}" stroke="#f4cf7a" stroke-width="0.6" opacity=".7"/>`; s += `<line x1="${(off * i) / 10}" y1="${off - (off * i) / 10}" x2="${s0 + (off * i) / 10}" y2="${off - (off * i) / 10}" stroke="#fbe2a6" stroke-width="0.6" opacity=".7"/>`; }
      return wrap(s + '</svg>', 'gb-thousand');
    },
    // golden bead piece by category 0..3
    golden(cat, opts) { return [this.unit, this.ten, this.hundred, this.thousand][cat].call(this, opts); },
    // a single coloured bead (for boards & frames)
    dot(key, d) { d = d || 18; return wrap(`<svg class="bead-svg" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}">${circ(d / 2, d / 2, d / 2 - 1, key)}</svg>`, 'dot'); },
    // stamp tile (stamp game)
    stamp(cat) { const v = [1, 10, 100, 1000][cat]; return MM.h('span', { class: 'stamp stamp-' + cat, style: { background: MM.catColor(cat) } }, MM.fmt(v)); },
    // number card (large number cards: units green, tens blue, hundreds red, thousands green)
    card(value, cat) { return MM.h('span', { class: 'ncard ncard-' + cat, style: { color: MM.catColor(cat) } }, MM.fmt(value)); },
    barKeyColor: n => C[n]
  };

  // Split number into digits by place: digits(345) -> [5,4,3]
  MM.digits = (n, len) => { const a = []; n = Math.abs(n); do { a.push(n % 10); n = Math.floor(n / 10); } while (n > 0); while (len && a.length < len) a.push(0); return a; };
})();
