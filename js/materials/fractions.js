/* Fractions (fraction circles) and Decimal fractions (decimal board) */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const fracEl = (n, d) => h('span', { class: 'fraction' }, h('span', null, String(n)), h('span', null, String(d)));
  MM.fracEl = fracEl;

  function circle(n, filled, onToggle, size) {
    const R = 100, cx = 110, cy = 110;
    const s = MM.svg('svg', { viewBox: '0 0 220 220', class: 'frac-svg', style: size ? `width:${size}px` : null });
    s.appendChild(MM.svg('rect', { x: 0, y: 0, width: 220, height: 220, rx: 18, fill: '#2f7d4a' }));
    s.appendChild(MM.svg('circle', { cx, cy, r: R + 3, fill: '#1f5a35' }));
    for (let i = 0; i < n; i++) {
      let p;
      if (n === 1) p = MM.svg('circle', { cx, cy, r: R });
      else { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1); p = MM.svg('path', { d: `M${cx},${cy} L${x0},${y0} A${R},${R} 0 ${1 / n > 0.5 ? 1 : 0} 1 ${x1},${y1} Z` }); }
      p.setAttribute('fill', filled.has(i) ? '#d32f2f' : '#f6ecd9'); p.setAttribute('stroke', '#7a1a1a'); p.setAttribute('stroke-width', '2');
      if (onToggle) p.addEventListener('click', () => { filled.has(i) ? filled.delete(i) : filled.add(i); p.setAttribute('fill', filled.has(i) ? '#d32f2f' : '#f6ecd9'); MM.sfx.tap(); onToggle(); });
      s.appendChild(p);
    }
    // knob in each piece
    return s;
  }
  MM.fracCircle = circle;

  MM.material({
    id: 'fraction-circles', area: 'fractions',
    icon: () => circle(4, new Set([0, 1, 2]), null, 64),
    title: { ro: 'Cercurile cu fracții', en: 'Fraction Circles' }, sub: { ro: 'Întregul împărțit în 1–10 părți egale', en: 'The whole divided into 1–10 equal parts' },
    aim: { ro: 'Conceptul de fracție, numele fracțiilor, echivalența și operațiile cu fracții.', en: 'The concept of a fraction, fraction names, equivalence and operations with fractions.' },
    present: { ro: ['Arată întregul (cercul roșu întreg): „Acesta este un întreg”.', 'Arată cercul împărțit în 2: „Două jumătăți”. Scrie 1/2: numărătorul arată câte bucăți avem, numitorul în câte părți egale e împărțit întregul.', 'Continuă cu treimi, sferturi ... zecimi.', 'Echivalență: așază bucăți mai mici peste o fracție: 2/4 acoperă exact 1/2.', 'Adunare cu același numitor: 1/5 + 2/5 = 3/5.'], en: ['Show the whole (the full red circle): “This is one whole”.', 'Show the circle divided in 2: “Two halves”. Write 1/2: the numerator tells how many pieces we have, the denominator into how many equal parts the whole is divided.', 'Continue with thirds, quarters ... tenths.', 'Equivalence: lay smaller pieces over a fraction: 2/4 exactly covers 1/2.', 'Addition with the same denominator: 1/5 + 2/5 = 3/5.'] },
    modes: [{ id: 'name', label: { ro: 'Ce fracție este?', en: 'Which fraction?' } }, { id: 'build', label: { ro: 'Arată fracția', en: 'Show the fraction' } }, { id: 'equiv', label: { ro: 'Echivalență', en: 'Equivalence' } }, { id: 'add', label: { ro: 'Adunare și scădere', en: 'Add & subtract' } }],
    render(stage, ctx, mode) {
      const maxD = ctx.level === 0 ? 5 : 10;
      if (mode === 'name') {
        const d = MM.rand(2, maxD), n = MM.rand(1, d); const f = new Set(MM.range(0, n - 1));
        const opts = MM.shuffle([[n, d], ...MM.shuffle([[n, d === 2 ? 3 : d - 1], [Math.max(1, n - 1), d], [Math.min(d, n + 1), d], [d - n || 1, d]]).filter(x => !(x[0] === n && x[1] === d)).filter((x, i, arr) => arr.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i).slice(0, 3)]);
        stage.append(MM.ui.task(T('Ce fracție este colorată cu roșu?', 'Which fraction is coloured red?')), h('div', { class: 'frac-wrap' }, circle(d, f)),
          h('div', { class: 'choices' }, opts.map(([a, b]) => h('button', { class: 'choice', type: 'button', onclick: e => { if (a === n && b === d) { e.currentTarget.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { e.currentTarget.classList.add('no'); ctx.fail(); } } }, fracEl(a, b)))));
        return;
      }
      if (mode === 'build') {
        const d = MM.rand(2, maxD), n = MM.rand(1, d); const f = new Set();
        stage.append(MM.ui.task(h('span', null, T('Arată fracția ', 'Show the fraction '), fracEl(n, d)), T('Atinge bucățile cercului', 'Tap the pieces of the circle')), h('div', { class: 'frac-wrap' }, circle(d, f, () => {})),
          MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { if (f.size === n) ctx.success(null, { next: ctx.rerender }); else ctx.fail(T('Ai colorat ', 'You coloured ') + f.size + '/' + d + '.'); }, 'btn-check')));
        return;
      }
      if (mode === 'equiv') {
        const pairs = [[2, 4], [2, 6], [2, 8], [2, 10], [3, 6], [3, 9], [4, 8], [5, 10], [4, 2], [6, 3], [8, 4], [10, 5], [6, 2], [9, 3]];
        const [d1, d2] = MM.pick(pairs); let n1; do { n1 = MM.rand(1, d1 - 1); } while ((n1 * d2) % d1 !== 0);
        const left = new Set(MM.range(0, n1 - 1)), right = new Set();
        const lab = h('span', { class: 'label-chip', style: { fontSize: '1.2rem' } }, '0/' + d2);
        stage.append(MM.ui.task(h('span', null, fracEl(n1, d1), ' = ', fracEl('?', d2)), T(`Colorează în al doilea cerc (${d2} părți) aceeași cantitate.`, `Colour the same amount in the second circle (${d2} parts).`)),
          h('div', { class: 'frac-wrap' }, circle(d1, left), h('b', { style: { fontSize: '2rem', color: '#1f3a6b' } }, '='), circle(d2, right, () => (lab.textContent = right.size + '/' + d2))), h('div', { class: 'toolbar' }, lab),
          MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { if (right.size * d1 === n1 * d2) { const g = gcd(n1, d1); ctx.success(`${n1}/${d1} = ${right.size}/${d2}` + (g > 1 ? ` = ${n1 / g}/${d1 / g}` : ''), { next: ctx.rerender, delay: 1800 }); } else ctx.fail(); }, 'btn-check')));
        return;
      }
      const d = MM.rand(3, maxD); const subOp = ctx.level >= 1 && Math.random() < 0.5;
      let a = MM.rand(1, d - 1), b = MM.rand(1, d - a); if (subOp) { a = MM.rand(2, d); b = MM.rand(1, a - 1); }
      const f = new Set(MM.range(0, a - 1)); if (subOp) {} 
      const res = subOp ? a - b : a + b;
      const inp = MM.ui.numInput({ class: 'num-in small' });
      const check = () => { if (MM.parseNum(inp.value) === res) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } };
      inp.addEventListener('keydown', e => e.key === 'Enter' && check());
      stage.append(MM.ui.task(h('span', null, fracEl(a, d), subOp ? ' − ' : ' + ', fracEl(b, d), ' = ', h('span', { class: 'fraction' }, h('span', null, inp), h('span', null, String(d)))), subOp ? T(`Cercul arată ${a}/${d}. Atinge ${b} bucăți ca să le iei, apoi numără ce a rămas.`, `The circle shows ${a}/${d}. Tap ${b} pieces to take them away, then count what is left.`) : T(`Cercul arată ${a}/${d}. Atinge încă ${b} bucăți, apoi numără.`, `The circle shows ${a}/${d}. Tap ${b} more pieces, then count.`)),
        h('div', { class: 'frac-wrap' }, circle(d, f, () => {})), MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), check, 'btn-check')));
    }
  });

  // fraction comparison
  MM.material({
    id: 'fraction-compare', area: 'fractions',
    icon: () => h('div', { style: { display: 'flex', gap: '2px', alignItems: 'center' } }, circle(2, new Set([0]), null, 32), h('b', null, '>'), circle(3, new Set([0]), null, 32)),
    title: { ro: 'Compararea fracțiilor', en: 'Comparing Fractions' }, sub: { ro: 'Care este mai mare?', en: 'Which is larger?' },
    aim: { ro: 'Cu cât numitorul e mai mare, cu atât bucata e mai mică; comparare prin suprapunere.', en: 'The larger the denominator, the smaller the piece; comparing by superimposing.' },
    present: { ro: ['Pune cele două fracții una lângă alta.', 'Suprapune-le: care acoperă mai mult din întreg?', 'Observă: 1/2 > 1/3 > 1/4 … bucățile devin tot mai mici.', 'Alege semnul potrivit: <, = sau >.'], en: ['Put the two fractions side by side.', 'Lay one over the other: which covers more of the whole?', 'Notice: 1/2 > 1/3 > 1/4 … pieces get smaller and smaller.', 'Choose the right sign: <, = or >.'] },
    render(stage, ctx) {
      const d1 = MM.rand(2, 10), d2 = MM.rand(2, 10), n1 = MM.rand(1, d1), n2 = MM.rand(1, d2);
      const cmp = Math.sign(n1 * d2 - n2 * d1); const sym = { '-1': '<', 0: '=', 1: '>' };
      stage.append(MM.ui.task(T('Care fracție este mai mare?', 'Which fraction is larger?')), h('div', { class: 'frac-wrap' }, h('div', { style: { textAlign: 'center' } }, circle(d1, new Set(MM.range(0, n1 - 1))), fracEl(n1, d1)), h('div', { style: { textAlign: 'center' } }, circle(d2, new Set(MM.range(0, n2 - 1))), fracEl(n2, d2))),
        MM.ui.choices(['<', '=', '>'].map(v => ({ value: v, label: v })), (v, b) => { if (v === sym[cmp]) { b.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
    }
  });

  // ===== decimal board =====
  MM.material({
    id: 'decimal-board', area: 'decimals',
    icon: () => h('div', { style: { display: 'flex', gap: '3px', alignItems: 'center' } }, h('span', { class: 'dec-cube', style: { background: MM.COLORS.green } }), h('b', null, ','), ['pblue', 'ppink', 'pgreen'].map(k => h('span', { class: 'dec-cube', style: { background: MM.COLORS[k], width: '14px', height: '14px' } }))),
    title: { ro: 'Tabla zecimală', en: 'Decimal Board' }, sub: { ro: 'Zecimi, sutimi, miimi – formare și operații', en: 'Tenths, hundredths, thousandths – forming and operations' },
    aim: { ro: 'Fracțiile zecimale ca prelungire a sistemului zecimal la dreapta unității; schimbul peste virgulă.', en: 'Decimal fractions as an extension of the decimal system to the right of the unit; exchanging across the decimal point.' },
    present: { ro: ['Amintește: 10 unități fac o zece. Acum mergem în cealaltă direcție: o unitate împărțită în 10 părți dă zecimi.', 'Tabla are coloanele: unități (verde închis) | zecimi (albastru deschis), sutimi (roz), miimi (verde deschis). Virgula separă întregii de zecimale.', 'Formează un număr zecimal, de ex. 1,305: 1 unitate, 3 zecimi, 0 sutimi, 5 miimi.', 'Adună și scade: regula schimbului rămâne aceeași – 10 din orice coloană fac 1 din coloana din stânga.'], en: ['Recall: 10 units make a ten. Now we go the other way: one unit divided into 10 parts gives tenths.', 'The board has columns: units (dark green) | tenths (pale blue), hundredths (pink), thousandths (pale green). The decimal point separates wholes from decimals.', 'Make a decimal number, e.g. 1.305: 1 unit, 3 tenths, 0 hundredths, 5 thousandths.', 'Add and subtract: the exchange rule stays the same – 10 of any column make 1 of the column to the left.'] },
    modes: [{ id: 'form', label: { ro: 'Formează', en: 'Make' } }, { id: 'add', label: { ro: 'Adunare', en: 'Addition' } }, { id: 'sub', label: { ro: 'Scădere', en: 'Subtraction' } }],
    render(stage, ctx, mode) {
      const places = Math.min(3, 1 + ctx.level);
      const rndDec = () => MM.rand(1, 9) * 1000 + MM.rand(0, Math.pow(10, places) - 1) * Math.pow(10, 3 - places); // in thousandths, unit 0-9
      const show = th => MM.fmtDec(th / 1000, places);
      const toCounts = th => ({ 0: Math.floor(th / 1000), '-1': Math.floor(th / 100) % 10, '-2': Math.floor(th / 10) % 10, '-3': th % 10 });
      const thOf = b => Math.round(b.value() * 1000);
      const check = (b, want, inp) => {
        if (inp) { const v = Math.round(MM.parseNum(inp.value) * 1000); if (v !== want) { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); return ctx.fail(); } }
        else if (thOf(b) !== want || !b.ok9()) return ctx.fail(T('Pe tablă este ', 'The board shows ') + MM.fmtDec(b.value(), 3) + (b.ok9() ? '' : T(' (fă schimburile)', ' (make the exchanges)')) + '.');
        ctx.success(null, { next: ctx.rerender });
      };
      if (mode === 'form') {
        const t = rndDec(); const b = MM.pvBoard({ kind: 'decimal', cats: [0, -1, -2, -3], controls: { remove: true } });
        stage.append(MM.ui.task(T('Formează pe tablă numărul ', 'Make on the board the number ') + show(t)), b.bank(), b.el, MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => check(b, t), 'btn-check')));
        return;
      }
      let a = rndDec(), c = rndDec(); if (mode === 'sub' && c > a) [a, c] = [c, a]; if (mode === 'add' && a + c >= 10000) a = a % 5000 + 100;
      const b = MM.pvBoard({ kind: 'decimal', cats: [0, -1, -2, -3], counts: toCounts(a), controls: mode === 'add' ? { add: true, up: true } : { remove: true, down: true }, warnOver: mode === 'add' });
      if (mode === 'add') b.cats.forEach(k => {});
      const want = mode === 'add' ? a + c : a - c;
      const ans = MM.ui.answer(h('span', { class: 'problem' }, show(a) + (mode === 'add' ? ' + ' : ' − ') + show(c) + ' ='), (v, inp) => check(b, want, inp), { decimal: true });
      stage.append(MM.ui.task(mode === 'add' ? T('Adunarea zecimalelor', 'Adding decimals') : T('Scăderea zecimalelor', 'Subtracting decimals'), mode === 'add' ? T(`Pe tablă este ${show(a)}. Adaugă ${show(c)} cu „+1”, apoi fă schimburile.`, `The board shows ${show(a)}. Add ${show(c)} with “+1”, then exchange.`) : T(`Pe tablă este ${show(a)}. Ia ${show(c)}; dacă nu ajung, schimbă „1 → 10”.`, `The board shows ${show(a)}. Take away ${show(c)}; if there are not enough, exchange “1 → 10”.`)),
        h('div', { class: 'toolbar' }, h('span', { class: 'label-chip' }, (mode === 'add' ? T('De adăugat: ', 'To add: ') : T('De luat: ', 'To take: ')) + show(c))), b.el, ans.el);
    }
  });

  // decimal fractions as fractions
  MM.material({
    id: 'decimal-fractions', area: 'decimals',
    icon: '<div style="font:800 1.2rem Baloo\\ 2;color:#1f3a6b">3/10 = 0,3</div>',
    title: { ro: 'Fracții zecimale și numere zecimale', en: 'Decimal Fractions and Decimals' }, sub: { ro: '3/10 = 0,3 · 25/100 = 0,25', en: '3/10 = 0.3 · 25/100 = 0.25' },
    aim: { ro: 'Legătura dintre fracțiile cu numitor 10, 100, 1000 și scrierea zecimală.', en: 'Linking fractions with denominators 10, 100, 1000 and decimal notation.' },
    present: { ro: ['Arată cercul împărțit în 10: fiecare bucată este o zecime, 1/10.', 'Scrie 3/10 și apoi 0,3: cifra 3 stă în coloana zecimilor.', 'O sutime este 1/100: 25/100 se scrie 0,25.', 'Exersează în ambele sensuri.'], en: ['Show the circle divided into 10: each piece is a tenth, 1/10.', 'Write 3/10 and then 0.3: the digit 3 is in the tenths column.', 'A hundredth is 1/100: 25/100 is written 0.25.', 'Practise both ways.'] },
    render(stage, ctx) {
      const den = MM.pick(ctx.level ? [10, 100, 1000] : [10, 100]); const n = MM.rand(1, den - 1); const p = String(den).length - 1;
      const dec = MM.fmtDec(n / den, p);
      if (Math.random() < 0.5) {
        stage.append(MM.ui.task(h('span', null, T('Scrie ca număr zecimal: ', 'Write as a decimal: '), fracEl(n, den))), den === 10 ? h('div', { class: 'frac-wrap' }, circle(10, new Set(MM.range(0, n - 1)))) : null);
        const a = MM.ui.answer('', (v, inp) => { if (Math.abs(MM.parseNum(v) - n / den) < 1e-9) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } }, { decimal: true, placeholder: MM.lang() === 'ro' ? '0,…' : '0.…' });
        stage.appendChild(a.el);
      } else {
        const inp = MM.ui.numInput({ class: 'num-in small' });
        const check = () => { if (MM.parseNum(inp.value) === n) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } };
        inp.addEventListener('keydown', e => e.key === 'Enter' && check());
        stage.append(MM.ui.task(h('span', null, dec + ' = ', h('span', { class: 'fraction' }, h('span', null, inp), h('span', null, String(den))))), MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), check, 'btn-check')));
      }
    }
  });
})();
