/* App shell: router, views (home, area, material, city, parents) */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h, T = MM.T;
  const app = document.getElementById('app');
  const AVATARS = ['🦊', '🐻', '🐰', '🦉', '🐢', '🦁', '🐼', '🐸', '🦄', '🐝', '🐬', '🐞'];

  MM.updateStars = function () { document.getElementById('starCount').textContent = MM.profile().stars; };
  function applyStatic() {
    document.documentElement.lang = MM.lang();
    document.querySelector('[data-i18n="appTitle"]').textContent = T('Călătoria Matematică Montessori', 'Montessori Math Journey');
    document.querySelector('[data-i18n="appSub"]').textContent = T('Matematica Montessori completă · 6–12 ani', 'The complete Montessori mathematics journey · Ages 6–12');
    document.title = T('Călătoria Matematică Montessori', 'Montessori Math Journey');
    document.getElementById('langBtn').textContent = MM.lang() === 'ro' ? 'EN' : 'RO';
    document.getElementById('langBtn').title = MM.lang() === 'ro' ? 'English' : 'Română';
    const sb = document.getElementById('soundBtn');
    sb.innerHTML = ''; sb.appendChild(MM.icon.ui(MM.state.sound ? 'sound' : 'mute', 22));
    sb.title = T('Sunet', 'Sound'); sb.classList.toggle('is-off', !MM.state.sound);
    sb.setAttribute('aria-pressed', MM.state.sound ? 'true' : 'false');
    const sp = document.getElementById('starsPill');
    const starIco = sp.querySelector('.star');
    if (starIco && !starIco.querySelector('svg')) { starIco.textContent = ''; starIco.appendChild(MM.icon.ui('star', 18)); }
    MM.updateStars();
  }
  document.getElementById('langBtn').addEventListener('click', () => { MM.state.lang = MM.lang() === 'ro' ? 'en' : 'ro'; MM.save(); applyStatic(); route(); });
  document.getElementById('soundBtn').addEventListener('click', () => { MM.state.sound = !MM.state.sound; MM.save(); applyStatic(); MM.sfx.tap(); });

  const areaOf = id => MM.areas.find(a => a.id === id);
  const matsOf = id => MM.materials.filter(m => m.area === id);
  const stars = w => { const n = w >= 15 ? 3 : w >= 8 ? 2 : w >= 3 ? 1 : 0; return h('span', { class: 'medals', title: T('Nivel', 'Level') }, [0, 1, 2].map(i => h('span', { class: 'medal' + (i < n ? ' on' : '') }, '★'))); };
  const matIcon = m => { const d = h('div', { class: 'mat-icon' }); if (m.icon) { if (typeof m.icon === 'function') d.appendChild(m.icon()); else d.innerHTML = m.icon; } return d; };

  function nextCity() { const s = MM.profile().stars; return MM.cityItems.find(i => i.at > s); }

  // ---------- HOME ----------
  function home() {
    const p = MM.profile(), nx = nextCity();
    const prevAt = (MM.cityItems.filter(i => i.at <= p.stars).slice(-1)[0] || { at: 0 }).at;
    const pct = nx ? Math.round(((p.stars - prevAt) / (nx.at - prevAt)) * 100) : 100;
    const last = Object.keys(p.progress).map(id => ({ id, t: p.progress[id].last || 0 })).sort((a, b) => b.t - a.t)[0];
    const lastMat = last && MM.findMaterial(last.id);
    const total = MM.materials.length, tried = MM.materials.filter(m => (p.progress[m.id] || {}).wins).length;
    return h('div', { class: 'view home' },
      h('section', { class: 'hero' },
        h('img', { class: 'hero-logo', src: 'assets/logo-512.jpg', alt: T('Logo Călătoria Matematică Montessori', 'Montessori Math Journey logo') }),
        h('div', { class: 'hero-text' },
          h('h1', null, T('Călătoria Matematică Montessori', 'Montessori Math Journey')),
          h('p', { class: 'hero-sub' }, T('Toate materialele Montessori de matematică, de la tijele numerice la cuburile binom și trinom · 6–12 ani', 'All the Montessori math materials, from the number rods to the binomial and trinomial cubes · Ages 6–12')),
          h('div', { class: 'hello' },
            h('a', { class: 'avatar-big', href: '#/parinti', title: T('Schimbă profilul', 'Switch profile') }, p.avatar),
            h('div', null, h('div', { class: 'hello-name' }, T('Bună, ', 'Hello, ') + p.name + '!'),
              h('div', { class: 'progress-line' }, nx ? T(`Încă ${nx.at - p.stars} ★ până deblochezi „${MM.tx(nx.n)}” în orașul tău`, `${nx.at - p.stars} more ★ to unlock “${MM.tx(nx.n)}” in your city`) : T('Ai deblocat tot orașul! 🎉', 'You unlocked the whole city! 🎉')),
              h('div', { class: 'pbar' }, h('div', { class: 'pbar-fill', style: { width: pct + '%' } })))),
          h('div', { class: 'hero-btns' },
            lastMat ? h('a', { class: 'btn btn-big btn-gold', href: '#/m/' + lastMat.id }, MM.icon.ui('play', 20), ' ' + T('Continuă: ', 'Continue: ') + MM.tx(lastMat.title)) : h('a', { class: 'btn btn-big btn-gold', href: '#/m/golden-intro' }, MM.icon.ui('play', 20), ' ' + T('Începe cu mărgelele aurii', 'Start with the golden beads')),
            h('a', { class: 'btn btn-big btn-sky', href: '#/oras' }, MM.icon.ui('city', 20), ' ' + T('Orașul meu', 'My city')),
            h('span', { class: 'mini-stat' }, T(`${tried} din ${total} materiale încercate`, `${tried} of ${total} materials tried`))))),
      h('h2', { class: 'section-title' }, T('Alege o zonă a călătoriei', 'Choose a part of the journey')),
      h('div', { class: 'area-grid' }, MM.areas.map((a, i) => {
        const ms = matsOf(a.id); const done = ms.filter(m => (p.progress[m.id] || {}).wins >= 3).length;
        return h('a', { class: 'area-card', href: '#/a/' + a.id, style: { '--ac': a.color, animationDelay: i * 40 + 'ms' } },
          h('div', { class: 'area-ico' }, MM.icon.area(a.id, 48)),
          h('div', { class: 'area-body' }, h('div', { class: 'area-num' }, T('Etapa ', 'Stage ') + (i + 1)), h('h3', null, MM.tx(a.title)), h('p', null, MM.tx(a.desc)),
            h('div', { class: 'area-meta' }, h('span', null, ms.length + ' ' + T('materiale', 'materials')), h('span', { class: 'pbar small' }, h('span', { class: 'pbar-fill', style: { width: (ms.length ? (done / ms.length) * 100 : 0) + '%' } })))));
      })),
      h('div', { class: 'home-foot' }, h('a', { class: 'btn btn-ghost', href: '#/parinti' }, MM.icon.ui('parents', 20), ' ' + T('Pentru părinți și educatori', 'For parents & teachers')), h('a', { class: 'btn btn-ghost', href: '#/toate' }, MM.icon.ui('book', 20), ' ' + T('Toate materialele', 'All materials')))
    );
  }

  function matCard(m) {
    const w = MM.matProgress(m.id).wins || 0;
    return h('a', { class: 'mat-card', href: '#/m/' + m.id }, matIcon(m), h('div', { class: 'mat-body' }, h('h3', null, MM.tx(m.title)), h('p', null, MM.tx(m.sub)), h('div', { class: 'mat-meta' }, stars(w), h('span', { class: 'wins' }, w + ' ★'))));
  }
  function area(id) {
    const a = areaOf(id); if (!a) return notFound();
    const i = MM.areas.indexOf(a);
    return h('div', { class: 'view area-view', style: { '--ac': a.color } },
      crumbs([[T('Acasă', 'Home'), '#/'], [MM.tx(a.title)]]),
      h('div', { class: 'area-head' }, h('div', { class: 'area-ico big' }, MM.icon.area(a.id, 64)), h('div', null, h('div', { class: 'area-num' }, T('Etapa ', 'Stage ') + (i + 1)), h('h1', null, MM.tx(a.title)), h('p', null, MM.tx(a.desc)))),
      h('div', { class: 'mat-grid' }, matsOf(id).map(matCard)),
      h('div', { class: 'area-nav' }, i > 0 ? h('a', { class: 'btn btn-ghost', href: '#/a/' + MM.areas[i - 1].id }, '← ' + MM.tx(MM.areas[i - 1].title)) : h('span'), i < MM.areas.length - 1 ? h('a', { class: 'btn btn-ghost', href: '#/a/' + MM.areas[i + 1].id }, MM.tx(MM.areas[i + 1].title) + ' →') : h('span')));
  }
  function all() {
    return h('div', { class: 'view' }, crumbs([[T('Acasă', 'Home'), '#/'], [T('Toate materialele', 'All materials')]]), h('h1', null, T('Toate materialele', 'All materials') + ' (' + MM.materials.length + ')'),
      MM.areas.map(a => [h('h2', { class: 'section-title' }, h('span', { class: 'area-ico', style: { width: '36px', height: '36px', display: 'inline-flex', verticalAlign: 'middle', marginRight: '8px' } }, MM.icon.area(a.id, 32)), ' ' + MM.tx(a.title)), h('div', { class: 'mat-grid' }, matsOf(a.id).map(matCard))]));
  }
  function crumbs(list) { return h('nav', { class: 'crumbs' }, list.map((c, i) => [i ? h('span', { class: 'sep' }, '›') : null, c[1] ? h('a', { href: c[1] }, c[0]) : h('span', null, c[0])])); }

  // ---------- MATERIAL ----------
  let currentMode = {};
  function material(id) {
    const m = MM.findMaterial(id); if (!m) return notFound();
    const a = areaOf(m.area), list = matsOf(m.area), idx = list.indexOf(m);
    const stage = h('div', { class: 'stage' });
    const ctx = MM.makeCtx(m, () => draw());
    const meta = h('div', { class: 'mat-meta' });
    function refreshMeta() { meta.innerHTML = ''; const w = MM.matProgress(m.id).wins || 0; meta.append(stars(w), h('span', { class: 'wins' }, w + ' ★ · ' + T('nivel ', 'level ') + (ctx.level + 1))); }
    ctx.onWin = refreshMeta; refreshMeta();
    const modes = m.modes ? m.modes.map(x => ({ id: x.id, label: MM.tx(x.label) })) : null;
    if (modes && !modes.find(x => x.id === currentMode[m.id])) currentMode[m.id] = modes[0].id;
    const tabsHolder = h('div');
    function draw() {
      stage.innerHTML = ''; tabsHolder.innerHTML = '';
      if (modes) tabsHolder.appendChild(MM.ui.modeTabs(modes, currentMode[m.id], mid => { currentMode[m.id] = mid; MM.sfx.tap(); draw(); }));
      try { m.render(stage, ctx, currentMode[m.id]); } catch (e) { console.error(e); stage.appendChild(h('p', { class: 'err' }, 'Error: ' + e.message)); }
    }
    const steps = MM.tx(m.present) || [];
    const pres = h('details', { class: 'presentation', open: (MM.matProgress(m.id).wins || 0) === 0 },
      h('summary', null, '📖 ' + T('Prezentarea (pentru adult și copil)', 'The presentation (for adult and child)')),
      h('ol', null, steps.map(s => h('li', null, s))),
      m.aim ? h('p', { class: 'aim' }, h('b', null, T('Scop: ', 'Aim: ')), MM.tx(m.aim)) : null,
      h('button', { class: 'btn btn-ghost small', type: 'button', onclick: () => MM.sayPresentation(m.id, MM.tx(m.title), steps) }, '🔈 ' + T('Ascultă', 'Listen')));
    const view = h('div', { class: 'view material-view', style: { '--ac': a.color } },
      crumbs([[T('Acasă', 'Home'), '#/'], [MM.tx(a.title), '#/a/' + a.id], [MM.tx(m.title)]]),
      h('div', { class: 'mat-head' }, matIcon(m), h('div', { class: 'mat-head-text' }, h('h1', null, MM.tx(m.title)), h('p', null, MM.tx(m.sub)), meta)),
      pres, tabsHolder, stage,
      h('div', { class: 'area-nav' }, idx > 0 ? h('a', { class: 'btn btn-ghost', href: '#/m/' + list[idx - 1].id }, '← ' + MM.tx(list[idx - 1].title)) : h('a', { class: 'btn btn-ghost', href: '#/a/' + a.id }, '← ' + MM.tx(a.title)),
        idx < list.length - 1 ? h('a', { class: 'btn btn-ghost', href: '#/m/' + list[idx + 1].id }, MM.tx(list[idx + 1].title) + ' →') : h('a', { class: 'btn btn-ghost', href: '#/a/' + a.id }, MM.tx(a.title) + ' ↑')));
    setTimeout(draw, 0);
    return view;
  }

  // ---------- CITY ----------
  function city() {
    const p = MM.profile();
    const scene = h('div', { class: 'city-scene' }, h('div', { class: 'sun' }), h('div', { class: 'cloud c1' }), h('div', { class: 'cloud c2' }), h('div', { class: 'hill h1' }), h('div', { class: 'hill h2' }), h('div', { class: 'road' }));
    const unlocked = MM.cityItems.filter(i => i.at <= p.stars);
    unlocked.forEach((it, k) => {
      const pos = p.city[it.e] || { x: 6 + ((k * 37) % 88), y: 52 + ((k * 23) % 38) };
      const el = h('div', { class: 'city-item', style: { left: pos.x + '%', top: pos.y + '%' }, title: MM.tx(it.n) }, MM.icon.city(it.e, 72));
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); const r = scene.getBoundingClientRect(); el.classList.add('lift');
        const mv = ev => { const x = Math.max(0, Math.min(94, ((ev.clientX - r.left) / r.width) * 100 - 3)), y = Math.max(20, Math.min(90, ((ev.clientY - r.top) / r.height) * 100 - 5)); el.style.left = x + '%'; el.style.top = y + '%'; p.city[it.e] = { x, y }; };
        const up = () => { el.classList.remove('lift'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); MM.save(); MM.sfx.drop(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      scene.appendChild(el);
    });
    if (!unlocked.length) scene.appendChild(h('div', { class: 'city-empty' }, T('Câștigă prima stea ca să începi să-ți construiești orașul!', 'Earn your first star to start building your city!')));
    return h('div', { class: 'view city-view' }, crumbs([[T('Acasă', 'Home'), '#/'], [T('Orașul meu', 'My city')]]),
      h('h1', null, MM.icon.ui('city', 28), ' ' + T('Orașul lui ', 'City of ') + p.name),
      h('p', null, T('Fiecare exercițiu reușit îți aduce o stea ★. Cu stelele deblochezi clădiri, mașini și surprize. Trage-le oriunde vrei în oraș!', 'Every solved exercise earns a star ★. Stars unlock buildings, vehicles and surprises. Drag them anywhere in your city!')),
      scene,
      h('h2', { class: 'section-title' }, T('Colecția', 'Collection') + ` (${unlocked.length}/${MM.cityItems.length})`),
      h('div', { class: 'collection' }, MM.cityItems.map(it => h('div', { class: 'coll-item' + (it.at <= p.stars ? ' on' : '') }, h('span', { class: 'ce' }, it.e), h('small', null, it.at <= p.stars ? MM.tx(it.n) : it.at + ' ★')))));
  }

  // ---------- PARENTS ----------
  function parents() {
    const p = MM.profile();
    const nameIn = h('input', { class: 'text-in', value: p.name, maxlength: 20, 'aria-label': T('Nume', 'Name') });
    let av = p.avatar;
    const avs = h('div', { class: 'avatars' }, AVATARS.map(a => h('button', { type: 'button', class: 'av' + (a === av ? ' on' : ''), onclick: e => { av = a; avs.querySelectorAll('.av').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, a)));
    const rows = MM.areas.map(a => matsOf(a.id).map(m => { const w = (p.progress[m.id] || {}).wins || 0; return h('tr', null, h('td', null, MM.tx(m.title)), h('td', null, String(w)), h('td', null, stars(w))); }));
    return h('div', { class: 'view parents' }, crumbs([[T('Acasă', 'Home'), '#/'], [T('Pentru părinți', 'For parents')]]),
      h('h1', null, MM.icon.ui('parents', 28), ' ' + T('Pentru părinți și educatori', 'For parents & teachers')),
      h('div', { class: 'card' }, h('h2', null, T('Profilul copilului', 'Child profile')),
        h('div', { class: 'profiles' }, MM.state.profiles.map(q => h('button', { type: 'button', class: 'prof' + (q.id === p.id ? ' on' : ''), onclick: () => { MM.state.current = q.id; MM.save(); applyStatic(); route(); } }, h('span', { class: 'pav' }, q.avatar), q.name, h('small', null, q.stars + ' ★')))),
        h('label', null, T('Nume: ', 'Name: '), nameIn), avs,
        h('div', { class: 'toolbar' },
          MM.btn(T('Salvează', 'Save'), () => { p.name = nameIn.value.trim() || p.name; p.avatar = av; MM.save(); MM.toast(T('Salvat ✓', 'Saved ✓'), 'good'); route(); }, 'btn-gold'),
          MM.btn(T('+ Copil nou', '+ New child'), () => { const n = prompt(T('Numele copilului:', 'Child name:')); if (n) { MM.newProfile(n.trim().slice(0, 20), MM.pick(AVATARS)); applyStatic(); route(); } }),
          MM.state.profiles.length > 1 ? MM.btn(T('Șterge profilul', 'Delete profile'), () => { if (confirm(T('Ștergi profilul ' + p.name + '?', 'Delete profile ' + p.name + '?'))) { MM.state.profiles = MM.state.profiles.filter(q => q.id !== p.id); MM.state.current = MM.state.profiles[0].id; MM.save(); applyStatic(); route(); } }, 'btn-danger') : null,
          MM.btn(T('Resetează progresul', 'Reset progress'), () => { if (confirm(T('Ștergi tot progresul lui ' + p.name + '?', 'Erase all progress of ' + p.name + '?'))) { p.progress = {}; p.stars = 0; p.city = {}; MM.save(); applyStatic(); route(); } }, 'btn-danger'))),
      h('div', { class: 'card' }, h('h2', null, T('Setări', 'Settings')),
        h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: MM.state.sound, onchange: e => { MM.state.sound = e.target.checked; MM.save(); applyStatic(); } }), ' ' + T('Efecte sonore', 'Sound effects')),
        h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: MM.state.voice, onchange: e => { MM.state.voice = e.target.checked; MM.save(); if (!MM.state.voice && MM.voice) MM.voice.stop(); } }), ' ' + T('Voce (citește numerele cu voce tare)', 'Voice (reads numbers aloud)'))),
      h('div', { class: 'card' }, h('h2', null, T('Despre metodă', 'About the method')),
        h('p', null, T('Aplicația urmează parcursul matematic Montessori: de la concret la abstract. Copilul începe cu cantitatea (tijele, fusele, mărgelele), învață simbolul (cifrele de șmirghel, cartonașele), înțelege sistemul zecimal cu mărgelele aurii și apoi trece treptat, prin jocul cu ștampile, ramele cu mărgele și tabla de șah, la calculul pe hârtie.', 'The app follows the Montessori mathematics journey: from concrete to abstract. The child starts with quantity (rods, spindles, beads), learns the symbol (sandpaper numerals, cards), understands the decimal system with the golden beads and then gradually moves, through the stamp game, bead frames and checkerboard, to calculation on paper.')),
        h('p', null, T('Culorile sunt cele ale materialelor reale: barele de mărgele 1 roșu, 2 verde, 3 roz, 4 galben, 5 albastru deschis, 6 mov, 7 alb, 8 maro, 9 albastru închis, 10 auriu; ierarhiile: unități verde, zeci albastru, sute roșu, mii verde.', 'Colours match the real materials: bead bars 1 red, 2 green, 3 pink, 4 yellow, 5 light blue, 6 purple, 7 white, 8 brown, 9 dark blue, 10 golden; hierarchies: units green, tens blue, hundreds red, thousands green.')),
        h('p', null, T('Aplicația virtuală nu înlocuiește materialele reale și prezentarea făcută de un adult pregătit; este un sprijin pentru repetare, acasă sau în clasă. Fiecare exercițiu se adaptează: după câteva reușite, numerele devin mai mari (nivelurile 1–4). Progresul se salvează doar pe acest dispozitiv.', 'The virtual app does not replace the real materials and a presentation by a trained adult; it supports practice at home or in class. Exercises adapt: after a few successes numbers grow (levels 1–4). Progress is saved only on this device.'))),
      h('div', { class: 'card' }, h('h2', null, T('Progresul lui ', 'Progress of ') + p.name), h('table', { class: 'prog-table' }, h('thead', null, h('tr', null, h('th', null, T('Material', 'Material')), h('th', null, '★'), h('th', null, T('Nivel', 'Level')))), h('tbody', null, rows))));
  }

  function notFound() { return h('div', { class: 'view' }, h('h1', null, T('Pagina nu există', 'Page not found')), h('a', { class: 'btn', href: '#/' }, T('Acasă', 'Home'))); }

  function route() {
    const hash = location.hash.replace(/^#\/?/, ''); const [k, v] = hash.split('/');
    let view;
    if (!k) view = home(); else if (k === 'a') view = area(v); else if (k === 'm') view = material(v); else if (k === 'oras') view = city(); else if (k === 'parinti') view = parents(); else if (k === 'toate') view = all(); else view = notFound();
    try { if (MM.voice && MM.voice.stop) MM.voice.stop(); else if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    app.innerHTML = ''; app.appendChild(view); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  applyStatic(); route();
  MM.route = route;
})();
