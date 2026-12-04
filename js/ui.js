/* Cuerda · dibujos: tutora, diagramas de acordes, mástil, tablatura e ilustraciones */
'use strict';
(function () {
  const M = window.Music;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICONS = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    book: '<path d="M5 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H5zM19 4h-3a2 2 0 0 0-2 2"/><path d="M14 7v13a2 2 0 0 1 2-2h3V4"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    tools: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>',
    tuner: '<path d="M3 15a9 9 0 0 1 18 0"/><path d="M12 15l4-6"/><circle cx="12" cy="15" r="1.5"/>',
    metro: '<path d="M9 3h6l4 18H5z"/><path d="M12 15l5-8"/>', ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/>',
    grid: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M10 3v18M15 3v18"/>', capo: '<rect x="3" y="9" width="18" height="6" rx="3"/><path d="M8 9V5M16 9V5"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', speaker: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    check: '<path d="M5 12l5 5 9-10"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', paste: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>'
  };
  const icon = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- Tutores: 3 mujeres, 3 hombres y Ari, cada uno con su propia voz ---------- */
  const TUTORS = {
    lia: { vibe: 'Voz alegre', name: 'Lía', from: 'Medellín, Colombia', lang: 'es-CO', voice: 'airy', rate: 1, pitch: 1.12, g: 'f', skin: '#e8b38d', hair: '#2e1a12', style: 'curls', shirt: '#f0643c', acc: 'hoops',
      hi: '¡Hola! Soy Lía', ok: ['¡Muy bien!', '¡Excelente, así se hace!', '¡Eso es, sigue así!'], bio: 'Toca cumbia y pop acústico. Paciente y muy alegre.' },
    vale: { vibe: 'Voz dulce', name: 'Valentina', from: 'Guadalajara, México', lang: 'es-MX', voice: 'glassy', rate: 1.05, pitch: 1.22, g: 'f', skin: '#c98a60', hair: '#1f130d', style: 'long', shirt: '#7a52e6', acc: 'flower',
      hi: '¡Hola! Soy Valentina', ok: ['¡Qué bien suena!', '¡Muy bien hecho!', '¡Te quedó precioso!'], bio: 'Creció con mariachi y ama el pop alternativo. Muy detallista.' },
    cami: { ai: true, vibe: 'Voz tranquila', name: 'Camila', from: 'Buenos Aires, Argentina', lang: 'es-AR', voice: 'buttery', rate: 0.95, pitch: 1.02, g: 'f', skin: '#f3d0b5', hair: '#a0522d', style: 'bangs', shirt: '#13a596', acc: 'glasses',
      hi: '¡Hola! Soy Camila', ok: ['¡Genial!', '¡Muy bien!', '¡Eso sonó hermoso!'], bio: 'Rock y folk. Te explica la teoría con calma.' },
    mateo: { ai: true, vibe: 'Voz enérgica', name: 'Mateo', from: 'Ciudad de México', lang: 'es-MX', voice: 'rounded', rate: 1.03, pitch: 0.88, g: 'm', skin: '#d29a70', hair: '#21150e', style: 'beanie', shirt: '#2a68dd', acc: 'beanie',
      hi: '¡Hola! Soy Mateo', ok: ['¡Buenísimo!', '¡Qué buen nivel!', '¡Muy bien!'], bio: 'Rockero y fan del blues. Te reta con cariño.' },
    santi: { ai: true, vibe: 'Voz grave', name: 'Santiago', from: 'Cali, Colombia', lang: 'es-CO', voice: 'rounded', rate: 0.97, pitch: 0.8, g: 'm', skin: '#8c5a3a', hair: '#140c08', style: 'curlyshort', shirt: '#e8a12a', acc: 'beard',
      hi: '¡Hola! Soy Santiago', ok: ['¡Excelente!', '¡Así se hace!', '¡Qué bien sonó!'], bio: 'Salsa de corazón y guitarra de vallenato. Siempre con buena energía.' },
    diego: { ai: true, vibe: 'Voz serena', name: 'Diego', from: 'Santiago, Chile', lang: 'es-CL', voice: 'buttery', rate: 0.93, pitch: 0.94, g: 'm', skin: '#efc39d', hair: '#6b4a2b', style: 'wavy', shirt: '#33845a', acc: 'stubble',
      hi: '¡Hola! Soy Diego', ok: ['¡Perfecto!', '¡Muy bien!', '¡Impecable!'], bio: 'Fingerstyle y trova. Te enseña a tocar con sensibilidad.' },
    ari: { ai: true, vibe: 'Voz juvenil', name: 'Ari', from: 'Lima, Perú', lang: 'es-PE', voice: 'airy', rate: 1.06, pitch: 1.04, g: 'n', skin: '#b97f58', hair: 'var(--sec)', style: 'undercut', shirt: '#cc2f86', acc: 'earring',
      hi: '¡Hola! Soy Ari', ok: ['¡Increíble!', '¡Muy bien!', '¡Lo hiciste genial!'], bio: 'Indie, K-pop y producción. Creativo y muy paciente.' }
  };
  function tutorSVG(id = 'lia', mood = 'happy', cls = 'tutor') {
    const t = TUTORS[id] || TUTORS.lia, H = t.hair, K = t.skin;
    let back = '', front = '', acc = '', fur = '';
    // Cada peinado tiene volumen atrás y un "casco" delante que cubre toda la parte de arriba de la cabeza
    const CAP = `<path d="M35.5 57C33.5 37 45 29 60 29S86.5 37 84.5 57C81 47 72 42.5 60 42.5S39 47 35.5 57Z" fill="${H}"/>`;
    const circ = (arr, f = H) => `<g fill="${f}">${arr.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>`;
    switch (t.style) {
      case 'curls':
        back = circ([[34, 50, 15], [30, 68, 13], [86, 50, 15], [90, 68, 13], [40, 34, 15], [60, 27, 17], [80, 34, 15], [33, 85, 11], [87, 85, 11], [28, 80, 9], [92, 80, 9]]);
        front = CAP + circ([[39, 49, 5.5], [45, 42, 6.5], [53, 38, 6.5], [61, 37, 6.5], [69, 38.5, 6.5], [76, 42, 6.5], [81, 49, 5.5]]); break;
      case 'long':
        back = `<path d="M33 60C29 36 44 25 60 25S91 36 87 60L90 96C84 100 76 98 72 94L74 62H46L48 94C44 98 36 100 30 96Z" fill="${H}"/>`;
        front = `<path d="M35.5 58C34 37 46 29 60 29S86 37 84.5 58C80 49 72 43 62 41C60 44 57 47 52 49C45 51 39 54 35.5 58Z" fill="${H}"/><path d="M62 31C61 35 61.5 38 62 41" stroke="${K}" stroke-width="1.4" fill="none" opacity=".55"/>`; break;
      case 'bangs':
        back = `<path d="M31 78C25 40 42 24 60 24S95 40 89 78L83 82V56H37V82Z" fill="${H}"/>`;
        front = `<path d="M35.5 56C35 38 46 30 60 30S85 38 84.5 56C77 50 69 51 60 51S43 50 35.5 56Z" fill="${H}"/>`; break;
      case 'beanie':
        front = `<g fill="${H}" opacity=".85"><rect x="36" y="52" width="4" height="9" rx="2"/><rect x="80" y="52" width="4" height="9" rx="2"/></g>
          <path d="M33 51C33 30 45 21 60 21S87 30 87 51Z" fill="${t.shirt}"/><path d="M33 51C33 30 45 21 60 21S87 30 87 51Z" fill="#000" opacity=".12"/>
          <rect x="31" y="44" width="58" height="11" rx="5.5" fill="${t.shirt}"/>${[38, 46, 54, 62, 70, 78].map(x => `<rect x="${x}" y="45.5" width="2.4" height="8" rx="1.2" fill="#fff" opacity=".35"/>`).join('')}<circle cx="60" cy="19" r="6" fill="${t.shirt}"/>`; break;
      case 'curlyshort':
        front = CAP + circ([[39, 48, 6.5], [43, 40, 7], [50, 34, 7.5], [58, 31, 7.5], [66, 31, 7.5], [74, 34, 7.5], [80, 40, 7], [82, 48, 6.5]]); break;
      case 'wavy':
        back = `<path d="M34 62C30 38 44 26 61 26S90 38 86 62Z" fill="${H}"/>`;
        front = CAP + `<path d="M37 52C43 37 62 30 83 41C74 41 66 43 58 47C51 45 44 47 37 52Z" fill="${H}"/><path d="M47 40C55 35 66 34 75 37" stroke="#fff" stroke-width="1.5" opacity=".25" fill="none"/>`; break;
      case 'undercut':
        front = `<path d="M35.5 57C33.5 37 45 29 60 29S86.5 37 84.5 57C81 47 72 42.5 60 42.5S39 47 35.5 57Z" fill="#3b2c27"/>
          <path d="M37 47C39 30 56 23 72 27C84 30 89 40 85 51C77 42 63 40 49 45C44 47 40 48 37 47Z" fill="${H}"/>`; break;
    }
    if (t.acc === 'hoops') acc = `<circle cx="35.5" cy="72" r="3.4" fill="none" stroke="#f2c14e" stroke-width="2"/><circle cx="84.5" cy="72" r="3.4" fill="none" stroke="#f2c14e" stroke-width="2"/>`;
    if (t.acc === 'flower') acc = `<g transform="translate(80 38)">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3.4" ry="5.5" transform="rotate(${a}) translate(0 -4)" fill="#ff6f91"/>`).join('')}<circle r="2.6" fill="#ffd166"/></g>`;
    if (t.acc === 'glasses') acc = `<g fill="rgba(255,255,255,.25)" stroke="#3a2a2a" stroke-width="2"><circle cx="50" cy="63" r="7.5"/><circle cx="70" cy="63" r="7.5"/></g><path d="M57.5 63h5" stroke="#3a2a2a" stroke-width="2"/>`;
    if (t.acc === 'beard') fur = `<path d="M37 66c1 16 10 25 23 25s22-9 23-25c-2 8-6 13-10 15-3-5-7-7-13-7s-10 2-13 7c-4-2-8-7-10-15z" fill="${H}" opacity=".9"/><path d="M50 77.5q10-4.5 20 0" stroke="${H}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    if (t.acc === 'stubble') fur = `<path d="M41 70c3 14 11 20 19 20s16-6 19-20c-4 6-10 8-19 8s-15-2-19-8z" fill="${H}" opacity=".28"/>`;
    if (t.acc === 'earring') acc = `<circle cx="84.5" cy="73" r="2.6" fill="var(--acc)"/>`;
    const eyes = mood === 'cheer' ? `<path d="M45 64q5-6 10 0M65 64q5-6 10 0" stroke="#24150f" stroke-width="3" fill="none" stroke-linecap="round"/>` :
      `<g fill="#24150f"><ellipse cx="50" cy="63" rx="3.3" ry="4"/><ellipse cx="70" cy="63" rx="3.3" ry="4"/></g><g fill="#fff"><circle cx="51.2" cy="61.6" r="1.1"/><circle cx="71.2" cy="61.6" r="1.1"/></g><g class="lids" fill="${K}"><rect x="45" y="58" width="11" height="10"/><rect x="65" y="58" width="11" height="10"/></g>`;
    const brows = mood === 'think' ? `<path d="M45 54q5-3 10 1M65 53q5-3 10 0" stroke="#24150f" stroke-width="2.3" fill="none" stroke-linecap="round"/>` : `<path d="M45 55q5-4 10 0M65 55q5-4 10 0" stroke="#24150f" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    const mouth = mood === 'cheer' ? '<path d="M50 79q10 13 20 0z" fill="#7a2b2b"/><path d="M53 80q7 3 14 0" stroke="#fff" stroke-width="2.2" fill="none"/>' :
      mood === 'think' ? '<path d="M53 83q7-3 14 0" stroke="#7a2b2b" stroke-width="3" fill="none" stroke-linecap="round"/>' :
        '<path d="M51 80q9 9 18 0" stroke="#7a2b2b" stroke-width="3.4" fill="#fff" stroke-linecap="round"/>';
    return `<svg class="${cls} m-${mood}" viewBox="0 0 120 120" role="img" aria-label="${esc(t.name)}, tu tutor">
      <circle cx="60" cy="60" r="58" fill="var(--soft)"/>
      <g class="tb">
      <path d="M22 122c2-22 18-32 38-32s36 10 38 32z" fill="${t.shirt}"/><path d="M50 90l10 10 10-10" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.5"/>
      <path class="strap" d="M33 100L42 95L84 124H70Z" fill="#000" opacity=".22"/><g class="tpk" transform="translate(52 104) rotate(-18)"><path d="M0-6C4-6 6-4 6-1C6 3 2 7 0 8C-2 7-6 3-6-1C-6-4-4-6 0-6Z" fill="var(--acc)" stroke="#fff" stroke-width="1.4"/></g>
      <rect x="53" y="80" width="14" height="14" rx="6" fill="${K}"/>
      <g class="hd">${back}<ellipse cx="35" cy="66" rx="4" ry="6" fill="${K}"/><ellipse cx="85" cy="66" rx="4" ry="6" fill="${K}"/>
      <ellipse cx="60" cy="62" rx="24" ry="27" fill="${K}"/><ellipse cx="60" cy="88" rx="14" ry="3" fill="#000" opacity=".06"/>${fur}${front}${eyes}${brows}
      <circle cx="44" cy="73" r="4.5" fill="#ff7a7a" opacity=".3"/><circle cx="76" cy="73" r="4.5" fill="#ff7a7a" opacity=".3"/>
      <g class="mouth">${mouth}</g>${acc}</g></g>
      <g class="nt" fill="var(--pri)" font-size="14" font-weight="800"><text x="96" y="70">♪</text><text x="104" y="60">♫</text></g>
    </svg>`;
  }

  /* ---------- Diagrama de acorde ---------- */
  function chordSVG(name, opt = {}) {
    const sh = M.shapeFor(name);
    if (!sh) return `<svg class="cbox" viewBox="0 0 140 170"><text x="70" y="90" text-anchor="middle" font-size="20" fill="var(--ink)">${esc(name)}</text></svg>`;
    const played = sh.f.filter(x => x > 0), mn = played.length ? Math.min(...played) : 1, mx = played.length ? Math.max(...played) : 1;
    const base = mx > 4 ? mn : 1, x0 = 24, dx = 18.4, y0 = 44, dy = 24;
    let s = `<svg class="cbox ${opt.cls || ''}" viewBox="0 0 140 ${opt.noTitle ? 172 : 176}" role="img" aria-label="Acorde ${esc(name)}">`;
    if (!opt.noTitle) s += `<text x="70" y="17" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="19" font-weight="600" fill="var(--ink)">${esc(opt.label || name)}</text>`;
    s += base === 1 ? `<rect x="${x0 - 1}" y="${y0 - 5}" width="${dx * 5 + 2}" height="5" rx="2" fill="var(--ink)"/>` : `<text x="${x0 - 8}" y="${y0 + 16}" text-anchor="end" font-size="12" font-weight="800" fill="var(--mut)">${base}</text>`;
    for (let i = 0; i <= 5; i++) s += `<line x1="${x0}" x2="${x0 + dx * 5}" y1="${y0 + i * dy}" y2="${y0 + i * dy}" stroke="var(--line)" stroke-width="2"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="${x0 + i * dx}" x2="${x0 + i * dx}" y1="${y0}" y2="${y0 + dy * 5}" stroke="var(--mut)" stroke-width="${1.2 + (5 - i) * 0.25}"/>`;
    if (sh.b) { const [bf, from] = sh.b; const xs = 6 - from; s += `<rect x="${x0 + xs * dx - 8}" y="${y0 + (bf - base) * dy + 4}" width="${(5 - xs) * dx + 16}" height="16" rx="8" fill="var(--pri)"/>`; }
    sh.f.forEach((f, i) => {
      const x = x0 + i * dx;
      if (f < 0) s += `<text x="${x}" y="${y0 - 11}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--mut)">×</text>`;
      else if (f === 0) s += `<circle cx="${x}" cy="${y0 - 15}" r="4.5" fill="none" stroke="var(--mut)" stroke-width="1.8"/>`;
      else {
        const y = y0 + (f - base) * dy + dy / 2, isBar = sh.b && f === sh.b[0] && sh.g[i] === 1;
        if (!isBar) s += `<circle cx="${x}" cy="${y}" r="8.6" fill="var(--pri)"/>`;
        if (sh.g[i]) s += `<text x="${x}" y="${y + 4.4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${sh.g[i]}</text>`;
      }
    });
    return s + '</svg>';
  }

  /* ---------- Mástil con notas (escalas, riffs) ---------- */
  function fretboardSVG(tab, cur = -1, opt = {}) {
    const frets = tab.map(n => n[1]);
    let lo = Math.max(0, Math.min(...frets) - 1), hi = Math.max(...frets) + 1;
    if (hi - lo < 5) hi = lo + 5; if (lo <= 1) lo = 0;
    const n = hi - lo, W = 70 + n * 64, H = 168, top = 20, gap = 24;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mástil con las notas a tocar">`;
    s += `<rect x="40" y="${top - 6}" width="${W - 50}" height="${gap * 5 + 12}" rx="8" fill="var(--wood2)"/>`;
    for (let f = 0; f <= n; f++) {
      const x = 40 + f * 64; const fr = lo + f;
      s += `<rect x="${x - (fr === 0 ? 3 : 1.5)}" y="${top - 6}" width="${fr === 0 ? 6 : 3}" height="${gap * 5 + 12}" fill="${fr === 0 ? '#f6f1e8' : '#b9b3a8'}"/>`;
      if (f > 0) s += `<text x="${x - 32}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--mut)">${fr}</text>`;
      if ([3, 5, 7, 9, 15, 17].includes(fr) && f > 0) s += `<circle cx="${x - 32}" cy="${top + gap * 2.5}" r="5" fill="#fff" opacity=".7"/>`;
      if (fr === 12 && f > 0) s += `<circle cx="${x - 32}" cy="${top + gap * 1.5}" r="5" fill="#fff" opacity=".7"/><circle cx="${x - 32}" cy="${top + gap * 3.5}" r="5" fill="#fff" opacity=".7"/>`;
    }
    for (let i = 0; i < 6; i++) s += `<line x1="40" x2="${W - 10}" y1="${top + i * gap}" y2="${top + i * gap}" stroke="#8a7f70" stroke-width="${0.9 + i * 0.35}"/><text x="22" y="${top + i * gap + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--mut)">${i + 1}</text>`;
    tab.forEach((nt, k) => {
      const [str, fr] = nt, y = top + (str - 1) * gap, x = fr - lo === 0 ? 40 - 14 : 40 + (fr - lo) * 64 - 32;
      const on = k === cur, past = cur >= 0 && k < cur;
      const lab = opt.names ? M.NOTE_ES[(M.tabMidi(str, fr)) % 12].replace('♯', '#') : (fr);
      s += `<g><circle cx="${x}" cy="${y}" r="${on ? 13 : 11}" fill="${on ? 'var(--pri)' : past ? 'var(--ok)' : 'var(--surf)'}" stroke="${on ? 'var(--pri)' : 'var(--ink)'}" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${String(lab).length > 2 ? 9 : 11}" font-weight="800" fill="${on || past ? '#fff' : 'var(--ink)'}">${esc(lab)}</text></g>`;
    });
    return s + '</svg>';
  }
  function tabStaffSVG(tab, cur = -1) {
    const W = 40 + tab.length * 38, H = 132, top = 16, gap = 20;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Tablatura">`;
    ['e', 'B', 'G', 'D', 'A', 'E'].forEach((l, i) => s += `<text x="8" y="${top + i * gap + 4}" font-size="12" font-weight="800" fill="var(--mut)">${l}</text><line x1="22" x2="${W - 6}" y1="${top + i * gap}" y2="${top + i * gap}" stroke="var(--line)" stroke-width="1.5"/>`);
    tab.forEach((nt, k) => {
      const x = 44 + k * 38, y = top + (nt[0] - 1) * gap, on = k === cur;
      s += `<rect x="${x - 12}" y="${y - 10}" width="24" height="20" rx="6" fill="${on ? 'var(--pri)' : 'var(--surf)'}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${on ? '#fff' : 'var(--ink)'}">${nt[1]}</text>`;
    });
    return s + '</svg>';
  }

  /* ---------- Mapa del curso: un mástil por nivel ---------- */
  function neckSVG(lessons, state) {
    const n = lessons.length, fw = 86, W = 120 + n * fw + 40, H = 176, y0 = 46, h = 84;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mapa del nivel como mástil de guitarra">
      <defs><linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wood2)"/><stop offset="1" stop-color="var(--wood)"/></linearGradient></defs>
      <path d="M8 ${y0 - 14} q40 -10 96 8 v${h + 12} q-56 18 -96 8z" fill="#7a4a2e"/>
      ${[0, 1, 2].map(i => `<circle cx="${30 + i * 26}" cy="${y0 - 6 + i * 2}" r="6" fill="#e9e3d6"/><circle cx="${30 + i * 26}" cy="${y0 + h + 6 - i * 2}" r="6" fill="#e9e3d6"/>`).join('')}
      <rect x="104" y="${y0}" width="${W - 104}" height="${h}" fill="url(#wd)"/>
      <rect x="104" y="${y0 - 2}" width="8" height="${h + 4}" rx="2" fill="#f6f1e8"/>`;
    for (let i = 0; i < 6; i++) s += `<line class="str s${i}" x1="20" x2="${W}" y1="${y0 + 8 + i * 13.6}" y2="${y0 + 8 + i * 13.6}" stroke="#efe8dc" stroke-width="${0.8 + i * 0.28}" opacity=".9"/>`;
    lessons.forEach((l, i) => {
      const x = 112 + (i + 1) * fw, cx = x - fw / 2, st = state(l);
      s += `<rect x="${x - 2}" y="${y0}" width="4" height="${h}" fill="#cfc8bb"/>`;
      s += `<g class="fret-btn" data-les="${l.id}" tabindex="0" role="button" aria-label="Día ${l.n}: ${esc(l.title)}"><title>Día ${l.n} · ${esc(l.title)}</title><rect class="fz" x="${x - fw + 2}" y="${y0}" width="${fw - 4}" height="${h}" fill="transparent"/>`;
      if (st === 'done') s += `<circle cx="${cx}" cy="${y0 + h / 2}" r="17" fill="var(--ok)"/><path d="M${cx - 7} ${y0 + h / 2}l5 5 9-10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      else if (st === 'cur') s += `<g class="pick" data-cur="${cx}"><circle cx="${cx}" cy="${y0 + h / 2 - 8}" r="26" fill="var(--sec)" opacity=".25" class="pulse"/><path d="M${cx} ${y0 + h / 2 + 24}c-14-10-20-22-20-32a20 18 0 0 1 40 0c0 10-6 22-20 32z" fill="var(--pri)" stroke="#fff" stroke-width="3"/><text x="${cx}" y="${y0 + h / 2 - 2}" text-anchor="middle" font-family="Fredoka" font-size="17" font-weight="600" fill="#fff">${l.n}</text></g>`;
      else s += `<circle cx="${cx}" cy="${y0 + h / 2}" r="13" fill="#fff" opacity=".55"/><text x="${cx}" y="${y0 + h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#7a4a2e">${l.n}</text>`;
      s += `<text x="${cx}" y="${y0 + h + 28}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--mut)">${esc(l.title.length > 13 ? l.title.slice(0, 12) + '…' : l.title)}</text></g>`;
    });
    return s + '</svg>';
  }

  /* ---------- Ilustraciones de las lecciones ---------- */
  function guitarParts() {
    const lab = (x, y, tx, ty, t, anchor = 'middle') => `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty + (ty < y ? 6 : -16)}" stroke="var(--mut)" stroke-width="1.3"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="15" font-weight="800" fill="var(--ink)">${t}</text>`;
    return `<svg viewBox="0 0 680 300" width="100%" role="img" aria-label="Partes de la guitarra">
      <path d="M30 128 l74-12 v68 l-74-12z" fill="#7a4a2e"/>
      ${[0, 1, 2].map(i => `<circle cx="${46 + i * 22}" cy="${120 - i * 3}" r="6" fill="#e9e3d6"/><circle cx="${46 + i * 22}" cy="${180 + i * 3}" r="6" fill="#e9e3d6"/>`).join('')}
      <rect x="104" y="132" width="290" height="36" fill="var(--wood)"/><rect x="104" y="130" width="7" height="40" fill="#f6f1e8"/>
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<rect x="${111 + i * 27 - i * i * 0.6}" y="132" width="2.5" height="36" fill="#cfc8bb"/>`).join('')}
      <path d="M380 150c0-70 60-96 110-72 22 10 34 10 56 0 60-26 116 10 116 72s-56 98-116 72c-22-10-34-10-56 0-50 24-110-2-110-72z" fill="var(--wood2)" stroke="#b67b4f" stroke-width="3"/>
      <circle cx="470" cy="150" r="30" fill="#4a2c1c"/><circle cx="470" cy="150" r="35" fill="none" stroke="#b67b4f" stroke-width="3"/>
      <rect x="566" y="134" width="20" height="32" rx="4" fill="#6b3f26"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="40" x2="580" y1="${137 + i * 5.2}" y2="${137 + i * 5.2}" stroke="#eee" stroke-width="${0.7 + i * 0.2}"/>`).join('')}
      ${lab(60, 116, 60, 40, 'Clavijas')}${lab(70, 150, 70, 270, 'Cabeza')}${lab(108, 132, 140, 60, 'Cejuela')}${lab(250, 168, 250, 270, 'Mástil')}${lab(200, 132, 220, 40, 'Trastes')}
      ${lab(470, 118, 430, 40, 'Boca')}${lab(576, 134, 600, 40, 'Puente')}${lab(560, 208, 570, 280, 'Cuerpo')}
    </svg>`;
  }
  function stringsArt() {
    const names = [['1ª', 'Mi agudo', 'E'], ['2ª', 'Si', 'B'], ['3ª', 'Sol', 'G'], ['4ª', 'Re', 'D'], ['5ª', 'La', 'A'], ['6ª', 'Mi grave', 'E']];
    return `<svg viewBox="0 0 560 230" width="100%" role="img" aria-label="Las seis cuerdas">${names.map((n, i) => `<text x="8" y="${30 + i * 36}" font-size="16" font-weight="800" fill="var(--pri)">${n[0]}</text><line x1="50" x2="400" y1="${25 + i * 36}" y2="${25 + i * 36}" stroke="#a49a8c" stroke-width="${1 + i * 0.7}"/><text x="414" y="${30 + i * 36}" font-size="16" font-weight="800" fill="var(--ink)">${n[1]} <tspan fill="var(--mut)">(${n[2]})</tspan></text>`).join('')}</svg>`;
  }
  function handArt() {
    const f = [[52, 40, 'Índice', 1], [92, 26, 'Medio', 2], [132, 34, 'Anular', 3], [170, 56, 'Meñique', 4]];
    return `<svg viewBox="0 0 300 260" width="100%" style="max-width:320px" role="img" aria-label="Números de los dedos">
      <rect x="40" y="120" width="160" height="120" rx="50" fill="#f1c3a1"/>
      ${f.map(d => `<rect x="${d[0]}" y="${d[1]}" width="34" height="${150 - d[1]}" rx="17" fill="#f1c3a1"/><circle cx="${d[0] + 17}" cy="${d[1] + 22}" r="14" fill="var(--pri)"/><text x="${d[0] + 17}" y="${d[1] + 28}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${d[3]}</text>`).join('')}
      <rect x="190" y="150" width="90" height="34" rx="17" fill="#f1c3a1" transform="rotate(-25 200 165)"/><text x="262" y="132" text-anchor="middle" font-size="15" font-weight="800" fill="var(--mut)">pulgar</text></svg>`;
  }
  function pulseArt() {
    return `<svg viewBox="0 0 560 120" width="100%" role="img" aria-label="Pulsos y corcheas">${[0, 1, 2, 3].map(i => `<circle cx="${50 + i * 130}" cy="50" r="24" fill="var(--pri)"/><text x="${50 + i * 130}" y="57" text-anchor="middle" font-family="Fredoka" font-size="22" fill="#fff">${i + 1}</text><text x="${50 + i * 130}" y="100" text-anchor="middle" font-size="14" font-weight="800" fill="var(--mut)">↓ abajo</text><circle cx="${115 + i * 130}" cy="50" r="15" fill="var(--pri2)"/><text x="${115 + i * 130}" y="55" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">y</text><text x="${115 + i * 130}" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mut)">↑</text>`).join('')}</svg>`;
  }
  function notes12Art() {
    const blacks = [1, 3, 6, 8, 10];
    let s = `<svg viewBox="0 0 560 170" width="100%" role="img" aria-label="Las 12 notas en un teclado">`, wx = 0;
    const whites = [0, 2, 4, 5, 7, 9, 11, 12];
    whites.forEach((n, i) => { s += `<rect x="${10 + i * 66}" y="10" width="64" height="150" rx="8" fill="#fff" stroke="var(--line)" stroke-width="2"/><text x="${42 + i * 66}" y="148" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)">${M.NOTE_ES[n % 12]}</text>`; });
    [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]].forEach(([n, i]) => { s += `<rect x="${54 + i * 66}" y="10" width="42" height="92" rx="6" fill="var(--ink)"/><text x="${75 + i * 66}" y="90" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${M.NOTE_ES[n]}</text>`; });
    return s + '</svg>';
  }
  function scaleArt() {
    const st = ['T', 'T', 'S', 'T', 'T', 'T', 'S'], nn = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
    let x = 20, s = `<svg viewBox="0 0 600 110" width="100%" role="img" aria-label="Fórmula de la escala mayor">`;
    nn.forEach((n, i) => { s += `<circle cx="${x}" cy="40" r="20" fill="var(--pri)"/><text x="${x}" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${n}</text>`; if (i < 7) { const w = st[i] === 'T' ? 84 : 52; s += `<text x="${x + w / 2}" y="92" text-anchor="middle" font-family="Fredoka" font-size="19" fill="${st[i] === 'S' ? 'var(--acc)' : 'var(--mut)'}">${st[i]}</text><path d="M${x + 22} 40 h${w - 44}" stroke="var(--line)" stroke-width="3"/>`; x += w; } });
    return s + '</svg>';
  }
  function art(kind) {
    switch (kind) {
      case 'guitar': return guitarParts();
      case 'strings': return stringsArt();
      case 'hand': return handArt();
      case 'pulse': return pulseArt();
      case 'notes12': return notes12Art();
      case 'scale': return scaleArt();
      case 'chordbox': return `<div style="max-width:220px;margin:auto">${chordSVG('Em')}</div>`;
      case 'tab': return `<div class="tabview">${tabStaffSVG([[1, 0], [1, 1], [1, 3], [2, 1], [3, 2]])}</div>`;
      case 'fretboard': return `<div class="tabview">${fretboardSVG([[6, 0], [6, 1], [6, 3], [6, 5], [6, 7], [6, 8], [6, 10], [6, 12], [5, 0], [5, 2], [5, 3], [5, 5], [5, 7], [5, 8], [5, 10], [5, 12]], -1, { names: true })}</div>`;
      default: return '';
    }
  }
  // Logo de Cuerda: una C (de Cuerda) de la que sale una cuerda vibrando: el sonido que nace cuando tocas.
  // Usa los colores de la paleta activa (principal, secundario y acento).
  function logo(cls = 'logo', anim) {
    return `<svg class="${cls} ${anim ? 'anim' : ''}" viewBox="0 0 120 120" aria-hidden="true">
      <path class="lc" d="M84.2 34.6A38 38 0 1 0 84.2 85.4" fill="none" stroke="var(--pri)" stroke-width="13" stroke-linecap="round" pathLength="100"/>
      <g class="lw"><path d="M56 60C61 47 66 47 71 60S81 73 86 60S96 47 101 60S108 67 112 60" fill="none" stroke="var(--sec)" stroke-width="6" stroke-linecap="round" pathLength="100"/></g>
      <circle class="ld" cx="56" cy="60" r="7.5" fill="var(--acc)"/></svg>`;
  }
  // Ícono de la pestaña del navegador con los colores de la paleta elegida
  function setFavicon() {
    try {
      const cs = getComputedStyle(document.documentElement), c = n => cs.getPropertyValue(n).trim();
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="${c('--bg')}"/><path d="M84.2 34.6A38 38 0 1 0 84.2 85.4" fill="none" stroke="${c('--pri')}" stroke-width="13" stroke-linecap="round"/><path d="M56 60C61 47 66 47 71 60S81 73 86 60S96 47 101 60S108 67 112 60" fill="none" stroke="${c('--sec')}" stroke-width="6" stroke-linecap="round"/><circle cx="56" cy="60" r="7.5" fill="${c('--acc')}"/></svg>`;
      let l = document.querySelector('link[rel=icon]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
      l.type = 'image/svg+xml'; l.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
    } catch (e) { }
  }

  const wordmark = (anim) => `<span class="wm ${anim ? 'anim' : ''}">${[...'Cuerda'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span>`;

  window.UI = { esc, icon, tutorSVG, TUTORS, chordSVG, fretboardSVG, tabStaffSVG, neckSVG, art, logo, wordmark, setFavicon };
})();

// Deslizadores bonitos e iguales en todos los dispositivos: la parte llena sigue a la perilla
(function () {
  const paint = r => { const mn = +r.min || 0, mx = +r.max || 100, v = +r.value; r.style.setProperty('--p', ((v - mn) / (mx - mn || 1) * 100) + '%'); };
  const all = () => document.querySelectorAll('input[type=range]').forEach(paint);
  document.addEventListener('input', e => { if (e.target && e.target.type === 'range') paint(e.target); }, true);
  const start = () => { all(); new MutationObserver(() => { clearTimeout(start.t); start.t = setTimeout(all, 30); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
