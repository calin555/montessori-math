/* Memorization: strip boards, finger charts, multiplication bead board, unit division board */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  // paintable grid helper: pointer drag across cells toggles to the same state
  function paintable(board, sel, apply) {
    let painting = null;
    board.addEventListener('pointerdown', e => { const c = e.target.closest(sel); if (!c) return; e.preventDefault(); painting = apply(c, null); });
    board.addEventListener('pointermove', e => { if (painting == null) return; const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest(sel); if (c && board.contains(c)) apply(c, painting); });
    window.addEventListener('pointerup', () => (painting = null));
    board.style.touchAction = 'none';
  }
  MM.paintable = paintable;

  // ===== strip boards =====
  function stripBoard(stage, ctx, sub) {
    let a, b; if (sub) { do { a = MM.rand(ctx.level ? 10 : 2, 18); b = MM.rand(1, 9); } while (a - b < 0 || a - b > 9 || b >= a); } else { a = MM.rand(1, 9); b = MM.rand(1, 9); }
    const W = 18; const hdr = h('div', { class: 'sb-grid' }); const row = h('div', { style: { position: 'relative', height: '34px', minWidth: '560px', marginTop: '4px', display: 'flex' } });
    MM.range(1, 18).forEach(i => hdr.appendChild(h('div', { class: 'sb-h' + (i === 10 ? ' sep' : '') + ((sub ? i <= 9 : i > 10) ? ' blue' : '') }, String(i))));
    const grid = h('div', { class: 'sb-grid', style: { position: 'absolute', inset: 0 } }, MM.range(1, 18).map(i => h('div', { class: 'sb-cell' + (i === 10 ? ' sep' : '') })));
    row.appendChild(grid);
    const strips = h('div', { style: { position: 'absolute', inset: '2px 0', display: 'flex' } }); row.appendChild(strips);
    const place = (n, cls, left) => { const s = h('div', { class: 'strip ' + cls, style: { '--n': n, position: 'absolute', left: (left / W) * 100 + '%', width: (n / W) * 100 + '%' } }, cls === 'natural' ? '' : String(n)); strips.appendChild(s); return s; };
    let step = 0;
    if (sub) place(W - a, 'natural', a);
    const pal = h('div', { class: 'strip-pal' });
    const colorFor = () => (sub ? 'blue' : step === 0 ? 'blue' : 'red');
    function drawPal() { pal.innerHTML = ''; const cls = colorFor(); MM.range(1, 9).forEach(n => { const s = h('div', { class: 'strip ' + cls, style: { '--n': n } }, String(n)); s.addEventListener('click', () => pick(n)); pal.appendChild(s); }); }
    function pick(n) {
      if (sub) { if (step) return; if (n !== b) return ctx.fail(T('Ai nevoie de banda albastră de ', 'You need the blue strip of ') + b + '.'); place(n, 'blue', a - n); step = 1; MM.sfx.drop(); info.textContent = T('Numărul chiar din stânga benzii albastre este răspunsul.', 'The number just left of the blue strip is the answer.'); return; }
      if (step === 0) { if (n !== a) return ctx.fail(T('Mai întâi banda albastră de ', 'First the blue strip of ') + a + '.'); place(n, 'blue', 0); step = 1; MM.sfx.drop(); drawPal(); info.textContent = T('Acum banda roșie de ', 'Now the red strip of ') + b + '.'; }
      else if (step === 1) { if (n !== b) return ctx.fail(T('Ai nevoie de banda roșie de ', 'You need the red strip of ') + b + '.'); place(n, 'red', a); step = 2; MM.sfx.drop(); info.textContent = T('Citește numărul de deasupra capătului benzii roșii.', 'Read the number above the end of the red strip.'); }
    }
    drawPal();
    const info = h('div', { class: 'hint' }, sub ? T(`Banda de lemn acoperă numerele mai mari decât ${a}. Alege banda albastră de ${b}.`, `The wooden strip covers numbers greater than ${a}. Choose the blue strip of ${b}.`) : T(`Alege banda albastră de ${a}.`, `Choose the blue strip of ${a}.`));
    const a1 = MM.ui.answer(h('span', { class: 'problem' }, sub ? `${a} − ${b} =` : `${a} + ${b} =`), (v, inp) => { if (MM.parseNum(v) === (sub ? a - b : a + b)) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
    stage.append(MM.ui.task(sub ? T('Tabla cu benzi pentru scădere', 'Subtraction strip board') : T('Tabla cu benzi pentru adunare', 'Addition strip board')), h('div', { class: 'strip-board wood' }, hdr, row), info, pal, a1.el);
  }
  MM.material({
    id: 'addition-strip-board', area: 'memorization',
    icon: () => h('div', { style: { display: 'flex', width: '70px' } }, h('div', { class: 'strip blue', style: { '--n': 4, width: '30px', height: '14px' } }), h('div', { class: 'strip red', style: { '--n': 3, width: '24px', height: '14px' } })),
    title: { ro: 'Tabla cu benzi pentru adunare', en: 'Addition Strip Board' }, sub: { ro: 'Combinațiile adunării până la 18', en: 'Addition combinations up to 18' },
    aim: { ro: 'Memorarea combinațiilor de bază ale adunării (1+1 … 9+9).', en: 'Memorising the basic addition facts (1+1 … 9+9).' },
    present: { ro: ['Pe tablă sunt numerele 1–18; linia roșie după 10.', 'Pune banda albastră a primului termen, aliniată la stânga.', 'Pune în continuarea ei banda roșie a celui de-al doilea termen.', 'Citește numărul de deasupra capătului benzii roșii: aceasta e suma. Scrie-o.'], en: ['The board has the numbers 1–18; a red line after 10.', 'Place the blue strip of the first addend, aligned to the left.', 'Place the red strip of the second addend right after it.', 'Read the number above the end of the red strip: that is the sum. Write it down.'] },
    render(stage, ctx) { stripBoard(stage, ctx, false); }
  });
  MM.material({
    id: 'subtraction-strip-board', area: 'memorization',
    icon: () => h('div', { style: { display: 'flex', width: '70px' } }, h('div', { class: 'strip blue', style: { '--n': 3, width: '26px', height: '14px', marginLeft: '18px' } }), h('div', { class: 'strip natural', style: { width: '24px', height: '14px' } })),
    title: { ro: 'Tabla cu benzi pentru scădere', en: 'Subtraction Strip Board' }, sub: { ro: 'Combinațiile scăderii din numere până la 18', en: 'Subtraction facts from numbers up to 18' },
    aim: { ro: 'Memorarea combinațiilor de bază ale scăderii.', en: 'Memorising the basic subtraction facts.' },
    present: { ro: ['Acoperă cu banda de lemn natural numerele mai mari decât descăzutul.', 'Pune banda albastră a scăzătorului lipită la stânga benzii de lemn.', 'Numărul vizibil imediat în stânga benzii albastre este diferența.', 'Scrie rezultatul.'], en: ['Cover the numbers greater than the minuend with the natural wood strip.', 'Place the blue strip of the subtrahend against the left of the wood strip.', 'The number visible just left of the blue strip is the difference.', 'Write down the result.'] },
    render(stage, ctx) { stripBoard(stage, ctx, true); }
  });

  // ===== finger charts =====
  const OPS = {
    add: { rows: MM.range(1, 9), cols: MM.range(1, 9), f: (r, c) => r + c, sym: '+', q: (r, c) => `${r} + ${c}` },
    sub: { rows: MM.range(1, 9), cols: MM.range(1, 18), f: (r, c) => (c - r >= 0 && c - r <= 9 ? c - r : null), sym: '−', q: (r, c) => `${c} − ${r}` },
    mul: { rows: MM.range(1, 10), cols: MM.range(1, 10), f: (r, c) => r * c, sym: '×', q: (r, c) => `${r} × ${c}` },
    div: { rows: MM.range(1, 9), cols: MM.range(1, 9), f: (r, c) => r * c, sym: '÷', q: (r, c) => `${r * c} ÷ ${r}` }
  };
  function chartGame(stage, ctx, op, mode) {
    const O = OPS[op];
    const grid = h('div', { class: 'chart', style: { gridTemplateColumns: `repeat(${O.cols.length + 1}, 1fr)`, maxWidth: O.cols.length > 10 ? '900px' : '560px' } });
    const cells = {}; const rowH = {}, colH = {};
    grid.appendChild(h('div', { class: 'hd', style: { background: '#f2b632', color: '#4a2f00' } }, O.sym));
    O.cols.forEach(c => { const d = h('div', { class: 'hd' }, String(c)); colH[c] = d; grid.appendChild(d); });
    O.rows.forEach(r => { const d = h('div', { class: 'hd v' }, String(r)); rowH[r] = d; grid.appendChild(d); O.cols.forEach(c => { const v = O.f(r, c); const e = h('div', { class: v == null ? 'empty' : '' }, v == null ? '' : String(v)); cells[r + ',' + c] = e; grid.appendChild(e); }); });
    const clearHl = () => Object.values(cells).concat(Object.values(rowH), Object.values(colH)).forEach(e => e.classList.remove('hl', 'hit'));
    let r, c; do { r = MM.pick(O.rows); c = MM.pick(O.cols); } while (O.f(r, c) == null || (op === 'sub' && c - r < 0));
    if (mode === 'bingo') {
      const nBlank = [10, 18, 30, 45][ctx.level];
      const keys = MM.shuffle(Object.keys(cells).filter(k => cells[k].className !== 'empty')).slice(0, nBlank);
      let left = keys.length; let current = null;
      keys.forEach(k => { const e = cells[k]; e.className = 'blank'; e.addEventListener('click', () => { if (e.classList.contains('done')) return; current && current.classList.remove('hit'); current = e; e.classList.add('hit'); const [rr, cc] = k.split(',').map(Number); qlbl.textContent = op === 'div' ? `? ÷ ${rr} = ${cc}` : O.q(rr, cc) + ' ='; inp.value = ''; inp.focus(); inp.dataset.k = k; }); });
      const qlbl = h('span', { class: 'problem' }, T('Alege o căsuță goală', 'Pick an empty square'));
      const inp = MM.ui.numInput();
      const check = () => { const k = inp.dataset.k; if (!k) return; const [rr, cc] = k.split(',').map(Number); const v = 0; const e = cells[k];
        if (MM.parseNum(inp.value) === O.f(rr, cc)) { e.classList.remove('hit'); e.classList.add('done'); e.style.color = ''; MM.sfx.good(); left--; inp.dataset.k = ''; qlbl.textContent = left ? T('Bine! Alege altă căsuță', 'Good! Pick another square') : ''; if (!left) ctx.success(T('Tabelul este complet!', 'The chart is complete!'), { next: ctx.rerender, delay: 2000 }); } else { ctx.fail(); } void v; };
      inp.addEventListener('keydown', e => e.key === 'Enter' && check());
      stage.append(MM.ui.task(T('Tabelul de control „bingo”: completează căsuțele goale', 'The “bingo” chart: fill in the empty squares'), T('Atinge o căsuță, scrie rezultatul și apasă Verifică.', 'Tap a square, write the result and press Check.')), h('div', { class: 'answer-row' }, qlbl, inp, MM.btn(T('Verifică ✓', 'Check ✓'), check, 'btn-check')), grid);
      return;
    }
    // find mode: tap row header, column header (or cell for division)
    const ans = op === 'div' ? c : op === 'sub' ? c - r : O.f(r, c);
    let selR = null, selC = null, done = false;
    const finish = () => { done = true; MM.say(O.q(r, c).replace('×', MM.T('ori', 'times')).replace('÷', MM.T('împărțit la', 'divided by')).replace('−', MM.T('minus', 'minus')).replace('+', MM.T('plus', 'plus')) + ' ' + MM.T('egal', 'equals') + ' ' + ans); };
    const a = MM.ui.answer(h('span', { class: 'problem' }, O.q(r, c) + ' ='), (v, inp) => { if (MM.parseNum(v) === ans) { inp.classList.add('ok'); finish(); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
    const tip = op === 'div' ? T(`Atinge rândul împărțitorului ${r}, apoi caută pe rând deîmpărțitul ${r * c}; răspunsul e în capul coloanei.`, `Tap the row of the divisor ${r}, then find the dividend ${r * c} on that row; the answer is at the top of the column.`) : op === 'sub' ? T(`Atinge rândul ${r} (scăzătorul) și coloana ${c} (descăzutul); degetele se întâlnesc la răspuns.`, `Tap row ${r} (subtrahend) and column ${c} (minuend); your fingers meet at the answer.`) : T(`Atinge rândul ${r} și coloana ${c}; degetele se întâlnesc la răspuns.`, `Tap row ${r} and column ${c}; your fingers meet at the answer.`);
    function hl() {
      clearHl();
      if (selR != null) { rowH[selR].classList.add('hit'); O.cols.forEach(cc => cells[selR + ',' + cc].classList.add('hl')); }
      if (selC != null) { colH[selC].classList.add('hit'); O.rows.forEach(rr => cells[rr + ',' + selC].classList.add('hl')); }
      if (selR != null && selC != null) cells[selR + ',' + selC].classList.add('hit');
    }
    Object.keys(rowH).forEach(k => rowH[k].addEventListener('click', () => { selR = +k; MM.sfx.tap(); hl(); }));
    Object.keys(colH).forEach(k => colH[k].addEventListener('click', () => { if (op === 'div') return; selC = +k; MM.sfx.tap(); hl(); }));
    if (op === 'div') Object.keys(cells).forEach(k => cells[k].addEventListener('click', () => { const [rr, cc] = k.split(',').map(Number); if (rr !== selR) return ctx.info(T('Mai întâi atinge rândul împărțitorului.', 'First tap the divisor row.')); selC = cc; hl(); }));
    stage.append(MM.ui.task(T('Găsește rezultatul în tabel', 'Find the result on the chart'), tip), a.el, grid);
  }
  const chartMat = (id, op, title, sub, present, icon) => MM.material({ id, area: 'memorization', icon: () => h('div', { class: 'chart', style: { gridTemplateColumns: 'repeat(4,13px)', gap: '1px', fontSize: '7px' } }, MM.range(0, 15).map(i => h('div', { class: i < 4 || i % 4 === 0 ? 'hd' + (i % 4 === 0 && i ? ' v' : '') : '' }, i === 0 ? icon : i < 4 ? String(i) : i % 4 === 0 ? String(i / 4) : String(OPS[op].f(Math.floor(i / 4), i % 4) ?? '')))), title, sub, present, modes: [{ id: 'find', label: { ro: 'Caută în tabel', en: 'Find on the chart' } }, { id: 'bingo', label: { ro: 'Tabelul gol (bingo)', en: 'Blank chart (bingo)' } }], render(stage, ctx, mode) { chartGame(stage, ctx, op, mode); } });
  chartMat('addition-charts', 'add', { ro: 'Tabelele adunării', en: 'Addition Finger Charts' }, { ro: 'Tabelul 1, tabelul de control și tabelul gol', en: 'Chart 1, control chart and blank chart' }, { ro: ['Alege o combinație, de ex. 4 + 3.', 'Pune un deget pe 4 (rândul roșu) și unul pe 3 (rândul de sus).', 'Glisează degetele până se întâlnesc: acolo este rezultatul, 7.', 'Cu tabelul gol, copilul completează singur rezultatele, ca la bingo.'], en: ['Choose a combination, e.g. 4 + 3.', 'Put one finger on 4 (red column) and one on 3 (top row).', 'Slide your fingers until they meet: there is the result, 7.', 'With the blank chart the child fills in the results, like bingo.'] }, '+');
  chartMat('subtraction-charts', 'sub', { ro: 'Tabelele scăderii', en: 'Subtraction Finger Charts' }, { ro: 'Descăzut până la 18, scăzător 1–9', en: 'Minuend to 18, subtrahend 1–9' }, { ro: ['Alege o combinație, de ex. 13 − 5.', 'Pune un deget pe 13 (sus) și unul pe 5 (în stânga).', 'Glisează degetele până se întâlnesc: rezultatul este 8.', 'Completează apoi tabelul gol.'], en: ['Choose a combination, e.g. 13 − 5.', 'Put one finger on 13 (top) and one on 5 (left).', 'Slide your fingers until they meet: the result is 8.', 'Then fill in the blank chart.'] }, '−');
  chartMat('multiplication-charts', 'mul', { ro: 'Tabelele înmulțirii', en: 'Multiplication Finger Charts' }, { ro: 'Tabla înmulțirii până la 10 × 10', en: 'Times tables to 10 × 10' }, { ro: ['Alege o combinație, de ex. 6 × 7.', 'Un deget pe 6 (stânga), unul pe 7 (sus).', 'Unde se întâlnesc degetele: 42.', 'Exersează cu tabelul gol până știi totul pe de rost.'], en: ['Choose a combination, e.g. 6 × 7.', 'One finger on 6 (left), one on 7 (top).', 'Where your fingers meet: 42.', 'Practise with the blank chart until you know them by heart.'] }, '×');
  MM.material({
    id: 'division-charts', area: 'memorization',
    icon: '<div style="font:800 1.4rem Baloo\\ 2;color:#1f3a6b">56 ÷ 7</div>',
    title: { ro: 'Tabelele împărțirii', en: 'Division Finger Charts' }, sub: { ro: 'Găsește câtul pornind de la deîmpărțit', en: 'Find the quotient from the dividend' },
    present: { ro: ['Alege o combinație, de ex. 56 ÷ 7.', 'Pune degetul pe împărțitorul 7 (în stânga).', 'Glisează pe rând până găsești 56.', 'Urcă pe coloană: câtul este numărul de sus, 8.'], en: ['Choose a combination, e.g. 56 ÷ 7.', 'Put your finger on the divisor 7 (left).', 'Slide along the row until you find 56.', 'Go up the column: the quotient is the number at the top, 8.'] },
    modes: [{ id: 'find', label: { ro: 'Caută în tabel', en: 'Find on the chart' } }, { id: 'bingo', label: { ro: 'Tabelul gol (bingo)', en: 'Blank chart (bingo)' } }],
    render(stage, ctx, mode) { chartGame(stage, ctx, 'div', mode); }
  });

  // ===== multiplication bead board =====
  MM.material({
    id: 'multiplication-bead-board', area: 'memorization',
    icon: () => h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,12px)', gap: '2px' } }, MM.range(1, 16).map(i => h('div', { class: 'mb-hole' + (i % 4 && i % 4 < 4 && i <= 12 ? ' on' : ''), style: { width: '12px', height: '12px' } }))),
    title: { ro: 'Tabla de înmulțire cu mărgele', en: 'Multiplication Bead Board' }, sub: { ro: 'Construiește înmulțirea cu mărgele roșii', en: 'Build multiplication with red beads' },
    aim: { ro: 'Memorarea tablei înmulțirii: înmulțirea ca adunare repetată, vizibilă ca dreptunghi.', en: 'Memorising the times tables: multiplication as repeated addition, visible as a rectangle.' },
    present: { ro: ['Pune cartonașul cu tabla (de ex. 4) în fanta din stânga.', 'Mută discul roșu deasupra lui 1 și pune 4 mărgele în jos sub el: 4 × 1 = 4.', 'Mută discul la 2 și pune încă 4 mărgele: 4 × 2 = 8. Continuă.', 'Numără toate mărgelele și scrie rezultatul.'], en: ['Put the table card (e.g. 4) in the slot on the left.', 'Move the red disc above 1 and place 4 beads down under it: 4 × 1 = 4.', 'Move the disc to 2 and place 4 more beads: 4 × 2 = 8. Continue.', 'Count all the beads and write the result.'] },
    render(stage, ctx) {
      const a = MM.rand(ctx.level ? 2 : 1, ctx.level ? 10 : 5), b = MM.rand(ctx.level ? 2 : 1, ctx.level ? 10 : 5);
      const on = new Set(); let disc = 0;
      const board = h('div', { class: 'mb-board', style: { gridTemplateColumns: 'repeat(11, auto)' } });
      board.appendChild(h('div', { class: 'mb-head', style: { background: '#fff', borderRadius: '6px', color: '#c62828', fontSize: '1.3rem' } }, String(a)));
      const heads = MM.range(1, 10).map(c => { const e = h('div', { class: 'mb-head' }, String(c)); e.addEventListener('click', () => { disc = c; heads.forEach((x, i) => x.classList.toggle('on', i + 1 === c)); MM.sfx.tap(); }); board.appendChild(e); return e; });
      MM.range(1, 10).forEach(r => { board.appendChild(h('div', { class: 'mb-head', style: { opacity: '.6' } }, String(r))); MM.range(1, 10).forEach(c => board.appendChild(h('div', { class: 'mb-hole', dataset: { k: r + ',' + c } }))); });
      paintable(board, '.mb-hole', (cell, mode) => { const k = cell.dataset.k; const want = mode == null ? !on.has(k) : mode; if (want) on.add(k); else on.delete(k); cell.classList.toggle('on', want); if (mode == null || want) MM.sfx.bead(); cnt.textContent = on.size; return want; });
      const cnt = h('b', null, '0');
      stage.append(MM.ui.task(`${a} × ${b}`, T(`Cartonașul ${a} este în fantă. Pune câte ${a} mărgele (în jos) sub fiecare număr de la 1 la ${b}. Poți trage cu degetul peste găuri.`, `Card ${a} is in the slot. Put ${a} beads (downwards) under each number from 1 to ${b}. You can drag your finger over the holes.`)), h('div', { style: { display: 'flex', justifyContent: 'center', overflowX: 'auto' } }, board), h('div', { class: 'hint' }, T('Mărgele puse: ', 'Beads placed: '), cnt));
      const ans = MM.ui.answer(h('span', { class: 'problem' }, `${a} × ${b} =`), (v, inp) => {
        let shapeOk = on.size === a * b; for (let r = 1; r <= a && shapeOk; r++) for (let c = 1; c <= b; c++) if (!on.has(r + ',' + c)) { shapeOk = false; break; }
        if (!shapeOk) return ctx.fail(T(`Mărgelele trebuie să formeze ${b} coloane a câte ${a}.`, `The beads should make ${b} columns of ${a}.`));
        if (MM.parseNum(v) === a * b) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); }
      });
      stage.append(ans.el, MM.ui.toolbar(MM.btn('↺ ' + T('Golește', 'Clear'), () => ctx.rerender())));
      void disc;
    }
  });

  // ===== unit division board =====
  MM.material({
    id: 'unit-division-board', area: 'memorization',
    icon: () => h('div', { class: 'skittle-row', style: { gap: '2px' } }, [1, 2, 3].map(() => h('div', { class: 'sk', style: { width: '12px', height: '20px', background: MM.COLORS.green, borderRadius: '6px 6px 3px 3px' } }))),
    title: { ro: 'Tabla împărțirii cu unități', en: 'Unit Division Board' }, sub: { ro: 'Distribuie mărgelele verzi la popice', en: 'Share the green beads among the skittles' },
    aim: { ro: 'Memorarea combinațiilor împărțirii (deîmpărțit până la 81, împărțitor până la 9).', en: 'Memorising division facts (dividend up to 81, divisor up to 9).' },
    present: { ro: ['Numără în bol atâtea mărgele cât arată deîmpărțitul.', 'Pune atâtea popice verzi cât arată împărțitorul.', 'Dă câte o mărgea fiecărui popic, rând cu rând, cât timp ajung pentru toți.', 'Câtul este numărul de mărgele primite de un popic; ce rămâne în bol este restul.'], en: ['Count as many beads into the bowl as the dividend.', 'Put out as many green skittles as the divisor.', 'Give one bead to each skittle, row by row, as long as there are enough for all.', 'The quotient is the number of beads one skittle got; what is left in the bowl is the remainder.'] },
    render(stage, ctx) {
      const d = MM.rand(2, 9), q = MM.rand(1, 9), r = ctx.level >= 1 ? MM.rand(0, d - 1) : 0, a = q * d + r;
      let skit = 0; const on = new Set(); let bowl = a;
      const board = h('div', { class: 'mb-board', style: { gridTemplateColumns: 'repeat(10, auto)' } });
      board.appendChild(h('div', { class: 'mb-head' }, '÷'));
      const heads = MM.range(1, 9).map(c => { const e = h('div', { class: 'mb-head', title: T('Pune popicul', 'Place skittle') }, h('div', { class: 'sk', style: { width: '14px', height: '22px', borderRadius: '7px 7px 3px 3px', background: '#ddd' } })); e.addEventListener('click', () => { skit = c; heads.forEach((x, i) => (x.firstChild.style.background = i < c ? MM.COLORS.green : '#ddd')); MM.sfx.tap(); }); board.appendChild(e); return e; });
      MM.range(1, 9).forEach(rr => { board.appendChild(h('div', { class: 'mb-head', style: { opacity: '.6' } }, String(rr))); MM.range(1, 9).forEach(c => board.appendChild(h('div', { class: 'mb-hole', dataset: { k: rr + ',' + c } }))); });
      const bowlEl = h('b', null, String(bowl));
      paintable(board, '.mb-hole', (cell, mode) => {
        const k = cell.dataset.k, [, c] = k.split(',').map(Number);
        if (!skit) { ctx.info(T('Mai întâi pune popicele (sus).', 'First place the skittles (top).')); return false; }
        if (c > skit) return mode;
        const want = mode == null ? !on.has(k) : mode;
        if (want && !on.has(k)) { if (bowl <= 0) { ctx.info(T('Bolul e gol.', 'The bowl is empty.')); return want; } on.add(k); bowl--; MM.sfx.bead(); }
        else if (!want && on.has(k)) { on.delete(k); bowl++; }
        cell.classList.toggle('on', on.has(k)); cell.style.background = on.has(k) ? 'radial-gradient(circle at 35% 30%,#7ee08a,#2e8b3e)' : ''; bowlEl.textContent = bowl; return want;
      });
      const qi = MM.ui.numInput(), ri = MM.ui.numInput({ class: 'num-in small', placeholder: '0' });
      const check = () => {
        if (skit !== d) return ctx.fail(T(`Ai nevoie de ${d} popice.`, `You need ${d} skittles.`));
        let ok = on.size === q * d; for (let rr = 1; rr <= q && ok; rr++) for (let c = 1; c <= d; c++) if (!on.has(rr + ',' + c)) ok = false;
        if (!ok) return ctx.fail(T('Fiecare popic trebuie să primească același număr de mărgele, rând cu rând, cât timp ajung pentru toți.', 'Each skittle must get the same number of beads, row by row, as long as there are enough for all.'));
        if (MM.parseNum(qi.value) === q && MM.parseNum(ri.value || '0') === r) { qi.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else ctx.fail();
      };
      stage.append(MM.ui.task(`${a} ÷ ${d}`, T(`Pune ${d} popice, apoi distribuie mărgelele din bol rând cu rând.`, `Place ${d} skittles, then share the beads from the bowl row by row.`)), h('div', { style: { display: 'flex', justifyContent: 'center', overflowX: 'auto' } }, board), h('div', { class: 'hint' }, T('Mărgele în bol: ', 'Beads in the bowl: '), bowlEl),
        h('div', { class: 'answer-row' }, h('span', { class: 'problem' }, `${a} ÷ ${d} =`), qi, h('span', { class: 'answer-label' }, T('rest', 'r')), ri, MM.btn(T('Verifică ✓', 'Check ✓'), check, 'btn-check')));
    }
  });
})();
