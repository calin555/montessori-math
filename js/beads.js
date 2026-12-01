/* Bead, stamp, wood & isometric visuals */
(function () {
  'use strict';
  const MM = window.MM;
  const C = {
    1: '#d32f2f', 2: '#43a047', 3: '#f48fb1', 4: '#fdd835', 5: '#4fc3f7', 6: '#7b1fa2', 7: '#f4f1ea', 8: '#795548', 9: '#1a2f8a', 10: '#f2b632',
    gold: '#f2b632', black: '#2a2a2a', white: '#f4f1ea', grey: '#9e9e9e',
    green: '#2e8b3e', blue: '#1e63c4', red: '#c62828',
    pblue: '#90caf9', ppink: '#f8bbd0', pgreen: '#a5d6a7'
  };
  MM.COLORS = C;
  MM.beadColorName = n => MM.T(['', 'roșu', 'verde', 'roz', 'galben', 'albastru deschis', 'mov', 'alb', 'maro', 'albastru închis', 'auriu'][n], ['', 'red', 'green', 'pink', 'yellow', 'light blue', 'purple', 'white', 'brown', 'dark blue', 'golden'][n]);
  MM.catColor = p => [C.green, C.blue, C.red][((p % 3) + 3) % 3];
  MM.catName = p => MM.T(['unități', 'zeci', 'sute', 'mii', 'zeci de mii', 'sute de mii', 'milioane'][p], ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'][p]);
  MM.catNameOne = p => MM.T(['unitate', 'zece', 'sută', 'mie', 'zece mii', 'sută de mii', 'milion'][p], ['unit', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million'][p]);

  function shade(hex, f) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
  }
  MM.shade = shade;

  function initDefs() {
    const defs = document.getElementById('bead-defs'); if (!defs || defs.childNodes.length) return;
    let s = '';
    Object.keys(C).forEach(k => {
      const c = C[k];
      const hi = shade(c, k === 'black' ? 0.35 : 0.78);
      const mid = shade(c, k === 'white' ? -0.02 : 0.08);
      const dk = shade(c, k === 'white' ? -0.28 : -0.42);
      const rim = shade(c, k === 'white' ? -0.45 : -0.62);
      s += `<radialGradient id="bg-${k}" cx="32%" cy="28%" r="72%">
        <stop offset="0" stop-color="${hi}"/>
        <stop offset="0.28" stop-color="${mid}"/>
        <stop offset="0.7" stop-color="${c}"/>
        <stop offset="1" stop-color="${rim}"/>
      </radialGradient>`;
    });
    s += `<radialGradient id="bg-gold-hi" cx="30%" cy="26%" r="74%">
      <stop offset="0" stop-color="#fff6c2"/>
      <stop offset="0.18" stop-color="#ffe27a"/>
      <stop offset="0.45" stop-color="#f2b632"/>
      <stop offset="0.78" stop-color="#c98918"/>
      <stop offset="1" stop-color="#7a4e08"/>
    </radialGradient>`;
    s += `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efd0a0"/><stop offset="1" stop-color="#c48a4b"/></linearGradient>`;
    s += `<linearGradient id="wood-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d4a8"/><stop offset=".5" stop-color="#d4a066"/><stop offset="1" stop-color="#b07a3c"/></linearGradient>`;
    s += `<linearGradient id="iso-gold-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cf6a"/><stop offset="1" stop-color="#c98918"/></linearGradient>`;
    s += `<linearGradient id="iso-gold-top" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fbe399"/><stop offset="1" stop-color="#e8b34a"/></linearGradient>`;
    s += `<linearGradient id="iso-gold-side" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9a428"/><stop offset="1" stop-color="#9a6a10"/></linearGradient>`;
    s += `<linearGradient id="wire-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd9a8"/><stop offset=".45" stop-color="#b89456"/><stop offset="1" stop-color="#7a5a28"/></linearGradient>`;
    s += `<filter id="bead-sh" x="-40%" y="-20%" width="180%" height="180%">
      <feDropShadow dx="0.4" dy="0.8" stdDeviation="0.7" flood-color="#000" flood-opacity=".28"/>
    </filter>`;
    defs.innerHTML = s;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDefs); else initDefs();

  function gradId(key) { return (key === 'gold' || key === 10 || key === '10') ? 'bg-gold-hi' : 'bg-' + key; }

  function sphere(x, y, r, key, opts) {
    opts = opts || {};
    const gid = gradId(key);
    const stroke = (key === 'white' || key === 7 || key === '7') ? 'rgba(120,110,95,.45)' : 'rgba(0,0,0,.18)';
    const hx = x - r * 0.32, hy = y - r * 0.36, hr = Math.max(0.8, r * 0.28);
    const sx = x + r * 0.06, sy = y + r * 0.92, srx = r * 0.72, sry = r * 0.28;
    let s = '';
    if (!opts.noShadow && r >= 3) s += `<ellipse cx="${sx}" cy="${sy}" rx="${srx}" ry="${sry}" fill="rgba(0,0,0,.22)"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${gid})" stroke="${stroke}" stroke-width="${Math.max(0.3, r * 0.04)}"/>`;
    if (r >= 2.4) {
      s += `<ellipse cx="${hx}" cy="${hy}" rx="${hr}" ry="${hr * 0.7}" fill="#fff" opacity="${key === 'black' ? .25 : .55}"/>`;
      if (r >= 5) s += `<ellipse cx="${x - r * 0.18}" cy="${y - r * 0.2}" rx="${r * 0.12}" ry="${r * 0.07}" fill="#fff" opacity=".85"/>`;
    }
    return s;
  }

  function barSVG(keys, d, dir) {
    const n = keys.length, overlap = Math.max(0.6, d * 0.12), step = d - overlap, r = d / 2 - 0.7;
    const pad = 2, L = pad * 2 + r * 2 + (n - 1) * step + 2;
    const w = dir === 'v' ? d + 4 : L, h = dir === 'v' ? L : d + 4;
    const cx = dir === 'v' ? w / 2 : 0, cy = dir === 'v' ? 0 : h / 2;
    let s = `<svg class="bead-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
    const x1 = dir === 'v' ? cx : pad, y1 = dir === 'v' ? pad : cy, x2 = dir === 'v' ? cx : L - pad, y2 = dir === 'v' ? L - pad : cy;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#wire-metal)" stroke-width="${Math.max(1.2, d * 0.14)}" stroke-linecap="round"/>`;
    keys.forEach((k, i) => {
      const c = pad + r + 1 + i * step;
      s += dir === 'v' ? sphere(cx, c, r, k) : sphere(c, cy, r, k);
    });
    return s + '</svg>';
  }

  const wrap = (html, cls, title) => { const sp = document.createElement('span'); sp.className = 'bead-wrap ' + (cls || ''); sp.innerHTML = html; if (title) sp.title = title; return sp; };

  function isoBoxSVG(w, h, d, cols, opts) {
    opts = opts || {};
    const dx = d, dy = d * 0.58;
    const W = w + dx + 2, H = h + dy + 2;
    const ox = 1, oy = 1;
    const F = `${ox},${oy + dy} ${ox + w},${oy + dy} ${ox + w},${oy + dy + h} ${ox},${oy + dy + h}`;
    const T = `${ox},${oy + dy} ${ox + dx},${oy} ${ox + w + dx},${oy} ${ox + w},${oy + dy}`;
    const R = `${ox + w},${oy + dy} ${ox + w + dx},${oy} ${ox + w + dx},${oy + h} ${ox + w},${oy + dy + h}`;
    const stroke = opts.stroke || 'rgba(40,20,0,.35)';
    let s = `<svg class="bead-svg iso-box" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    s += `<polygon points="${T}" fill="${cols.top}" stroke="${stroke}" stroke-width="0.7"/>`;
    s += `<polygon points="${R}" fill="${cols.right}" stroke="${stroke}" stroke-width="0.7"/>`;
    s += `<polygon points="${F}" fill="${cols.front}" stroke="${stroke}" stroke-width="0.7"/>`;
    if (opts.shine !== false) {
      s += `<polygon points="${T}" fill="url(#iso-gold-top)" opacity="0" />`;
      s += `<linearGradient id=""></linearGradient>`;
      s += `<polygon points="${ox},${oy + dy} ${ox + w * 0.15},${oy + dy} ${ox + w * 0.15},${oy + dy + h} ${ox},${oy + dy + h}" fill="#fff" opacity=".12"/>`;
    }
    if (opts.inner) s += opts.inner(ox, oy, w, h, dx, dy);
    return s + '</svg>';
  }

  function goldSquareSVG(opts) {
    opts = opts || {};
    const d = opts.d || 7, k = opts.key || 'gold';
    const beadR = d / 2 - 0.25, cell = d, n = 10;
    const frame = 4, inner = cell * n, skew = cell * 0.22, rise = cell * 0.22;
    const W = frame * 2 + inner + skew + 4, H = frame * 2 + inner * 0.72 + rise + 6;
    let s = `<svg class="bead-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    const x0 = frame, y0 = frame + rise, x1 = x0 + inner, y1 = y0 + inner * 0.72;
    const x0t = x0 + skew, y0t = y0 - rise, x1t = x1 + skew, y1t = y1 - rise;
    // thickness / table shadow
    s += `<polygon points="${x0},${y1 + 3} ${x1},${y1 + 3} ${x1t},${y1t + 3} ${x0t},${y0t + inner * 0.72 + 3}" fill="rgba(0,0,0,.22)"/>`;
    // wooden frame (isometric plaque)
    s += `<polygon points="${x0 - 3},${y0} ${x1 + 3},${y0} ${x1t + 3},${y0t} ${x0t - 3},${y0t}" fill="#e8c48a" stroke="#8a5a28" stroke-width=".8"/>`;
    s += `<polygon points="${x1 + 3},${y0} ${x1t + 3},${y0t} ${x1t + 3},${y1t} ${x1 + 3},${y1}" fill="#c48a4b" stroke="#8a5a28" stroke-width=".8"/>`;
    s += `<polygon points="${x0 - 3},${y0} ${x1 + 3},${y0} ${x1 + 3},${y1} ${x0 - 3},${y1}" fill="#d7a05c" stroke="#8a5a28" stroke-width=".8"/>`;
    // bead field (front, slightly foreshortened)
    if (d < 3.2) {
      s += `<polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1} ${x0},${y1}" fill="url(#iso-gold-front)"/>`;
      for (let i = 1; i < 10; i++) {
        const yy = y0 + (inner * 0.72) * i / 10, xx = x0 + inner * i / 10;
        s += `<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" stroke="rgba(120,70,10,.25)" stroke-width=".4"/>`;
        s += `<line x1="${xx}" y1="${y0}" x2="${xx}" y2="${y1}" stroke="rgba(120,70,10,.25)" stroke-width=".4"/>`;
      }
    } else {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const cx = x0 + beadR + 1 + j * cell, cy = y0 + beadR + 1 + i * (cell * 0.72);
        s += sphere(cx, cy, beadR, k, { noShadow: i < n - 1 });
      }
    }
    return s + '</svg>';
  }

  function goldCubeSVG(opts) {
    opts = opts || {};
    const S = opts.size || 70, dx = S * 0.5, dy = S * 0.29, W = S + dx + 4, H = S + dy + 6;
    const ox = 1, oy = 3;
    const d = S / 10;
    let s = `<svg class="bead-svg gb-thousand-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    s += `<ellipse cx="${ox + S * 0.5 + dx * 0.3}" cy="${oy + dy + S + 2}" rx="${S * 0.55}" ry="${S * 0.1}" fill="rgba(0,0,0,.22)"/>`;
    const top = `${ox},${oy + dy} ${ox + dx},${oy} ${ox + S + dx},${oy} ${ox + S},${oy + dy}`;
    const side = `${ox + S},${oy + dy} ${ox + S + dx},${oy} ${ox + S + dx},${oy + S} ${ox + S},${oy + dy + S}`;
    const front = `${ox},${oy + dy} ${ox + S},${oy + dy} ${ox + S},${oy + dy + S} ${ox},${oy + dy + S}`;
    s += `<polygon points="${top}" fill="url(#iso-gold-top)" stroke="#8a5a10" stroke-width="0.7"/>`;
    s += `<polygon points="${side}" fill="url(#iso-gold-side)" stroke="#8a5a10" stroke-width="0.7"/>`;
    s += `<polygon points="${front}" fill="url(#iso-gold-front)" stroke="#8a5a10" stroke-width="0.7"/>`;
    const drawFaceBeads = (kind) => {
      if (d < 3.4) {
        for (let i = 1; i < 10; i++) {
          if (kind === 'front') {
            s += `<line x1="${ox + i * d}" y1="${oy + dy}" x2="${ox + i * d}" y2="${oy + dy + S}" stroke="rgba(90,50,0,.2)" stroke-width=".4"/>`;
            s += `<line x1="${ox}" y1="${oy + dy + i * d}" x2="${ox + S}" y2="${oy + dy + i * d}" stroke="rgba(90,50,0,.2)" stroke-width=".4"/>`;
          } else if (kind === 'top') {
            const t = i / 10;
            s += `<line x1="${ox + dx * t}" y1="${oy + dy * (1 - t)}" x2="${ox + S + dx * t}" y2="${oy + dy * (1 - t)}" stroke="rgba(90,50,0,.18)" stroke-width=".4"/>`;
            s += `<line x1="${ox + S * t}" y1="${oy + dy}" x2="${ox + S * t + dx}" y2="${oy}" stroke="rgba(90,50,0,.18)" stroke-width=".4"/>`;
          } else {
            const t = i / 10;
            s += `<line x1="${ox + S + dx * t}" y1="${oy + dy * (1 - t)}" x2="${ox + S + dx * t}" y2="${oy + S + dy * (1 - t)}" stroke="rgba(60,30,0,.2)" stroke-width=".4"/>`;
            s += `<line x1="${ox + S}" y1="${oy + dy + S * t}" x2="${ox + S + dx}" y2="${oy + S * t}" stroke="rgba(60,30,0,.2)" stroke-width=".4"/>`;
          }
        }
        return;
      }
      const r = Math.max(0.7, d / 2 - 0.35);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
        let cx, cy, rx = r, ry = r;
        if (kind === 'front') { cx = ox + d * (j + 0.5); cy = oy + dy + d * (i + 0.5); }
        else if (kind === 'top') {
          cx = ox + d * (j + 0.5) + dx * ((9.5 - i) / 10);
          cy = oy + dy - (dy * ((9.5 - i) / 10)) + d * 0.15;
          rx = r * 0.9; ry = r * 0.55;
        } else {
          cx = ox + S + dx * ((j + 0.5) / 10);
          cy = oy + dy + d * (i + 0.5) - dy * ((j + 0.5) / 10);
          rx = r * 0.55; ry = r * 0.9;
        }
        if (kind === 'front') s += sphere(cx, cy, r, 'gold', { noShadow: true });
        else s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#bg-gold-hi)" stroke="rgba(80,40,0,.25)" stroke-width=".3"/>`;
      }
    };
    drawFaceBeads('top'); drawFaceBeads('side'); drawFaceBeads('front');
    return s + '</svg>';
  }

  MM.isoBox = function (w, h, d, cols, cls, title) {
    cols = cols || { front: '#f4a7bc', top: '#ffd4e0', right: '#de7a96' };
    const html = (function () {
      const dx = d, dy = d * 0.58, W = w + dx + 4, H = h + dy + 6, ox = 2, oy = 2;
      const F = `${ox},${oy + dy} ${ox + w},${oy + dy} ${ox + w},${oy + dy + h} ${ox},${oy + dy + h}`;
      const Tp = `${ox},${oy + dy} ${ox + dx},${oy} ${ox + w + dx},${oy} ${ox + w},${oy + dy}`;
      const R = `${ox + w},${oy + dy} ${ox + w + dx},${oy} ${ox + w + dx},${oy + h} ${ox + w},${oy + dy + h}`;
      let s = `<svg class="bead-svg iso-box" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
      s += `<ellipse cx="${ox + w * 0.5 + dx * 0.3}" cy="${oy + dy + h + 2}" rx="${w * 0.5}" ry="${Math.max(2, h * 0.08)}" fill="rgba(0,0,0,.18)"/>`;
      s += `<polygon points="${Tp}" fill="${cols.top}" stroke="rgba(40,20,30,.3)" stroke-width="0.7"/>`;
      s += `<polygon points="${R}" fill="${cols.right}" stroke="rgba(40,20,30,.3)" stroke-width="0.7"/>`;
      s += `<polygon points="${F}" fill="${cols.front}" stroke="rgba(40,20,30,.3)" stroke-width="0.7"/>`;
      s += `<polygon points="${ox},${oy + dy} ${ox + Math.max(2, w * 0.12)},${oy + dy} ${ox + Math.max(2, w * 0.12)},${oy + dy + h} ${ox},${oy + dy + h}" fill="#fff" opacity=".16"/>`;
      return s + '</svg>';
    })();
    return wrap(html, cls || 'iso-box-wrap', title);
  };

  MM.isoPink = function (n, unit, cls) {
    const S = n * unit;
    return MM.isoBox(S, S, Math.max(6, S * 0.42), { front: '#f3a3b9', top: '#ffd5e2', right: '#de7492' }, (cls || 'pcube') + ' pcube-iso', n + ' cm');
  };

  MM.beads = {
    bar(n, opts) { opts = opts || {}; const key = opts.key || (n === 10 ? 'gold' : n); return wrap(barSVG(Array(n).fill(key), opts.d || 16, opts.dir || 'h'), 'bar bar-' + n, String(n)); },
    bwBar(n, opts) { opts = opts || {}; const keys = MM.range(1, n).map(i => (i <= 5 ? 'black' : 'white')); return wrap(barSVG(keys, opts.d || 16, opts.dir || 'h'), 'bar bwbar', String(n)); },
    greyBar(n, opts) { opts = opts || {}; return wrap(barSVG(Array(n).fill('grey'), opts.d || 16, opts.dir || 'h'), 'bar greybar', '−' + n); },
    unit(opts) { opts = opts || {}; const d = opts.d || 18; return wrap(`<svg class="bead-svg" viewBox="0 0 ${d + 4} ${d + 5}" width="${d + 4}" height="${d + 5}">${sphere((d + 4) / 2, d / 2 + 0.5, d / 2 - 0.6, opts.key || 'gold')}</svg>`, 'gb-unit'); },
    ten(opts) { opts = opts || {}; return wrap(barSVG(Array(10).fill(opts.key || 'gold'), opts.d || 12, opts.dir || 'v'), 'gb-ten'); },
    hundred(opts) { return wrap(goldSquareSVG(opts), 'gb-hundred'); },
    thousand(opts) { return wrap(goldCubeSVG(opts), 'gb-thousand'); },
    golden(cat, opts) { return [this.unit, this.ten, this.hundred, this.thousand][cat].call(this, opts); },
    dot(key, d) { d = d || 18; return wrap(`<svg class="bead-svg bead-dot" viewBox="0 0 ${d + 3} ${d + 4}" width="${d + 3}" height="${d + 4}">${sphere((d + 3) / 2, d / 2 + 0.4, d / 2 - 0.7, key)}</svg>`, 'dot'); },
    stamp(cat) { const v = [1, 10, 100, 1000][cat]; return MM.h('span', { class: 'stamp stamp-' + cat, style: { background: MM.catColor(cat) } }, MM.fmt(v)); },
    card(value, cat) { return MM.h('span', { class: 'ncard ncard-' + cat, style: { color: MM.catColor(cat) } }, MM.fmt(value)); },
    barKeyColor: n => C[n]
  };

  MM.digits = (n, len) => { const a = []; n = Math.abs(n); do { a.push(n % 10); n = Math.floor(n / 10); } while (n > 0); while (len && a.length < len) a.push(0); return a; };
})();
