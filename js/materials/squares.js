/* Squares & cubes: bead chains, skip counting, bead squares/cubes, pegboard, binomial & trinomial cubes */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  // ===== Bead chains =====
  MM.material({
    id: 'bead-chains', area: 'squares',
    icon: () => h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '1px', width: '70px' } }, MM.range(1, 4).map(() => MM.beads.bar(4, { d: 7 }))),
    title: { ro: 'Lanțurile de mărgele', en: 'Bead Chains' }, sub: { ro: 'Lanțurile scurte (pătrate) și lungi (cuburi), numărarea din n în n', en: 'Short chains (squares) and long chains (cubes), skip counting' },
    aim: { ro: 'Numărarea din n în n, pregătirea înmulțirii, pătratele și cuburile numerelor 1–10.', en: 'Skip counting, preparation for multiplication, squares and cubes of 1–10.' },
    present: { ro: ['Întinde lanțul pe covor. Lanțul scurt al lui n are n bare de n mărgele; se pliază într-un pătrat.', 'Lanțul lung are n × n bare; se pliază în n pătrate care, puse unul peste altul, formează cubul.', 'Numără mărgelele una câte una și pune săgeata cu numărul la capătul fiecărei bare.', 'Citește săgețile: 4, 8, 12, 16 – numărăm din 4 în 4. Ultima săgeată a lanțului scurt e pătratul, a celui lung e cubul.'], en: ['Lay the chain out on the rug. The short chain of n has n bars of n beads; it folds into a square.', 'The long chain has n × n bars; it folds into n squares which, stacked, make the cube.', 'Count the beads one by one and place the arrow ticket with the number at the end of each bar.', 'Read the arrows: 4, 8, 12, 16 – we count by 4s. The last arrow of the short chain is the square, of the long chain the cube.'] },
    modes: [{ id: 'short', label: { ro: 'Lanțul scurt (pătratul)', en: 'Short chain (square)' } }, { id: 'long', label: { ro: 'Lanțul lung (cubul)', en: 'Long chain (cube)' } }],
    render(stage, ctx, mode) {
      const n = ctx.chainN || MM.rand(2, mode === 'long' ? 6 + ctx.level : 10);
      const bars = mode === 'long' ? n * n : n;
      const d = bars > 40 ? 6 : bars > 16 ? 8 : 12;
      const chain = h('div', { class: 'chain mat-rug' });
      const blanks = new Set(mode === 'long' ? MM.shuffle(MM.range(1, bars)).slice(0, Math.min(bars, 6 + ctx.level * 2)) : MM.range(1, bars));
      const inputs = [];
      MM.range(1, bars).forEach(i => {
        const seg = h('div', { class: 'chain-seg' }, MM.beads.bar(n, { d }));
        const v = i * n; const isSq = mode === 'long' ? i % n === 0 : i === bars;
        const tick = h('div', { class: 'tick' });
        if (blanks.has(i)) { const inp = h('input', { inputmode: 'numeric', 'aria-label': String(i) }); inp.dataset.v = v; inputs.push(inp); tick.appendChild(inp); }
        else tick.appendChild(h('span', { class: 'arrow-lbl', style: isSq ? { background: '#ffe082' } : null }, String(v)));
        seg.appendChild(tick); chain.appendChild(seg);
      });
      const pick = h('div', { class: 'unit-cards' }, MM.range(1, 10).map(k => h('button', { class: 'ucard' + (k === n ? ' sel' : ''), style: { color: MM.COLORS[k] === '#f4f1ea' ? '#999' : MM.COLORS[k] }, type: 'button', onclick: () => { ctx.chainN = k; ctx.rerender(); } }, String(k))));
      stage.append(MM.ui.task(mode === 'long' ? T(`Lanțul lung al lui ${n} (cubul: ${n}³ = ${n * n * n})`, `The long chain of ${n} (the cube: ${n}³ = ${n * n * n})`) : T(`Lanțul scurt al lui ${n} (pătratul: ${n}² = ?)`, `The short chain of ${n} (the square: ${n}² = ?)`), T('Scrie numerele de pe săgeți: numără din ', 'Write the numbers on the arrows: count by ') + n + T(' în ', 's') + (MM.lang() === 'ro' ? n : '')), pick, chain,
        MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => {
          let bad = 0; inputs.forEach(i => { const ok = MM.parseNum(i.value) === +i.dataset.v; i.style.background = ok ? '#eefbea' : '#ffe1de'; if (!ok) bad++; });
          if (!bad) ctx.success(mode === 'long' ? `${n}³ = ${n * n * n}` : `${n}² = ${n * n}`, { next: () => { ctx.chainN = null; ctx.rerender(); }, delay: 2000 }); else ctx.fail(T('Mai verifică săgețile roșii.', 'Check the red arrows again.'));
        }, 'btn-check')));
      if (mode === 'short') {
        // folded square preview
        const sq = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '1px', alignItems: 'center' } }, MM.range(1, n).map(() => MM.beads.bar(n, { d: 10 })));
        stage.append(h('div', { class: 'hint' }, T('Lanțul pliat formează pătratul:', 'The folded chain forms the square:')), h('div', { class: 'toolbar' }, sq));
      }
    }
  });

  // ===== Skip counting =====
  MM.material({
    id: 'skip-counting', area: 'squares',
    icon: '<div style="font:800 1.1rem Baloo\\ 2;color:#1f3a6b">3·6·9·12</div>',
    title: { ro: 'Numărarea din n în n', en: 'Skip Counting' }, sub: { ro: 'Din 2 în 2, din 3 în 3 ... din 10 în 10', en: 'By 2s, 3s ... 10s' },
    aim: { ro: 'Multiplii numerelor 2–10, pregătirea tablei înmulțirii.', en: 'Multiples of 2–10, preparing the times tables.' },
    present: { ro: ['Alege un lanț de mărgele, de ex. al lui 3.', 'Numără bara întâi: 1, 2, 3. Pune săgeata 3.', 'Continuă: 6, 9, 12 ... la capătul fiecărei bare.', 'Apoi spune șirul fără lanț: 3, 6, 9, 12...'], en: ['Choose a bead chain, e.g. the chain of 3.', 'Count the first bar: 1, 2, 3. Place arrow 3.', 'Continue: 6, 9, 12 ... at the end of each bar.', 'Then say the sequence without the chain: 3, 6, 9, 12...'] },
    render(stage, ctx) {
      const n = MM.rand(2, 10), len = 10; const blanks = new Set(MM.shuffle(MM.range(2, len)).slice(0, 3 + ctx.level));
      const row = h('div', { class: 'tray' }); const inputs = [];
      MM.range(1, len).forEach(i => { if (blanks.has(i)) { const inp = h('input', { class: 'num-in small', inputmode: 'numeric', 'aria-label': String(i) }); inp.dataset.v = i * n; inputs.push(inp); row.appendChild(inp); } else row.appendChild(h('span', { class: 'tile' }, String(i * n))); });
      stage.append(MM.ui.task(T(`Numără din ${n} în ${n}`, `Count by ${n}s`), T('Completează numerele lipsă', 'Fill in the missing numbers')), h('div', { class: 'toolbar' }, MM.beads.bar(n, { d: 18 })), row,
        MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { let bad = 0; inputs.forEach(i => { const ok = MM.parseNum(i.value) === +i.dataset.v; i.classList.toggle('ok', ok); i.classList.toggle('no', !ok); if (!ok) bad++; }); if (!bad) ctx.success(null, { next: ctx.rerender }); else ctx.fail(); }, 'btn-check')));
    }
  });

  // ===== Bead squares and cubes =====
  MM.material({
    id: 'bead-squares-cubes', area: 'squares',
    icon: () => h('div', { style: { display: 'flex', flexDirection: 'column', gap: '1px' } }, MM.range(1, 4).map(() => MM.beads.bar(4, { d: 9 }))),
    title: { ro: 'Pătratele și cuburile de mărgele', en: 'Bead Squares and Cubes' }, sub: { ro: 'n² și n³ pentru 1–10', en: 'n² and n³ for 1–10' },
    aim: { ro: 'Cunoașterea pătratelor și cuburilor numerelor 1–10 ca forme geometrice.', en: 'Knowing the squares and cubes of 1–10 as geometric shapes.' },
    present: { ro: ['Pătratul lui 4 are 4 bare galbene de câte 4: 4 × 4 = 16.', 'Cubul lui 4 sunt 4 pătrate puse unul peste altul: 4 × 4 × 4 = 64.', 'Compară pătratul cu lanțul scurt și cubul cu lanțul lung.', 'Construiește turnul cuburilor de la 1 la 10.'], en: ['The square of 4 has 4 yellow bars of 4: 4 × 4 = 16.', 'The cube of 4 is 4 squares stacked: 4 × 4 × 4 = 64.', 'Compare the square with the short chain and the cube with the long chain.', 'Build the tower of cubes from 1 to 10.'] },
    modes: [{ id: 'sq', label: { ro: 'Pătrate', en: 'Squares' } }, { id: 'cube', label: { ro: 'Cuburi', en: 'Cubes' } }],
    render(stage, ctx, mode) {
      const n = MM.rand(2, mode === 'cube' ? 6 + Math.min(4, ctx.level * 2) : 10); const want = mode === 'cube' ? n * n * n : n * n;
      const vis = mode === 'cube' ? h('div', { style: { position: 'relative', height: (n * 12 + n * 4 + 20) + 'px', width: (n * 12 + n * 6 + 20) + 'px' } }, MM.range(0, n - 1).map(k => h('div', { style: { position: 'absolute', left: k * 4 + 'px', bottom: k * 4 + 'px', display: 'flex', flexDirection: 'column', gap: '0', filter: `brightness(${1 - k * 0.04})` } }, MM.range(1, n).map(() => MM.beads.bar(n, { d: 12 })))))
        : h('div', { style: { display: 'flex', flexDirection: 'column' } }, MM.range(1, n).map(() => MM.beads.bar(n, { d: 16 })));
      stage.append(MM.ui.task(mode === 'cube' ? `${n}³ = ${n} × ${n} × ${n} = ?` : `${n}² = ${n} × ${n} = ?`, T('Câte mărgele sunt?', 'How many beads are there?')), h('div', { class: 'toolbar' }, vis));
      const a = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === want) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
      stage.appendChild(a.el);
    }
  });

  // ===== Pegboard =====
  MM.material({
    id: 'pegboard', area: 'squares',
    icon: () => h('div', { class: 'pegboard', style: { gridTemplateColumns: 'repeat(5,10px)', padding: '3px', gap: '2px', boxShadow: 'none' } }, MM.range(0, 24).map(i => h('div', { class: 'peg' + (i % 5 < 3 && i < 15 ? ' on' : '') }))),
    title: { ro: 'Tabla cu cuie (pătrat și radical)', en: 'Pegboard (Squares and Square Root)' }, sub: { ro: 'Construiește pătrate, află rădăcina pătrată', en: 'Build squares, find the square root' },
    aim: { ro: 'Ridicarea la pătrat și extragerea rădăcinii pătrate; pătratul binomului.', en: 'Squaring and extracting the square root; the square of a binomial.' },
    present: { ro: ['Pătratul lui 5: pune 5 cuie pe rând și 5 rânduri – un pătrat cu latura 5, în total 25.', 'Rădăcina pătrată: ai 36 de cuie. Așază-le într-un pătrat. Latura pătratului este rădăcina: √36 = 6.', 'Pătratul binomului: (3 + 2)² se vede ca un pătrat de 3, unul de 2 și două dreptunghiuri 3 × 2.', 'Verifică: 9 + 6 + 6 + 4 = 25 = 5².'], en: ['Square of 5: place 5 pegs in a row and 5 rows – a square with side 5, 25 in total.', 'Square root: you have 36 pegs. Arrange them in a square. The side is the root: √36 = 6.', 'Square of a binomial: (3 + 2)² appears as a square of 3, one of 2 and two 3 × 2 rectangles.', 'Check: 9 + 6 + 6 + 4 = 25 = 5².'] },
    modes: [{ id: 'square', label: { ro: 'Pătratul lui n', en: 'Square of n' } }, { id: 'root', label: { ro: 'Rădăcina pătrată', en: 'Square root' } }, { id: 'binomial', label: { ro: '(a + b)²', en: '(a + b)²' } }],
    render(stage, ctx, mode) {
      const S = 12; const board = h('div', { class: 'pegboard', style: { gridTemplateColumns: `repeat(${S}, 1fr)` } }); const pegs = {};
      MM.range(1, S).forEach(r => MM.range(1, S).forEach(c => { const p = h('div', { class: 'peg', dataset: { r, c } }); pegs[r + ',' + c] = p; board.appendChild(p); }));
      if (mode === 'binomial') {
        const a = MM.rand(2, 6), b = MM.rand(1, Math.min(5, S - a));
        MM.range(1, a + b).forEach(r => MM.range(1, a + b).forEach(c => { const p = pegs[r + ',' + c]; p.classList.add('on'); if (r <= a && c <= a) p.classList.add('c2'); else if (r > a && c > a) p.classList.add('c1'); }));
        stage.append(MM.ui.task(`(${a} + ${b})² = ${a}² + 2 × ${a} × ${b} + ${b}² = ?`, T(`Roșu: ${a}² · verde: două dreptunghiuri ${a} × ${b} · albastru: ${b}²`, `Red: ${a}² · green: two ${a} × ${b} rectangles · blue: ${b}²`)), board);
        const ans = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === (a + b) * (a + b)) { inp.classList.add('ok'); ctx.success(`${a * a} + ${2 * a * b} + ${b * b} = ${(a + b) ** 2}`, { next: ctx.rerender, delay: 2000 }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
        stage.appendChild(ans.el); return;
      }
      const n = MM.rand(2, S - 2 + Math.min(2, ctx.level)); let R = 0, C = 0; const cnt = h('b', null, '0');
      board.addEventListener('click', e => { const p = e.target.closest('.peg'); if (!p) return; R = +p.dataset.r; C = +p.dataset.c; Object.values(pegs).forEach(x => { const on = +x.dataset.r <= R && +x.dataset.c <= C; x.classList.toggle('on', on); }); cnt.textContent = R * C + ' (' + R + ' × ' + C + ')'; MM.sfx.bead(); });
      if (mode === 'square') {
        stage.append(MM.ui.task(T(`Construiește pătratul lui ${n}`, `Build the square of ${n}`), T('Atinge cuiul din colțul din dreapta-jos al pătratului.', 'Tap the peg at the bottom-right corner of the square.')), board, h('div', { class: 'hint' }, T('Cuie: ', 'Pegs: '), cnt));
        const ans = MM.ui.answer(h('span', { class: 'problem' }, `${n}² =`), (v, inp) => { if (R !== n || C !== n) return ctx.fail(T(`Pătratul trebuie să aibă latura ${n}.`, `The square must have side ${n}.`)); if (MM.parseNum(v) === n * n) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
        stage.appendChild(ans.el);
      } else {
        stage.append(MM.ui.task(T(`Ai ${n * n} cuie. Așază-le într-un pătrat.`, `You have ${n * n} pegs. Arrange them in a square.`), T('Atinge colțul din dreapta-jos; apoi scrie latura pătratului.', 'Tap the bottom-right corner; then write the side of the square.')), board, h('div', { class: 'hint' }, T('Cuie: ', 'Pegs: '), cnt));
        const ans = MM.ui.answer(h('span', { class: 'problem' }, `√${n * n} =`), (v, inp) => { if (R * C !== n * n || R !== C) return ctx.fail(T(`Folosește toate cele ${n * n} cuie, într-un pătrat.`, `Use all ${n * n} pegs, in a square.`)); if (MM.parseNum(v) === n) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
        stage.appendChild(ans.el);
      }
    }
  });

  // ===== Binomial & trinomial cubes =====
  const SZ = { a: 3, b: 2, c: 1 }; const FACE = { a: '#d32f2f', b: '#1e63c4', c: '#fdd835' };
  const pname = t => { const cnt = {}; t.split('').forEach(x => (cnt[x] = (cnt[x] || 0) + 1)); return Object.keys(cnt).sort().map(k => k + (cnt[k] === 3 ? '³' : cnt[k] === 2 ? '²' : '')).join(''); };
  function cubeGame(stage, ctx, letters) {
    const L = letters.split(''); const key = (x, y, z) => [x, y, z].sort().join('');
    const need = {}; L.forEach(z => L.forEach(y => L.forEach(x => { const k = key(x, y, z); need[k] = (need[k] || 0) + 1; })));
    const left = Object.assign({}, need); let sel = null; let placed = 0; const total = Math.pow(L.length, 3);
    const unit = Math.max(16, Math.min(30, Math.floor(((stage.clientWidth || 600) - 60) / (L.length === 3 ? 20 : 12))));
    const tray = h('div', { class: 'piece-tray' });
    function drawTray() {
      tray.innerHTML = '';
      Object.keys(need).sort((p, q) => need[p] - need[q] || p.localeCompare(q)).forEach(t => {
        const x = t[0], y = t[1];
        const sw = MM.isoBox(Math.max(18, SZ[x] * 12), Math.max(18, SZ[y] * 12), Math.max(10, SZ[t[2]] * 8), { front: x === y ? FACE[x] : '#2a2a2a', top: x === y ? MM.shade(FACE[x], 0.25) : '#3a3a3a', right: FACE[t[2]] || '#1a1a1a' });
        const p = h('div', { class: 'piece' + (sel === t ? ' sel' : ''), style: { opacity: left[t] ? 1 : 0.35 } }, sw, pname(t), h('small', null, '× ' + left[t]));
        p.addEventListener('click', () => { if (!left[t]) return; sel = t; MM.sfx.tap(); drawTray(); });
        tray.appendChild(p);
      });
    }
    const layers = h('div', { style: { display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end' } });
    L.forEach((z, zi) => {
      const g = h('div', { class: 'cube-layer', style: { gridTemplateColumns: L.map(x => SZ[x] * unit + 'px').join(' '), gridTemplateRows: L.map(y => SZ[y] * unit + 'px').join(' ') } });
      L.forEach(y => L.forEach(x => {
        const k = key(x, y, z); const s = h('div', { class: 'cslot' }, '');
        s.addEventListener('click', () => {
          if (s.classList.contains('filled')) return;
          if (!sel) return ctx.info(T('Alege mai întâi o piesă de jos.', 'First choose a piece below.'));
          if (sel !== k) { s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 400); return ctx.fail(T('Piesa nu se potrivește aici. Uită-te la mărimea și culoarea feței.', 'This piece does not fit here. Look at the size and colour of the face.')); }
          s.classList.add('filled'); s.style.background = 'transparent'; s.style.border = 'none'; s.innerHTML = '';
          s.appendChild(MM.isoBox(Math.max(10, SZ[x] * unit * 0.72), Math.max(10, SZ[y] * unit * 0.72), Math.max(5, SZ[z] * unit * 0.4), { front: x === y ? FACE[x] : '#2a2a2a', top: x === y ? MM.shade(FACE[x], 0.25) : '#3a3a3a', right: FACE[z] || '#1a1a1a' }));
          s.appendChild(h('span', { class: 'pname', style: { fontSize: '.65rem', marginTop: '2px' } }, pname(k)));
          left[k]--; placed++; MM.sfx.drop();
          if (!left[k]) sel = null; drawTray();
          if (placed === total) ctx.success(letters.length === 2 ? '(a + b)³ = a³ + 3a²b + 3ab² + b³' : '(a + b + c)³ ✓', { next: ctx.rerender, delay: 2400 });
        });
        g.appendChild(s);
      }));
      layers.appendChild(h('div', { style: { textAlign: 'center' } }, h('div', { class: 'hint' }, T('Stratul ', 'Layer ') + (zi + 1) + ' (' + z + ')'), g));
    });
    drawTray();
    stage.append(MM.ui.task(letters.length === 2 ? T('Construiește cubul binom, strat cu strat', 'Build the binomial cube, layer by layer') : T('Construiește cubul trinom, strat cu strat', 'Build the trinomial cube, layer by layer'), T('Alege o piesă și atinge locul ei. Fața de sus a piesei trebuie să aibă mărimea căsuței.', 'Choose a piece and tap its place. The top face of the piece must match the size of the square.')), layers, tray);
  }
  MM.material({
    id: 'binomial-cube', area: 'squares',
    icon: () => h('div', { style: { display: 'grid', gridTemplateColumns: '30px 20px', gridTemplateRows: '30px 20px', gap: '2px' } }, h('div', { style: { background: '#d32f2f' } }), h('div', { style: { background: '#222' } }), h('div', { style: { background: '#222' } }), h('div', { style: { background: '#1e63c4' } })),
    title: { ro: 'Cubul binom', en: 'Binomial Cube' }, sub: { ro: '(a + b)³ = a³ + 3a²b + 3ab² + b³', en: '(a + b)³ = a³ + 3a²b + 3ab² + b³' },
    aim: { ro: 'Pregătire senzorială pentru algebră; mai târziu, cubul binomului.', en: 'Sensorial preparation for algebra; later, the cube of a binomial.' },
    present: { ro: ['Deschide cutia: capacul arată cum arată fiecare strat de sus.', 'Scoate piesele: cubul roșu (a³), cubul albastru (b³), 3 prisme roșu-negru (a²b), 3 prisme albastru-negru (ab²).', 'Construiește stratul de jos: a³, două a²b, ab².', 'Construiește stratul de sus: a²b, două ab², b³. Închide cutia.'], en: ['Open the box: the lid shows what each top layer looks like.', 'Take out the pieces: the red cube (a³), the blue cube (b³), 3 red-black prisms (a²b), 3 blue-black prisms (ab²).', 'Build the bottom layer: a³, two a²b, ab².', 'Build the top layer: a²b, two ab², b³. Close the box.'] },
    render(stage, ctx) { cubeGame(stage, ctx, 'ab'); }
  });
  MM.material({
    id: 'trinomial-cube', area: 'squares',
    icon: () => h('div', { style: { display: 'grid', gridTemplateColumns: '24px 16px 8px', gridTemplateRows: '24px 16px 8px', gap: '2px' } }, ['#d32f2f', '#222', '#222', '#222', '#1e63c4', '#222', '#222', '#222', '#fdd835'].map(c => h('div', { style: { background: c } }))),
    title: { ro: 'Cubul trinom', en: 'Trinomial Cube' }, sub: { ro: '(a + b + c)³ – 27 de piese', en: '(a + b + c)³ – 27 pieces' },
    aim: { ro: 'Pregătire senzorială pentru algebră; cubul trinomului.', en: 'Sensorial preparation for algebra; the cube of a trinomial.' },
    present: { ro: ['Cubul trinom are trei mărimi: a (roșu), b (albastru), c (galben).', 'Sunt 27 de piese: 3 cuburi, 18 prisme cu două fețe pătrate și 6 prisme abc negre.', 'Construiește stratul a, apoi stratul b, apoi stratul c, uitându-te la fețele de sus.', 'Fiecare piesă are o pereche simetrică; numără-le după construcție.'], en: ['The trinomial cube has three sizes: a (red), b (blue), c (yellow).', 'There are 27 pieces: 3 cubes, 18 prisms with square faces and 6 black abc prisms.', 'Build layer a, then layer b, then layer c, looking at the top faces.', 'Every piece has a symmetric partner; count them after building.'] },
    render(stage, ctx) { cubeGame(stage, ctx, 'abc'); }
  });
})();
