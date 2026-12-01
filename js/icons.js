/* Custom SVG icons (areas, UI, city buildings) — no emoji placeholders */
(function () {
  'use strict';
  const MM = window.MM, h = MM.h;

  function svg(vb, w, html, cls) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', vb); el.setAttribute('width', w); el.setAttribute('height', w);
    el.setAttribute('aria-hidden', 'true'); el.classList.add('ui-svg'); if (cls) el.classList.add(cls);
    el.innerHTML = html; return el;
  }
  const S = (vb, html) => (size) => svg(vb, size || 48, html);

  const area = {
    sensorial: S('0 0 64 64', `
      <rect x="6" y="40" width="52" height="8" rx="1.5" fill="#f3a3b9"/>
      <polygon points="10,40 18,28 26,40" fill="#ffd5e2"/>
      <polygon points="26,40 26,28 18,28" fill="#de7492"/>
      <rect x="16" y="28" width="32" height="8" rx="1" fill="#f3a3b9"/>
      <polygon points="18,28 24,18 34,28" fill="#ffd5e2"/>
      <polygon points="34,28 34,18 24,18" fill="#de7492"/>
      <rect x="24" y="18" width="16" height="8" rx="1" fill="#f3a3b9"/>
      <polygon points="26,18 32,10 38,18" fill="#ffd5e2"/>
      <polygon points="38,18 38,10 32,10" fill="#de7492"/>
      <rect x="28" y="10" width="8" height="6" rx="1" fill="#f8c0d0"/>`),
    numeration: S('0 0 64 64', `
      <g transform="translate(6,18)">
        <rect x="0" y="20" width="8" height="14" rx="2" fill="#e53935"/>
        <rect x="10" y="12" width="16" height="22" rx="2" fill="#e53935"/>
        <rect x="10" y="12" width="8" height="22" fill="#1e63c4"/>
        <rect x="28" y="4" width="24" height="30" rx="2" fill="#e53935"/>
        <rect x="28" y="4" width="8" height="30" fill="#1e63c4"/>
        <rect x="44" y="4" width="8" height="30" fill="#1e63c4"/>
        <rect x="0" y="34" width="52" height="6" rx="2" fill="#c99559"/>
      </g>`),
    decimal: S('0 0 64 64', `
      <ellipse cx="32" cy="58" rx="16" ry="3" fill="rgba(0,0,0,.15)"/>
      ${''}`),
    operations: S('0 0 64 64', `
      <rect x="8" y="8" width="22" height="22" rx="6" fill="#f2b632"/>
      <path d="M19 14 v10 M14 19 h10" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="34" y="8" width="22" height="22" rx="6" fill="#1e63c4"/>
      <path d="M41 19 h10" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="8" y="34" width="22" height="22" rx="6" fill="#2e8b3e"/>
      <path d="M14 40 l7 8 9-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="34" y="34" width="22" height="22" rx="6" fill="#c62828"/>
      <path d="M41 41 h10 M46 36 v10" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`),
    memorization: S('0 0 64 64', `
      <rect x="8" y="10" width="48" height="44" rx="6" fill="#fff8ea" stroke="#c48a4b" stroke-width="3"/>
      <rect x="8" y="10" width="48" height="10" rx="6" fill="#1f3a6b"/>
      <rect x="8" y="16" width="48" height="4" fill="#1f3a6b"/>
      <g fill="#1f3a6b" font-family="Nunito,sans-serif" font-weight="800" font-size="7">
        <text x="16" y="32">2</text><text x="28" y="32">4</text><text x="40" y="32">6</text>
        <text x="16" y="44">3</text><text x="28" y="44">6</text><text x="40" y="44">9</text>
      </g>`),
    abstraction: S('0 0 64 64', `
      <rect x="6" y="8" width="52" height="48" rx="6" fill="#c99559" stroke="#8a5a28" stroke-width="2"/>
      <rect x="10" y="12" width="44" height="40" rx="3" fill="#fff8ea"/>
      <g>
        <line x1="14" y1="20" x2="50" y2="20" stroke="#8d8d8d" stroke-width="1.6"/>
        <line x1="14" y1="32" x2="50" y2="32" stroke="#8d8d8d" stroke-width="1.6"/>
        <line x1="14" y1="44" x2="50" y2="44" stroke="#8d8d8d" stroke-width="1.6"/>
        <circle cx="18" cy="20" r="4" fill="url(#bg-green)"/><circle cx="26" cy="20" r="4" fill="url(#bg-green)"/>
        <circle cx="18" cy="32" r="4" fill="url(#bg-blue)"/><circle cx="26" cy="32" r="4" fill="url(#bg-blue)"/><circle cx="34" cy="32" r="4" fill="url(#bg-blue)"/>
        <circle cx="18" cy="44" r="4" fill="url(#bg-red)"/>
      </g>`),
    fractions: S('0 0 64 64', `
      <circle cx="32" cy="32" r="24" fill="#f6ecd9" stroke="#7a1a1a" stroke-width="1.5"/>
      <path d="M32 32 L32 8 A24 24 0 0 1 56 32 Z" fill="#d32f2f" stroke="#7a1a1a" stroke-width="1.2"/>
      <path d="M32 32 L56 32 A24 24 0 0 1 32 56 Z" fill="#d32f2f" stroke="#7a1a1a" stroke-width="1.2"/>
      <path d="M32 32 L32 56 A24 24 0 0 1 8 32 Z" fill="#f6ecd9" stroke="#7a1a1a" stroke-width="1.2"/>
      <path d="M32 32 L8 32 A24 24 0 0 1 32 8 Z" fill="#f6ecd9" stroke="#7a1a1a" stroke-width="1.2"/>
      <circle cx="32" cy="32" r="3.2" fill="#d9b16a" stroke="#7a5a2a"/>`),
    decimals: S('0 0 64 64', `
      <rect x="6" y="10" width="12" height="44" rx="3" fill="#2e8b3e"/>
      <rect x="22" y="10" width="12" height="44" rx="3" fill="#90caf9"/>
      <rect x="36" y="10" width="12" height="44" rx="3" fill="#f8bbd0"/>
      <rect x="50" y="10" width="8" height="44" rx="3" fill="#a5d6a7"/>
      <rect x="19" y="10" width="2.4" height="44" fill="#1f3a6b"/>
      <g fill="#fff" opacity=".85">
        <circle cx="12" cy="20" r="3"/><circle cx="12" cy="32" r="3"/>
        <circle cx="28" cy="24" r="3"/><circle cx="28" cy="36" r="3"/><circle cx="28" cy="48" r="3"/>
        <circle cx="42" cy="28" r="3"/>
      </g>`),
    squares: S('0 0 64 64', `
      <polygon points="16,38 40,38 52,26 28,26" fill="#fbe399" stroke="#8a5a10"/>
      <polygon points="40,38 52,26 52,50 40,62" fill="#c98918" stroke="#8a5a10"/>
      <polygon points="16,38 40,38 40,62 16,62" fill="#f2b632" stroke="#8a5a10"/>
      <g stroke="rgba(80,40,0,.25)" stroke-width=".6">
        <line x1="16" y1="46" x2="40" y2="46"/><line x1="16" y1="54" x2="40" y2="54"/>
        <line x1="24" y1="38" x2="24" y2="62"/><line x1="32" y1="38" x2="32" y2="62"/>
      </g>`),
    geometry: S('0 0 64 64', `
      <polygon points="32,8 56,50 8,50" fill="#43a047" stroke="#1b5e20" stroke-width="1.5"/>
      <circle cx="20" cy="20" r="10" fill="#1e63c4" stroke="#0d47a1" stroke-width="1.2"/>
      <rect x="36" y="14" width="18" height="18" rx="1" fill="#fdd835" stroke="#f9a825" stroke-width="1.2" transform="rotate(20 45 23)"/>`),
    measure: S('0 0 64 64', `
      <circle cx="32" cy="32" r="24" fill="#fffaf0" stroke="#c48a4b" stroke-width="5"/>
      <g stroke="#5a4300" stroke-linecap="round">
        <line x1="32" y1="12" x2="32" y2="18" stroke-width="2.2"/>
        <line x1="32" y1="46" x2="32" y2="52" stroke-width="2.2"/>
        <line x1="12" y1="32" x2="18" y2="32" stroke-width="2.2"/>
        <line x1="46" y1="32" x2="52" y2="32" stroke-width="2.2"/>
      </g>
      <line x1="32" y1="32" x2="32" y2="18" stroke="#c62828" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="32" y1="32" x2="46" y2="32" stroke="#1e63c4" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="32" cy="32" r="3" fill="#333"/>`)
  };

  area.decimal = S('0 0 64 64', `
      <ellipse cx="22" cy="58" rx="16" ry="3" fill="rgba(0,0,0,.12)"/>
      <polygon points="4,30 18,22 32,30 18,38" fill="#fbe399" stroke="#8a5a10" stroke-width=".6"/>
      <polygon points="32,30 18,38 18,54 32,46" fill="#c98918" stroke="#8a5a10" stroke-width=".6"/>
      <polygon points="4,30 18,38 18,54 4,46" fill="#f2b632" stroke="#8a5a10" stroke-width=".6"/>
      <rect x="36" y="28" width="24" height="24" rx="2" fill="#e8b34a" stroke="#8a5a10"/>
      <g fill="#f2b632"><circle cx="39.0" cy="31.0" r="1.5"/><circle cx="43.2" cy="31.0" r="1.5"/><circle cx="47.4" cy="31.0" r="1.5"/><circle cx="51.6" cy="31.0" r="1.5"/><circle cx="55.8" cy="31.0" r="1.5"/><circle cx="39.0" cy="35.2" r="1.5"/><circle cx="43.2" cy="35.2" r="1.5"/><circle cx="47.4" cy="35.2" r="1.5"/><circle cx="51.6" cy="35.2" r="1.5"/><circle cx="55.8" cy="35.2" r="1.5"/><circle cx="39.0" cy="39.4" r="1.5"/><circle cx="43.2" cy="39.4" r="1.5"/><circle cx="47.4" cy="39.4" r="1.5"/><circle cx="51.6" cy="39.4" r="1.5"/><circle cx="55.8" cy="39.4" r="1.5"/><circle cx="39.0" cy="43.6" r="1.5"/><circle cx="43.2" cy="43.6" r="1.5"/><circle cx="47.4" cy="43.6" r="1.5"/><circle cx="51.6" cy="43.6" r="1.5"/><circle cx="55.8" cy="43.6" r="1.5"/><circle cx="39.0" cy="47.8" r="1.5"/><circle cx="43.2" cy="47.8" r="1.5"/><circle cx="47.4" cy="47.8" r="1.5"/><circle cx="51.6" cy="47.8" r="1.5"/><circle cx="55.8" cy="47.8" r="1.5"/></g>
      <rect x="50" y="8" width="6" height="18" rx="2" fill="#f2b632" stroke="#8a5a10" stroke-width=".5"/>
      <circle cx="44" cy="16" r="5" fill="url(#bg-gold-hi)" stroke="rgba(80,40,0,.3)" stroke-width=".4"/>`);

  const ui = {
    sound: S('0 0 24 24', `<path fill="#1f3a6b" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM16 6.3v1.6a6.5 6.5 0 0 1 0 8.2v1.6a8.1 8.1 0 0 0 0-11.4z"/>`),
    mute: S('0 0 24 24', `<path fill="#1f3a6b" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="#c62828" stroke-width="2" stroke-linecap="round"/>`),
    star: S('0 0 24 24', `<path fill="#f2b632" stroke="#c98918" stroke-width=".8" d="M12 2.4l2.6 6.3 6.8.6-5.1 4.6 1.5 6.7L12 16.8 6.2 20.6l1.5-6.7L2.6 9.3l6.8-.6z"/>`),
    city: S('0 0 24 24', `<path fill="#7cc3e8" d="M2 18h20v2H2z"/><path fill="#e57373" d="M4 10h5v8H4z"/><path fill="#64b5f6" d="M10 6h6v12h-6z"/><path fill="#81c784" d="M17 12h4v6h-4z"/><path fill="#ffd166" d="M5.2 12h.8v.8h-.8zm1.6 0h.8v.8h-.8zM5.2 14h.8v.8h-.8zm1.6 0h.8v.8h-.8zM11.2 8h1.2v1.2h-1.2zm2.2 0h1.2v1.2h-1.2zM11.2 10.4h1.2v1.2h-1.2zm2.2 0h1.2v1.2h-1.2z"/>`),
    parents: S('0 0 24 24', `<circle cx="8" cy="8" r="3.2" fill="#f2b632"/><circle cx="16" cy="9" r="2.8" fill="#4fc3f7"/><path fill="#1f3a6b" d="M3 19c.4-3.4 2.8-5.2 5.4-5.2S14 15.6 14.2 19H3zm9.2 0c.2-2.2 1.6-3.6 3.4-3.6 2 0 3.5 1.5 3.7 3.6H12.2z"/>`),
    book: S('0 0 24 24', `<path fill="#c62828" d="M4 4h7.2c.6 1.4 1.6 2 2.8 2H20v14h-6c-1.2 0-2.2-.6-2.8-2H4V4z"/><path fill="#fff8ea" d="M5.2 5.4V17H11c.5 1 1.3 1.4 2.2 1.4h5.6V6.8H13.2c-1 0-1.9-.5-2.4-1.4H5.2z"/>`),
    play: S('0 0 24 24', `<circle cx="12" cy="12" r="10" fill="#f2b632"/><path fill="#4a2f00" d="M10 8l7 4-7 4z"/>`)
  };

  /* Stylized city buildings (keyed by original emoji so saved positions stay valid) */
  const cityArt = {
    '🌳': `<ellipse cx="32" cy="58" rx="14" ry="3" fill="rgba(0,0,0,.15)"/><rect x="28" y="36" width="8" height="22" rx="2" fill="#8d5a2b"/><circle cx="32" cy="28" r="16" fill="#43a047"/><circle cx="22" cy="32" r="10" fill="#66bb6a"/><circle cx="42" cy="31" r="11" fill="#2e7d32"/>`,
    '🏠': `<ellipse cx="32" cy="58" rx="18" ry="3" fill="rgba(0,0,0,.15)"/><polygon points="8,32 32,10 56,32" fill="#c62828"/><polygon points="32,10 56,32 52,32 32,14" fill="#e57373"/><rect x="14" y="32" width="36" height="24" fill="#ffe0b2"/><rect x="14" y="32" width="36" height="4" fill="#ffcc80"/><rect x="28" y="40" width="10" height="16" fill="#6d4c41"/><rect x="18" y="38" width="8" height="8" fill="#81d4fa"/>`,
    '🌷': `<rect x="30" y="36" width="4" height="22" fill="#2e7d32"/><ellipse cx="24" cy="42" rx="8" ry="4" fill="#43a047"/><circle cx="32" cy="26" r="10" fill="#ec407a"/><circle cx="26" cy="22" r="6" fill="#f48fb1"/><circle cx="38" cy="22" r="6" fill="#f48fb1"/><circle cx="32" cy="26" r="3" fill="#fdd835"/>`,
    '🚗': `<ellipse cx="32" cy="50" rx="20" ry="3" fill="rgba(0,0,0,.15)"/><path d="M8 38h6l6-12h20l8 12h8v10H8z" fill="#e53935"/><path d="M22 26h16l5 10H16z" fill="#bbdefb"/><circle cx="18" cy="48" r="5.5" fill="#333"/><circle cx="18" cy="48" r="2.4" fill="#bbb"/><circle cx="46" cy="48" r="5.5" fill="#333"/><circle cx="46" cy="48" r="2.4" fill="#bbb"/>`,
    '🏫': `<rect x="8" y="22" width="48" height="34" fill="#fff8e1" stroke="#c9a227" stroke-width="1.5"/><polygon points="6,22 32,6 58,22" fill="#c62828"/><rect x="28" y="40" width="8" height="16" fill="#6d4c41"/><g fill="#81d4fa">${[12,20,36,44].map(x => `<rect x="${x}" y="28" width="6" height="7"/>`).join('')}</g><rect x="26" y="10" width="12" height="8" fill="#90caf9"/>`,
    '🐶': `<ellipse cx="32" cy="40" rx="16" ry="14" fill="#d7a86e"/><ellipse cx="18" cy="24" rx="7" ry="10" fill="#c48a4b"/><ellipse cx="46" cy="24" rx="7" ry="10" fill="#c48a4b"/><circle cx="26" cy="38" r="2.4" fill="#333"/><circle cx="38" cy="38" r="2.4" fill="#333"/><ellipse cx="32" cy="44" rx="3.2" ry="2.2" fill="#5d4037"/><ellipse cx="32" cy="50" rx="6" ry="3" fill="#f8bbd0"/>`,
    '🚌': `<ellipse cx="32" cy="52" rx="22" ry="3" fill="rgba(0,0,0,.15)"/><rect x="6" y="20" width="52" height="26" rx="4" fill="#f9a825"/><rect x="10" y="24" width="10" height="10" fill="#bbdefb"/><rect x="22" y="24" width="10" height="10" fill="#bbdefb"/><rect x="34" y="24" width="10" height="10" fill="#bbdefb"/><rect x="46" y="24" width="8" height="10" fill="#bbdefb"/><circle cx="18" cy="48" r="6" fill="#333"/><circle cx="46" cy="48" r="6" fill="#333"/>`,
    '⛲': `<ellipse cx="32" cy="58" rx="20" ry="4" fill="#90caf9"/><rect x="28" y="36" width="8" height="18" fill="#b0bec5"/><rect x="16" y="50" width="32" height="6" rx="2" fill="#90a4ae"/><circle cx="32" cy="28" r="5" fill="#4fc3f7"/><circle cx="22" cy="32" r="4" fill="#81d4fa" opacity=".85"/><circle cx="42" cy="32" r="4" fill="#81d4fa" opacity=".85"/>`,
    '🏥': `<rect x="10" y="16" width="44" height="40" fill="#eceff1"/><rect x="10" y="16" width="44" height="8" fill="#e53935"/><rect x="28" y="44" width="8" height="12" fill="#6d4c41"/><rect x="26" y="26" width="12" height="12" fill="#fff"/><path d="M29 32h6M32 29v6" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/>`,
    '🚑': `<ellipse cx="32" cy="52" rx="20" ry="3" fill="rgba(0,0,0,.15)"/><path d="M6 36h8l8-16h22v16h14v16H6z" fill="#fff"/><rect x="22" y="22" width="14" height="10" fill="#e53935"/><path d="M26 27h6M29 24v6" stroke="#fff" stroke-width="1.6"/><rect x="38" y="24" width="10" height="10" fill="#bbdefb"/><circle cx="18" cy="52" r="5.5" fill="#333"/><circle cx="46" cy="52" r="5.5" fill="#333"/>`,
    '🎡': `<circle cx="32" cy="28" r="18" fill="none" stroke="#5d4037" stroke-width="2.4"/><g stroke="#8d6e63" stroke-width="1.2">${[0,45,90,135].map(a => `<line x1="32" y1="28" x2="${32+18*Math.cos(a*Math.PI/180)}" y2="${28+18*Math.sin(a*Math.PI/180)}"/>`).join('')}</g><g fill="#e53935">${[0,45,90,135,180,225,270,315].map(a => `<circle cx="${32+18*Math.cos(a*Math.PI/180)}" cy="${28+18*Math.sin(a*Math.PI/180)}" r="3.2"/>`).join('')}</g><rect x="30" y="46" width="4" height="12" fill="#5d4037"/><polygon points="20,60 32,46 44,60" fill="#8d6e63"/>`,
    '🏪': `<rect x="8" y="24" width="48" height="32" fill="#ffe0b2"/><polygon points="6,24 32,8 58,24" fill="#1565c0"/><rect x="26" y="38" width="12" height="18" fill="#6d4c41"/><rect x="12" y="32" width="10" height="10" fill="#81d4fa"/><rect x="42" y="32" width="10" height="10" fill="#81d4fa"/><rect x="20" y="16" width="24" height="6" fill="#fff" opacity=".8"/>`,
    '🚒': `<ellipse cx="32" cy="52" rx="22" ry="3" fill="rgba(0,0,0,.15)"/><rect x="6" y="28" width="52" height="18" rx="3" fill="#e53935"/><rect x="8" y="18" width="16" height="12" fill="#e53935"/><rect x="10" y="20" width="8" height="8" fill="#bbdefb"/><rect x="28" y="20" width="4" height="10" fill="#b71c1c"/><circle cx="18" cy="50" r="6" fill="#333"/><circle cx="46" cy="50" r="6" fill="#333"/>`,
    '🏢': `<rect x="16" y="8" width="32" height="48" fill="#90a4ae"/><rect x="16" y="8" width="32" height="6" fill="#607d8b"/><g fill="#bbdefb">${[0,1,2,3,4].map(r => [0,1,2].map(c => `<rect x="${22+c*8}" y="${16+r*7}" width="5" height="5"/>`).join('')).join('')}</g><rect x="28" y="46" width="8" height="10" fill="#455a64"/>`,
    '🎠': `<ellipse cx="32" cy="58" rx="22" ry="3" fill="rgba(0,0,0,.12)"/><path d="M8 26 Q32 8 56 26 L52 32 Q32 16 12 32 Z" fill="#e53935"/><path d="M10 28 Q32 14 54 28" fill="none" stroke="#fdd835" stroke-width="2"/><rect x="14" y="32" width="36" height="6" fill="#fff3e0"/><rect x="20" y="38" width="3" height="16" fill="#8d6e63"/><rect x="41" y="38" width="3" height="16" fill="#8d6e63"/><path d="M16 52 L22 40 L26 52 Z" fill="#4fc3f7"/><path d="M38 52 L44 40 L48 52 Z" fill="#f48fb1"/><circle cx="22" cy="38" r="3" fill="#4fc3f7"/><circle cx="44" cy="38" r="3" fill="#f48fb1"/><circle cx="32" cy="20" r="3.2" fill="#fdd835"/>`,
    '🚂': `<ellipse cx="32" cy="54" rx="22" ry="3" fill="rgba(0,0,0,.15)"/><rect x="8" y="30" width="22" height="16" rx="2" fill="#c62828"/><rect x="30" y="22" width="24" height="24" rx="2" fill="#c62828"/><rect x="34" y="26" width="10" height="8" fill="#bbdefb"/><rect x="50" y="14" width="6" height="12" fill="#5d4037"/><circle cx="16" cy="50" r="6" fill="#333"/><circle cx="40" cy="50" r="7" fill="#333"/><circle cx="16" cy="50" r="2.4" fill="#bbb"/>`,
    '🏛️': `<polygon points="8,22 32,8 56,22" fill="#fff8e1" stroke="#c9a227"/><rect x="10" y="22" width="44" height="6" fill="#ffe082"/><g fill="#fff8e1" stroke="#c9a227">${[14,24,34,44].map(x => `<rect x="${x}" y="28" width="6" height="22"/>`).join('')}</g><rect x="8" y="50" width="48" height="6" fill="#ffe082"/>`,
    '🎢': `<path d="M6 48 Q16 16 28 40 T52 20" fill="none" stroke="#5e35b1" stroke-width="4" stroke-linecap="round"/><path d="M6 48 Q16 16 28 40 T52 20" fill="none" stroke="#fdd835" stroke-width="1.4" stroke-dasharray="3 5" transform="translate(0,2)"/><rect x="24" y="28" width="10" height="6" rx="1" fill="#e53935"/><line x1="8" y1="50" x2="8" y2="56" stroke="#5e35b1" stroke-width="2"/><line x1="50" y1="24" x2="50" y2="56" stroke="#5e35b1" stroke-width="2"/>`,
    '🏰': `<rect x="8" y="28" width="14" height="28" fill="#90a4ae"/><rect x="42" y="28" width="14" height="28" fill="#90a4ae"/><rect x="18" y="36" width="28" height="20" fill="#b0bec5"/><polygon points="8,28 15,16 22,28" fill="#78909c"/><polygon points="42,28 49,16 56,28" fill="#78909c"/><rect x="28" y="44" width="8" height="12" fill="#5d4037"/><rect x="8" y="24" width="3" height="5" fill="#78909c"/><rect x="13" y="24" width="3" height="5" fill="#78909c"/><rect x="18" y="24" width="3" height="5" fill="#78909c"/>`,
    '🚁': `<ellipse cx="32" cy="40" rx="16" ry="10" fill="#43a047"/><rect x="8" y="28" width="40" height="4" rx="2" fill="#2e7d32"/><rect x="30" y="16" width="4" height="14" fill="#2e7d32"/><rect x="14" y="14" width="36" height="3" rx="1.5" fill="#1b5e20"/><rect x="44" y="36" width="14" height="3" fill="#1b5e20"/><ellipse cx="24" cy="38" rx="5" ry="4" fill="#bbdefb"/><circle cx="22" cy="50" r="3" fill="#333"/><circle cx="36" cy="50" r="3" fill="#333"/>`,
    '🌉': `<path d="M4 40 Q32 8 60 40" fill="none" stroke="#5d4037" stroke-width="3"/><rect x="4" y="40" width="56" height="6" fill="#8d6e63"/><line x1="16" y1="28" x2="16" y2="40" stroke="#5d4037" stroke-width="1.4"/><line x1="32" y1="16" x2="32" y2="40" stroke="#5d4037" stroke-width="1.4"/><line x1="48" y1="28" x2="48" y2="40" stroke="#5d4037" stroke-width="1.4"/><rect x="4" y="46" width="8" height="10" fill="#6d4c41"/><rect x="52" y="46" width="8" height="10" fill="#6d4c41"/>`,
    '🗼': `<polygon points="28,8 36,8 48,56 16,56" fill="#90a4ae"/><polygon points="30,8 36,8 44,40 26,40" fill="#b0bec5"/><rect x="29" y="20" width="6" height="6" fill="#ffd166"/><ellipse cx="32" cy="8" rx="8" ry="3" fill="#c62828"/>`,
    '🎪': `<path d="M8 48 L32 8 L56 48 Z" fill="#e53935"/><path d="M32 8 L40 48 L24 48 Z" fill="#fff"/><path d="M32 8 L16 48 L8 48 Z" fill="#e53935"/><rect x="24" y="48" width="16" height="8" fill="#6d4c41"/><circle cx="32" cy="8" r="3" fill="#fdd835"/>`,
    '🚀': `<ellipse cx="32" cy="58" rx="10" ry="3" fill="rgba(0,0,0,.12)"/><path d="M32 4 C44 18 44 40 32 52 C20 40 20 18 32 4Z" fill="#eceff1" stroke="#90a4ae"/><circle cx="32" cy="24" r="5" fill="#4fc3f7"/><path d="M20 40 L12 54 L24 46 Z" fill="#e53935"/><path d="M44 40 L52 54 L40 46 Z" fill="#e53935"/><path d="M28 52 L32 62 L36 52 Z" fill="#ff9800"/>`
  };

  MM.icon = {
    area(id, size) { const f = area[id]; return f ? f(size || 48) : h('span', null, '•'); },
    ui(name, size) { const f = ui[name]; return f ? f(size || 22) : h('span'); },
    city(emoji, size) {
      const html = cityArt[emoji];
      if (!html) { const s = h('span', { class: 'city-emoji' }, emoji); return s; }
      return svg('0 0 64 64', size || 56, html, 'city-art');
    },
    cityHtml(emoji) { return cityArt[emoji] || ''; }
  };
})();
