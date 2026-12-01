/* Decimal system: place value board component + golden beads materials */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  const decColors = { 0: MM.COLORS.green, '-1': MM.COLORS.pblue, '-2': MM.COLORS.ppink, '-3': MM.COLORS.pgreen };
  MM.decName = c => (c >= 0 ? MM.catName(c) : MM.T(['', 'zecimi', 'sutimi', 'miimi'][-c], ['', 'tenths', 'hundredths', 'thousandths'][-c]));
  function piece(kind, c, small) {
    if (kind === 'golden') return MM.beads.golden(c, c === 0 ? { d: small ? 11 : 14 } : c === 1 ? { d: small ? 6 : 8 } : c === 2 ? { d: small ? 3.4 : 4.6 } : { size: small ? 30 : 42 });
    if (kind === 'stamp') return MM.beads.stamp(c);
    if (kind === 'decimal') return h('span', { class: 'dec-cube', style: { background: decColors[c] } });
    if (kind === 'card') return MM.beads.card(Math.pow(10, c), c);
  }
  MM.piece = piece;
  const pow = c => Math.pow(10, c);

  // Place value board. opts: {kind, cats (high->low), counts, controls:{add,remove,up,down}, onChange, title(c)}
  MM.pvBoard = function (opts) {
    const cats = opts.cats || [3, 2, 1, 0];
    const counts = {}; cats.forEach(c => (counts[c] = (opts.counts && opts.counts[c]) || 0));
    const ctl = opts.controls || {};
    const el = h('div', { class: 'pv-board', style: { gridTemplateColumns: `repeat(${cats.length}, minmax(0,1fr))` } });
    const api = { el, counts, cats };
    function col(c) {
      const color = opts.kind === 'decimal' ? (c === 0 ? MM.COLORS.green : MM.shade(decColors[c], -0.35)) : MM.catColor(c);
      const pieces = h('div', { class: 'pieces' });
      const n = counts[c];
      for (let i = 0; i < n; i++) { const p = piece(opts.kind, c, n > 9); if (ctl.remove) { p.style.cursor = 'pointer'; p.title = T('Atinge ca să iei', 'Tap to take away'); p.addEventListener('click', e => { e.stopPropagation(); api.add(c, -1); MM.sfx.tap(); }); } pieces.appendChild(p); }
      const ctrl = h('div', { class: 'ctrl' },
        ctl.add ? h('button', { type: 'button', onclick: () => { api.add(c, 1); MM.sfx.bead(); } }, '+1') : null,
        ctl.remove ? h('button', { type: 'button', onclick: () => { if (counts[c] > 0) { api.add(c, -1); MM.sfx.tap(); } } }, '−1') : null,
        ctl.up && cats.includes(c + 1) ? h('button', { type: 'button', title: T('Schimbă 10 pe 1 din categoria următoare', 'Exchange 10 for 1 of the next category'), onclick: () => api.exchangeUp(c) }, '10 → 1 ⬅') : null,
        ctl.down && cats.includes(c - 1) ? h('button', { type: 'button', title: T('Schimbă 1 pe 10 din categoria mai mică', 'Exchange 1 for 10 of the smaller category'), onclick: () => api.exchangeDown(c) }, '1 → 10 ➡') : null);
      return h('div', { class: 'pv-col' + (n > 9 && opts.warnOver !== false ? ' over' : ''), dataset: { cat: c }, style: { borderColor: color + '66' } }, h('h4', { style: { color } }, opts.title ? opts.title(c) : MM.decName(c)), h('div', { class: 'count' }, String(n)), pieces, ctrl);
    }
    api.render = () => { el.innerHTML = ''; cats.forEach(c => el.appendChild(col(c))); };
    api.add = (c, d) => { counts[c] = Math.max(0, counts[c] + d); api.render(); opts.onChange && opts.onChange(api); };
    api.set = o => { cats.forEach(c => (counts[c] = o[c] || 0)); api.render(); opts.onChange && opts.onChange(api); };
    api.value = () => { let s = 0; cats.forEach(c => (s += counts[c] * pow(c + 3))); return s / 1000; };
    api.ok9 = () => cats.every(c => counts[c] <= 9);
    api.exchangeUp = c => { if (counts[c] < 10) { MM.sfx.bad(); MM.toast(T('Ai nevoie de 10 ca să schimbi.', 'You need 10 to exchange.'), 'bad'); return false; } counts[c] -= 10; counts[c + 1]++; MM.sfx.star(); api.render(); const up = el.querySelector(`[data-cat="${c + 1}"]`); if (up) up.classList.add('ex-flash'); opts.onChange && opts.onChange(api); return true; };
    api.exchangeDown = c => { if (counts[c] < 1) { MM.sfx.bad(); MM.toast(T('Nu ai nimic de schimbat aici.', 'Nothing to exchange here.'), 'bad'); return false; } counts[c]--; counts[c - 1] += 10; MM.sfx.star(); api.render(); const dn = el.querySelector(`[data-cat="${c - 1}"]`); if (dn) dn.classList.add('ex-flash'); opts.onChange && opts.onChange(api); return true; };
    // bank with draggable pieces that drop into the matching column
    api.bank = function () {
      const b = h('div', { class: 'bank wood' });
      cats.forEach(c => {
        const item = h('div', { class: 'bank-item' }, piece(opts.kind, c), h('small', null, opts.kind === 'decimal' ? MM.fmtDec(pow(c), Math.max(0, -c)) : MM.fmt(pow(c))));
        MM.drag(item, {
          dropSelector: '.pv-col',
          onDrop: z => { if (+z.dataset.cat !== c) { MM.sfx.bad(); MM.toast(T('Acesta e locul pentru ', 'This is the place for ') + MM.decName(+z.dataset.cat) + '.', 'bad'); return; } api.add(c, 1); MM.sfx.bead(); },
          onTap: () => { api.add(c, 1); MM.sfx.bead(); }
        });
        b.appendChild(item);
      });
      return h('div', null, h('div', { class: 'hint' }, T('Banca: trage o piesă pe tavă (sau atinge-o)', 'The bank: drag a piece onto the tray (or tap it)')), b);
    };
    api.render();
    return api;
  };

  const numByLevel = (lvl, minCats) => { const cats = Math.max(minCats || 1, Math.min(4, lvl + 1)); return MM.digits(MM.rand(Math.pow(10, cats - 1), Math.pow(10, cats) - 1)); };
  MM.numByLevel = numByLevel;
  const digitsToCounts = ds => { const o = {}; ds.forEach((d, i) => (o[i] = d)); return o; };

  // ===== Golden beads: introduction =====
  MM.material({
    id: 'golden-intro', area: 'decimal',
    icon: () => h('div', { style: { display: 'flex', gap: '3px', alignItems: 'flex-end' } }, MM.beads.unit({ d: 9 }), MM.beads.ten({ d: 5 }), MM.beads.hundred({ d: 2.6 }), MM.beads.thousand({ size: 24 })),
    title: { ro: 'Mărgelele aurii', en: 'Golden Beads' }, sub: { ro: 'Unitate, zece, sută, mie – cantitățile sistemului zecimal', en: 'Unit, ten, hundred, thousand – the quantities of the decimal system' },
    aim: { ro: 'Cunoașterea categoriilor sistemului zecimal prin cantități: 1 mărgea, bara de 10, pătratul de 100, cubul de 1000.', en: 'Knowing the decimal categories as quantities: 1 bead, the ten bar, the hundred square, the thousand cube.' },
    present: { ro: ['Arată o mărgea: „Aceasta este o unitate”.', 'Numără zece unități pe bara de zece: „Aceasta este o zece”.', 'Numără zece bare pe pătrat: „Aceasta este o sută”. Pune zece pătrate unul peste altul: „Aceasta este o mie”.', 'Lecția în trei timpi, apoi jocul „Adu-mi”: copilul aduce de la bancă cantitatea cerută pe o tavă.'], en: ['Show one bead: “This is a unit”.', 'Count ten units on the ten bar: “This is a ten”.', 'Count ten bars on the square: “This is a hundred”. Stack ten squares: “This is a thousand”.', 'Three-period lesson, then the “Bring me” game: the child brings the requested quantity from the bank on a tray.'] },
    modes: [{ id: 'name', label: { ro: 'Ce este?', en: 'What is it?' } }, { id: 'bring', label: { ro: 'Adu-mi de la bancă', en: 'Bring me from the bank' } }, { id: 'read', label: { ro: 'Câte sunt?', en: 'How many?' } }],
    render(stage, ctx, mode) {
      if (mode === 'name') {
        const c = MM.rand(0, 3);
        stage.append(MM.ui.task(T('Ce este aceasta?', 'What is this?')), h('div', { class: 'gb-zone mat-rug' }, MM.beads.golden(c, [{ d: 34 }, { d: 22 }, { d: 11 }, { size: 120 }][c])),
          MM.ui.choices([0, 1, 2, 3].map(v => ({ value: v, label: MM.T(['o unitate', 'o zece', 'o sută', 'o mie'][v], ['a unit', 'a ten', 'a hundred', 'a thousand'][v]) })), (v, b) => { if (v === c) { b.classList.add('ok'); MM.say(b.textContent); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
        return;
      }
      if (mode === 'read') {
        const ds = numByLevel(ctx.level, 2), n = +ds.slice().reverse().join('');
        const b = MM.pvBoard({ kind: 'golden', cats: [3, 2, 1, 0], counts: digitsToCounts(ds) });
        stage.append(MM.ui.task(T('Ce cantitate este pe tavă?', 'What quantity is on the tray?'), T('Numără mai întâi miile, apoi sutele, zecile și unitățile', 'Count the thousands first, then hundreds, tens and units')), b.el);
        const a = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === n) { inp.classList.add('ok'); MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
        stage.appendChild(a.el); return;
      }
      const ds = numByLevel(ctx.level + 1, 2), n = +ds.slice().reverse().join('');
      const b = MM.pvBoard({ kind: 'golden', cats: [3, 2, 1, 0], controls: { remove: true } });
      stage.append(MM.ui.task(T('Adu-mi ', 'Bring me ') + MM.fmt(n), MM.words(n)), b.bank(), h('div', { class: 'hint' }, T('Tava ta', 'Your tray')), b.el,
        MM.ui.toolbar(MM.btn('🔈', () => MM.say(T('Adu-mi ', 'Bring me ') + MM.words(n))), MM.btn(T('Verifică ✓', 'Check ✓'), () => {
          const ok = [0, 1, 2, 3].every(c => b.counts[c] === (ds[c] || 0));
          if (ok) { MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else ctx.fail(b.value() === n ? T('Cantitatea e corectă, dar folosește cel mult 9 din fiecare categorie.', 'The amount is right, but use at most 9 of each category.') : T('Pe tavă ai ', 'Your tray has ') + MM.fmt(b.value()) + '.');
        }, 'btn-check')));
      MM.say(T('Adu-mi ', 'Bring me ') + MM.words(n));
    }
  });

  // ===== Large number cards =====
  MM.material({
    id: 'number-cards', area: 'decimal',
    icon: () => h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', transform: 'scale(.7)' } }, MM.beads.card(1000, 3), MM.beads.card(200, 2), MM.beads.card(30, 1), MM.beads.card(4, 0)),
    title: { ro: 'Cartonașele cu numere', en: 'Large Number Cards' }, sub: { ro: '1–9000 și suprapunerea cartonașelor', en: '1–9000 and superimposing the cards' },
    aim: { ro: 'Simbolurile categoriilor: unitățile verde, zecile albastru, sutele roșu, miile verde; formarea numerelor prin suprapunere.', en: 'The symbols of the categories: units green, tens blue, hundreds red, thousands green; forming numbers by superimposing.' },
    present: { ro: ['Arată cartonașele 1, 10, 100, 1000: „unu are o cifră, zece are un zero, o sută două zerouri, o mie trei zerouri”.', 'Lecția în trei timpi cu cartonașele.', 'Formează un număr: alege 2000, 300, 40 și 5.', 'Suprapune cartonașele aliniate la dreapta: apare 2345. Citește: „două mii trei sute patruzeci și cinci”.'], en: ['Show the cards 1, 10, 100, 1000: “one has one digit, ten has one zero, a hundred two zeros, a thousand three zeros”.', 'Three-period lesson with the cards.', 'Make a number: choose 2000, 300, 40 and 5.', 'Superimpose the cards, aligned to the right: 2345 appears. Read: “two thousand three hundred forty-five”.'] },
    modes: [{ id: 'words', label: { ro: 'Din cuvinte', en: 'From words' } }, { id: 'beads', label: { ro: 'Din mărgele', en: 'From beads' } }],
    render(stage, ctx, mode) {
      const ds = numByLevel(ctx.level, 2), n = +ds.slice().reverse().join('');
      const sel = { 0: 0, 1: 0, 2: 0, 3: 0 };
      const stack = h('div', { class: 'cards-stack' });
      const cols = h('div', { class: 'cat-cols' });
      function draw() {
        stack.innerHTML = '';
        const len = [3, 2, 1, 0].find(c => sel[c]) ; const L = len == null ? 0 : len + 1;
        for (let c = L - 1; c >= 0; c--) stack.appendChild(h('span', { class: 'c', style: { color: MM.catColor(c) } }, String(sel[c])));
        if (!L) stack.appendChild(h('span', { style: { color: '#ccc' } }, '0'));
        cols.innerHTML = '';
        [3, 2, 1, 0].forEach(c => cols.appendChild(h('div', { class: 'cat-col' }, h('h4', { style: { color: MM.catColor(c) } }, MM.decName(c)), MM.range(1, 9).map(d => { const card = MM.beads.card(d * pow(c), c); if (sel[c] === d) card.style.background = '#ffe082'; card.addEventListener('click', () => { sel[c] = sel[c] === d ? 0 : d; MM.sfx.tap(); draw(); }); return card; }))));
      }
      draw();
      const q = mode === 'beads' ? MM.pvBoard({ kind: 'golden', counts: digitsToCounts(ds) }).el : h('div', { class: 'task-main', style: { textAlign: 'center' } }, '„' + MM.words(n) + '”');
      stage.append(MM.ui.task(mode === 'beads' ? T('Formează cu cartonașele numărul acestei cantități', 'Make the number of this quantity with the cards') : T('Formează numărul cu cartonașele', 'Make the number with the cards'), T('Alege un cartonaș din fiecare categorie de care ai nevoie; ele se suprapun', 'Choose one card from each category you need; they superimpose')), q, h('div', { class: 'toolbar' }, stack), cols,
        MM.ui.toolbar(mode === 'words' ? MM.btn('🔈', () => MM.say(MM.words(n))) : null, MM.btn(T('Verifică ✓', 'Check ✓'), () => { const v = sel[3] * 1000 + sel[2] * 100 + sel[1] * 10 + sel[0]; if (v === n) { MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else ctx.fail(T('Ai format ', 'You made ') + MM.fmt(v) + '.'); }, 'btn-check')));
      if (mode === 'words') MM.say(MM.words(n));
    }
  });

  // ===== Exchange game =====
  MM.material({
    id: 'golden-exchange', area: 'decimal',
    icon: () => h('div', { style: { display: 'flex', gap: '2px', alignItems: 'center', fontSize: '1.4rem' } }, MM.beads.ten({ d: 6 }), '⇄', h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,10px)', gap: '1px' } }, MM.range(1, 10).map(() => MM.beads.unit({ d: 9 })))),
    title: { ro: 'Jocul schimbului', en: 'The Exchange Game' }, sub: { ro: '10 unități = 1 zece, 10 zeci = 1 sută...', en: '10 units = 1 ten, 10 tens = 1 hundred...' },
    aim: { ro: 'Înțelegerea faptului că 10 dintr-o categorie formează 1 din categoria următoare.', en: 'Understanding that 10 of one category make 1 of the next.' },
    present: { ro: ['Pune pe tavă o grămadă de mărgele, de exemplu 14 unități și 12 zeci.', 'Numără unitățile: la 10 te oprești și mergi la bancă să le schimbi pe o bară de zece.', 'Fă la fel cu zecile (10 zeci → 1 sută) și cu sutele (10 sute → 1 mie).', 'Când nu mai ai 10 în nicio categorie, citește numărul.'], en: ['Put a pile of beads on the tray, e.g. 14 units and 12 tens.', 'Count the units: at 10, stop and go to the bank to exchange them for a ten bar.', 'Do the same with tens (10 tens → 1 hundred) and hundreds (10 hundreds → 1 thousand).', 'When no category has 10 any more, read the number.'] },
    render(stage, ctx) {
      const c0 = MM.rand(10, 19), c1 = MM.rand(ctx.level ? 8 : 0, ctx.level ? 18 : 9), c2 = ctx.level >= 2 ? MM.rand(5, 15) : MM.rand(0, 3), c3 = ctx.level >= 2 ? MM.rand(0, 4) : 0;
      const n = c0 + c1 * 10 + c2 * 100 + c3 * 1000;
      const b = MM.pvBoard({ kind: 'golden', counts: { 0: c0, 1: c1, 2: c2, 3: c3 }, controls: { up: true } });
      stage.append(MM.ui.task(T('Fă schimburile până nu mai ai 10 în nicio categorie', 'Exchange until no category has 10'), T('Apasă „10 → 1” când ai cel puțin 10 piese. Apoi scrie numărul.', 'Press “10 → 1” when you have at least 10 pieces. Then write the number.')), b.el);
      const a = MM.ui.answer(T('Numărul: ', 'Number: '), (v, inp) => {
        if (!b.ok9()) return ctx.fail(T('Mai ai de făcut schimburi!', 'You still have exchanges to make!'));
        if (MM.parseNum(v) === n) { inp.classList.add('ok'); MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); }
      });
      stage.appendChild(a.el);
    }
  });

  // ===== Golden beads: formation to 9999 with drag (number cards + beads) =====
  MM.material({
    id: 'golden-cards-beads', area: 'decimal',
    icon: () => h('div', { style: { display: 'flex', gap: '3px', alignItems: 'center' } }, MM.beads.card(300, 2), MM.beads.hundred({ d: 2.6 })),
    title: { ro: 'Asocierea cantitate – simbol', en: 'Quantity and Symbol' }, sub: { ro: 'Cartonașe și mărgele împreună, până la 9999', en: 'Cards and beads together, up to 9999' },
    aim: { ro: 'Legătura dintre cantitate (mărgele) și simbol (cartonașe) pentru numere de patru cifre.', en: 'Linking quantity (beads) and symbol (cards) for four-digit numbers.' },
    present: { ro: ['Copilul primește un număr compus din cartonașe (ex. 3.506).', 'Desface cartonașele și aduce de la bancă cantitatea pentru fiecare.', 'Observă: zero înseamnă că în acea categorie nu aducem nimic.', 'Pune cartonașele deasupra cantităților și citește numărul.'], en: ['The child receives a number made of cards (e.g. 3,506).', 'They separate the cards and bring the quantity for each from the bank.', 'Notice: zero means we bring nothing for that category.', 'Place the cards above the quantities and read the number.'] },
    render(stage, ctx) {
      let ds = numByLevel(Math.max(2, ctx.level + 1), 3); if (Math.random() < 0.5) ds[MM.rand(0, ds.length - 2)] = 0; const n = +ds.slice().reverse().join('');
      const b = MM.pvBoard({ kind: 'golden', controls: { remove: true } });
      const cards = h('div', { class: 'toolbar' }, ds.map((d, c) => d ? MM.beads.card(d * pow(c), c) : null).reverse());
      stage.append(MM.ui.task(h('span', null, T('Adu cantitatea pentru ', 'Bring the quantity for '), h('span', { style: { color: '#c62828' } }, MM.fmt(n))), MM.words(n)), cards, b.bank(), b.el,
        MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { if ([0, 1, 2, 3].every(c => b.counts[c] === (ds[c] || 0))) { MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else ctx.fail(T('Pe tavă ai ', 'Your tray has ') + MM.fmt(b.value()) + '.'); }, 'btn-check')));
    }
  });
})();
