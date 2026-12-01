/* Bundled teacher-voice clips (Alina / Sonia). Fallback: speechSynthesis. */
(function (MM) {
  const BASE = 'voice/';
  const PREFIXES = {
    ro: ['formează pe ramă numărul', 'adu cantitatea pentru', 'arată-mi cifra', 'formează numărul', 'citește numărul', 'arată-mi', 'adu-mi', 'pe tavă ai', 'ai format', 'ai scris', 'ai colorat'],
    en: ['make on the frame the number', 'bring the quantity for', 'show me the numeral', 'make the number', 'read the number', 'bring me', 'show me', 'your tray has', 'you made', 'you wrote', 'you coloured']
  };
  const OPS = {
    ro: [['împărțit la', 'împărțit la'], ['ori', 'ori'], ['plus', 'plus'], ['minus', 'minus'], ['egal', 'egal']],
    en: [['divided by', 'divided by'], ['times', 'times'], ['plus', 'plus'], ['minus', 'minus'], ['equals', 'equals']]
  };

  function norm(s) {
    s = String(s || '').trim().toLowerCase();
    s = s.replace(/ţ/g, 'ț').replace(/ş/g, 'ș');
    s = s.replace(/[“”„"'«»]/g, '');
    s = s.replace(/\s+/g, ' ');
    return s.replace(/^[\s.!?:;,\-–—]+|[\s.!?:;,\-–—]+$/g, '');
  }
  function starts(n, p) { return n === p || n.startsWith(p + ' ') || n.startsWith(p + ':') || n.startsWith(p + ','); }

  const V = MM.voice = {
    manifest: null,
    _loading: null,
    _token: 0,
    _audio: null,
    _queue: [],
    _playing: false
  };

  V.stop = function () {
    V._token++;
    V._queue = [];
    V._playing = false;
    if (V._audio) { try { V._audio.pause(); V._audio.removeAttribute('src'); V._audio.load(); } catch (e) {} }
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  };

  function loadManifest() {
    if (V.manifest) return Promise.resolve(V.manifest);
    if (V._loading) return V._loading;
    V._loading = fetch(BASE + 'manifest.json').then(r => {
      if (!r.ok) throw new Error('manifest ' + r.status);
      return r.json();
    }).then(m => { V.manifest = m; return m; }).catch(() => {
      V._loading = null;
      return null;
    });
    return V._loading;
  }

  const cache = new Map();
  function loadClip(url) {
    if (cache.has(url)) return cache.get(url);
    const p = new Promise((resolve, reject) => {
      const a = new Audio();
      a.preload = 'auto';
      const ok = () => { a.removeEventListener('error', bad); resolve(a); };
      const bad = () => { cache.delete(url); reject(new Error('audio ' + url)); };
      a.addEventListener('canplaythrough', ok, { once: true });
      a.addEventListener('error', bad, { once: true });
      a.src = url;
      a.load();
    });
    cache.set(url, p);
    return p;
  }

  function phraseUrl(lang, text) {
    const m = V.manifest;
    if (!m || !m.phrases || !m.phrases[lang]) return null;
    const rel = m.phrases[lang][norm(text)];
    return rel ? BASE + rel : null;
  }

  function numUrl(lang, rel) { return BASE + lang + '/n/' + rel; }

  function clipsForNumber(n, lang) {
    n = Math.round(Number(n));
    if (!(n >= 0) || n > 999999999) return null;
    const out = [];
    const nClip = (k) => out.push({ url: numUrl(lang, k), gap: 70 });
    if (lang === 'en') {
      if (n <= 100) { nClip(String(n).padStart(3, '0') + '.mp3'); return out; }
      const mil = Math.floor(n / 1000000), rest = n % 1000000;
      const th = Math.floor(rest / 1000), r = rest % 1000;
      function enBelowThousand(x, leadAnd) {
        if (x <= 100) {
          if (leadAnd && x > 0 && x < 100) nClip('and.mp3');
          if (x > 0 || !leadAnd) nClip(String(x).padStart(3, '0') + '.mp3');
          return;
        }
        const h = Math.floor(x / 100), rem = x % 100;
        if (h) nClip('h' + h + '.mp3');
        if (rem) { nClip('and.mp3'); nClip(String(rem).padStart(3, '0') + '.mp3'); }
      }
      if (mil) {
        if (mil === 1) nClip('one-million.mp3');
        else { enBelowThousand(mil, false); nClip('million.mp3'); }
      }
      if (th) {
        if (th === 1) nClip('one-thousand.mp3');
        else { enBelowThousand(th, false); nClip('thousand.mp3'); }
      }
      if (r) enBelowThousand(r, !!(th || mil));
      return out;
    }
    // ro
    if (n <= 100) { nClip(String(n).padStart(3, '0') + '.mp3'); return out; }
    const mil = Math.floor(n / 1000000), rest = n % 1000000;
    const th = Math.floor(rest / 1000), r = rest % 1000;
    function roBelowThousand(x, fem) {
      if (x <= 100 && !fem) { nClip(String(x).padStart(3, '0') + '.mp3'); return; }
      const h = Math.floor(x / 100), rem = x % 100;
      if (h) nClip('h' + h + '.mp3');
      if (rem) {
        if (fem && rem <= 2) nClip(rem === 1 ? 'una.mp3' : 'doua.mp3');
        else if (fem && rem > 20 && (rem % 10 === 1 || rem % 10 === 2) && rem % 10) nClip(String(rem).padStart(3, '0') + 'f.mp3');
        else if (rem <= 100) nClip(String(rem).padStart(3, '0') + '.mp3');
        else nClip(String(rem).padStart(3, '0') + '.mp3');
      } else if (!h) nClip('000.mp3');
    }
    if (mil) {
      if (mil === 1) nClip('un-milion.mp3');
      else if (mil === 2) nClip('doua-milioane.mp3');
      else if (mil < 20) { roBelowThousand(mil, false); nClip('milioane.mp3'); }
      else { roBelowThousand(mil, false); nClip('de-milioane.mp3'); }
    }
    if (th) {
      if (th === 1) nClip('o-mie.mp3');
      else if (th === 2) nClip('doua-mii.mp3');
      else if (th < 20) { roBelowThousand(th, false); nClip('mii.mp3'); }
      else { roBelowThousand(th, true); nClip('de-mii.mp3'); }
    }
    if (r) roBelowThousand(r, false);
    return out;
  }

  function parsePlainNumber(s) {
    const t = String(s).trim();
    if (/^\d{1,3}([.,]\d{3})+$/.test(t) || /^\d+$/.test(t)) {
      const n = MM.parseNum(t);
      if (Number.isFinite(n)) return n;
    }
    return null;
  }

  // Greedy parse of number-words using MM.words as the source of truth.
  function parseWordNumber(s, lang) {
    const t = norm(s);
    if (!t) return null;
    const plain = parsePlainNumber(t);
    if (plain != null) return plain;
    // exact match for 0..100 and a few landmarks
    const cacheKey = lang;
    if (!parseWordNumber._maps) parseWordNumber._maps = {};
    let map = parseWordNumber._maps[cacheKey];
    if (!map) {
      map = parseWordNumber._maps[cacheKey] = new Map();
      for (let i = 0; i <= 100; i++) map.set(norm(MM.words(i, lang)), i);
      for (let h = 1; h <= 9; h++) map.set(norm(MM.words(h * 100, lang)), h * 100);
      if (lang === 'ro') {
        for (let t = 2; t <= 9; t++) for (const u of [1, 2]) {
          const n = t * 10 + u;
          map.set(norm(MM.words(n, lang).replace(/unu$/, 'una').replace(/doi$/, 'două')), n);
        }
        map.set('una', 1); map.set('două', 2);
      }
    }
    if (map.has(t)) return map.get(t);
    // Try MM.words of composed candidates by recursive grammar
    return parseWordsGrammar(t, lang);
  }

  function parseWordsGrammar(t, lang) {
    if (lang === 'en') return parseEnGrammar(t);
    return parseRoGrammar(t);
  }
  function mapSmall(t, lang) {
    const m = parseWordNumber._maps[lang];
    return m && m.has(t) ? m.get(t) : null;
  }
  function parseRoGrammar(t) {
    const tryOnce = (s) => {
      // million
      const milForms = [
        ['un milion', 1], ['două milioane', 2]
      ];
      for (const [w, k] of milForms) {
        if (s === w) return k * 1e6;
        if (starts(s, w)) {
          const rest = parseRoGrammar(s.slice(w.length).trim());
          if (rest != null) return k * 1e6 + rest;
        }
      }
      const mDe = s.match(/^(.*) de milioane(?:\s+(.*))?$/);
      if (mDe) {
        const a = mapSmall(mDe[1], 'ro') != null ? mapSmall(mDe[1], 'ro') : parseRoBelowThousand(mDe[1]);
        if (a != null && a >= 20) return a * 1e6 + (mDe[2] ? (parseRoGrammar(mDe[2]) || 0) : 0);
      }
      const mMi = s.match(/^(.*) milioane(?:\s+(.*))?$/);
      if (mMi) {
        const a = mapSmall(mMi[1], 'ro') != null ? mapSmall(mMi[1], 'ro') : parseRoBelowThousand(mMi[1]);
        if (a != null && a >= 3 && a < 20) return a * 1e6 + (mMi[2] ? (parseRoGrammar(mMi[2]) || 0) : 0);
      }
      if (s === 'o mie') return 1000;
      if (s === 'două mii') return 2000;
      if (starts(s, 'o mie')) {
        const r = parseRoBelowThousand(s.slice('o mie'.length).trim());
        return r != null ? 1000 + r : 1000;
      }
      if (starts(s, 'două mii')) {
        const r = parseRoBelowThousand(s.slice('două mii'.length).trim());
        return r != null ? 2000 + r : 2000;
      }
      const tDe = s.match(/^(.*) de mii(?:\s+(.*))?$/);
      if (tDe) {
        const a = parseRoBelowThousand(tDe[1], true);
        if (a != null && a >= 20) return a * 1000 + (tDe[2] ? (parseRoBelowThousand(tDe[2]) || 0) : 0);
      }
      const tM = s.match(/^(.*) mii(?:\s+(.*))?$/);
      if (tM) {
        const a = parseRoBelowThousand(tM[1]);
        if (a != null && a >= 3 && a < 20) return a * 1000 + (tM[2] ? (parseRoBelowThousand(tM[2]) || 0) : 0);
      }
      return parseRoBelowThousand(s);
    };
    return tryOnce(t);
  }
  function parseRoBelowThousand(s, fem) {
    s = norm(s);
    if (!s) return null;
    const sm = mapSmall(s, 'ro');
    if (sm != null) return sm;
    const hundreds = [['o sută', 1], ['două sute', 2], ['trei sute', 3], ['patru sute', 4], ['cinci sute', 5], ['șase sute', 6], ['șapte sute', 7], ['opt sute', 8], ['nouă sute', 9]];
    for (const [w, h] of hundreds) {
      if (s === w) return h * 100;
      if (starts(s, w)) {
        const rest = s.slice(w.length).trim();
        const r = mapSmall(rest, 'ro');
        if (r != null) return h * 100 + r;
        if (fem) {
          const femMap = parseWordNumber._maps['ro'];
          if (femMap && femMap.has(rest)) return h * 100 + femMap.get(rest);
        }
      }
    }
    return null;
  }
  function parseEnGrammar(t) {
    t = t.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
    let n = 0, rest = t;
    const take = (w) => { if (starts(rest, w)) { rest = rest.slice(w.length).trim(); return true; } return false; };
    function takeSmall() {
      // 1-999
      const hundreds = ['one','two','three','four','five','six','seven','eight','nine'];
      let v = 0, s = rest;
      for (let h = 1; h <= 9; h++) {
        if (starts(s, hundreds[h-1] + ' hundred')) {
          v = h * 100;
          s = s.slice((hundreds[h-1] + ' hundred').length).trim();
          if (s.startsWith('and ')) s = s.slice(4);
          break;
        }
      }
      const m = parseWordNumber._maps['en'];
      // longest small
      let best = null, bestK = '';
      if (m) m.forEach((num, k) => { if (num <= 100 && (s === k || starts(s, k)) && k.length >= bestK.length) { best = num; bestK = k; } });
      if (best != null) { v += best; s = s.slice(bestK.length).trim(); }
      else if (!v) return null;
      rest = s;
      return v;
    }
    // million
    const save = rest;
    const mil = takeSmall();
    if (mil != null && take('million')) n += mil * 1e6;
    else rest = save;
    const save2 = rest;
    const th = takeSmall();
    if (th != null && take('thousand')) n += th * 1000;
    else rest = save2;
    if (take('and')) { /* optional */ }
    if (rest) {
      const r = takeSmall();
      if (r == null || rest) {
        // failed leftover
        if (!n) return null;
        return n; // ignore leftover? safer null if leftover
      }
      n += r;
    }
    return n || (t === 'zero' ? 0 : n);
  }

  function planText(text, lang) {
    const raw = String(text == null ? '' : text).trim();
    if (!raw) return [];
    const nPlain = (typeof text === 'number' && Number.isFinite(text)) ? text : parsePlainNumber(raw);
    if (nPlain != null && /^\d/.test(raw)) return clipsForNumber(nPlain, lang) || fallbackParts(raw, lang);
    const url = phraseUrl(lang, raw);
    if (url) return [{ url, text: raw, gap: 120 }];
    const nrm = norm(raw);
    const prefs = (PREFIXES[lang] || []).slice().sort((a, b) => b.length - a.length);
    for (const p of prefs) {
      const pn = norm(p);
      if (starts(nrm, pn)) {
        const rest = nrm.slice(pn.length).trim();
        const pu = phraseUrl(lang, p);
        const num = parseWordNumber(rest, lang);
        if (pu && num != null) return [{ url: pu, text: p, gap: 90 }].concat(clipsForNumber(num, lang) || fallbackParts(rest, lang));
        if (pu && !rest) return [{ url: pu, text: p, gap: 120 }];
      }
    }
    const asNum = parseWordNumber(nrm, lang);
    if (asNum != null) return clipsForNumber(asNum, lang) || fallbackParts(raw, lang);
    const ops = planOps(nrm, lang);
    if (ops) return ops;
    // split sentences if each is a known phrase or number
    const bits = raw.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
    if (bits.length > 1) {
      const planned = [];
      let all = true;
      for (const b of bits) {
        const part = planText(b, lang);
        if (!part.length || part.some(x => x.fallback)) { all = false; break; }
        part[part.length - 1].gap = 280;
        planned.push.apply(planned, part);
      }
      if (all) return planned;
    }
    return fallbackParts(raw, lang);
  }

  function planOps(nrm, lang) {
    const ops = OPS[lang] || [];
    // find an operator in the middle
    for (const [w] of ops) {
      const i = nrm.indexOf(' ' + w + ' ');
      if (i < 0) continue;
      const left = nrm.slice(0, i).trim();
      const right = nrm.slice(i + w.length + 2).trim();
      // right may itself contain "egal 12"
      const leftN = parseWordNumber(left, lang);
      const ou = phraseUrl(lang, w);
      if (leftN == null || !ou) continue;
      const eq = ops.find(o => o[0] === (lang === 'ro' ? 'egal' : 'equals'));
      const eqW = eq && eq[0];
      let midRight = right, afterEq = null;
      if (eqW && right.includes(' ' + eqW + ' ')) {
        const j = right.indexOf(' ' + eqW + ' ');
        midRight = right.slice(0, j).trim();
        afterEq = right.slice(j + eqW.length + 2).trim();
      } else if (eqW && right.startsWith(eqW + ' ')) {
        midRight = '';
        afterEq = right.slice(eqW.length).trim();
      }
      const midN = midRight ? parseWordNumber(midRight, lang) : null;
      if (midRight && midN == null) continue;
      const parts = clipsForNumber(leftN, lang).concat([{ url: ou, text: w, gap: 80 }]);
      if (midN != null) parts.push.apply(parts, clipsForNumber(midN, lang));
      if (afterEq != null) {
        const eu = phraseUrl(lang, eqW);
        const rn = parseWordNumber(afterEq, lang);
        if (eu && rn != null) {
          parts.push({ url: eu, text: eqW, gap: 80 });
          parts.push.apply(parts, clipsForNumber(rn, lang));
          return parts;
        }
      } else return parts;
    }
    return null;
  }

  function fallbackParts(text, lang) {
    return [{ fallback: text, lang, gap: 80 }];
  }

  function playFallback(text, lang, token) {
    return new Promise(resolve => {
      if (!('speechSynthesis' in window) || !text) return resolve();
      try {
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang === 'en' ? 'en-GB' : 'ro-RO';
        const voices = speechSynthesis.getVoices() || [];
        const v = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lang === 'en' ? 'en' : 'ro'));
        if (v) u.voice = v;
        u.rate = 0.9;
        const done = () => { u.onend = u.onerror = null; resolve(); };
        u.onend = done; u.onerror = done;
        if (token !== V._token) return resolve();
        speechSynthesis.speak(u);
        setTimeout(done, Math.min(20000, 800 + String(text).length * 80));
      } catch (e) { resolve(); }
    });
  }

  function playUrl(url, token) {
    return loadClip(url).then(a => new Promise((resolve, reject) => {
      if (token !== V._token) return resolve();
      V._audio = a;
      const done = ok => () => { a.onended = a.onerror = null; ok(); };
      a.onended = done(resolve);
      a.onerror = done(() => reject(new Error('play')));
      try { a.currentTime = 0; } catch (e) {}
      const p = a.play();
      if (p && p.catch) p.catch(() => reject(new Error('play')));
    }));
  }

  function delay(ms, token) {
    return new Promise(r => setTimeout(() => r(), ms)).then(() => { if (token !== V._token) return; });
  }

  async function runQueue(items, token) {
    V._playing = true;
    // preload first few
    items.slice(0, 3).forEach(it => { if (it.url) loadClip(it.url).catch(() => {}); });
    for (let i = 0; i < items.length; i++) {
      if (token !== V._token) break;
      const it = items[i];
      if (items[i + 1] && items[i + 1].url) loadClip(items[i + 1].url).catch(() => {});
      try {
        if (it.fallback) await playFallback(it.fallback, it.lang || MM.lang(), token);
        else if (it.url) await playUrl(it.url, token);
      } catch (e) {
        if (it.text || it.fallback) await playFallback(it.text || it.fallback, it.lang || MM.lang(), token);
      }
      if (token !== V._token) break;
      if (it.gap) await delay(it.gap, token);
    }
    if (token === V._token) V._playing = false;
  }

  function enqueue(items, opts) {
    opts = opts || {};
    if (!items || !items.length) return;
    if (opts.queue && (V._playing || V._queue.length)) {
      Array.prototype.push.apply(V._queue, items);
      return;
    }
    V.stop();
    const t = V._token;
    V._queue = items;
    runQueue(V._queue, t).then(() => { if (t === V._token) { V._queue = []; V._playing = false; } });
  }

  V.plan = planText;
  V.clipsForNumber = clipsForNumber;
  V.norm = norm;
  V.speakText = function (text, opts) {
    opts = opts || {};
    const lang = opts.lang || MM.lang();
    loadManifest().then(m => {
      const items = planText(text, lang);
      if (!m) items.forEach(it => { if (it.url) { it.fallback = it.text || text; it.url = null; } });
      enqueue(items, opts);
    });
  };

  V.speakNumber = function (n, opts) {
    opts = opts || {};
    const lang = opts.lang || MM.lang();
    loadManifest().then(m => {
      enqueue(clipsForNumber(n, lang) || fallbackParts(MM.words(n, lang), lang), opts);
    });
  };

  V.speakPresentation = function (id, title, steps, opts) {
    opts = opts || {};
    const lang = MM.lang();
    loadManifest().then(m => {
      const items = [];
      if (title) {
        const u = phraseUrl(lang, title);
        if (u) items.push({ url: u, text: title, gap: 280 });
        else items.push.apply(items, planText(title, lang));
        if (items.length) items[items.length - 1].gap = 280;
      }
      (steps || []).forEach((s, i) => {
        const rel = m && m.present && m.present[lang] && i < m.present[lang][id] ? BASE + lang + '/present/' + id + '-' + i + '.mp3' : null;
        if (rel) items.push({ url: rel, text: s, gap: 320 });
        else items.push.apply(items, planText(s, lang).map((p, k, arr) => (k === arr.length - 1 ? Object.assign(p, { gap: 320 }) : p)));
      });
      enqueue(items, opts);
    });
  };

  MM.say = function (text, opts) {
    if (!MM.state.voice) return;
    opts = opts || {};
    if (text && typeof text === 'object' && !Array.isArray(text)) {
      if (text.n != null && text.prefix) {
        V.speakText(String(text.prefix) + ' ' + MM.words(text.n), opts);
        return;
      }
      if (text.n != null) { V.speakNumber(text.n, opts); return; }
      if (text.text) { V.speakText(text.text, opts); return; }
      return;
    }
    if (typeof text === 'number' && Number.isFinite(text)) { V.speakNumber(text, opts); return; }
    V.speakText(String(text == null ? '' : text), opts);
  };

  MM.sayPresentation = function (id, title, steps) {
    if (!MM.state.voice) return;
    V.speakPresentation(id, title, steps);
  };

  // Warm the manifest once the page is idle so the first tap is instant.
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => { if (MM.state.voice) loadManifest(); });
  else setTimeout(() => { if (MM.state.voice) loadManifest(); }, 800);
})(window.MM);
