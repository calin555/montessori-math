/* Measurement & money: money, clock, length */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  const CUR = {
    ro: { sym: 'lei', items: [{ v: 1, l: '1 ban', k: 'copper', s: 30 }, { v: 5, l: '5 bani', k: 'copper', s: 34 }, { v: 10, l: '10 bani', k: 'gold', s: 38 }, { v: 50, l: '50 bani', k: 'gold', s: 44 }, { v: 100, l: '1 leu', k: 'note', c: '#7cb342' }, { v: 500, l: '5 lei', k: 'note', c: '#8e5fb0' }, { v: 1000, l: '10 lei', k: 'note', c: '#d4566a' }], fmt: c => (c % 100 ? MM.fmtDec(c / 100, 2) : String(c / 100)) + ' lei' },
    en: { sym: '€', items: [{ v: 1, l: '1c', k: 'copper', s: 30 }, { v: 2, l: '2c', k: 'copper', s: 33 }, { v: 5, l: '5c', k: 'copper', s: 36 }, { v: 10, l: '10c', k: 'gold', s: 36 }, { v: 20, l: '20c', k: 'gold', s: 40 }, { v: 50, l: '50c', k: 'gold', s: 44 }, { v: 100, l: '€1', k: 'bi', s: 44 }, { v: 200, l: '€2', k: 'bi2', s: 48 }, { v: 500, l: '€5', k: 'note', c: '#9e9e9e' }, { v: 1000, l: '€10', k: 'note', c: '#e57373' }], fmt: c => '€' + (c / 100).toFixed(2) }
  };
  const moneyEl = it => it.k === 'note' ? h('span', { class: 'note', style: { background: it.c } }, it.l) : h('span', { class: 'coin ' + it.k, style: { width: it.s + 'px', height: it.s + 'px' } }, it.l);
  MM.material({
    id: 'money', area: 'measure',
    icon: () => h('div', { style: { display: 'flex', gap: '2px', alignItems: 'center' } }, h('span', { class: 'coin gold', style: { width: '30px', height: '30px', fontSize: '.6rem' } }, '50'), h('span', { class: 'coin copper', style: { width: '24px', height: '24px', fontSize: '.6rem' } }, '5')),
    title: { ro: 'Banii', en: 'Money' }, sub: { ro: 'Plătește suma exactă cu monede și bancnote', en: 'Pay the exact amount with coins and notes' },
    aim: { ro: 'Aplicarea sistemului zecimal la bani: 100 de bani = 1 leu (100 de cenți = 1 euro).', en: 'Applying the decimal system to money: 100 cents = 1 euro (100 bani = 1 leu).' },
    present: { ro: ['Sortează monedele după valoare.', 'Observă: 10 monede de 10 bani fac 1 leu – la fel ca 10 zeci fac o sută.', 'Alege un obiect cu preț și plătește suma exactă.', 'Încearcă să plătești cu cât mai puține monede.'], en: ['Sort the coins by value.', 'Notice: 10 coins of 10 cents make 1 euro – just as 10 tens make a hundred.', 'Choose an item with a price and pay the exact amount.', 'Try to pay with as few coins as possible.'] },
    render(stage, ctx) {
      const C = CUR[MM.lang()] || CUR.ro; const items = ['🍎', '🥐', '📒', '🧃', '🎈', '🖍️', '🧸', '📚'];
      const max = [100, 500, 1000, 2500][ctx.level];
      const step = ctx.level === 0 ? 5 : 1; const price = Math.max(step, Math.round(MM.rand(3, max) / step) * step);
      const purse = h('div', { class: 'purse' }); let sum = 0; const sumEl = h('b', null, C.fmt(0));
      const bank = h('div', { class: 'tray wood' });
      C.items.forEach(it => { const el = moneyEl(it); el.style.cursor = 'pointer'; const add = () => { sum += it.v; const m = moneyEl(it); m.style.cursor = 'pointer'; m.addEventListener('click', () => { sum -= it.v; m.remove(); sumEl.textContent = C.fmt(sum); MM.sfx.tap(); }); purse.appendChild(m); sumEl.textContent = C.fmt(sum); MM.sfx.bead(); }; MM.drag(el, { dropSelector: '.purse', onDrop: add, onTap: add }); bank.appendChild(el); });
      stage.append(MM.ui.task(h('span', null, MM.pick(items) + ' ' + T('costă ', 'costs ') + C.fmt(price)), T('Trage (sau atinge) monedele în casa de marcat. Atinge o monedă din casă ca s-o iei înapoi.', 'Drag (or tap) coins to the till. Tap a coin in the till to take it back.')), bank, h('div', { class: 'hint' }, T('Ai pus: ', 'You put: '), sumEl), purse,
        MM.ui.toolbar(MM.btn(T('Plătește ✓', 'Pay ✓'), () => { if (sum === price) ctx.success(null, { next: ctx.rerender }); else ctx.fail(sum > price ? T('Prea mult! Ia înapoi câteva monede.', 'Too much! Take some coins back.') : T('Încă nu ajunge.', 'Not enough yet.')); }, 'btn-check')));
    }
  });

  // ===== clock =====
  function clockSvg(st, onSet) {
    const s = MM.svg('svg', { viewBox: '0 0 200 200', width: 260, height: 260, style: 'max-width:80vw;height:auto;touch-action:none' });
    s.appendChild(MM.svg('circle', { cx: 100, cy: 100, r: 94, fill: '#fffaf0', stroke: '#c48a4b', 'stroke-width': 8 }));
    for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * Math.PI; const r1 = i % 5 ? 84 : 78; s.appendChild(MM.svg('line', { x1: 100 + r1 * Math.sin(a), y1: 100 - r1 * Math.cos(a), x2: 100 + 88 * Math.sin(a), y2: 100 - 88 * Math.cos(a), stroke: '#555', 'stroke-width': i % 5 ? 1 : 2.5 })); }
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * 2 * Math.PI; const t = MM.svg('text', { x: 100 + 66 * Math.sin(a), y: 100 - 66 * Math.cos(a) + 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1f3a6b', 'font-family': 'Baloo 2, sans-serif' }); t.textContent = i; s.appendChild(t); }
    const hh = MM.svg('line', { x1: 100, y1: 100, x2: 100, y2: 52, stroke: '#c62828', 'stroke-width': 8, 'stroke-linecap': 'round' });
    const mh = MM.svg('line', { x1: 100, y1: 100, x2: 100, y2: 24, stroke: '#1e63c4', 'stroke-width': 5, 'stroke-linecap': 'round' });
    s.append(hh, mh, MM.svg('circle', { cx: 100, cy: 100, r: 6, fill: '#333' }));
    const upd = () => { hh.setAttribute('transform', `rotate(${(st.h % 12) * 30 + st.m * 0.5} 100 100)`); mh.setAttribute('transform', `rotate(${st.m * 6} 100 100)`); };
    upd();
    if (onSet) {
      let drag = null;
      const ang = e => { const r = s.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360; };
      s.addEventListener('pointerdown', e => { e.preventDefault(); const a = ang(e); const mA = st.m * 6, hA = (st.h % 12) * 30 + st.m * 0.5; const dm = Math.min(Math.abs(a - mA), 360 - Math.abs(a - mA)), dh = Math.min(Math.abs(a - hA), 360 - Math.abs(a - hA)); drag = dm <= dh ? 'm' : 'h'; s.setPointerCapture && s.setPointerCapture(e.pointerId); });
      s.addEventListener('pointermove', e => { if (!drag) return; const a = ang(e); if (drag === 'm') { st.m = (Math.round(a / 30) * 5) % 60; } else { st.h = Math.round((a - st.m * 0.5) / 30) % 12 || 12; } upd(); onSet(); });
      s.addEventListener('pointerup', () => (drag = null));
    }
    return s;
  }
  const timeStr = (hh, mm) => hh + ':' + String(mm).padStart(2, '0');
  MM.material({
    id: 'clock', area: 'measure',
    icon: () => clockSvg({ h: 3, m: 0 }),
    title: { ro: 'Ceasul', en: 'The Clock' }, sub: { ro: 'Citește și potrivește ora', en: 'Read and set the time' },
    aim: { ro: 'Citirea ceasului analogic: ora (limba scurtă, roșie) și minutele (limba lungă, albastră).', en: 'Reading an analogue clock: the hour (short red hand) and minutes (long blue hand).' },
    present: { ro: ['Limba scurtă (roșie) arată ora; limba lungă (albastră) arată minutele.', 'Între două numere sunt 5 minute: numără din 5 în 5.', '„Fix”: limba lungă la 12. „Și jumătate”: limba lungă la 6. „Și un sfert”: la 3. „Fără un sfert”: la 9.', 'Potrivește ceasul la ora cerută trăgând de limbi.'], en: ['The short (red) hand shows the hour; the long (blue) hand the minutes.', 'Between two numbers there are 5 minutes: count by 5s.', '“O’clock”: the long hand at 12. “Half past”: at 6. “Quarter past”: at 3. “Quarter to”: at 9.', 'Set the clock to the requested time by dragging the hands.'] },
    modes: [{ id: 'read', label: { ro: 'Cât este ceasul?', en: 'What time is it?' } }, { id: 'set', label: { ro: 'Potrivește ceasul', en: 'Set the clock' } }],
    render(stage, ctx, mode) {
      const step = [30, 15, 5, 5][ctx.level]; const H = MM.rand(1, 12), M = MM.rand(0, 60 / step - 1) * step;
      if (mode === 'read') {
        const opts = MM.shuffle([[H, M], [H % 12 + 1, M], [H, (M + 30) % 60], [(M / 5) || 12, (H % 12) * 5]].filter((x, i, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i));
        stage.append(MM.ui.task(T('Cât este ceasul?', 'What time is it?')), h('div', { class: 'clock-wrap' }, clockSvg({ h: H, m: M })),
          MM.ui.choices(opts.map(o => ({ value: o.join(':'), label: timeStr(o[0], o[1]) })), (v, b) => { if (v === H + ':' + M) { b.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
        return;
      }
      const st = { h: 12, m: 0 }; const dig = h('div', { class: 'big-num' }, timeStr(12, 0));
      stage.append(MM.ui.task(T('Potrivește ceasul la ', 'Set the clock to ') + timeStr(H, M), T('Trage limba lungă (minute) și limba scurtă (ora).', 'Drag the long hand (minutes) and the short hand (hour).')), h('div', { class: 'clock-wrap' }, clockSvg(st, () => (dig.textContent = timeStr(st.h, st.m))), dig),
        MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { if (st.h === H && st.m === M) ctx.success(null, { next: ctx.rerender }); else ctx.fail(); }, 'btn-check')));
    }
  });

  // ===== length =====
  MM.material({
    id: 'length', area: 'measure',
    icon: () => { const s = MM.svg('svg', { viewBox: '0 0 64 64', width: 56, height: 56 }); s.innerHTML = '<rect x="6" y="24" width="52" height="16" rx="2" fill="#ffe08a" stroke="#c98918" stroke-width="1.5"/><g fill="#5a4300">' + Array.from({length:11},(_,i)=>`<rect x="${8+i*4.6}" y="24" width="1.2" height="${i%5?6:10}"/>`).join('') + '</g><rect x="8" y="18" width="28" height="6" rx="1" fill="#f2b632"/>'; return s; },
    title: { ro: 'Măsurarea lungimii', en: 'Measuring Length' }, sub: { ro: 'Centimetri și milimetri cu rigla', en: 'Centimetres and millimetres with a ruler' },
    aim: { ro: 'Folosirea riglei; 1 cm = 10 mm (din nou sistemul zecimal).', en: 'Using a ruler; 1 cm = 10 mm (the decimal system again).' },
    present: { ro: ['Pune obiectul cu un capăt exact la 0.', 'Citește numărul de pe riglă unde se termină obiectul.', 'Între doi centimetri sunt 10 milimetri.', 'Scrie lungimea în centimetri (și milimetri).'], en: ['Place one end of the object exactly at 0.', 'Read the number on the ruler where the object ends.', 'Between two centimetres there are 10 millimetres.', 'Write the length in centimetres (and millimetres).'] },
    render(stage, ctx) {
      const mm = ctx.level >= 2; const len = mm ? MM.rand(15, 145) / 10 : MM.rand(2, 15);
      const W = 16; const ruler = h('div', { class: 'ruler' }); const wrap = h('div', { style: { position: 'relative', padding: '0 14px' } });
      for (let i = 0; i <= W * 10; i++) { const x = (i / (W * 10)) * 100; ruler.appendChild(h('div', { class: 'mk', style: { left: x + '%', height: i % 10 ? (i % 5 ? '10px' : '16px') : '24px' } })); if (i % 10 === 0) ruler.appendChild(h('div', { class: 'mkl', style: { left: x + '%' } }, String(i / 10))); }
      const obj = h('div', { style: { height: '22px', width: `calc(${(len / W) * 100}% )`, background: 'linear-gradient(90deg,#f2b632,#ffd166 80%,#e0a020)', borderRadius: '4px 12px 12px 4px', margin: '0 0 6px 0', boxShadow: '0 2px 0 rgba(0,0,0,.2)' } });
      wrap.append(h('div', { style: { position: 'relative', margin: '0 0' } }, obj), ruler);
      stage.append(MM.ui.task(T('Cât de lung este creionul?', 'How long is the pencil?'), mm ? T('Răspunde în cm, cu virgulă (de ex. 7,5)', 'Answer in cm, with a decimal (e.g. 7.5)') : T('Răspunde în centimetri', 'Answer in centimetres')), h('div', { style: { overflowX: 'auto' } }, h('div', { style: { minWidth: '560px' } }, wrap)));
      const a = MM.ui.answer('', (v, inp) => { if (Math.abs(MM.parseNum(v) - len) < 0.01) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } }, { decimal: true });
      a.el.appendChild(h('span', { class: 'answer-label' }, 'cm')); stage.appendChild(a.el);
    }
  });
})();
