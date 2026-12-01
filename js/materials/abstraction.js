/* Passage to abstraction: bead frames, checkerboard, racks and tubes */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  function beadFrame(stage, ctx, mode, W) {
    const k = MM.range(0, W - 1).map(() => 0);
    const maxD = W === 4 ? [2, 3, 4, 4][ctx.level] : [4, 5, 6, 7][ctx.level];
    const rnd = d => MM.rand(Math.pow(10, d - 1), Math.pow(10, d) - 1);
    let target = null, a = 0, b = 0;
    const colorKey = w => (w % 3 === 0 ? 'green' : w % 3 === 1 ? 'blue' : 'red');
    const frame = h('div', { class: 'frame frame-wood' });
    const val = () => k.reduce((s, x, i) => s + x * Math.pow(10, i), 0);
    const rows = [];
    let laid = false;

    function build() {
      frame.innerHTML = '';
      for (let w = W - 1; w >= 0; w--) {
        const col = MM.catColor(w);
        const rail = h('div', { class: 'rail', role: 'group', 'aria-label': MM.catName(w) });
        const mid = h('span', { class: 'rail-gap', 'aria-hidden': 'true' });
        rail.appendChild(mid);
        const beads = MM.range(0, 9).map(i => {
          const b = MM.beads.dot(colorKey(w), 18);
          b.classList.add('frame-bead');
          b.dataset.i = String(i);
          let px = 0, py = 0;
          b.addEventListener('pointerdown', ev => { ev.stopPropagation(); px = ev.clientX; py = ev.clientY; });
          b.addEventListener('pointerup', ev => {
            ev.stopPropagation();
            if (Math.hypot(ev.clientX - px, ev.clientY - py) > 10) return;
            onTap(w, i);
          });
          rail.appendChild(b);
          return b;
        });
        rail.addEventListener('pointerup', ev => {
          if (ev.target.closest('.frame-bead') || mode === 'read') return;
          const r = rail.getBoundingClientRect();
          const x = ev.clientX - r.left;
          if (x < r.width / 2) onTap(w, Math.max(0, 10 - k[w] - 1));
          else if (k[w] > 0) onTap(w, 10 - k[w]);
        });
        const btns = [];
        if ((mode === 'add' || mode === 'free') && w < W - 1) btns.push(h('button', { class: 'btn small', type: 'button', title: T('10 aici → 1 pe sârma următoare', '10 here → 1 on the next wire'), onclick: () => exUp(w) }, '⤴'));
        if ((mode === 'sub' || mode === 'free') && w < W - 1) btns.push(h('button', { class: 'btn small', type: 'button', title: T('1 de pe sârma de sus → 10 aici', '1 from the wire above → 10 here'), onclick: () => exDown(w) }, '⤵'));
        const ex = btns.length ? h('div', { class: 'wire-ex' }, btns) : null;
        const wv = h('span', { class: 'wv', style: { color: col } }, mode === 'read' ? '' : '0');
        const wireEl = h('div', { class: 'wire' }, h('span', { class: 'wl', style: { color: col } }, MM.catName(w)), rail, wv, ex);
        frame.appendChild(wireEl);
        rows[w] = { rail, beads, wv, wireEl, mid };
      }
    }

    function metrics(rail) {
      const width = Math.max(80, Math.floor(rail.getBoundingClientRect().width || rail.clientWidth || 80));
      const gap = Math.max(16, Math.min(44, Math.round(width * 0.18)));
      const step = Math.max(11, Math.floor((width - gap) / 10));
      return { width, gap, step, size: Math.max(12, step - 1) };
    }

    function layout(animate) {
      for (let w = 0; w < W; w++) {
        const row = rows[w]; if (!row) continue;
        const c = k[w], leftCount = 10 - c;
        const m = metrics(row.rail);
        row.mid.style.left = (leftCount * m.step) + 'px';
        row.mid.style.width = m.gap + 'px';
        row.beads.forEach((b, i) => {
          let x, side;
          if (i < leftCount) { x = i * m.step; side = 'left'; }
          else { x = m.width - c * m.step + (i - leftCount) * m.step; side = 'right'; }
          b.dataset.side = side;
          b.style.width = m.size + 'px';
          b.style.height = m.size + 'px';
          if (!animate) b.classList.add('no-anim');
          b.style.left = x + 'px';
          if (!animate) { void b.offsetWidth; b.classList.remove('no-anim'); }
        });
        if (row.wv && mode !== 'read') row.wv.textContent = String(c);
        row.wireEl.classList.toggle('ex-flash', false);
      }
      if (mode !== 'read') shown.textContent = MM.fmt(val());
      laid = true;
    }

    function onTap(w, i) {
      if (mode === 'read') return;
      if (i == null || i < 0 || i > 9) return;
      const c = k[w], leftCount = 10 - c;
      let d;
      if (i < leftCount) {
        d = leftCount - i;
        if (c >= 10) return ctx.info(T('Toate mărgelele sunt mutate. Fă schimbul ⤴: 10 înapoi și 1 pe sârma următoare.', 'All beads are moved. Exchange ⤴: 10 back and 1 on the next wire.'));
        k[w] += d;
      } else {
        d = -(i - leftCount + 1);
        if (c <= 0) return ctx.info(T('Nu mai ai mărgele de luat. Fă schimbul ⤵ de pe sârma următoare.', 'No more beads to take. Exchange ⤵ from the next wire.'));
        k[w] += d;
      }
      MM.sfx.bead();
      layout(true);
    }

    function exUp(w) {
      if (k[w] < 10) return ctx.info(T('Ai nevoie de 10 mărgele mutate pe această sârmă.', 'You need 10 beads moved on this wire.'));
      if (k[w + 1] >= 10) return ctx.info(T('Fă mai întâi schimbul pe sârma de sus.', 'Exchange on the wire above first.'));
      k[w] -= 10; k[w + 1]++; MM.sfx.star();
      rows[w].wireEl.classList.add('ex-flash'); rows[w + 1].wireEl.classList.add('ex-flash');
      layout(true);
    }
    function exDown(w) {
      if (k[w + 1] < 1) return ctx.info(T('Pe sârma de sus nu e nicio mărgea mutată.', 'No bead moved on the wire above.'));
      if (k[w] > 0) return ctx.info(T('Schimbul se face când pe această sârmă nu mai ai destule – mai întâi folosește ce ai.', 'Exchange when this wire runs short – use what you have first.'));
      k[w + 1]--; k[w] += 10; MM.sfx.star();
      rows[w].wireEl.classList.add('ex-flash'); rows[w + 1].wireEl.classList.add('ex-flash');
      layout(true);
    }

    const shown = h('span', { class: 'big-num' });
    const check = (want, inpVal, inp) => {
      if (val() !== want) return ctx.fail(T('Pe ramă este ', 'The frame shows ') + MM.fmt(val()) + '.');
      if (inp && MM.parseNum(inpVal) !== want) { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); return ctx.fail(); }
      ctx.success(null, { next: ctx.rerender });
    };
    build();
    if (mode === 'form') {
      target = rnd(MM.rand(2, maxD));
      stage.append(MM.ui.task(T('Formează pe ramă numărul ', 'Make on the frame the number ') + MM.fmt(target), MM.words(target)), frame, h('div', { class: 'toolbar' }, shown), MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => check(target), 'btn-check')));
      MM.say(MM.words(target));
    } else if (mode === 'read') {
      target = rnd(MM.rand(2, maxD)); MM.digits(target).forEach((d, i) => (k[i] = d));
      const ans = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === target) { inp.classList.add('ok'); MM.say(MM.words(target)); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
      stage.append(MM.ui.task(T('Ce număr arată rama?', 'What number does the frame show?'), T('Mărgelele mutate la dreapta se numără.', 'Beads moved to the right are counted.')), frame, ans.el);
    } else if (mode === 'add') {
      const d = Math.max(2, maxD - 1); do { a = rnd(d); b = rnd(MM.rand(2, d)); } while (a + b >= Math.pow(10, W));
      const ans = MM.ui.answer(h('span', { class: 'problem' }, MM.fmt(a) + ' + ' + MM.fmt(b) + ' ='), (v, inp) => check(a + b, v, inp));
      stage.append(MM.ui.task(T('Adunarea pe ramă', 'Addition on the frame'), T(`Formează ${MM.fmt(a)}, apoi adaugă ${MM.fmt(b)} începând cu unitățile. Când o sârmă are 10, fă schimbul ⤴.`, `Make ${MM.fmt(a)}, then add ${MM.fmt(b)} starting with the units. When a wire has 10, exchange ⤴.`)), frame, h('div', { class: 'toolbar' }, shown), ans.el);
    } else if (mode === 'sub') {
      const d = Math.max(2, maxD - 1); do { a = rnd(d); b = rnd(MM.rand(2, d)); } while (b >= a);
      MM.digits(a).forEach((x, i) => (k[i] = x));
      const ans = MM.ui.answer(h('span', { class: 'problem' }, MM.fmt(a) + ' − ' + MM.fmt(b) + ' ='), (v, inp) => check(a - b, v, inp));
      stage.append(MM.ui.task(T('Scăderea pe ramă', 'Subtraction on the frame'), T(`Pe ramă este ${MM.fmt(a)}. Ia ${MM.fmt(b)} începând cu unitățile (atinge mărgelele din dreapta). Dacă nu ajung, fă schimbul ⤵.`, `The frame shows ${MM.fmt(a)}. Take ${MM.fmt(b)} starting with the units (tap the beads on the right). If there are not enough, exchange ⤵.`)), frame, h('div', { class: 'toolbar' }, shown), ans.el);
    }
    const runLayout = (anim) => layout(anim);
    requestAnimationFrame(() => { layout(false); requestAnimationFrame(() => layout(false)); });
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => layout(false));
      ro.observe(frame);
    }
    window.addEventListener('resize', () => layout(false), { passive: true });
  }

  const frameModes = [{ id: 'form', label: { ro: 'Formează numărul', en: 'Make the number' } }, { id: 'read', label: { ro: 'Citește', en: 'Read' } }, { id: 'add', label: { ro: 'Adunare', en: 'Addition' } }, { id: 'sub', label: { ro: 'Scădere', en: 'Subtraction' } }];
  const frameIcon = W => () => h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } }, MM.range(0, Math.min(W, 4) - 1).map(w => h('div', { style: { display: 'flex', gap: '1px' } }, MM.range(1, 5).map(() => MM.beads.dot(['green', 'blue', 'red'][(3 - w) % 3], 9)))));
  MM.material({
    id: 'small-bead-frame', area: 'abstraction', icon: frameIcon(4),
    title: { ro: 'Rama mică cu mărgele', en: 'Small Bead Frame' }, sub: { ro: 'Unități, zeci, sute, mii pe sârme', en: 'Units, tens, hundreds, thousands on wires' },
    aim: { ro: 'Trecerea de la mărgelele aurii la abstract: valoarea depinde de poziția (sârma) mărgelei.', en: 'Moving from golden beads to abstraction: value depends on the position (wire) of the bead.' },
    present: { ro: ['Sârma de jos: unități (verde); apoi zeci (albastru), sute (roșu), mii (verde).', 'Numără mutând mărgelele de la stânga la dreapta: 1, 2, ... 9, 10!', 'La 10, mută toate cele 10 înapoi și o mărgea pe sârma următoare.', 'Formează și citește numere, apoi adună și scade scriind pe hârtie.'], en: ['Bottom wire: units (green); then tens (blue), hundreds (red), thousands (green).', 'Count by moving beads from left to right: 1, 2, ... 9, 10!', 'At 10, move all 10 back and one bead on the next wire.', 'Form and read numbers, then add and subtract writing on paper.'] },
    modes: frameModes, render(stage, ctx, mode) { beadFrame(stage, ctx, mode, 4); }
  });
  MM.material({
    id: 'large-bead-frame', area: 'abstraction', icon: frameIcon(7),
    title: { ro: 'Rama mare cu mărgele', en: 'Large Bead Frame' }, sub: { ro: 'Până la milioane: 7 sârme', en: 'Up to millions: 7 wires' },
    aim: { ro: 'Familiile de numere (unități, mii, milioane) și operații cu numere mari.', en: 'Number families (units, thousands, millions) and operations with large numbers.' },
    present: { ro: ['Rama are 7 sârme: unități, zeci, sute; mii, zeci de mii, sute de mii; milioane.', 'Culorile se repetă: verde, albastru, roșu – în fiecare familie.', 'Formează numere mari și citește-le pe familii: „trei sute patruzeci de mii...”.', 'Adună și scade ca pe rama mică, cu schimburi.'], en: ['The frame has 7 wires: units, tens, hundreds; thousands, ten thousands, hundred thousands; millions.', 'Colours repeat: green, blue, red – in each family.', 'Make large numbers and read them by families: “three hundred forty thousand...”.', 'Add and subtract as on the small frame, with exchanges.'] },
    modes: frameModes, render(stage, ctx, mode) { beadFrame(stage, ctx, mode, 7); }
  });

  // ===== checkerboard =====
  MM.material({
    id: 'checkerboard', area: 'abstraction',
    icon: () => h('div', { class: 'cb-grid', style: { gridTemplateColumns: 'repeat(4,14px)', padding: '2px' } }, MM.range(0, 15).map(i => { const r = Math.floor(i / 4), c = 3 - (i % 4); return h('div', { style: { width: '14px', height: '14px', background: MM.catColor(3 - r + c) } }); })),
    title: { ro: 'Tabla de șah a înmulțirii', en: 'Checkerboard' }, sub: { ro: 'Înmulțire cu mai multe cifre', en: 'Multi-digit multiplication' },
    aim: { ro: 'Înmulțirea cu numere de mai multe cifre: produse parțiale pe pătrate colorate, apoi adunare pe diagonale.', en: 'Multiplication by multi-digit numbers: partial products on coloured squares, then adding along the diagonals.' },
    present: { ro: ['Pune deînmulțitul jos (cifrele sub coloane) și înmulțitorul în dreapta (pe rânduri).', 'Fiecare pătrat are o valoare: unități verde, zeci albastru, sute roșu, mii verde... valoarea crește pe diagonală.', 'Pentru fiecare cifră a înmulțitorului, pune pe pătrate barele de mărgele ale produselor (de ex. 3 × 4 = bara de 4 de 3 ori).', 'Glisează mărgelele pe diagonale către dreapta-jos, adună fiecare categorie și fă schimburile. Citește produsul.'], en: ['Place the multiplicand along the bottom (digits under the columns) and the multiplier on the right (on rows).', 'Each square has a value: units green, tens blue, hundreds red, thousands green... the value grows along the diagonals.', 'For each digit of the multiplier, place the bead bars of the products on the squares (e.g. 3 × 4 = the 4 bar three times).', 'Slide the beads along the diagonals to the bottom-right, add each category and exchange. Read the product.'] },
    render(stage, ctx) {
      const n = [2, 3, 3, 4][ctx.level], m = [1, 2, 2, 3][ctx.level];
      const a = MM.rand(Math.pow(10, n - 1), Math.pow(10, n) - 1), b = MM.rand(Math.pow(10, m - 1) + (m === 1 ? 1 : 0), Math.pow(10, m) - 1);
      const A = MM.digits(a), B = MM.digits(b);
      const grid = h('div', { class: 'cb-grid', style: { gridTemplateColumns: `repeat(${n + 1}, auto)` } });
      const inputs = []; let okCount = 0;
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          const p = A[j] * B[i]; const inp = h('input', { inputmode: 'numeric', 'aria-label': `${A[j]}×${B[i]}`, placeholder: `${A[j]}×${B[i]}` });
          const cell = h('div', { class: 'cb-cell', style: { background: MM.catColor(i + j) } }, h('span', { class: 'pv' }, MM.fmt(Math.pow(10, i + j))), inp);
          const test = () => { if (inp.dataset.ok) return; if (MM.parseNum(inp.value) === p) { inp.dataset.ok = 1; inp.disabled = true; inp.style.background = '#eefbea'; MM.sfx.bead(); okCount++; if (okCount === n * m) diag(); } else if (inp.value) { inp.style.background = '#ffe1de'; } };
          inp.addEventListener('change', test); inp.addEventListener('keydown', e => e.key === 'Enter' && test());
          inputs.push(inp); grid.appendChild(cell);
        }
        grid.appendChild(h('div', { class: 'cb-label', style: { color: MM.catColor(i) } }, String(B[i])));
      }
      for (let j = n - 1; j >= 0; j--) grid.appendChild(h('div', { class: 'cb-label', style: { color: MM.catColor(j) } }, String(A[j])));
      grid.appendChild(h('div'));
      const diagBox = h('div', { class: 'toolbar' });
      function diag() {
        diagBox.innerHTML = '';
        const sums = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) sums[i + j] = (sums[i + j] || 0) + A[j] * B[i];
        diagBox.appendChild(h('span', { class: 'label-chip' }, T('După glisarea pe diagonale:', 'After sliding along the diagonals:')));
        for (let k = sums.length - 1; k >= 0; k--) diagBox.appendChild(h('span', { class: 'label-chip', style: { color: MM.catColor(k) } }, sums[k] + ' × ' + MM.fmt(Math.pow(10, k))));
        diagBox.appendChild(h('div', { class: 'hint', style: { width: '100%' } }, T('Acum fă schimburile (10 dintr-o categorie → 1 din următoarea) și scrie produsul.', 'Now exchange (10 of a category → 1 of the next) and write the product.')));
        MM.sfx.star();
      }
      const ans = MM.ui.answer(h('span', { class: 'problem' }, `${MM.fmt(a)} × ${MM.fmt(b)} =`), (v, inp) => { if (okCount < n * m) return ctx.fail(T('Completează mai întâi toate produsele parțiale de pe tablă.', 'First fill in all the partial products on the board.')); if (MM.parseNum(v) === a * b) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender, delay: 1800 }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
      stage.append(MM.ui.task(`${MM.fmt(a)} × ${MM.fmt(b)}`, T('Scrie în fiecare pătrat produsul cifrei de jos cu cifra din dreapta (barele de mărgele puse pe pătrat).', 'Write in each square the product of the digit below and the digit on the right (the bead bars placed on that square).')), h('div', { style: { display: 'flex', justifyContent: 'center', overflowX: 'auto' } }, grid), diagBox, ans.el);
    }
  });

  // ===== racks and tubes =====
  MM.material({
    id: 'racks-tubes', area: 'abstraction',
    icon: () => h('div', { style: { display: 'flex', gap: '4px', alignItems: 'flex-end' } }, ['green', 'blue', 'red'].map(c => h('div', { style: { width: '12px', height: '44px', borderRadius: '0 0 6px 6px', border: '2px solid #9ad', display: 'flex', flexDirection: 'column-reverse', gap: '1px', padding: '1px' } }, MM.range(1, 5).map(() => MM.beads.dot(c, 7))))),
    title: { ro: 'Eprubetele (împărțirea lungă)', en: 'Racks and Tubes' }, sub: { ro: 'Împărțirea cu deîmpărțit mare', en: 'Long division with large dividends' },
    aim: { ro: 'Împărțirea lungă: distribuirea pe categorii, schimbul restului și scrierea câtului.', en: 'Long division: sharing category by category, exchanging the remainder and writing the quotient.' },
    present: { ro: ['Pune deîmpărțitul în cupe: mărgelele verzi (unități), albastre (zeci), roșii (sute), verzi (mii) din eprubete.', 'Pune popicele împărțitorului pe tablă.', 'Începe cu categoria cea mai mare: împarte în mod egal; scrie câte a primit fiecare popic.', 'Restul se schimbă: fiecare mărgea devine 10 din categoria mai mică. Continuă până la unități. Restul final rămâne în cupă.'], en: ['Put the dividend in the cups: green (units), blue (tens), red (hundreds), green (thousands) beads from the tubes.', 'Place the divisor skittles on the board.', 'Start with the largest category: share equally; write how many each skittle got.', 'The remainder is exchanged: each bead becomes 10 of the smaller category. Continue to the units. The final remainder stays in the cup.'] },
    render(stage, ctx) {
      const d = MM.rand(2, 9), nd = [3, 3, 4, 4][ctx.level];
      const a = MM.rand(Math.pow(10, nd - 1), Math.pow(10, nd) - 1), q = Math.floor(a / d), r = a % d;
      const cups = MM.digits(a); let cat = cups.length - 1; const qd = []; let phase = 'share'; let carry = 0;
      const area = h('div'); const quot = h('div', { class: 'big-num', style: { textAlign: 'center' } });
      const inp = MM.ui.numInput({ placeholder: '?' });
      function draw() {
        area.innerHTML = '';
        area.appendChild(h('div', { class: 'tubes' }, cups.map((x, c) => ({ x, c })).reverse().map(({ x, c }) => h('div', { class: 'pv-col', style: { minWidth: '90px', borderColor: c === cat ? '#f2b632' : '#eedcb6', borderWidth: c === cat ? '4px' : '3px' } }, h('h4', { style: { color: MM.catColor(c) } }, MM.catName(c)), h('div', { class: 'count' }, String(x)), h('div', { class: 'pieces' }, x <= 30 ? MM.range(1, x).map(() => MM.beads.dot(['green', 'blue', 'red'][c % 3], 12)) : h('small', null, x + ' ' + T('mărgele', 'beads')))))));
        area.appendChild(h('div', { class: 'skittle-row', style: { marginTop: '10px' } }, MM.range(1, d).map(() => h('div', { class: 'skittle' }, h('div', { class: 'sk', style: { background: MM.COLORS.green } }), h('div', { class: 'got' }, qd.map((g, i) => g ? h('span', { class: 'label-chip', style: { color: MM.catColor(cups.length - 1 - i), fontSize: '.7rem' } }, g) : null))))));
        quot.textContent = T('Cât: ', 'Quotient: ') + (qd.length ? qd.join('').replace(/^0+(?=\d)/, '') : '…');
      }
      const prompt = h('div', { class: 'task-sub', style: { textAlign: 'center', fontWeight: 800 } });
      const step = () => {
        if (cat < 0) { phase = 'final'; prompt.textContent = T(`Gata! Restul este ${r}. Scrie câtul.`, `Done! The remainder is ${r}. Write the quotient.`); return; }
        prompt.textContent = T(`Ai ${cups[cat]} ${MM.catName(cat)}. Câte primește fiecare din cele ${d} popice?`, `You have ${cups[cat]} ${MM.catName(cat)}. How many does each of the ${d} skittles get?`);
      };
      const go = () => {
        const v = MM.parseNum(inp.value);
        if (phase === 'final') { if (v === q) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender, delay: 1800 }); } else ctx.fail(); return; }
        const g = Math.floor(cups[cat] / d);
        if (v !== g) { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); return ctx.fail(v * d > cups[cat] ? T('Nu ajung mărgelele!', 'Not enough beads!') : T('Poți da mai multe fiecăruia.', 'You can give each more.')); }
        qd.push(g); cups[cat] -= g * d; carry = cups[cat]; MM.sfx.bead();
        if (cat > 0 && carry) { MM.toast(T(`Rest ${carry}: se schimbă în ${carry * 10} ${MM.catName(cat - 1)}`, `Remainder ${carry}: exchanged into ${carry * 10} ${MM.catName(cat - 1)}`), 'info'); cups[cat - 1] += carry * 10; cups[cat] = 0; }
        cat--; inp.value = ''; draw(); step(); inp.focus();
      };
      inp.addEventListener('keydown', e => e.key === 'Enter' && go());
      stage.append(h('div', { class: 'problem' }, `${MM.fmt(a)} ÷ ${d}`), area, prompt, h('div', { class: 'answer-row' }, inp, MM.btn(T('Gata ✓', 'Done ✓'), go, 'btn-check')), quot);
      draw(); step();
    }
  });
})();
