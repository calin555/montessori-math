/* Operations: golden beads & stamp game (4 operations), snake games */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;
  const num = ds => +ds.slice().reverse().join('');
  const toCounts = n => { const o = {}; MM.digits(n, 4).forEach((d, i) => (o[i] = d)); return o; };

  function answerBox(ctx, expect, withRem) {
    const q = MM.ui.numInput({ placeholder: '?' }); const r = withRem ? MM.ui.numInput({ placeholder: '0', class: 'num-in small' }) : null;
    const check = () => {
      const okQ = MM.parseNum(q.value) === expect.q, okR = !withRem || (MM.parseNum(r.value || '0') === expect.r);
      if (okQ && okR) { q.classList.add('ok'); ctx.success(null, { next: ctx.rerender, delay: 1800 }); } else { q.classList.add('no'); setTimeout(() => q.classList.remove('no'), 600); ctx.fail(); }
    };
    q.addEventListener('keydown', e => e.key === 'Enter' && check());
    return h('div', { class: 'answer-row' }, h('span', { class: 'answer-label' }, '= '), q, withRem ? [h('span', { class: 'answer-label' }, T(' rest ', ' r ')), r] : null, MM.btn(T('Verifică ✓', 'Check ✓'), check, 'btn-check'));
  }

  function opsGame(stage, ctx, mode, kind) {
    const L = ctx.level, cats = Math.min(4, 2 + L);
    const name = kind === 'golden' ? T('mărgele', 'beads') : T('ștampile', 'stamps');
    if (mode === 'add') {
      let a, b; do { a = MM.rand(Math.pow(10, cats - 1), Math.pow(10, cats) - 1); b = MM.rand(Math.pow(10, cats - 2), Math.pow(10, cats) - 1); } while (a + b > 9999);
      const board = MM.pvBoard({ kind, controls: { up: true, remove: true } });
      let added = 0;
      stage.append(h('div', { class: 'problem' }, MM.fmt(a) + ' + ' + MM.fmt(b)), MM.ui.task(T('Adunarea', 'Addition'), T(`Pune ambele numere cu ${name}, apoi fă schimburile începând cu unitățile`, `Lay out both numbers with ${name}, then exchange starting with the units`)),
        MM.ui.toolbar(MM.btn('① ' + T('Pune ', 'Lay out ') + MM.fmt(a), e => { if (added & 1) return; added |= 1; e.currentTarget.disabled = true; board.set(sumCounts(board.counts, toCounts(a))); }, 'btn-gold'), MM.btn('② ' + T('Pune ', 'Lay out ') + MM.fmt(b), e => { if (added & 2) return; added |= 2; e.currentTarget.disabled = true; board.set(sumCounts(board.counts, toCounts(b))); }, 'btn-gold')),
        board.el, h('div', { class: 'hint' }, T('Când într-o coloană sunt 10 sau mai multe, apasă „10 → 1”.', 'When a column has 10 or more, press “10 → 1”.')), answerBox(ctx, { q: a + b }));
    } else if (mode === 'sub') {
      const a = MM.rand(Math.pow(10, cats - 1) + 10, Math.pow(10, cats) - 1), b = MM.rand(Math.pow(10, cats - 2), a - 1);
      const board = MM.pvBoard({ kind, counts: toCounts(a), controls: { remove: true, down: true } });
      stage.append(h('div', { class: 'problem' }, MM.fmt(a) + ' − ' + MM.fmt(b)), MM.ui.task(T('Scăderea', 'Subtraction'), T(`Pe tavă este ${MM.fmt(a)}. Ia ${MM.fmt(b)}, începând cu unitățile. Dacă nu ai destule, schimbă „1 → 10”.`, `${MM.fmt(a)} is on the tray. Take away ${MM.fmt(b)}, starting with the units. If you don't have enough, exchange “1 → 10”.`)),
        h('div', { class: 'toolbar' }, h('span', { class: 'label-chip' }, T('De luat: ', 'To take: ')), MM.digits(b).map((d, c) => d ? h('span', { class: 'label-chip', style: { color: MM.catColor(c) } }, d + ' ' + MM.decName(c)) : null).reverse()),
        board.el, h('div', { class: 'hint' }, T('Atinge o piesă ca s-o iei, sau folosește „−1”.', 'Tap a piece to take it, or use “−1”.')), answerBox(ctx, { q: a - b }));
    } else if (mode === 'mul') {
      const k = MM.rand(2, Math.min(4 + L, 9)); let a; do { a = MM.rand(Math.pow(10, cats - 2) + 1, Math.pow(10, cats - 1) * 3); } while (a * k > 9999);
      const board = MM.pvBoard({ kind, controls: { up: true } }); let times = 0; const cnt = h('span', { class: 'label-chip' }, '0 / ' + k);
      stage.append(h('div', { class: 'problem' }, MM.fmt(a) + ' × ' + k), MM.ui.task(T('Înmulțirea', 'Multiplication'), T(`Pune ${MM.fmt(a)} de ${k} ori (adunare repetată), apoi fă schimburile`, `Lay out ${MM.fmt(a)} ${k} times (repeated addition), then exchange`)),
        MM.ui.toolbar(MM.btn('+ ' + MM.fmt(a), () => { if (times >= k) return ctx.info(T('Ai pus deja de ' + k + ' ori.', 'Already laid out ' + k + ' times.')); times++; cnt.textContent = times + ' / ' + k; board.set(sumCounts(board.counts, toCounts(a))); }, 'btn-gold'), cnt),
        board.el, answerBox(ctx, { q: a * k }));
    } else {
      const k = kind === 'golden' ? MM.rand(2, 3 + Math.min(L, 1)) : MM.rand(2, Math.min(4 + L * 2, 9));
      let q = MM.rand(Math.pow(10, cats - 2) + 1, Math.floor((Math.pow(10, cats) - k) / k)); const r = L >= 2 ? MM.rand(0, k - 1) : 0; const a = q * k + r;
      const board = MM.pvBoard({ kind, counts: toCounts(a), controls: { down: true } });
      const shares = MM.range(1, k).map(() => ({ 0: 0, 1: 0, 2: 0, 3: 0 }));
      const sk = h('div', { class: 'skittle-row' });
      const drawSk = () => { sk.innerHTML = ''; shares.forEach((s, i) => sk.appendChild(h('div', { class: 'skittle' }, h('div', { class: 'sk', style: { background: MM.COLORS.green } }), h('small', null, '#' + (i + 1)), h('div', { class: 'got', style: { maxWidth: '120px' } }, [3, 2, 1, 0].map(c => s[c] ? h('span', { class: 'label-chip', style: { color: MM.catColor(c), fontSize: '.75rem' } }, s[c] + ' ' + MM.T(['U', 'Z', 'S', 'M'][c], ['U', 'T', 'H', 'Th'][c])) : null))))); };
      drawSk();
      const give = c => { if (board.counts[c] < k) return ctx.fail(T('Nu ajung pentru toți. Schimbă „1 → 10” sau treci la categoria mai mică.', 'Not enough for everyone. Exchange “1 → 10” or go to the smaller category.')); board.add(c, -k); shares.forEach(s => s[c]++); MM.sfx.bead(); drawSk(); };
      stage.append(h('div', { class: 'problem' }, MM.fmt(a) + ' ÷ ' + k), MM.ui.task(T('Împărțirea (distribuirea)', 'Division (sharing)'), T(`Împarte ${MM.fmt(a)} în mod egal la ${k} copii. Începe cu categoria cea mai mare.`, `Share ${MM.fmt(a)} equally among ${k} children. Start with the largest category.`)),
        board.el, MM.ui.toolbar([3, 2, 1, 0].map(c => MM.btn(T('Dă câte 1 ', 'Give 1 ') + MM.catNameOne(c), () => give(c), 'small'))), sk,
        h('div', { class: 'hint' }, T('Răspunsul este cât a primit un copil. Ce rămâne pe tavă este restul.', 'The answer is what one child received. What is left on the tray is the remainder.')), answerBox(ctx, { q, r }, true));
    }
  }
  function sumCounts(a, b) { const o = {}; [0, 1, 2, 3].forEach(c => (o[c] = (a[c] || 0) + (b[c] || 0))); return o; }

  const opModes = [{ id: 'add', label: { ro: 'Adunare', en: 'Addition' } }, { id: 'sub', label: { ro: 'Scădere', en: 'Subtraction' } }, { id: 'mul', label: { ro: 'Înmulțire', en: 'Multiplication' } }, { id: 'div', label: { ro: 'Împărțire', en: 'Division' } }];

  MM.material({
    id: 'golden-operations', area: 'operations',
    icon: () => h('div', { style: { display: 'flex', gap: '2px', alignItems: 'flex-end' } }, MM.beads.hundred({ d: 2.6 }), h('b', { style: { fontSize: '1.3rem', color: '#1f3a6b' } }, '+'), MM.beads.ten({ d: 5 })),
    title: { ro: 'Cele 4 operații cu mărgelele aurii', en: 'Four Operations with Golden Beads' }, sub: { ro: 'Adunare, scădere, înmulțire, împărțire dinamică', en: 'Dynamic addition, subtraction, multiplication, division' },
    aim: { ro: 'Sensul fiecărei operații: adunarea pune împreună, scăderea ia, înmulțirea adună același număr de mai multe ori, împărțirea distribuie în mod egal.', en: 'The meaning of each operation: addition puts together, subtraction takes away, multiplication adds the same number several times, division shares equally.' },
    present: { ro: ['Adunare: fiecare copil aduce o cantitate; le punem împreună pe o tavă mare și numărăm începând cu unitățile, schimbând la 10.', 'Scădere: punem descăzutul, apoi luăm scăzătorul; dacă nu avem destule unități, schimbăm o zece pe 10 unități.', 'Înmulțire: același număr este adus de mai multe ori și apoi pus împreună.', 'Împărțire: distribuim cantitatea în mod egal, începând cu miile; ce nu se poate împărți se schimbă în categoria mai mică.'], en: ['Addition: each child brings a quantity; we put them together on a large tray and count starting with the units, exchanging at 10.', 'Subtraction: lay out the minuend, then take away the subtrahend; if there are not enough units, exchange a ten for 10 units.', 'Multiplication: the same number is brought several times and put together.', 'Division: share the quantity equally starting with the thousands; what cannot be shared is exchanged into the smaller category.'] },
    modes: opModes,
    render(stage, ctx, mode) { opsGame(stage, ctx, mode, 'golden'); }
  });

  MM.material({
    id: 'stamp-game', area: 'operations',
    icon: () => h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,auto)', gap: '3px' } }, [3, 2, 1, 0].map(c => MM.beads.stamp(c))),
    title: { ro: 'Jocul cu ștampile', en: 'Stamp Game' }, sub: { ro: 'Operații cu plăcuțe 1 · 10 · 100 · 1000', en: 'Operations with 1 · 10 · 100 · 1000 tiles' },
    aim: { ro: 'Pas spre abstract: plăcuțele au aceeași mărime, doar culoarea și cifra arată valoarea (unități verde, zeci albastru, sute roșu, mii verde).', en: 'A step towards abstraction: tiles are the same size, only colour and numeral show the value (units green, tens blue, hundreds red, thousands green).' },
    present: { ro: ['Arată plăcuțele: 1 verde, 10 albastru, 100 roșu, 1000 verde.', 'Scrie problema pe hârtie și formează primul număr pe masă, în coloane.', 'Operează la fel ca la mărgelele aurii, schimbând 10 plăcuțe pe una de categorie superioară.', 'Scrie rezultatul și compară-l cu ce ai pe masă.'], en: ['Show the tiles: 1 green, 10 blue, 100 red, 1000 green.', 'Write the problem on paper and lay out the first number in columns.', 'Operate as with the golden beads, exchanging 10 tiles for one of the higher category.', 'Write the result and compare it with what is on the table.'] },
    modes: opModes,
    render(stage, ctx, mode) { opsGame(stage, ctx, mode, 'stamp'); }
  });

  // ===== Snake game (addition) & negative snake =====
  function snakeGame(stage, ctx, negative) {
    const toks = []; let total = 0;
    const len = MM.rand(5, 6 + ctx.level * 2);
    for (let i = 0; i < len; i++) {
      if (negative && i > 1 && Math.random() < 0.35) { const n = MM.rand(1, Math.min(9, total)); if (n > 0) { toks.push({ t: 'neg', n }); total -= n; continue; } }
      const n = MM.rand(1, 9); toks.push({ t: 'col', n }); total += n;
    }
    let cnt = 0, gold = 0; let pend = false; // pending exchange
    const sn = h('div', { class: 'snake mat-rug' }); const status = h('div', { class: 'task-sub', style: { textAlign: 'center', fontWeight: 800 } });
    const tensBox = h('div', { class: 'toolbar' });
    function draw() {
      sn.innerHTML = ''; tensBox.innerHTML = '';
      tensBox.appendChild(h('span', { class: 'label-chip' }, T('Bare de zece: ', 'Ten bars: ') + gold));
      MM.range(1, gold).forEach(() => tensBox.appendChild(MM.beads.bar(10, { d: 11, key: 'gold' })));
      toks.forEach((k, i) => {
        const el = k.t === 'col' ? MM.beads.bar(k.n, { d: 16 }) : k.t === 'bw' ? MM.beads.bwBar(k.n, { d: 16 }) : MM.beads.greyBar(k.n, { d: 16 });
        if (k.done) el.classList.add('counted'), (el.style.opacity = '.55');
        el.addEventListener('click', () => tap(i)); sn.appendChild(el);
      });
      status.textContent = pend ? T(`Ai numărat ${cnt}! Schimbă 10 mărgele pe o bară aurie.`, `You counted ${cnt}! Exchange 10 beads for a golden bar.`) : T('Numărat acum: ', 'Counted now: ') + cnt;
      exBtn.disabled = !pend; brBtn.style.display = negative ? '' : 'none';
    }
    function tap(i) {
      const first = toks.findIndex(k => !k.done); if (first < 0) return;
      if (i !== first) return ctx.info(T('Numără în ordine, de la capul șarpelui.', 'Count in order, from the head of the snake.'));
      if (pend) return ctx.info(T('Mai întâi fă schimbul.', 'Exchange first.'));
      const k = toks[i];
      if (k.t === 'neg') { if (cnt < k.n) return ctx.fail(T('Nu ai destule mărgele numărate. Desfă o bară de zece.', 'Not enough counted beads. Break a ten bar.')); cnt -= k.n; k.done = true; MM.sfx.tap(); }
      else { cnt += k.n; k.done = true; MM.sfx.bead(); if (cnt >= 10) pend = true; }
      MM.say(String(cnt)); draw();
    }
    const exBtn = MM.btn('🔁 ' + T('Schimbă: 10 → bară aurie', 'Exchange: 10 → golden bar'), () => {
      if (!pend) return; gold++; const r = cnt - 10; cnt = 0; pend = false;
      // remove counted tokens before the first not-done one, put remainder bar
      const first = toks.findIndex(k => !k.done); const end = first < 0 ? toks.length : first;
      toks.splice(0, end, ...(r > 0 ? [{ t: 'bw', n: r }] : [])); MM.sfx.star(); draw();
    }, 'btn-gold');
    const brBtn = MM.btn('↩ ' + T('Desfă o zece', 'Break a ten'), () => { if (!gold) return ctx.fail(T('Nu ai bare de zece.', 'No ten bars.')); gold--; cnt += 10; MM.sfx.tap(); pend = cnt >= 10 && false; draw(); });
    stage.append(MM.ui.task(negative ? T('Șarpele negativ: numără, iar mărgelele gri se scad', 'The negative snake: count, and the grey beads are taken away') : T('Jocul șarpelui: numără până la 10 și schimbă', 'The snake game: count to 10 and exchange'), T('Atinge barele pe rând, de la stânga.', 'Tap the bars one by one, from the left.')), tensBox, sn, status, MM.ui.toolbar(exBtn, brBtn));
    draw();
    const a = MM.ui.answer(T('Câte mărgele are șarpele în total?', 'How many beads in the snake altogether?'), (v, inp) => {
      if (toks.some(k => !k.done) || pend) return ctx.fail(T('Termină mai întâi de numărat șarpele.', 'Finish counting the snake first.'));
      if (MM.parseNum(v) === total) { inp.classList.add('ok'); ctx.success(T('Șarpele a devenit auriu!', 'The snake turned golden!'), { next: ctx.rerender, delay: 2000 }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(T('Numără barele aurii (câte 10) și ce a rămas.', 'Count the golden bars (10 each) and what is left.')); }
    });
    stage.appendChild(a.el);
  }

  MM.material({
    id: 'snake-game', area: 'operations',
    icon: () => h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '1px', width: '70px' } }, [3, 5, 2, 7, 4].map(n => MM.beads.bar(n, { d: 7 }))),
    title: { ro: 'Jocul șarpelui (adunare)', en: 'Snake Game (Addition)' }, sub: { ro: 'Bare colorate → bare aurii de zece', en: 'Coloured bars → golden ten bars' },
    aim: { ro: 'Pregătirea memorării adunării: copilul descoperă perechile care fac 10.', en: 'Preparing addition memorisation: the child discovers the pairs that make 10.' },
    present: { ro: ['Fă un șarpe lung cu bare colorate.', 'Numără mărgelele de la cap. Când ajungi la 10, pune o bară aurie de 10 în locul mărgelelor numărate.', 'Dacă rămân mărgele în plus, ele se înlocuiesc cu o bară alb-negru cu atâtea mărgele.', 'Continuă numărarea de la bara alb-negru. La final, șarpele este auriu! Numără totalul.'], en: ['Make a long snake with coloured bars.', 'Count the beads from the head. When you reach 10, put a golden ten bar in place of the counted beads.', 'If there are extra beads, replace them with a black-and-white bar with that many beads.', 'Continue counting from the black-and-white bar. At the end the snake is golden! Count the total.'] },
    render(stage, ctx) { snakeGame(stage, ctx, false); }
  });
  MM.material({
    id: 'negative-snake', area: 'operations',
    icon: () => h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '1px', width: '70px' } }, MM.beads.bar(6, { d: 7 }), MM.beads.greyBar(3, { d: 7 }), MM.beads.bar(4, { d: 7 })),
    title: { ro: 'Șarpele negativ (scădere)', en: 'Negative Snake (Subtraction)' }, sub: { ro: 'Mărgelele gri se scad', en: 'The grey beads are taken away' },
    aim: { ro: 'Pregătirea memorării scăderii; ideea de număr negativ.', en: 'Preparing subtraction memorisation; the idea of a negative number.' },
    present: { ro: ['Șarpele are bare colorate și bare gri (negative).', 'Numără mărgelele colorate. Când ajungi la o bară gri, numără înapoi atâtea mărgele cât are ea.', 'Ce rămâne se înlocuiește cu o bară alb-negru; la 10 se schimbă cu o bară aurie.', 'La final, citește cât a rămas.'], en: ['The snake has coloured bars and grey (negative) bars.', 'Count the coloured beads. When you reach a grey bar, count back as many beads as it has.', 'What remains is replaced with a black-and-white bar; at 10 exchange for a golden bar.', 'At the end, read how many are left.'] },
    render(stage, ctx) { snakeGame(stage, ctx, true); }
  });
})();
