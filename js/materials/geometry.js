/* Geometry: geometric cabinet, constructive triangles, triangle classification */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;
  const poly = n => { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI - Math.PI / 2; pts.push((50 + 42 * Math.cos(a)).toFixed(1) + ',' + (54 + 42 * Math.sin(a)).toFixed(1)); } return { t: 'polygon', points: pts.join(' ') }; };
  const SHAPES = [
    { id: 'circle', d: { t: 'circle', cx: 50, cy: 50, r: 42 }, n: { ro: 'cerc', en: 'circle' }, g: 'c' },
    { id: 'ellipse', d: { t: 'ellipse', cx: 50, cy: 50, rx: 44, ry: 28 }, n: { ro: 'elipsă', en: 'ellipse' }, g: 'c' },
    { id: 'oval', d: { t: 'path', d: 'M50 8 C78 8 88 40 84 60 C80 82 66 92 50 92 C34 92 20 82 16 60 C12 40 22 8 50 8 Z' }, n: { ro: 'oval', en: 'oval' }, g: 'c' },
    { id: 'quatrefoil', d: { t: 'path', d: 'M50 50 m0 -6 a20 20 0 1 1 6 6 a20 20 0 1 1 -6 6 a20 20 0 1 1 -6 -6 a20 20 0 1 1 6 -6 Z' }, n: { ro: 'patrulob', en: 'quatrefoil' }, g: 'c' },
    { id: 'curvtri', d: { t: 'path', d: 'M50 10 A46 46 0 0 1 90 80 A46 46 0 0 1 10 80 A46 46 0 0 1 50 10 Z' }, n: { ro: 'triunghi curbiliniu', en: 'curvilinear triangle' }, g: 'c' },
    { id: 'square', d: { t: 'rect', x: 14, y: 14, width: 72, height: 72 }, n: { ro: 'pătrat', en: 'square' }, g: 'q' },
    { id: 'rect', d: { t: 'rect', x: 6, y: 28, width: 88, height: 44 }, n: { ro: 'dreptunghi', en: 'rectangle' }, g: 'q' },
    { id: 'rhombus', d: { t: 'polygon', points: '50,6 82,50 50,94 18,50' }, n: { ro: 'romb', en: 'rhombus' }, g: 'q' },
    { id: 'parallelogram', d: { t: 'polygon', points: '26,24 94,24 74,76 6,76' }, n: { ro: 'paralelogram', en: 'parallelogram' }, g: 'q' },
    { id: 'trapezoid', d: { t: 'polygon', points: '30,26 70,26 94,76 6,76' }, n: { ro: 'trapez', en: 'trapezium' }, g: 'q' },
    { id: 'kite', d: { t: 'polygon', points: '50,6 80,38 50,94 20,38' }, n: { ro: 'deltoid', en: 'kite' }, g: 'q' },
    { id: 'equi', d: { t: 'polygon', points: '50,10 92,84 8,84' }, n: { ro: 'triunghi echilateral', en: 'equilateral triangle' }, g: 't' },
    { id: 'rightiso', d: { t: 'polygon', points: '12,12 12,88 88,88' }, n: { ro: 'triunghi dreptunghic isoscel', en: 'right isosceles triangle' }, g: 't' },
    { id: 'obtuse', d: { t: 'polygon', points: '30,30 96,84 4,84' }, n: { ro: 'triunghi obtuzunghic', en: 'obtuse triangle' }, g: 't' },
    { id: 'pent', d: poly(5), n: { ro: 'pentagon', en: 'pentagon' }, g: 'p' },
    { id: 'hex', d: poly(6), n: { ro: 'hexagon', en: 'hexagon' }, g: 'p' },
    { id: 'hept', d: poly(7), n: { ro: 'heptagon', en: 'heptagon' }, g: 'p' },
    { id: 'oct', d: poly(8), n: { ro: 'octogon', en: 'octagon' }, g: 'p' },
    { id: 'non', d: poly(9), n: { ro: 'nonagon', en: 'nonagon' }, g: 'p' },
    { id: 'dec', d: poly(10), n: { ro: 'decagon', en: 'decagon' }, g: 'p' }
  ];
  function shapeSvg(s, opt) {
    opt = opt || {}; const sz = opt.size || 100;
    const svg = MM.svg('svg', { viewBox: '0 0 100 100', width: sz, height: sz });
    const a = Object.assign({}, s.d); const tag = a.t; delete a.t;
    a.fill = opt.outline ? 'none' : opt.fill || '#2f6fc0'; a.stroke = opt.outline ? '#1f3a6b' : '#173a6b'; a['stroke-width'] = opt.outline ? 3 : 2; if (opt.outline) a['stroke-dasharray'] = '0';
    svg.appendChild(MM.svg(tag, a));
    if (!opt.outline && !opt.noKnob) svg.appendChild(MM.svg('circle', { cx: 50, cy: 50, r: 4, fill: '#d9b16a', stroke: '#7a5a2a' }));
    return svg;
  }

  MM.material({
    id: 'geometric-cabinet', area: 'geometry',
    icon: () => h('div', { style: { display: 'flex', gap: '2px' } }, shapeSvg(SHAPES[0], { size: 30 }), shapeSvg(SHAPES[11], { size: 30 }), shapeSvg(SHAPES[15], { size: 30 })),
    title: { ro: 'Cabinetul geometric', en: 'Geometric Cabinet' }, sub: { ro: 'Forme plane: nume și potrivire', en: 'Plane shapes: names and matching' },
    aim: { ro: 'Cunoașterea și denumirea figurilor geometrice plane; pregătirea pentru geometrie.', en: 'Knowing and naming plane geometric figures; preparation for geometry.' },
    present: { ro: ['Scoate o formă din cadrul ei ținând-o de buton.', 'Trasează conturul formei cu două degete, apoi conturul golului din cadru.', 'Pune forma înapoi în cadrul ei.', 'Lecția în trei timpi cu numele formelor: „Acesta este un pentagon”...'], en: ['Take a shape out of its frame holding the knob.', 'Trace the outline of the shape with two fingers, then the outline of the hole in the frame.', 'Put the shape back in its frame.', 'Three-period lesson with the names: “This is a pentagon”...'] },
    modes: [{ id: 'match', label: { ro: 'Potrivește forma', en: 'Match the shape' } }, { id: 'name', label: { ro: 'Cum se numește?', en: 'What is it called?' } }],
    render(stage, ctx, mode) {
      if (mode === 'name') {
        const s = MM.pick(SHAPES); const opts = MM.shuffle([s, ...MM.shuffle(SHAPES.filter(x => x !== s && (ctx.level ? x.g === s.g || Math.random() < 0.3 : true))).slice(0, 3)]);
        stage.append(MM.ui.task(T('Cum se numește această formă?', 'What is this shape called?')), h('div', { class: 'toolbar' }, h('div', { class: 'inset-hole wood', style: { padding: '14px' } }, shapeSvg(s, { size: 170 }))),
          MM.ui.choices(opts.map(o => ({ value: o.id, label: MM.tx(o.n) })), (v, b) => { if (v === s.id) { b.classList.add('ok'); MM.say(MM.tx(s.n)); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }, 'small'));
        return;
      }
      const set = MM.shuffle(SHAPES).slice(0, 3 + Math.min(2, ctx.level)); let left = set.length;
      const frames = h('div', { class: 'inset-tray' }); const tray = h('div', { class: 'tray mat-rug' });
      MM.shuffle(set).forEach(s => frames.appendChild(h('div', { class: 'inset-hole', dataset: { id: s.id } }, shapeSvg(s, { size: 96, outline: true }))));
      set.forEach(s => { const el = h('div', { class: 'shape-btn' }, shapeSvg(s, { size: 80 })); MM.drag(el, { dropSelector: '.inset-hole', onDrop: z => { if (z.dataset.id !== s.id) { MM.sfx.bad(); ctx.fail(T('Nu se potrivește. Uită-te la contur.', 'It does not fit. Look at the outline.')); return; } z.innerHTML = ''; z.appendChild(shapeSvg(s, { size: 96 })); z.dataset.id = 'done'; el.remove(); MM.sfx.drop(); MM.say(MM.tx(s.n)); MM.toast(MM.tx(s.n), 'info'); if (!--left) ctx.success(null, { next: ctx.rerender, delay: 1800 }); }, onTap: () => ctx.info(T('Trage forma în cadrul ei.', 'Drag the shape into its frame.')) }); tray.appendChild(el); });
      stage.append(MM.ui.task(T('Pune fiecare formă în cadrul ei', 'Put each shape into its frame'), T('Trage formele albastre peste contururi.', 'Drag the blue shapes onto the outlines.')), frames, tray);
    }
  });

  // ===== constructive triangles =====
  const R3 = Math.sqrt(3);
  const CT = [
    { res: 'square', col: '#fdd835', tris: [[[20, 20], [80, 20], [80, 80]], [[20, 20], [20, 80], [80, 80]]] },
    { res: 'rect', col: '#43a047', tris: [[[10, 25], [90, 25], [90, 75]], [[10, 25], [10, 75], [90, 75]]] },
    { res: 'rhombus', col: '#9e9e9e', tris: [[[50, 50 - 30 * R3], [80, 50], [20, 50]], [[20, 50], [80, 50], [50, 50 + 30 * R3]]] },
    { res: 'parallelogram', col: '#e57373', tris: [[[10, 75], [50, 25], [50, 75]], [[50, 25], [90, 25], [50, 75]]] },
    { res: 'equi', col: '#fdd835', tris: [[[50, 12], [50, 84], [8, 84]], [[50, 12], [92, 84], [50, 84]]] },
    { res: 'trapezoid', col: '#ef5350', tris: [[[8, 80], [30, 40], [52, 80]], [[30, 40], [70, 40], [52, 80]], [[52, 80], [70, 40], [92, 80]]] },
    { res: 'hex', col: '#9e9e9e', tris: MM.range(0, 5).map(i => { const a0 = (i / 6) * 2 * Math.PI, a1 = ((i + 1) / 6) * 2 * Math.PI; return [[50, 50], [50 + 40 * Math.cos(a0), 50 + 40 * Math.sin(a0)], [50 + 40 * Math.cos(a1), 50 + 40 * Math.sin(a1)]]; }) }
  ];
  const ctName = id => MM.tx(SHAPES.find(s => s.id === id).n);
  MM.material({
    id: 'constructive-triangles', area: 'geometry',
    icon: () => { const s = MM.svg('svg', { viewBox: '0 0 100 100', width: 60, height: 60 }); s.appendChild(MM.svg('polygon', { points: '15,15 85,15 85,85', fill: '#fdd835', stroke: '#333' })); s.appendChild(MM.svg('polygon', { points: '10,22 10,90 78,90', fill: '#fdd835', stroke: '#333' })); return s; },
    title: { ro: 'Triunghiurile constructive', en: 'Constructive Triangles' }, sub: { ro: 'Triunghiurile construiesc toate poligoanele', en: 'Triangles build all the polygons' },
    aim: { ro: 'Descoperirea faptului că orice poligon se poate construi din triunghiuri; echivalența figurilor.', en: 'Discovering that every polygon can be built from triangles; equivalence of figures.' },
    present: { ro: ['Scoate triunghiurile din cutie. Observă liniile negre de pe margini.', 'Alătură triunghiurile pe linia neagră.', 'Ce formă nouă ai obținut? Denumește-o.', 'Încearcă și cu alte cutii: triunghiulară, hexagonală mare și mică.'], en: ['Take the triangles out of the box. Notice the black lines on the edges.', 'Join the triangles along the black line.', 'What new shape did you get? Name it.', 'Try the other boxes too: triangular, large and small hexagonal.'] },
    render(stage, ctx) {
      const ex = MM.pick(CT);
      const svg = MM.svg('svg', { viewBox: '-20 -20 140 140', width: 280, height: 280, style: 'max-width:80vw;height:auto' });
      const cx = 50, cy = 50; const polys = [];
      ex.tris.forEach(t => {
        const gx = t.reduce((s, p) => s + p[0], 0) / 3, gy = t.reduce((s, p) => s + p[1], 0) / 3; const dx = (gx - cx) * 0.7, dy = (gy - cy) * 0.7;
        const p = MM.svg('polygon', { points: t.map(q => q.join(',')).join(' '), fill: ex.col, stroke: '#333', 'stroke-width': 1.5, style: `transition:transform .9s cubic-bezier(.3,1.4,.5,1);transform:translate(${dx}px,${dy}px) rotate(${MM.rand(-12, 12)}deg);transform-origin:${gx}px ${gy}px` });
        polys.push(p); svg.appendChild(p);
      });
      const opts = MM.shuffle(['square', 'rect', 'rhombus', 'parallelogram', 'equi', 'trapezoid', 'hex'].filter(x => x !== ex.res)).slice(0, 3).concat(ex.res);
      stage.append(MM.ui.task(T('Ce formă vei obține dacă alături triunghiurile?', 'What shape do you get if you join the triangles?'), T(`${ex.tris.length} triunghiuri`, `${ex.tris.length} triangles`)), h('div', { class: 'toolbar' }, svg),
        MM.ui.choices(MM.shuffle(opts).map(o => ({ value: o, label: ctName(o) })), (v, b) => { if (v === ex.res) { b.classList.add('ok'); polys.forEach(p => (p.style.transform = 'none')); MM.say(ctName(ex.res)); ctx.success(null, { next: ctx.rerender, delay: 2200 }); } else { b.classList.add('no'); ctx.fail(); } }, 'small'),
        MM.ui.toolbar(MM.btn('👀 ' + T('Alătură triunghiurile', 'Join the triangles'), () => polys.forEach(p => (p.style.transform = 'none')))));
    }
  });

  // ===== triangle classification =====
  const TRI = [
    { p: '50,10 92,84 8,84', s: 'equi', a: 'acute' }, { p: '50,8 80,90 20,90', s: 'iso', a: 'acute' }, { p: '10,10 10,90 90,90', s: 'iso', a: 'right' },
    { p: '10,20 10,90 95,90', s: 'scalene', a: 'right' }, { p: '35,30 96,84 4,84', s: 'scalene', a: 'obtuse' }, { p: '50,55 96,88 4,88', s: 'iso', a: 'obtuse' },
    { p: '30,10 92,86 6,70', s: 'scalene', a: 'acute' }
  ];
  const SN = { equi: { ro: 'echilateral', en: 'equilateral' }, iso: { ro: 'isoscel', en: 'isosceles' }, scalene: { ro: 'oarecare (scalen)', en: 'scalene' }, acute: { ro: 'ascuțitunghic', en: 'acute' }, right: { ro: 'dreptunghic', en: 'right' }, obtuse: { ro: 'obtuzunghic', en: 'obtuse' } };
  MM.material({
    id: 'triangles-classify', area: 'geometry',
    icon: () => { const s = MM.svg('svg', { viewBox: '0 0 100 100', width: 60, height: 60 }); s.appendChild(MM.svg('polygon', { points: '10,10 10,90 90,90', fill: '#43a047', stroke: '#333', 'stroke-width': 2 })); return s; },
    title: { ro: 'Tipuri de triunghiuri', en: 'Kinds of Triangles' }, sub: { ro: 'După laturi și după unghiuri', en: 'By sides and by angles' },
    aim: { ro: 'Clasificarea triunghiurilor după laturi (echilateral, isoscel, oarecare) și după unghiuri (ascuțitunghic, dreptunghic, obtuzunghic).', en: 'Classifying triangles by sides (equilateral, isosceles, scalene) and by angles (acute, right, obtuse).' },
    present: { ro: ['Compară lungimile laturilor: toate egale – echilateral; două egale – isoscel; toate diferite – oarecare.', 'Compară unghiurile cu unghiul drept (colțul unei foi): un unghi drept – dreptunghic.', 'Un unghi mai mare decât cel drept – obtuzunghic; toate mai mici – ascuțitunghic.', 'Fiecare triunghi are două nume: unul după laturi, unul după unghiuri.'], en: ['Compare the side lengths: all equal – equilateral; two equal – isosceles; all different – scalene.', 'Compare the angles with a right angle (the corner of a sheet): one right angle – right triangle.', 'One angle larger than a right angle – obtuse; all smaller – acute.', 'Every triangle has two names: one by sides, one by angles.'] },
    modes: [{ id: 'sides', label: { ro: 'După laturi', en: 'By sides' } }, { id: 'angles', label: { ro: 'După unghiuri', en: 'By angles' } }],
    render(stage, ctx, mode) {
      const t = MM.pick(TRI); const s = MM.svg('svg', { viewBox: '0 0 100 100', width: 220, height: 220 }); s.appendChild(MM.svg('polygon', { points: t.p, fill: MM.pick(['#43a047', '#fdd835', '#e57373', '#4fc3f7']), stroke: '#333', 'stroke-width': 2 }));
      const keys = mode === 'sides' ? ['equi', 'iso', 'scalene'] : ['acute', 'right', 'obtuse']; const ans = mode === 'sides' ? t.s : t.a;
      stage.append(MM.ui.task(mode === 'sides' ? T('Ce fel de triunghi este, după laturi?', 'What kind of triangle is it, by sides?') : T('Ce fel de triunghi este, după unghiuri?', 'What kind of triangle is it, by angles?')), h('div', { class: 'toolbar' }, s),
        MM.ui.choices(keys.map(k => ({ value: k, label: MM.tx(SN[k]) })), (v, b) => { if (v === ans) { b.classList.add('ok'); ctx.success(null, { next: ctx.rerender }); } else { b.classList.add('no'); ctx.fail(); } }, 'small'));
    }
  });
})();
