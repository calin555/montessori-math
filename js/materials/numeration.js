/* Sensorial preparation + Numeration */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;

  // ---------- generic "build the stair in order" game ----------
  function orderGame(stage, ctx, o) {
    // o: { items:[values], makeEl(v, size), order:'asc'|'desc', container cls, placedCls, msgTask }
    const order = o.order === 'desc' ? o.items.slice().sort((a, b) => b - a) : o.items.slice().sort((a, b) => a - b);
    let k = 0;
    const built = h('div', { class: o.builtCls || 'stair' });
    const pool = h('div', { class: 'tray mat-rug' });
    stage.append(MM.ui.task(o.task, o.sub), h('div', { class: 'two-col' }, h('div', null, h('div', { class: 'hint' }, o.poolLbl || T('Pe covor (amestecate)', 'On the rug (mixed)')), pool), h('div', { class: 'build-area mat-rug', style: { padding: '12px', minHeight: '200px' } }, h('div', { class: 'hint' }, o.builtLbl || T('Construiește aici', 'Build here')), built)));
    function place(v, el) {
      if (v !== order[k]) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); ctx.fail(o.wrongMsg ? o.wrongMsg(order[k]) : null); return; }
      MM.sfx.drop(); k++; el.remove();
      const p = o.makeEl(v); p.classList.add('placed', 'wobble'); built.appendChild(p);
      o.onPlace && o.onPlace(v, p);
      if (k === order.length) ctx.success(o.winMsg, { next: () => ctx.rerender(), delay: 2200 });
    }
    MM.shuffle(o.items).forEach(v => {
      const el = o.makeEl(v);
      MM.drag(el, { dropSelector: '.build-area', onDrop: () => place(v, el), onTap: () => place(v, el) });
      pool.appendChild(el);
    });
  }

  function rodEl(n, seg, colored) {
    return h('div', { class: 'rod', style: { '--seg': seg + 'px' }, title: String(n) }, MM.range(1, n).map(i => h('span', { class: colored ? (i % 2 ? 'r' : 'b') : 'rr' })));
  }
  function segSize(stage, frac) { const w = Math.max(280, stage.clientWidth || 600); return Math.max(12, Math.min(34, Math.floor((w * (frac || 0.45)) / 10.5))); }

  // ===== Red rods =====
  MM.material({
    id: 'red-rods', area: 'sensorial',
    icon: () => { const d = h('div', { class: 'stair', style: { transform: 'scale(.55)' } }); [3, 5, 7].forEach(n => d.appendChild(rodEl(n, 10, false))); return d; },
    title: { ro: 'Tijele roșii', en: 'Red Rods' }, sub: { ro: 'Lungime: de la cea mai lungă la cea mai scurtă', en: 'Length: from longest to shortest' },
    aim: { ro: 'Discriminarea vizuală a lungimii; pregătirea indirectă pentru tijele numerice.', en: 'Visual discrimination of length; indirect preparation for the number rods.' },
    present: { ro: ['Adu tijele pe covor, una câte una, ținându-le de capete.', 'Caută cu privirea cea mai lungă tijă și așaz-o prima, sus.', 'Alege mereu cea mai lungă tijă rămasă și așaz-o sub precedentă, aliniată la stânga.', 'Când termini, ai construit o „scară”. Plimbă mâna pe trepte: fiecare treaptă e la fel de mare.'], en: ['Bring the rods to the rug one at a time, holding them at both ends.', 'Look for the longest rod and place it first, at the top.', 'Always choose the longest remaining rod and place it below the previous one, aligned to the left.', 'When you finish you have built a “stair”. Run your hand along the steps: each step is the same size.'] },
    render(stage, ctx) {
      const seg = segSize(stage);
      orderGame(stage, ctx, { items: MM.range(1, 10), order: 'desc', makeEl: n => rodEl(n, seg, false), task: T('Construiește scara: de la cea mai lungă tijă la cea mai scurtă', 'Build the stair: from the longest rod to the shortest'), sub: T('Atinge sau trage tijele, pe rând.', 'Tap or drag the rods one by one.'), wrongMsg: () => T('Caută cea mai lungă tijă rămasă.', 'Look for the longest rod left.'), winMsg: T('Ce scară frumoasă!', 'What a beautiful stair!') });
    }
  });

  // ===== Pink tower =====
  MM.material({
    id: 'pink-tower', area: 'sensorial',
    icon: () => { const d = h('div', { class: 'tower' }); [16, 24, 32, 40].forEach(s => d.appendChild(h('div', { class: 'pcube', style: { width: s + 'px', height: s / 2 + 4 + 'px' } }))); return d; },
    title: { ro: 'Turnul roz', en: 'Pink Tower' }, sub: { ro: '10 cuburi de la 1 cm la 10 cm', en: '10 cubes from 1 cm to 10 cm' },
    aim: { ro: 'Discriminarea mărimii în trei dimensiuni; cubul cel mai mic este 1 cm³, cel mai mare 1000 cm³.', en: 'Discrimination of size in three dimensions; the smallest cube is 1 cm³, the largest 1000 cm³.' },
    present: { ro: ['Adu cuburile pe covor, de la cel mai mare la cel mai mic.', 'Pune jos cel mai mare cub.', 'Alege mereu cel mai mare cub rămas și așază-l exact în mijlocul celui de dedesubt.', 'Cel mai mic cub stă în vârf. Privește turnul din toate părțile!'], en: ['Bring the cubes to the rug, from largest to smallest.', 'Put down the largest cube.', 'Always choose the largest remaining cube and place it in the centre of the one below.', 'The smallest cube sits on top. Look at the tower from every side!'] },
    render(stage, ctx) {
      const unit = Math.max(10, Math.min(22, Math.floor(((stage.clientWidth || 600) * 0.4) / 10)));
      const mk = n => h('div', { class: 'pcube', style: { width: n * unit + 'px', height: n * unit * 0.5 + 6 + 'px', margin: '2px' }, title: n + ' cm' });
      orderGame(stage, ctx, { items: MM.range(1, 10), order: 'desc', makeEl: mk, builtCls: 'tower', task: T('Construiește turnul roz: începe cu cel mai mare cub', 'Build the pink tower: start with the largest cube'), sub: T('Cuburile se pun unul peste altul (aici, de sus în jos le vezi de la mare la mic).', 'Cubes go one on top of another (here shown from large to small).'), wrongMsg: () => T('Caută cel mai mare cub rămas.', 'Look for the largest cube left.'), winMsg: T('Turnul e gata!', 'The tower is done!') });
      // display tower upright: reverse visual order
      stage.querySelector('.tower').style.flexDirection = 'column-reverse';
    }
  });

  // ===== Number rods =====
  MM.material({
    id: 'number-rods', area: 'numeration',
    icon: () => { const d = h('div', { class: 'stair', style: { transform: 'scale(.6)' } }); [1, 2, 3, 4].forEach(n => d.appendChild(rodEl(n, 14, true))); return d; },
    title: { ro: 'Tijele numerice', en: 'Number Rods' }, sub: { ro: 'Cantitățile 1–10 ca lungimi roșu-albastru', en: 'Quantities 1–10 as red-blue lengths' },
    aim: { ro: 'Cantitatea ca un întreg: fiecare tijă e un număr; asocierea cantității cu numele.', en: 'Quantity as a whole: each rod is one number; associating quantity and name.' },
    present: { ro: ['Construiește scara tijelor, de la cea mai lungă la cea mai scurtă.', 'Ia tija de 1: „Acesta este unu”. Ia tija de 2 și numără segmentele: „unu, doi – acesta este doi”.', 'Lecția în trei timpi: „Acesta este...”, „Arată-mi...”, „Ce este acesta?”.', 'Apoi numără și celelalte tije, atingând fiecare segment.'], en: ['Build the stair of rods, from longest to shortest.', 'Take rod 1: “This is one”. Take rod 2 and count the sections: “one, two – this is two”.', 'Three-period lesson: “This is...”, “Show me...”, “What is this?”.', 'Then count the other rods, touching each section.'] },
    modes: [{ id: 'find', label: { ro: 'Arată-mi tija', en: 'Show me the rod' } }, { id: 'stair', label: { ro: 'Construiește scara', en: 'Build the stair' } }, { id: 'count', label: { ro: 'Câte segmente?', en: 'How many sections?' } }],
    render(stage, ctx, mode) {
      const seg = segSize(stage, 0.8);
      if (mode === 'stair') return orderGame(stage, ctx, { items: MM.range(1, 10), order: 'desc', makeEl: n => rodEl(n, Math.min(seg, segSize(stage)), true), task: T('Construiește scara tijelor numerice', 'Build the number rod stair'), sub: T('De la 10 la 1', 'From 10 to 1'), wrongMsg: () => T('Caută cea mai lungă tijă rămasă.', 'Look for the longest rod left.') });
      if (mode === 'count') {
        const n = MM.rand(1, 10), rod = rodEl(n, seg, true);
        stage.append(MM.ui.task(T('Câte segmente are tija?', 'How many sections does this rod have?'), T('Atinge segmentele ca să le numeri', 'Tap the sections to count them')), h('div', { style: { display: 'flex', justifyContent: 'center', padding: '20px 0' } }, rod));
        let c = 0; rod.querySelectorAll('span').forEach(s => s.addEventListener('click', () => { if (s.dataset.c) return; s.dataset.c = ++c; s.style.outline = '3px solid #ffd166'; MM.sfx.tap(); MM.say(MM.words(c)); }));
        stage.appendChild(MM.ui.choices(MM.range(1, 10).map(v => ({ value: v, label: String(v) })), (v, b) => { if (v === n) { b.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
        return;
      }
      const n = MM.rand(1, 10);
      stage.append(MM.ui.task(T('Arată-mi tija ', 'Show me rod ') + MM.words(n) + ' (' + n + ')', T('Atinge tija potrivită', 'Tap the right rod')));
      MM.say(T('Arată-mi ', 'Show me ') + MM.words(n));
      const box = h('div', { class: 'rods mat-rug' });
      MM.shuffle(MM.range(1, 10)).forEach(v => { const r = rodEl(v, seg, true); r.addEventListener('click', () => { if (v === n) { r.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { r.classList.add('shake'); setTimeout(() => r.classList.remove('shake'), 400); ctx.fail(T('Aceasta este tija ', 'This is rod ') + v + '.'); } }); box.appendChild(r); });
      stage.appendChild(box);
    }
  });

  // ===== Sandpaper numerals =====
  MM.material({
    id: 'sandpaper-numerals', area: 'numeration',
    icon: () => h('div', { class: 'sandcard', style: { width: '54px', height: '68px', boxShadow: 'none' } }, h('span', { style: { fontSize: '2.6rem' } }, '3')),
    title: { ro: 'Cifrele de șmirghel', en: 'Sandpaper Numerals' }, sub: { ro: 'Recunoaște și trasează cifrele 0–9', en: 'Recognise and trace the numerals 0–9' },
    aim: { ro: 'Asocierea simbolului cu numele; memoria musculară pentru scrierea cifrelor.', en: 'Associating symbol and name; muscle memory for writing numerals.' },
    present: { ro: ['Sensibilizează-ți degetele (arătător și mijlociu).', 'Trasează cifra pe șmirghel în sensul scrisului și spune numele ei: „șapte”.', 'Lecția în trei timpi: „Acesta este...”, „Arată-mi...”, „Ce este acesta?”.', 'Exersează apoi scrierea cifrei în nisip sau pe tablă.'], en: ['Sensitise your fingers (index and middle).', 'Trace the numeral on the sandpaper in the writing direction and say its name: “seven”.', 'Three-period lesson: “This is...”, “Show me...”, “What is this?”.', 'Then practise writing the numeral in sand or on a board.'] },
    modes: [{ id: 'show', label: { ro: 'Arată-mi cifra', en: 'Show me' } }, { id: 'trace', label: { ro: 'Trasează', en: 'Trace' } }, { id: 'name', label: { ro: 'Ce cifră este?', en: 'What is this?' } }],
    render(stage, ctx, mode) {
      const card = d => { const c = h('div', { class: 'sandcard' }, h('span', null, String(d))); return c; };
      if (mode === 'trace') {
        let d = ctx.traceDigit != null ? ctx.traceDigit : MM.rand(0, 9);
        const wrap = h('div', { class: 'trace-wrap' }); const cv = h('canvas', { width: 320, height: 400 }); wrap.appendChild(cv);
        const sel = h('div', { class: 'unit-cards' }, MM.range(0, 9).map(v => h('button', { class: 'ucard' + (v === d ? ' sel' : ''), type: 'button', onclick: () => { ctx.traceDigit = v; ctx.rerender(); } }, String(v))));
        stage.append(MM.ui.task(T('Trasează cifra ', 'Trace the numeral ') + d + ' – ' + MM.words(d), T('Urmează forma cu degetul (sau cu mouse-ul)', 'Follow the shape with your finger (or mouse)')), sel, wrap);
        const g = cv.getContext('2d');
        const mask = document.createElement('canvas'); mask.width = 320; mask.height = 400; const mg = mask.getContext('2d');
        const drawBase = () => { g.clearRect(0, 0, 320, 400); g.font = "800 330px 'Baloo 2', Nunito, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8dcc0'; g.fillText(String(d), 160, 225); mg.clearRect(0, 0, 320, 400); mg.font = g.font; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#000'; mg.fillText(String(d), 160, 225); };
        const strokes = document.createElement('canvas'); strokes.width = 320; strokes.height = 400; const sg = strokes.getContext('2d');
        (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(drawBase);
        drawBase();
        let drawing = false, last = null, done = false;
        const pos = e => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.height) * 400 }; };
        cv.addEventListener('pointerdown', e => { e.preventDefault(); drawing = true; last = pos(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', e => {
          if (!drawing) return; const p = pos(e);
          [g, sg].forEach(c => { c.strokeStyle = c === g ? '#ffd166' : '#000'; c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(p.x, p.y); c.stroke(); });
          last = p;
        });
        const end = () => {
          if (!drawing) return; drawing = false; if (done) return;
          const a = mg.getImageData(0, 0, 320, 400).data, b = sg.getImageData(0, 0, 320, 400).data; let tot = 0, hit = 0, out = 0;
          for (let i = 3; i < a.length; i += 16) { if (a[i] > 100) { tot++; if (b[i] > 100) hit++; } else if (b[i] > 100) out++; }
          const cov = tot ? hit / tot : 0;
          if (cov > 0.62 && out < tot * 1.6) { done = true; MM.say(MM.words(d)); ctx.success(T('Ai scris ', 'You wrote ') + MM.words(d) + '!', { next: () => { ctx.traceDigit = (d + 1) % 10; ctx.rerender(); }, delay: 1800 }); }
        };
        cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
        stage.appendChild(MM.ui.toolbar(MM.btn('🔈 ' + T('Ascultă', 'Listen'), () => MM.say(MM.words(d))), MM.btn('↺ ' + T('Șterge', 'Clear'), () => { sg.clearRect(0, 0, 320, 400); drawBase(); done = false; })));
        return;
      }
      const max = ctx.level === 0 ? 5 : 9;
      const n = MM.rand(0, max);
      if (mode === 'name') {
        stage.append(MM.ui.task(T('Ce cifră este aceasta?', 'What numeral is this?')), h('div', { style: { display: 'flex', justifyContent: 'center' } }, card(n)));
        const opts = MM.shuffle([n, ...MM.shuffle(MM.range(0, 9).filter(x => x !== n)).slice(0, 3)]);
        stage.appendChild(MM.ui.choices(opts.map(v => ({ value: v, label: MM.words(v) })), (v, b) => { if (v === n) { b.classList.add('ok'); MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
        return;
      }
      stage.append(MM.ui.task(T('Arată-mi cifra „', 'Show me “') + MM.words(n) + '”', MM.btn('🔈 ' + T('Ascultă din nou', 'Listen again'), () => MM.say(MM.words(n)), 'small')));
      MM.say(MM.words(n));
      const row = h('div', { class: 'tray' });
      MM.shuffle([n, ...MM.shuffle(MM.range(0, max).filter(x => x !== n)).slice(0, ctx.level === 0 ? 2 : 4)]).forEach(v => { const c = card(v); c.addEventListener('click', () => { if (v === n) { c.classList.add('wobble'); ctx.success(null, { next: ctx.rerender }); } else { c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 400); ctx.fail(T('Aceasta este ', 'This is ') + MM.words(v) + '.'); } }); row.appendChild(c); });
      stage.appendChild(row);
    }
  });

  // ===== Spindle boxes =====
  MM.material({
    id: 'spindle-boxes', area: 'numeration',
    icon: () => h('div', { style: { display: 'flex', gap: '3px' } }, [1, 2, 3].map(() => h('div', { class: 'spindle', style: { height: '46px' } }))),
    title: { ro: 'Cutiile cu fuse', en: 'Spindle Boxes' }, sub: { ro: 'Cantități separate 0–9 și conceptul de zero', en: 'Loose quantities 0–9 and the concept of zero' },
    aim: { ro: 'Cantitatea formată din obiecte separate; zero înseamnă „nimic”. Controlul erorii: sunt exact 45 de fuse.', en: 'Quantity made of separate objects; zero means “nothing”. Control of error: there are exactly 45 spindles.' },
    present: { ro: ['Citește cifra de pe fiecare compartiment.', 'Numără fusele în mână, unul câte unul, până la numărul cerut.', 'Pune-le în compartiment (în realitate le legi cu o panglică).', 'La zero nu pui nimic: zero înseamnă nimic.', 'La final nu trebuie să rămână niciun fus în coș.'], en: ['Read the numeral on each compartment.', 'Count the spindles into your hand one by one up to the number.', 'Put them in the compartment (in reality you tie them with a ribbon).', 'At zero you put nothing: zero means nothing.', 'At the end no spindle should be left in the basket.'] },
    render(stage, ctx) {
      const counts = MM.range(0, 9).map(() => 0); let basket = 45;
      const order = ctx.level >= 1 ? MM.shuffle(MM.range(0, 9)) : MM.range(0, 9);
      const boxes = h('div', { class: 'spindle-boxes' }); const bask = h('div', { class: 'basket' }); const bcount = h('span', { class: 'label-chip' });
      function draw() {
        boxes.innerHTML = ''; bask.innerHTML = '';
        order.forEach(d => {
          const b = h('div', { class: 'sbox', dataset: { d } }, h('span', { class: 'lbl' }, String(d)), h('div', { class: 'spins' }, MM.range(1, counts[d]).map(() => h('div', { class: 'spindle', title: T('Atinge ca să scoți', 'Tap to remove'), onclick: e => { e.stopPropagation(); counts[d]--; basket++; MM.sfx.tap(); draw(); } }))));
          b.addEventListener('click', () => add(d)); boxes.appendChild(b);
        });
        for (let i = 0; i < basket; i++) { const s = h('div', { class: 'spindle', style: { height: '50px' } }); MM.drag(s, { dropSelector: '.sbox', onDrop: z => add(+z.dataset.d), onTap: () => ctx.info(T('Trage fusul într-un compartiment (sau atinge compartimentul).', 'Drag the spindle to a compartment (or tap the compartment).')) }); bask.appendChild(s); }
        bcount.textContent = T('În coș: ', 'In basket: ') + basket;
      }
      function add(d) { if (basket <= 0) return ctx.fail(T('Coșul e gol!', 'The basket is empty!')); counts[d]++; basket--; MM.sfx.drop(); draw(); }
      draw();
      stage.append(MM.ui.task(T('Pune în fiecare compartiment atâtea fuse cât arată cifra', 'Put as many spindles in each compartment as the numeral shows'), T('Trage fusele din coș sau atinge un compartiment. Atinge un fus din cutie ca să-l scoți.', 'Drag spindles from the basket or tap a compartment. Tap a spindle in a box to take it out.')), boxes, h('div', { class: 'toolbar' }, bcount), bask,
        MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => {
          const wrong = MM.range(0, 9).filter(d => counts[d] !== d);
          boxes.querySelectorAll('.sbox').forEach(b => { b.style.boxShadow = wrong.includes(+b.dataset.d) ? 'inset 0 0 0 4px #e05555' : 'inset 0 0 0 4px #3fae55'; });
          if (!wrong.length) ctx.success(T('Toate cele 45 de fuse sunt la locul lor!', 'All 45 spindles are in place!'), { next: ctx.rerender, delay: 2200 });
          else ctx.fail(T('Mai verifică compartimentele: ', 'Check the compartments: ') + wrong.join(', '));
        }, 'btn-check'), MM.btn('↺ ' + T('De la capăt', 'Start over'), () => ctx.rerender())));
    }
  });

  // ===== Cards and counters =====
  MM.material({
    id: 'cards-counters', area: 'numeration',
    icon: () => h('div', { style: { display: 'grid', gridTemplateColumns: '18px 18px', gap: '3px' } }, [1, 2, 3, 4, 5].map(() => h('div', { class: 'counter', style: { width: '18px', height: '18px' } }))),
    title: { ro: 'Cifre și jetoane', en: 'Cards and Counters' }, sub: { ro: 'Ordinea numerelor 1–10, par și impar', en: 'Sequence 1–10, odd and even' },
    aim: { ro: 'Ordinea numerelor, cantitate separată, conceptul de număr par și impar.', en: 'Number sequence, separate quantity, the concept of odd and even.' },
    present: { ro: ['Așază cifrele de la 1 la 10 în rând.', 'Sub fiecare cifră pune atâtea jetoane roșii câte arată, două câte două, unul lângă altul.', 'Dacă rămâne un jeton singur, fără pereche, numărul este impar.', 'Trece degetul printre perechi: unde „se oprește”, numărul este impar; unde trece liber, este par.'], en: ['Lay out the numerals 1 to 10 in a row.', 'Under each numeral put that many red counters, in pairs side by side.', 'If one counter is left alone without a partner, the number is odd.', 'Run your finger between the pairs: where it “gets stuck”, the number is odd; where it passes freely, it is even.'] },
    modes: [{ id: 'count', label: { ro: 'Pune jetoanele', en: 'Place counters' } }, { id: 'odd', label: { ro: 'Par sau impar?', en: 'Odd or even?' } }],
    render(stage, ctx, mode) {
      const nums = ctx.level >= 2 && mode === 'count' ? MM.shuffle(MM.range(1, 10)) : MM.range(1, 10);
      const cnt = {}; nums.forEach(n => (cnt[n] = mode === 'odd' ? n : 0));
      const row = h('div', { class: 'cc-row' }); const sel = new Set();
      const askOdd = mode === 'odd' ? Math.random() < 0.5 : null;
      function draw() {
        row.innerHTML = '';
        nums.forEach(n => {
          const col = h('div', { class: 'cc-col' + (sel.has(n) ? ' sel' : ''), dataset: { n } }, h('div', { class: 'ccnum' }, String(n)), h('div', { class: 'ccs' }, MM.range(1, cnt[n]).map(i => h('div', { class: 'counter', style: i === cnt[n] && i % 2 ? { gridColumn: '1' } : null, onclick: e => { if (mode === 'odd') return; e.stopPropagation(); cnt[n]--; MM.sfx.tap(); draw(); } }))));
          col.addEventListener('click', () => { if (mode === 'odd') { sel.has(n) ? sel.delete(n) : sel.add(n); MM.sfx.tap(); } else { if (cnt[n] >= 10) return; cnt[n]++; MM.sfx.drop(); } draw(); });
          row.appendChild(col);
        });
      }
      draw();
      if (mode === 'odd') {
        stage.append(MM.ui.task(askOdd ? T('Atinge toate numerele IMPARE', 'Tap all the ODD numbers') : T('Atinge toate numerele PARE', 'Tap all the EVEN numbers'), T('Impar = rămâne un jeton fără pereche', 'Odd = one counter is left without a partner')), row,
          MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { const want = MM.range(1, 10).filter(n => (n % 2 === 1) === askOdd); const ok = want.length === sel.size && want.every(n => sel.has(n)); if (ok) ctx.success(null, { next: ctx.rerender }); else ctx.fail(); }, 'btn-check')));
      } else {
        stage.append(MM.ui.task(T('Pune sub fiecare cifră atâtea jetoane câte arată', 'Put as many counters under each numeral as it shows'), T('Atinge coloana ca să adaugi un jeton; atinge un jeton ca să-l iei înapoi.', 'Tap a column to add a counter; tap a counter to take it back.')), row,
          MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { const wrong = nums.filter(n => cnt[n] !== n); row.querySelectorAll('.cc-col').forEach(c => (c.style.background = wrong.includes(+c.dataset.n) ? '#ffe1de' : '#e6f7e3')); if (!wrong.length) ctx.success(T('55 de jetoane, toate la locul lor!', '55 counters, all in place!'), { next: ctx.rerender, delay: 2000 }); else ctx.fail(); }, 'btn-check')));
      }
    }
  });

  // ===== Bead stair =====
  MM.material({
    id: 'bead-stair', area: 'numeration',
    icon: () => h('div', { class: 'stair', style: { alignItems: 'center', gap: '2px' } }, [1, 2, 3, 4, 5].map(n => MM.beads.bar(n, { d: 9 }))),
    title: { ro: 'Scara de mărgele colorate', en: 'Colored Bead Stair' }, sub: { ro: 'Barele 1–9 și culorile lor', en: 'Bead bars 1–9 and their colours' },
    aim: { ro: 'Asocierea cantității cu culoarea: 1 roșu, 2 verde, 3 roz, 4 galben, 5 albastru deschis, 6 mov, 7 alb, 8 maro, 9 albastru închis.', en: 'Associating quantity and colour: 1 red, 2 green, 3 pink, 4 yellow, 5 light blue, 6 purple, 7 white, 8 brown, 9 dark blue.' },
    present: { ro: ['Scoate barele din cutie și amestecă-le.', 'Caută bara de 1 (o mărgea roșie) și pune-o sus.', 'Continuă cu bara de 2, 3... până la 9, formând un triunghi.', 'Numără mărgelele fiecărei bare și spune culoarea ei.'], en: ['Take the bars out of the box and mix them.', 'Find bar 1 (one red bead) and place it at the top.', 'Continue with bars 2, 3... up to 9, forming a triangle.', 'Count the beads of each bar and say its colour.'] },
    modes: [{ id: 'build', label: { ro: 'Construiește scara', en: 'Build the stair' } }, { id: 'which', label: { ro: 'Ce bară este?', en: 'Which bar?' } }],
    render(stage, ctx, mode) {
      const d = Math.max(14, Math.min(24, Math.floor(((stage.clientWidth || 600) * 0.42) / 10)));
      if (mode === 'which') {
        const n = MM.rand(1, 9);
        stage.append(MM.ui.task(T('Câte mărgele are bara?', 'How many beads on this bar?'), T('Bara ' + MM.beadColorName(n), 'The ' + MM.beadColorName(n) + ' bar')), h('div', { style: { display: 'flex', justifyContent: 'center', padding: '16px' } }, MM.beads.bar(n, { d: 30 })),
          MM.ui.choices(MM.range(1, 9).map(v => ({ value: v, label: String(v) })), (v, b) => { if (v === n) { b.classList.add('ok'); MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }));
        return;
      }
      orderGame(stage, ctx, { items: MM.range(1, 9), order: 'asc', makeEl: n => { const b = MM.beads.bar(n, { d }); b.style.padding = '3px'; return b; }, builtCls: 'stair', task: T('Construiește scara de mărgele: de la 1 la 9', 'Build the bead stair: from 1 to 9'), sub: T('Atinge sau trage barele, pe rând.', 'Tap or drag the bars in order.'), wrongMsg: k => T('Caută bara de ' + k + ' (' + MM.beadColorName(k) + ').', 'Look for bar ' + k + ' (' + MM.beadColorName(k) + ').'), onPlace: n => MM.say(MM.words(n)) });
      stage.querySelector('.stair').style.alignItems = 'center';
    }
  });

  // ===== Number sequencing =====
  MM.material({
    id: 'number-sequence', area: 'numeration',
    icon: '<div style="font:800 1.3rem Baloo\\ 2;color:#1f3a6b">13 _ 15</div>',
    title: { ro: 'Înainte, după, între', en: 'Before, after, between' }, sub: { ro: 'Succesiunea numerelor până la 1000', en: 'Number sequence up to 1000' },
    aim: { ro: 'Ordinea numerelor naturale; vecinii unui număr.', en: 'The order of natural numbers; neighbours of a number.' },
    present: { ro: ['Ce număr vine imediat după 14? Numără mai departe cu unu.', 'Ce număr vine imediat înainte de 35? Numără înapoi cu unu.', 'Ce număr stă între 82 și 84?', 'Verifică pe tabla sutei dacă nu ești sigur.'], en: ['What number comes right after 14? Count on by one.', 'What number comes right before 35? Count back by one.', 'What number is between 82 and 84?', 'Check on the hundred board if you are not sure.'] },
    render(stage, ctx) {
      const max = [20, 100, 200, 1000][ctx.level]; const n = MM.rand(2, max - 1); const kind = MM.pick(['after', 'before', 'between']);
      const ans = kind === 'after' ? n + 1 : kind === 'before' ? n - 1 : n;
      const q = kind === 'after' ? T(`Ce număr vine după ${n}?`, `What comes after ${n}?`) : kind === 'before' ? T(`Ce număr vine înainte de ${n}?`, `What comes before ${n}?`) : T(`Ce număr este între ${n - 1} și ${n + 1}?`, `What number is between ${n - 1} and ${n + 1}?`);
      const vis = kind === 'after' ? [n, '?'] : kind === 'before' ? ['?', n] : [n - 1, '?', n + 1];
      stage.append(MM.ui.task(q), h('div', { class: 'tray' }, vis.map(v => h('span', { class: 'tile', style: { width: '74px', height: '74px', fontSize: '1.8rem', background: v === '?' ? '#fff2c2' : '#fff' } }, String(v)))));
      const a = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === ans) { inp.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
      stage.appendChild(a.el); setTimeout(() => a.input.focus(), 50);
    }
  });

  // ===== Hundred board =====
  MM.material({
    id: 'hundred-board', area: 'numeration',
    icon: () => h('div', { class: 'hboard', style: { width: '64px', padding: '0', gap: '1px' } }, MM.range(1, 30).map(i => h('div', { class: 'hcell filled', style: { fontSize: '5px', borderRadius: '1px' } }, String(i)))),
    title: { ro: 'Tabla sutei', en: 'Hundred Board' }, sub: { ro: 'Așază plăcuțele 1–100 și 101–200', en: 'Place the tiles 1–100 and 101–200' },
    aim: { ro: 'Succesiunea numerelor până la 100 (și mai departe); tiparele zecilor pe rânduri și coloane.', en: 'Number sequence to 100 (and beyond); patterns of tens in rows and columns.' },
    present: { ro: ['Pune plăcuțele cu fața în sus, amestecate.', 'Începe cu 1 în colțul din stânga sus și continuă pe rând.', 'Observă: pe fiecare coloană, cifra unităților rămâne aceeași; pe fiecare rând, cifra zecilor crește.', 'Verifică-te cu tabla de control.'], en: ['Lay the tiles face up, mixed.', 'Start with 1 in the top left corner and continue row by row.', 'Notice: in each column the units digit stays the same; in each row the tens digit grows.', 'Check yourself with the control chart.'] },
    modes: [{ id: '100', label: { ro: '1–100', en: '1–100' } }, { id: '200', label: { ro: '101–200', en: '101–200' } }],
    render(stage, ctx, mode) {
      const base = mode === '200' ? 100 : 0;
      const nMissing = [8, 12, 18, 25][ctx.level];
      const missing = new Set(MM.shuffle(MM.range(1, 100)).slice(0, nMissing).map(i => i + base));
      const board = h('div', { class: 'hboard wood' }); const tray = h('div', { class: 'tray mat-rug' });
      let sel = null;
      MM.range(1, 100).forEach(i => { const v = i + base; const c = h('div', { class: 'hcell' + (missing.has(v) ? '' : ' filled'), dataset: { v } }, missing.has(v) ? '' : String(v)); c.addEventListener('click', () => { if (sel != null && missing.has(v)) place(sel.v, sel.el, c); }); board.appendChild(c); });
      function place(v, el, cell) {
        if (+cell.dataset.v !== v) { cell.classList.add('shake'); setTimeout(() => cell.classList.remove('shake'), 400); return ctx.fail(T('Nu aici. Uită-te la vecini!', 'Not here. Look at the neighbours!')); }
        missing.delete(v); cell.textContent = v; cell.classList.add('filled', 'new'); el.remove(); sel = null; MM.sfx.drop();
        if (!missing.size) ctx.success(T('Tabla e completă!', 'The board is complete!'), { next: ctx.rerender, delay: 2000 });
      }
      MM.shuffle([...missing]).forEach(v => { const t = h('span', { class: 'tile' }, String(v)); MM.drag(t, { dropSelector: '.hcell', onDrop: z => place(v, t, z), onTap: () => { tray.querySelectorAll('.tile').forEach(x => (x.style.background = '')); sel = { v, el: t }; t.style.background = '#ffe082'; } }); tray.appendChild(t); });
      stage.append(MM.ui.task(T('Pune fiecare plăcuță la locul ei', 'Put each tile in its place'), T('Trage plăcuța pe tablă (sau atinge plăcuța, apoi căsuța).', 'Drag the tile to the board (or tap the tile, then the square).')), tray, board);
    }
  });

  // ===== Seguin board A: teens =====
  function teenBeads(u) { return h('div', { class: 'seg-beads' }, MM.beads.ten({ dir: 'h', d: 12 }), u ? MM.beads.bar(u, { d: 12 }) : null); }
  MM.material({
    id: 'seguin-teens', area: 'numeration',
    icon: () => h('div', { class: 'seg-slot filled', style: { width: '66px', height: '30px', fontSize: '1.2rem', borderWidth: '2px' } }, h('span', { class: 'tens', style: { width: '33px' } }, '1'), h('span', { class: 'units', style: { width: '33px' } }, '4')),
    title: { ro: 'Tabla Séguin A (11–19)', en: 'Seguin Board A (Teens)' }, sub: { ro: 'Zece și unități: numerele 11–19', en: 'Ten and units: the numbers 11–19' },
    aim: { ro: 'Cantitatea și simbolul numerelor 11–19: o zece (bara aurie) plus unități (o bară colorată).', en: 'Quantity and symbol for 11–19: one ten (golden bar) plus units (a coloured bar).' },
    present: { ro: ['Pune o bară aurie de 10 și bara colorată de 1: „zece și unu fac unsprezece”.', 'Glisează cartonașul 1 peste zeroul lui 10: așa scriem 11.', 'Continuă cu 12 (10 + bara verde de 2) până la 19.', 'Lecția în trei timpi cu numele: unsprezece, doisprezece, treisprezece...'], en: ['Place one golden ten bar and the coloured 1 bar: “ten and one make eleven”.', 'Slide card 1 over the zero of 10: this is how we write 11.', 'Continue with 12 (10 + the green 2 bar) up to 19.', 'Three-period lesson with the names: eleven, twelve, thirteen...'] },
    modes: [{ id: 'build', label: { ro: 'Completează tabla', en: 'Complete the board' } }, { id: 'make', label: { ro: 'Formează numărul', en: 'Make the number' } }],
    render(stage, ctx, mode) {
      if (mode === 'make') {
        const n = MM.rand(11, 19); let u = 0;
        const slot = h('div', { class: 'seg-slot' }, h('span', { class: 'tens' }, '1'), h('span', { class: 'units' }, '0'));
        const beads = h('div');
        stage.append(MM.ui.task(T('Formează numărul „', 'Make the number “') + MM.words(n) + '”', T('Alege cartonașul unităților', 'Choose the units card')), h('div', { class: 'toolbar' }, h('div', { class: 'seguin wood', style: { padding: '10px' } }, slot), beads),
          h('div', { class: 'unit-cards' }, MM.range(1, 9).map(v => h('button', { class: 'ucard', type: 'button', onclick: () => { u = v; slot.classList.add('filled'); slot.querySelector('.units').textContent = v; beads.innerHTML = ''; beads.appendChild(teenBeads(v)); MM.sfx.drop(); MM.say(MM.words(10 + v)); } }, String(v)))),
          MM.ui.toolbar(MM.btn(T('Verifică ✓', 'Check ✓'), () => { if (10 + u === n) ctx.success(null, { next: ctx.rerender }); else ctx.fail(u ? T('Ai format ', 'You made ') + MM.words(10 + u) + '.' : null); }, 'btn-check')));
        MM.say(MM.words(n)); return;
      }
      const filled = {}; const board = h('div', { class: 'seguin wood', style: { padding: '10px', gap: '6px' } });
      const rows = {};
      MM.range(1, 9).forEach(k => { const slot = h('div', { class: 'seg-slot', dataset: { k } }, h('span', { class: 'tens' }, '1'), h('span', { class: 'units' }, '0')); const bd = h('div', { class: 'seg-beads' }); rows[k] = { slot, bd }; board.appendChild(h('div', { class: 'seg-row' }, slot, bd)); });
      const cards = h('div', { class: 'unit-cards mat-rug', style: { padding: '10px' } });
      function put(v, el, slotEl) {
        const k = +slotEl.dataset.k; if (filled[k]) return;
        if (k !== v) { slotEl.classList.add('shake'); setTimeout(() => slotEl.classList.remove('shake'), 400); return ctx.fail(T('Aici este ', 'This is ') + MM.words(10 + k) + ' (10 + ' + k + ').'); }
        filled[k] = 1; slotEl.classList.add('filled'); slotEl.querySelector('.units').textContent = v; rows[k].bd.appendChild(teenBeads(v)); el.remove(); MM.sfx.drop(); MM.say(MM.words(10 + v));
        if (Object.keys(filled).length === 9) ctx.success(T('Ai completat tabla de la 11 la 19!', 'You completed the board from 11 to 19!'), { next: ctx.rerender, delay: 2200 });
      }
      let sel = null;
      board.querySelectorAll('.seg-slot').forEach(s => s.addEventListener('click', () => sel && put(sel.v, sel.el, s)));
      MM.shuffle(MM.range(1, 9)).forEach(v => { const c = h('span', { class: 'ucard' }, String(v)); MM.drag(c, { dropSelector: '.seg-slot', onDrop: z => put(v, c, z), onTap: () => { cards.querySelectorAll('.ucard').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); sel = { v, el: c }; } }); cards.appendChild(c); });
      stage.append(MM.ui.task(T('Glisează cartonașele 1–9 peste zerouri: 11, 12 ... 19', 'Slide the cards 1–9 over the zeros: 11, 12 ... 19'), T('Trage cartonașul pe tablă (sau atinge cartonașul, apoi locul).', 'Drag the card onto the board (or tap the card, then the place).')), h('div', { style: { display: 'flex', justifyContent: 'center' } }, board), cards);
    }
  });

  // ===== Seguin board B: tens =====
  MM.material({
    id: 'seguin-tens', area: 'numeration',
    icon: () => h('div', { style: { display: 'flex', gap: '2px', alignItems: 'flex-end' } }, MM.beads.ten({ d: 6 }), MM.beads.ten({ d: 6 }), MM.beads.ten({ d: 6 }), MM.beads.unit({ d: 7 }), MM.beads.unit({ d: 7 })),
    title: { ro: 'Tabla Séguin B (zecile)', en: 'Seguin Board B (Tens)' }, sub: { ro: 'Numerele 10–99 cu bare aurii', en: 'Numbers 10–99 with golden bars' },
    aim: { ro: 'Numele zecilor (zece, douăzeci... nouăzeci) și formarea oricărui număr până la 99.', en: 'The names of the tens (ten, twenty... ninety) and forming any number to 99.' },
    present: { ro: ['Pune o bară aurie: „zece”. Pune două: „douăzeci”. Continuă până la nouăzeci.', 'Asociază fiecare cantitate cu numărul de pe tablă: 10, 20, 30...', 'Formează 23: două bare de zece și trei unități; glisează cartonașul 3 peste zeroul lui 20.', 'Numără mai departe: 24, 25... schimbă zece unități pe o bară de zece la 30.'], en: ['Place one golden bar: “ten”. Place two: “twenty”. Continue to ninety.', 'Associate each quantity with the number on the board: 10, 20, 30...', 'Make 23: two ten bars and three units; slide card 3 over the zero of 20.', 'Count on: 24, 25... exchange ten units for a ten bar at 30.'] },
    modes: [{ id: 'make', label: { ro: 'Formează numărul', en: 'Make the number' } }, { id: 'read', label: { ro: 'Citește mărgelele', en: 'Read the beads' } }],
    render(stage, ctx, mode) {
      const n = MM.rand(ctx.level === 0 ? 10 : 11, 99);
      const beadsOf = (t, u) => h('div', { class: 'gb-zone mat-rug' }, MM.range(1, t).map(() => MM.beads.ten({ d: 13 })), MM.range(1, u).map(() => MM.beads.unit({ d: 16 })));
      if (mode === 'read') {
        const t = Math.floor(n / 10), u = n % 10;
        stage.append(MM.ui.task(T('Ce număr formează mărgelele?', 'What number do the beads make?')), beadsOf(t, u));
        const a = MM.ui.answer('', (v, inp) => { if (MM.parseNum(v) === n) { inp.classList.add('ok'); MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else { inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); ctx.fail(); } });
        stage.appendChild(a.el); return;
      }
      let T10 = 0, U = 0; const beads = h('div');
      const board = h('div', { class: 'seguin wood', style: { padding: '10px', gap: '4px' } });
      const draw = () => { board.querySelectorAll('.seg-slot').forEach(s => { const k = +s.dataset.k; s.classList.toggle('filled', k === T10 && U > 0); s.style.outline = k === T10 ? '4px solid #ffd166' : ''; s.querySelector('.units').textContent = k === T10 && U ? U : '0'; }); beads.innerHTML = ''; beads.appendChild(beadsOf(T10, U)); };
      MM.range(1, 9).forEach(k => { const s = h('div', { class: 'seg-slot', dataset: { k }, style: { width: '110px', height: '42px', fontSize: '1.8rem' } }, h('span', { class: 'tens' }, String(k)), h('span', { class: 'units' }, '0')); s.addEventListener('click', () => { T10 = k; MM.sfx.tap(); draw(); }); board.appendChild(s); });
      const cards = h('div', { class: 'unit-cards' }, MM.range(0, 9).map(v => h('button', { class: 'ucard', type: 'button', onclick: () => { U = v; MM.sfx.drop(); draw(); } }, String(v))));
      stage.append(MM.ui.task(T('Formează numărul „', 'Make the number “') + MM.words(n) + '”', T('Atinge zecea potrivită pe tablă, apoi cartonașul unităților', 'Tap the right ten on the board, then the units card')), h('div', { class: 'two-col' }, h('div', { style: { display: 'flex', justifyContent: 'center' } }, board), h('div', null, cards, beads)),
        MM.ui.toolbar(MM.btn('🔈', () => MM.say(MM.words(n))), MM.btn(T('Verifică ✓', 'Check ✓'), () => { const v = T10 * 10 + U; if (v === n) { MM.say(MM.words(n)); ctx.success(null, { next: ctx.rerender }); } else ctx.fail(v ? T('Ai format ', 'You made ') + v + '.' : null); }, 'btn-check')));
      MM.say(MM.words(n)); draw();
    }
  });
})();
