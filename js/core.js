/* Călătoria Matematică Montessori – core utilities */
(function () {
  'use strict';
  const MM = (window.MM = {});
  const STORE_KEY = 'mmj-state-v1';

  // ---------- state ----------
  const defaultProfile = (name, avatar) => ({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name, avatar, stars: 0, progress: {}, city: {} });
  function load() {
    try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s && s.profiles && s.profiles.length) return s; } catch (e) {}
    const p = defaultProfile('Explorator', '🦊');
    return { lang: 'ro', sound: true, voice: true, profiles: [p], current: p.id };
  }
  MM.state = load();
  MM.save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(MM.state)); } catch (e) {} };
  MM.profile = () => MM.state.profiles.find(p => p.id === MM.state.current) || MM.state.profiles[0];
  MM.newProfile = (name, avatar) => { const p = defaultProfile(name, avatar); MM.state.profiles.push(p); MM.state.current = p.id; MM.save(); return p; };

  // ---------- i18n ----------
  MM.lang = () => MM.state.lang || 'ro';
  MM.T = (ro, en) => (MM.lang() === 'en' && en != null ? en : ro);
  MM.tx = obj => (obj == null ? '' : typeof obj === 'string' ? obj : (obj[MM.lang()] != null ? obj[MM.lang()] : obj.ro));

  // ---------- DOM ----------
  MM.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; el.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); });
    return el;
  };
  MM.svg = function (tag, attrs, ...kids) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) for (const k in attrs) { if (attrs[k] != null) { if (k.startsWith('on') && typeof attrs[k] === 'function') el.addEventListener(k.slice(2), attrs[k]); else el.setAttribute(k, attrs[k]); } }
    kids.flat(Infinity).forEach(c => c && el.appendChild(c));
    return el;
  };
  MM.btn = (label, onclick, cls) => MM.h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick }, label);

  // ---------- random ----------
  MM.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  MM.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  MM.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  MM.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  MM.fmt = n => { const s = String(n); return MM.lang() === 'ro' ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  MM.fmtDec = (n, d) => { const s = n.toFixed(d); return MM.lang() === 'ro' ? s.replace('.', ',') : s; };
  MM.parseNum = s => { s = String(s).trim().replace(/\s/g, ''); if (MM.lang() === 'ro') s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, ''); return s === '' ? NaN : Number(s); };

  // ---------- number words ----------
  const RO_U = ['zero', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă'];
  const RO_TEEN = ['zece', 'unsprezece', 'doisprezece', 'treisprezece', 'paisprezece', 'cincisprezece', 'șaisprezece', 'șaptesprezece', 'optsprezece', 'nouăsprezece'];
  const RO_TENS = ['', 'zece', 'douăzeci', 'treizeci', 'patruzeci', 'cincizeci', 'șaizeci', 'șaptezeci', 'optzeci', 'nouăzeci'];
  const RO_FEM = ['', 'o', 'două', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă'];
  const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const EN_TEEN = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const EN_TENS = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function ro99(n, fem) { if (n < 10) return fem && n === 1 ? 'una' : fem && n === 2 ? 'două' : RO_U[n]; if (n < 20) return RO_TEEN[n - 10]; const t = Math.floor(n / 10), u = n % 10; if (!u) return RO_TENS[t]; const unit = fem && u === 1 ? 'una' : fem && u === 2 ? 'două' : RO_U[u]; return RO_TENS[t] + ' și ' + unit; }
  function en99(n) { if (n < 10) return EN_U[n]; if (n < 20) return EN_TEEN[n - 10]; const t = Math.floor(n / 10), u = n % 10; return EN_TENS[t] + (u ? '-' + EN_U[u] : ''); }
  function ro999(n, fem) { const h = Math.floor(n / 100), r = n % 100; const parts = []; if (h) parts.push(h === 1 ? 'o sută' : RO_FEM[h] + ' sute'); if (r || !h) parts.push(ro99(r, fem)); return parts.join(' '); }
  function en999(n) { const h = Math.floor(n / 100), r = n % 100; const parts = []; if (h) parts.push(EN_U[h] + ' hundred'); if (r) parts.push((h ? 'and ' : '') + en99(r)); else if (!h) parts.push(en99(r)); return parts.join(' '); }
  MM.words = function (n, lang) {
    lang = lang || MM.lang();
    n = Math.round(Number(n));
    if (!(n >= 0) || n > 999999999) return String(n);
    if (lang === 'en') {
      if (n < 1000) return en999(n);
      const mil = Math.floor(n / 1000000), rest = n % 1000000;
      const th = Math.floor(rest / 1000), r = rest % 1000;
      const parts = [];
      if (mil) parts.push(mil === 1 ? 'one million' : en999(mil) + ' million');
      if (th) parts.push(th === 1 ? 'one thousand' : en999(th) + ' thousand');
      if (r) parts.push((th && r < 100) || (!th && mil && r < 100) ? 'and ' + en99(r) : en999(r));
      return parts.join(mil && (th || r) ? ', ' : ' ');
    }
    if (n < 1000) return ro999(n);
    const mil = Math.floor(n / 1000000), rest = n % 1000000;
    const th = Math.floor(rest / 1000), r = rest % 1000;
    const parts = [];
    if (mil) {
      if (mil === 1) parts.push('un milion');
      else if (mil === 2) parts.push('două milioane');
      else if (mil < 20) parts.push(ro999(mil) + ' milioane');
      else parts.push(ro999(mil) + ' de milioane');
    }
    if (th) {
      if (th === 1) parts.push('o mie');
      else if (th === 2) parts.push('două mii');
      else if (th < 20) parts.push(ro999(th) + ' mii');
      else parts.push(ro999(th, true) + ' de mii');
    }
    if (r) parts.push(ro999(r));
    return parts.join(' ');
  };

  // ---------- sound & voice ----------
  let actx = null;
  function tone(freq, dur, type, delay, vol) {
    if (!MM.state.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + (delay || 0);
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  }
  MM.sfx = {
    tap: () => tone(660, 0.08, 'triangle', 0, 0.08),
    bead: () => { tone(1250, 0.07, 'sine', 0, 0.1); tone(1900, 0.05, 'sine', 0.02, 0.05); },
    drop: () => tone(420, 0.12, 'triangle', 0, 0.12),
    good: () => { tone(784, 0.15, 'triangle'); tone(988, 0.15, 'triangle', 0.1); tone(1319, 0.3, 'triangle', 0.2); },
    bad: () => { tone(330, 0.18, 'sawtooth', 0, 0.06); tone(262, 0.25, 'sawtooth', 0.12, 0.06); },
    star: () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.18, 'sine', i * 0.07, 0.12)); }
  };
  MM.say = function (text) {
    if (!MM.state.voice || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = MM.lang() === 'en' ? 'en-GB' : 'ro-RO';
      const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(MM.lang() === 'en' ? 'en' : 'ro'));
      if (v) u.voice = v;
      u.rate = 0.9; speechSynthesis.speak(u);
    } catch (e) {}
  };
  MM.sayFallback = MM.say;

  // ---------- toast & confetti ----------
  let toastTimer;
  MM.toast = function (msg, kind) {
    const t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.className = 'toast show ' + (kind || '');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast'; }, 2200);
  };
  MM.confetti = function () {
    const c = document.getElementById('confetti'); if (!c || !c.getContext) return;
    const ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
    const cols = ['#f2b632', '#e53935', '#43a047', '#81d4fa', '#8e24aa', '#fdd835', '#1a3a8f', '#f48fb1'];
    const ps = MM.range(1, 90).map(() => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: 4 + Math.random() * 5, c: MM.pick(cols), s: Math.random() < 0.5 }));
    let frames = 0;
    (function step() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.45; p.vx *= 0.99; ctx.fillStyle = p.c; ctx.beginPath(); if (p.s) ctx.arc(p.x, p.y, p.r, 0, 7); else ctx.rect(p.x, p.y, p.r * 1.6, p.r); ctx.fill(); });
      if (++frames < 90) requestAnimationFrame(step); else { ctx.clearRect(0, 0, c.width, c.height); c.style.display = 'none'; }
    })();
  };

  // ---------- drag & drop (pointer events: mouse + touch + pen) ----------
  // opts: { data, dropSelector, onDrop(zoneEl, data, ev), onTap(ev), ghost: fn(el)->el, onStart }
  MM.drag = function (el, opts) {
    el.classList.add('draggable');
    el.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false, over = null;
      const rect = el.getBoundingClientRect(); const offX = sx - rect.left, offY = sy - rect.top;
      function move(ev) {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 7) return;
        if (!moved) {
          moved = true; opts.onStart && opts.onStart();
          ghost = opts.ghost ? opts.ghost(el) : el.cloneNode(true);
          ghost.classList.add('drag-ghost'); ghost.style.width = rect.width + 'px'; ghost.style.height = rect.height + 'px';
          document.body.appendChild(ghost); el.classList.add('drag-src');
        }
        ghost.style.left = ev.clientX - offX + 'px'; ghost.style.top = ev.clientY - offY + 'px';
        ghost.style.display = 'none'; const under = document.elementFromPoint(ev.clientX, ev.clientY); ghost.style.display = '';
        const zone = under && opts.dropSelector ? under.closest(opts.dropSelector) : null;
        if (zone !== over) { over && over.classList.remove('drop-over'); zone && zone.classList.add('drop-over'); over = zone; }
      }
      function up(ev) {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (ghost) ghost.remove(); el.classList.remove('drag-src'); over && over.classList.remove('drop-over');
        if (!moved) { opts.onTap && opts.onTap(ev); return; }
        if (over && opts.onDrop) { opts.onDrop(over, opts.data, ev); } else if (opts.onCancel) opts.onCancel();
      }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  };

  // ---------- areas & materials registry ----------
  MM.areas = [
    { id: 'sensorial', icon: '🧱', color: '#ec8fa6', title: { ro: 'Pregătire senzorială', en: 'Sensorial Preparation' }, desc: { ro: 'Tijele roșii și turnul roz: mărime și ordine', en: 'Red rods and pink tower: size and order' } },
    { id: 'numeration', icon: '🔢', color: '#e57373', title: { ro: 'Numerație', en: 'Numeration' }, desc: { ro: 'Cantitate și simbol de la 0 la 10, numerele 11–100', en: 'Quantity and symbol 0–10, numbers 11–100' } },
    { id: 'decimal', icon: '🟡', color: '#f2b632', title: { ro: 'Sistemul zecimal', en: 'Decimal System' }, desc: { ro: 'Mărgelele aurii, cartonașele cu numere, schimbul', en: 'Golden beads, number cards, exchanging' } },
    { id: 'operations', icon: '➕', color: '#4fa3d1', title: { ro: 'Operații', en: 'Operations' }, desc: { ro: 'Cele 4 operații cu mărgele, ștampile și jocul șarpelui', en: 'The four operations with beads, stamps and the snake game' } },
    { id: 'memorization', icon: '🧠', color: '#9575cd', title: { ro: 'Memorare', en: 'Memorization' }, desc: { ro: 'Tablele cu benzi, tabelele de degete, tabla de înmulțire', en: 'Strip boards, finger charts, bead boards' } },
    { id: 'abstraction', icon: '🧮', color: '#26a69a', title: { ro: 'Trecerea la abstract', en: 'Passage to Abstraction' }, desc: { ro: 'Rame cu mărgele, tabla de șah, eprubetele', en: 'Bead frames, checkerboard, racks and tubes' } },
    { id: 'fractions', icon: '🍕', color: '#ef5350', title: { ro: 'Fracții', en: 'Fractions' }, desc: { ro: 'Cercurile cu fracții, echivalență, operații', en: 'Fraction circles, equivalence, operations' } },
    { id: 'decimals', icon: '🔟', color: '#64b5f6', title: { ro: 'Fracții zecimale', en: 'Decimal Fractions' }, desc: { ro: 'Tabla zecimală: zecimi, sutimi, miimi', en: 'Decimal board: tenths, hundredths, thousandths' } },
    { id: 'squares', icon: '🧊', color: '#8d6e63', title: { ro: 'Pătrate și cuburi', en: 'Squares & Cubes' }, desc: { ro: 'Lanțuri de mărgele, tabla cu cuie, cuburile binom și trinom', en: 'Bead chains, pegboard, binomial & trinomial cubes' } },
    { id: 'geometry', icon: '🔺', color: '#66bb6a', title: { ro: 'Geometrie', en: 'Geometry' }, desc: { ro: 'Cabinetul geometric, triunghiurile constructive', en: 'Geometric cabinet, constructive triangles' } },
    { id: 'measure', icon: '⏰', color: '#ffb74d', title: { ro: 'Măsurare și bani', en: 'Measurement & Money' }, desc: { ro: 'Banii, ceasul, lungimea', en: 'Money, the clock, length' } }
  ];
  MM.materials = [];
  MM.material = def => { MM.materials.push(def); return def; };
  MM.findMaterial = id => MM.materials.find(m => m.id === id);
  MM.matProgress = id => { const p = MM.profile(); return p.progress[id] || { wins: 0 }; };

  // rewards: city items unlocked by stars
  MM.cityItems = [
    { e: '🌳', at: 1, n: { ro: 'Copac', en: 'Tree' } }, { e: '🏠', at: 3, n: { ro: 'Căsuță', en: 'House' } }, { e: '🌷', at: 5, n: { ro: 'Flori', en: 'Flowers' } },
    { e: '🚗', at: 8, n: { ro: 'Mașină', en: 'Car' } }, { e: '🏫', at: 12, n: { ro: 'Școală', en: 'School' } }, { e: '🐶', at: 15, n: { ro: 'Cățel', en: 'Puppy' } },
    { e: '🚌', at: 20, n: { ro: 'Autobuz', en: 'Bus' } }, { e: '⛲', at: 25, n: { ro: 'Fântână', en: 'Fountain' } }, { e: '🏥', at: 30, n: { ro: 'Spital', en: 'Hospital' } },
    { e: '🚑', at: 35, n: { ro: 'Ambulanță', en: 'Ambulance' } }, { e: '🎡', at: 40, n: { ro: 'Roata mare', en: 'Ferris wheel' } }, { e: '🏪', at: 50, n: { ro: 'Magazin', en: 'Shop' } },
    { e: '🚒', at: 60, n: { ro: 'Mașină de pompieri', en: 'Fire engine' } }, { e: '🏢', at: 70, n: { ro: 'Bloc', en: 'Building' } }, { e: '🎠', at: 80, n: { ro: 'Carusel', en: 'Carousel' } },
    { e: '🚂', at: 95, n: { ro: 'Tren', en: 'Train' } }, { e: '🏛️', at: 110, n: { ro: 'Muzeu', en: 'Museum' } }, { e: '🎢', at: 125, n: { ro: 'Montagne russe', en: 'Roller coaster' } },
    { e: '🏰', at: 145, n: { ro: 'Castel', en: 'Castle' } }, { e: '🚁', at: 165, n: { ro: 'Elicopter', en: 'Helicopter' } }, { e: '🌉', at: 190, n: { ro: 'Pod', en: 'Bridge' } },
    { e: '🗼', at: 220, n: { ro: 'Turn', en: 'Tower' } }, { e: '🎪', at: 250, n: { ro: 'Circ', en: 'Circus' } }, { e: '🚀', at: 300, n: { ro: 'Rachetă', en: 'Rocket' } }
  ];

  // Context passed to each material exercise
  MM.makeCtx = function (mat, onRerender) {
    const prof = MM.profile();
    const ctx = {
      T: MM.T,
      get level() { const w = MM.matProgress(mat.id).wins || 0; return w < 3 ? 0 : w < 8 ? 1 : w < 15 ? 2 : 3; },
      get wins() { return MM.matProgress(mat.id).wins || 0; },
      success(msg, opts) {
        opts = opts || {};
        const pr = prof.progress[mat.id] || (prof.progress[mat.id] = { wins: 0 });
        pr.wins++; pr.last = Date.now(); prof.stars++; MM.save();
        MM.sfx.good(); MM.confetti();
        const before = MM.cityItems.filter(i => i.at <= prof.stars - 1).length, after = MM.cityItems.filter(i => i.at <= prof.stars).length;
        const praise = msg || MM.pick(MM.T(['Bravo!', 'Excelent!', 'Foarte bine!', 'Minunat!', 'Super!'], ['Well done!', 'Excellent!', 'Great job!', 'Wonderful!', 'Super!']));
        MM.toast(praise + ' ★', 'good');
        if (!msg) MM.say(praise, { queue: true });
        if (after > before) { const it = MM.cityItems[after - 1]; setTimeout(() => { MM.sfx.star(); MM.toast(MM.T('Ai deblocat în orașul tău: ', 'Unlocked for your city: ') + it.e + ' ' + MM.tx(it.n), 'gold'); }, 1500); }
        MM.updateStars && MM.updateStars();
        ctx.onWin && ctx.onWin();
        if (opts.next) setTimeout(opts.next, opts.delay || 1300);
      },
      fail(msg) { MM.sfx.bad(); const fb = msg || MM.pick(MM.T(['Mai încearcă!', 'Aproape! Mai verifică o dată.', 'Uită-te din nou cu atenție.'], ['Try again!', 'Almost! Check once more.', 'Look again carefully.'])); MM.toast(fb, 'bad'); if (!msg) MM.say(fb, { queue: true }); },
      info(msg) { MM.toast(msg, 'info'); },
      rerender: onRerender
    };
    return ctx;
  };

  // small UI pieces used by many materials
  MM.ui = {
    // a prompt banner: big task text
    task(text, sub) { return MM.h('div', { class: 'task' }, MM.h('div', { class: 'task-main' }, text), sub ? MM.h('div', { class: 'task-sub' }, sub) : null); },
    numInput(attrs) {
      const i = MM.h('input', Object.assign({ class: 'num-in', inputmode: 'numeric', autocomplete: 'off', type: 'text', 'aria-label': MM.T('Răspuns', 'Answer') }, attrs || {}));
      return i;
    },
    // numeric keypad-friendly answer row: returns {el, input}
    answer(label, onCheck, opts) {
      opts = opts || {};
      const input = MM.ui.numInput({ placeholder: opts.placeholder || '?', inputmode: opts.decimal ? 'decimal' : 'numeric' });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') onCheck(input.value, input); });
      const el = MM.h('div', { class: 'answer-row' }, label ? MM.h('label', { class: 'answer-label' }, label) : null, input, MM.btn(MM.T('Verifică ✓', 'Check ✓'), () => onCheck(input.value, input), 'btn-check'));
      return { el, input };
    },
    choices(options, onPick, cls) {
      return MM.h('div', { class: 'choices ' + (cls || '') }, options.map(o => MM.h('button', { class: 'choice', type: 'button', onclick: e => onPick(o.value, e.currentTarget) }, o.label)));
    },
    toolbar(...kids) { return MM.h('div', { class: 'toolbar' }, kids); },
    modeTabs(modes, current, onSel) {
      return MM.h('div', { class: 'mode-tabs', role: 'tablist' }, modes.map(m => MM.h('button', { class: 'mode-tab' + (m.id === current ? ' active' : ''), role: 'tab', type: 'button', onclick: () => onSel(m.id) }, m.label)));
    }
  };
})();
