/* Cuerda · escenas animadas para las explicaciones de las lecciones.
   Cada explicación elige una escena según su tema (partes de la guitarra, cuerdas, afinar, ritmo, acordes…).
   Los elementos con data-w="palabra" se iluminan cuando el tutor dice esa palabra. Todo usa los colores de la paleta. */
'use strict';
(function () {
  const M = window.Music, U = window.UI;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const W = (w, inner, extra = '') => `<g class="sw" data-w="${w}" ${extra}>${inner}</g>`;
  const label = (x, y, txt, w, anchor = 'middle') => W(w, `<rect class="lbg" x="${anchor === 'middle' ? x - txt.length * 4.4 - 9 : anchor === 'end' ? x - txt.length * 8.8 - 18 : x}" y="${y - 15}" width="${txt.length * 8.8 + 18}" height="24" rx="12"/><text x="${anchor === 'middle' ? x : anchor === 'end' ? x - 9 : x + 9}" y="${y + 2}" text-anchor="${anchor === 'middle' ? 'middle' : 'start'}" class="lt">${txt}</text>`);

  // ---------- Escenas ----------
  const S = {};
  S.parts = () => `<svg viewBox="0 0 400 230" class="scene">
    <g class="float">
      <path d="M262 60c26-18 70-14 86 16 10 18 4 36 18 50 14 15 8 44-18 56-30 14-62 2-86-16-14-11-30-11-44-6-6 2-10-4-10-10V82c0-6 4-12 10-10 14 5 30 4 44-12z" fill="var(--wood,#d79b5e)"/>
      <circle cx="292" cy="115" r="22" fill="#3b2418"/><rect x="330" y="98" width="10" height="36" rx="3" fill="#3b2418"/>
      <rect x="70" y="102" width="150" height="26" rx="4" fill="#7a4a2a"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${86 + i * 18}" y="102" width="2.4" height="26" fill="#d8d2c4"/>`).join('')}
      <rect x="64" y="100" width="6" height="30" rx="2" fill="#f4efe2"/>
      <path d="M18 92h44l4 8v30l-4 8H18c-6 0-8-4-8-8v-30c0-4 2-8 8-8z" fill="#5c3720"/>
      ${[0, 1, 2].map(i => `<circle cx="${24 + i * 14}" cy="88" r="5" fill="#e9e2d2"/><circle cx="${24 + i * 14}" cy="142" r="5" fill="#e9e2d2"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="66" x2="336" y1="${105 + i * 4}" y2="${105 + i * 4}" stroke="#efe7d6" stroke-width="${1.6 - i * 0.15}"/>`).join('')}
    </g>
    ${label(38, 40, 'Cabeza', 'cabeza')}${W('cabeza', '<path d="M38 52v26" class="arw"/>')}
    ${label(38, 196, 'Clavijas', 'clavija')}${W('clavija', '<path d="M38 184v-34" class="arw"/>')}
    ${label(92, 60, 'Cejuela', 'cejuela')}${W('cejuela', '<path d="M80 70l-12 26" class="arw"/>')}
    ${label(150, 186, 'Mástil', 'mastil')}${W('mastil', '<path d="M150 172v-40" class="arw"/>')}
    ${label(170, 60, 'Trastes', 'traste')}${W('traste', '<path d="M166 70l-6 30" class="arw"/>')}
    ${label(300, 28, 'Cuerpo', 'cuerpo')}${W('cuerpo', '<path d="M300 40v18" class="arw"/>')}
    ${label(262, 206, 'Boca', 'boca')}${W('boca', '<path d="M270 194l16-54" class="arw"/>')}
    ${label(360, 206, 'Puente', 'puente')}${W('puente', '<path d="M352 194l-14-58" class="arw"/>')}
  </svg>`;

  const STR = [['6ª', 'Mi', 40], ['5ª', 'La', 45], ['4ª', 'Re', 50], ['3ª', 'Sol', 55], ['2ª', 'Si', 59], ['1ª', 'Mi', 64]];
  S.strings = () => `<svg viewBox="0 0 400 230" class="scene tappable">
    <rect x="70" y="20" width="282" height="190" rx="14" fill="var(--wood,#d79b5e)" opacity=".35"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${120 + i * 56}" y="20" width="3" height="190" fill="#c9bba4"/>`).join('')}
    ${STR.map((s, i) => { const y = 200 - i * 34; return `<g class="str sw" data-w="${i === 0 ? '6' : i === 5 ? '1' : norm(s[1])}" data-midi="${s[2]}" style="--d:${i * 0.35}s">
      <rect x="60" y="${y - 14}" width="320" height="28" fill="transparent"/>
      <line class="vib" x1="70" x2="352" y1="${y}" y2="${y}" stroke="#a89c88" stroke-width="${4.4 - i * 0.6}" stroke-linecap="round"/>
      <circle cx="40" cy="${y}" r="15" class="sdot"/><text x="40" y="${y + 5}" text-anchor="middle" class="snum">${s[0]}</text>
      <text x="362" y="${y + 7}" text-anchor="start" class="sname">${s[1]}</text></g>`; }).join('')}
    <text x="220" y="14" text-anchor="middle" class="hint">Toca una cuerda para oírla</text>
  </svg>`;

  S.tune = () => `<svg viewBox="0 0 400 230" class="scene">
    <g transform="translate(200 182)">
      <path d="M-120 0A120 120 0 0 1 120 0" fill="none" stroke="var(--soft)" stroke-width="16" stroke-linecap="round"/>
      <path d="M-20 -118A120 120 0 0 1 20 -118" fill="none" stroke="var(--ok,#18a36b)" stroke-width="16" stroke-linecap="round"/>
      ${[-60, -40, -20, 0, 20, 40, 60].map(a => `<line x1="0" y1="-94" x2="0" y2="-104" stroke="var(--mut)" stroke-width="3" transform="rotate(${a})"/>`).join('')}
      <g class="needle"><line x1="0" y1="0" x2="0" y2="-100" stroke="var(--pri)" stroke-width="6" stroke-linecap="round"/></g>
      <circle r="13" fill="var(--ink)"/>
    </g>
    ${label(64, 214, '♭ Baja: aprieta', 'aprieta')}${label(336, 214, 'Alta: afloja ♯', 'afloja')}
    <g transform="translate(52 60)" class="peg"><circle r="22" fill="#e9e2d2" stroke="#b9ab94" stroke-width="3"/><rect x="-5" y="-22" width="10" height="44" rx="5" fill="#b9ab94"/></g>
    <text x="52" y="105" text-anchor="middle" class="hint">clavija</text>
    <text x="340" y="70" text-anchor="middle" class="bigtxt nn">Mi</text><text x="340" y="92" text-anchor="middle" class="hint">6ª cuerda</text>
  </svg>`;

  S.posture = () => `<svg viewBox="0 0 400 230" class="scene">
    <g class="breathe">
      <rect x="140" y="150" width="120" height="12" rx="6" fill="var(--mut)" opacity=".5"/><rect x="150" y="160" width="8" height="60" fill="var(--mut)" opacity=".5"/><rect x="242" y="160" width="8" height="60" fill="var(--mut)" opacity=".5"/>
      <circle cx="190" cy="44" r="22" fill="#e8b38d"/><path d="M168 40c0-18 12-26 22-26s24 8 22 26c-6-8-14-10-22-10s-16 2-22 10z" fill="#3a2418"/>
      <path d="M172 70h36l8 80h-52z" fill="var(--pri)"/>
      <path d="M176 150l-6 66h14l10-60z M206 150l30 6 8 58h-14l-8-46z" fill="#2c3e66"/>
      <g transform="rotate(-18 230 130)"><ellipse cx="236" cy="132" rx="34" ry="26" fill="var(--wood,#d79b5e)"/><circle cx="236" cy="132" r="9" fill="#3b2418"/><rect x="120" y="126" width="100" height="10" rx="3" fill="#7a4a2a"/></g>
      <path d="M208 82l22 40" stroke="#e8b38d" stroke-width="10" stroke-linecap="round"/><path d="M174 82l-30 30 20 8" stroke="#e8b38d" stroke-width="10" stroke-linecap="round" fill="none"/>
    </g>
    ${label(320, 50, 'Espalda recta', 'espalda')}${label(320, 90, 'Hombros sueltos', 'hombro')}${label(80, 70, 'Mástil arriba', 'mastil')}${label(320, 190, 'Pierna derecha', 'pierna')}
  </svg>`;

  S.pick = () => `<svg viewBox="0 0 400 230" class="scene">
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="40" x2="360" y1="${70 + i * 18}" y2="${70 + i * 18}" stroke="#a89c88" stroke-width="${3.4 - i * 0.45}" class="vib" style="--d:${i * 0.08}s"/>`).join('')}
    <g class="strumpick"><path d="M200 40c22 0 32 12 32 26 0 22-22 44-32 52-10-8-32-30-32-52 0-14 10-26 32-26z" fill="var(--pri)" stroke="#fff" stroke-width="4"/><text x="200" y="74" text-anchor="middle" class="lt" fill="#fff" style="fill:#fff">púa</text></g>
    ${label(80, 205, 'Delgada: 0,5–0,7 mm', 'delgada', 'start')}${label(320, 30, 'Solo la puntita', 'puntita')}
  </svg>`;

  // Mano izquierda: mástil visto de frente; cada dedo baja y pisa su traste, con su número
  S.hand = () => { const F = [['indice', 1, 'índice'], ['medio', 2, 'medio'], ['anular', 3, 'anular'], ['menique', 4, 'meñique']];
    return `<svg viewBox="0 0 400 240" class="scene">
    <defs><linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a3b"/><stop offset="1" stop-color="#6b4229"/></linearGradient></defs>
    <rect x="16" y="78" width="368" height="118" rx="10" fill="#7a4a2e"/>
    <rect x="16" y="78" width="10" height="118" rx="3" fill="#f3ead8"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${102 + i * 70}" y="78" width="5" height="118" fill="#d9d3c7"/>`).join('')}
    ${[0, 1, 2, 3].map(i => `<text x="${69 + i * 70 + 35}" y="216" text-anchor="middle" class="hint">traste ${i + 1}</text>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="16" x2="384" y1="${88 + i * 20}" y2="${88 + i * 20}" stroke="#efe6d2" stroke-width="${1.2 + i * 0.45}" class="vib" style="--d:${i * 0.1}s;animation-play-state:paused"/>`).join('')}
    ${F.map(([w, n, nm], i) => { const x = 69 + i * 70 + 26, y = 108 + i * 20; return W(w, `<g class="press">
      <rect x="${x - 15}" y="10" width="30" height="${y - 10}" rx="15" fill="#f1c7a3" stroke="#e2ad87" stroke-width="1.5" class="fbar"/>
      <circle cx="${x}" cy="${y}" r="15" class="fdot"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="fnum">${n}</text>
      <circle cx="${x}" cy="${y}" r="15" class="fring"/></g>
      <text x="${x}" y="${(y - 10) / 2 + 14}" text-anchor="middle" class="fnm2">${nm}</text>`); }).join('')}
    ${label(200, 234, 'Pisa justo detrás del traste, con la yema', 'yema')}
  </svg>`; };

  S.fnum = () => { const F = [['indice', '1', 154, 62, 'Índice'], ['medio', '2', 198, 44, 'Medio'], ['anular', '3', 242, 54, 'Anular'], ['menique', '4', 284, 84, 'Meñique']];
    return `<svg viewBox="0 0 400 230" class="scene">
    <g class="handg">
      <path d="M118 150c0-18 10-30 30-30h140c18 0 28 12 28 30v30c0 26-24 44-56 44h-88c-34 0-54-20-54-44z" fill="#f1c7a3"/>
      <path d="M130 168c-26-6-50-24-60-46-5-12 9-21 19-12 13 13 27 23 45 28z" fill="#ecbd98" stroke="#e2ad87" stroke-width="1.5" class="thumb"/>
      ${F.map(([w, n, x, top, nm], i) => W(w, `<g class="fing" style="--d:${i * 0.12}s"><rect x="${x - 20}" y="${top}" width="40" height="${160 - top}" rx="20" fill="#f1c7a3" stroke="#e2ad87" stroke-width="1.5"/><circle cx="${x}" cy="${top + 18}" r="15" class="fdot"/><text x="${x}" y="${top + 24}" text-anchor="middle" class="fnum">${n}</text></g>`) + `<text x="${x}" y="${top - 10}" text-anchor="middle" class="lt fnm" data-w2="${w}">${nm}</text>`).join('')}
    </g>
    ${label(120, 214, 'Pulgar: sin número', 'pulgar')}
  </svg>`; };
  S.rhythm = () => `<svg viewBox="0 0 400 230" class="scene tappable" data-click>
    ${[0, 1, 2, 3].map(i => `<g class="beat" style="--d:${i * 0.5}s"><circle cx="${80 + i * 80}" cy="80" r="26" class="bdot"/><text x="${80 + i * 80}" y="90" text-anchor="middle" class="bnum">${i + 1}</text></g>`).join('')}
    ${['↓', '↓', '↑', '↑', '↓', '↑'].map((a, i) => `<text x="${60 + i * 56}" y="170" text-anchor="middle" class="arrowt" style="--d:${i * 0.33}s">${a}</text>`).join('')}
    <text x="200" y="215" text-anchor="middle" class="hint">Cuenta en voz alta: 1, 2, 3, 4…</text>
  </svg>`;

  const CHROM = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  S.notes = () => `<svg viewBox="0 0 400 230" class="scene tappable">
    <circle cx="200" cy="115" r="92" fill="none" stroke="var(--soft)" stroke-width="2"/>
    ${CHROM.map((n, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, x = 200 + Math.cos(a) * 92, y = 115 + Math.sin(a) * 92, nat = !n.includes('♯'); return `<g class="cn ${nat ? 'nat' : 'acc'}" data-midi="${60 + i}" style="--d:${i * 0.18}s"><circle cx="${x}" cy="${y}" r="${nat ? 19 : 15}"/><text x="${x}" y="${y + 4}" text-anchor="middle">${n}</text></g>`; }).join('')}
    <text x="200" y="110" text-anchor="middle" class="bigtxt">12</text><text x="200" y="134" text-anchor="middle" class="hint">notas</text>
  </svg>`;

  S.scale = () => { const dots = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]];
    return `<svg viewBox="0 0 400 230" class="scene tappable">
    <rect x="20" y="40" width="360" height="150" rx="8" fill="var(--wood,#d79b5e)" opacity=".4"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${40 + i * 62}" y="40" width="4" height="150" fill="#cfc4b0"/>`).join('')}
    ${[1, 2, 3, 4, 5, 6].map(s => `<line x1="20" x2="380" y1="${40 + (s - 0.5) * 25}" y2="${40 + (s - 0.5) * 25}" stroke="#a89c88" stroke-width="${1 + s * 0.4}"/>`).join('')}
    ${dots.map(([s, f], i) => `<circle class="sdot2" data-midi="${M ? M.tabMidi(s, f) : 60}" cx="${40 + (f - 4.5) * 62}" cy="${40 + (s - 0.5) * 25}" r="10" style="--d:${i * 0.22}s"/>`).join('')}
    <text x="200" y="215" text-anchor="middle" class="hint">Toca los puntos para oír la escala</text></svg>`; };

  S.capo = () => `<svg viewBox="0 0 400 230" class="scene">
    <rect x="20" y="70" width="360" height="100" rx="8" fill="var(--wood,#d79b5e)" opacity=".45"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${80 + i * 70}" y="70" width="5" height="100" fill="#cfc4b0"/><text x="${115 + i * 70}" y="190" class="hint" text-anchor="middle">${i + 1}</text>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="20" x2="380" y1="${78 + i * 17}" y2="${78 + i * 17}" stroke="#a89c88" stroke-width="${3 - i * 0.35}"/>`).join('')}
    <g class="capoA"><rect x="-12" y="58" width="24" height="124" rx="10" fill="var(--pri)"/><rect x="-6" y="50" width="12" height="16" rx="4" fill="var(--ink)"/></g>
    ${label(200, 36, 'El capo sube todo el tono', 'capo')}
  </svg>`;

  S.barre = () => `<svg viewBox="0 0 400 230" class="scene">
    <rect x="20" y="50" width="360" height="130" rx="8" fill="var(--wood,#d79b5e)" opacity=".45"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${80 + i * 70}" y="50" width="5" height="130" fill="#cfc4b0"/>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="20" x2="380" y1="${60 + i * 22}" y2="${60 + i * 22}" stroke="#a89c88" stroke-width="${3 - i * 0.35}"/>`).join('')}
    <rect class="barA" x="102" y="48" width="26" height="134" rx="13" fill="var(--pri)"/><text x="115" y="40" text-anchor="middle" class="fnum" style="fill:var(--pri)">1</text>
    ${[[190, 82, 2], [260, 104, 3], [260, 126, 4]].map(([x, y, n], i) => `<g class="fdotg" style="--d:${0.6 + i * 0.3}s"><circle cx="${x}" cy="${y}" r="13" class="fdot"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="fnum">${n}</text></g>`).join('')}
    ${label(200, 210, 'El índice aprieta todas las cuerdas', 'indice')}
  </svg>`;

  S.fingers = () => `<svg viewBox="0 0 400 230" class="scene tappable">
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="30" x2="370" y1="${50 + i * 26}" y2="${50 + i * 26}" stroke="#a89c88" stroke-width="${3.4 - i * 0.45}" class="vib" style="--d:${[5, 4, 3, 2, 1, 0][i] * 0.3}s"/>`).join('')}
    ${[['p', 180, 'pulgar'], ['i', 128, 'indice'], ['m', 102, 'medio'], ['a', 76, 'anular']].map(([l, y, w], i) => W(w, `<circle cx="${100 + i * 70}" cy="${y}" r="17" class="fdot pl" style="--d:${i * 0.3}s"/><text x="${100 + i * 70}" y="${y + 6}" text-anchor="middle" class="fnum">${l}</text>`)).join('')}
    <text x="200" y="215" text-anchor="middle" class="hint">p pulgar · i índice · m medio · a anular</text>
  </svg>`;

  S.bend = () => `<svg viewBox="0 0 400 230" class="scene">
    <rect x="20" y="60" width="360" height="120" rx="8" fill="var(--wood,#d79b5e)" opacity=".45"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${90 + i * 80}" y="60" width="5" height="120" fill="#cfc4b0"/>`).join('')}
    ${[0, 1, 2, 3, 4].map(i => `<line x1="20" x2="380" y1="${70 + i * 26}" y2="${70 + i * 26}" stroke="#a89c88" stroke-width="2.4"/>`).join('')}
    <path class="bendS" d="M20 148Q215 148 380 148" stroke="var(--pri)" stroke-width="3.4" fill="none"/>
    <circle class="bendF" cx="215" cy="148" r="14" fill="var(--pri)"/>
    <text x="250" y="40" class="lt big">↑ empuja la cuerda</text>
  </svg>`;

  S.wave = h => `<svg viewBox="0 0 400 230" class="scene">
    ${[0, 1, 2, 3].map(i => `<path class="wv" style="--d:${i * 0.5}s" d="M0 115 Q50 ${60 + i * 10} 100 115 T200 115 T300 115 T400 115" fill="none" stroke="${['var(--pri)', 'var(--sec)', 'var(--acc)', 'var(--pri)'][i]}" stroke-width="${5 - i}" opacity="${0.9 - i * 0.18}"/>`).join('')}
    <g class="pulse"><circle cx="200" cy="115" r="46" fill="var(--surf)" stroke="var(--pri)" stroke-width="4"/><text x="200" y="132" text-anchor="middle" class="bigtxt" style="font-size:46px">♪</text></g>
  </svg>`;

  S.tab = () => { const ns = [[3, 0], [3, 2], [2, 0], [2, 1], [1, 0], [2, 1], [3, 2], [4, 2]];
    return `<svg viewBox="0 0 400 230" class="scene tappable">
    ${[1, 2, 3, 4, 5, 6].map(sn => `<line x1="40" x2="380" y1="${30 + sn * 26}" y2="${30 + sn * 26}" stroke="#a89c88" stroke-width="1.6"/><text x="22" y="${35 + sn * 26}" class="hint" text-anchor="middle">${['', 'e', 'B', 'G', 'D', 'A', 'E'][sn]}</text>`).join('')}
    <text x="52" y="120" class="bigtxt" style="font-size:22px;fill:var(--mut)">TAB</text>
    ${ns.map(([sn, f], i) => `<g class="tabn" data-midi="${M ? M.tabMidi(sn, f) : 60}" style="--d:${i * 0.35}s"><rect x="${112 + i * 34 - 11}" y="${30 + sn * 26 - 12}" width="22" height="24" rx="7"/><text x="${112 + i * 34}" y="${30 + sn * 26 + 6}" text-anchor="middle">${f}</text></g>`).join('')}
    <text x="210" y="222" text-anchor="middle" class="hint">Número = traste · línea = cuerda (arriba la 1ª)</text></svg>`; };
  S.family = () => `<svg viewBox="0 0 400 230" class="scene tappable">
    ${[['I', 'Casa', 'A', 70], ['IV', 'Sale', 'D', 200], ['V', 'Tensión', 'E', 330]].map(([r, w, c, x], i) => `<g class="fam" style="--d:${i * 0.7}s" data-strumc="${c}"><rect x="${x - 50}" y="60" width="100" height="100" rx="26"/><text x="${x}" y="112" text-anchor="middle" class="famr">${r}</text><text x="${x}" y="140" text-anchor="middle" class="famw">${w}</text></g>`).join('')}
    <path d="M122 90q38-30 76 0M252 90q38-30 76 0" class="arw" marker-end=""/>
    <path d="M330 170q-130 60-260 0" class="arw"/><text x="200" y="215" text-anchor="middle" class="hint">…y vuelve a casa. Toca un bloque para oírlo</text>
  </svg>`;
  S.practice = () => `<svg viewBox="0 0 400 230" class="scene">
    ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<g class="day" style="--d:${i * 0.3}s"><rect x="${22 + i * 52}" y="50" width="44" height="60" rx="14"/><text x="${44 + i * 52}" y="72" text-anchor="middle" class="hint">${d}</text><text x="${44 + i * 52}" y="100" text-anchor="middle" class="chk">✓</text></g>`).join('')}
    <g transform="translate(200 168)"><circle r="40" fill="var(--surf)" stroke="var(--pri)" stroke-width="5"/><g class="clockh"><line x1="0" y1="0" x2="0" y2="-28" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></g><line x1="0" y1="0" x2="18" y2="0" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="var(--pri)"/></g>
    <text x="300" y="172" class="lt big">Poquito</text><text x="300" y="192" class="lt big">cada día</text>
  </svg>`;
  S.chord = name => `<div class="scene chordscene" data-chord="${U.esc(name)}">${U.chordSVG(name, { label: name + ' · ' + M.chordEs(name), cls: 'pop' })}<button class="btn soft sm" data-strum="${U.esc(name)}">${U.icon('speaker')} Escuchar ${U.esc(name)}</button></div>`;

  // ---------- Elegir escena según el tema ----------
  const ES = { 'mi menor': 'Em', 'la menor': 'Am', 're menor': 'Dm', 'si menor': 'Bm', 'do mayor': 'C', 'sol mayor': 'G', 're mayor': 'D', 'la mayor': 'A', 'mi mayor': 'E', 'fa mayor': 'F' };
  function pick(h, t) {
    const n = norm(h + ' ' + t), nh = norm(h), raw = h + ' ' + String(t).replace(/<[^>]+>/g, ' ');
    if (/numeros de tus dedos|indice.*medio.*anular.*menique/.test(n)) return ['fnum'];
    if (/partes de la guitarra|clavija.*cejuela|cejuela.*mastil/.test(n)) return ['parts'];
    if (/sentar|sientate|postura|espalda recta/.test(n)) return ['posture'];
    if (/afina/.test(nh) || /aguja|bemol\).*aprieta|aprieta la clavija/.test(n)) return ['tune'];
    if (/nombres? de las cuerdas|mi · la · re|cuerdas.*(mas delgada|mas gruesa)/.test(n)) return ['strings'];
    if (/\bpua\b|unet/.test(n)) return ['pick'];
    if (/\bcapo\b/.test(n)) return ['capo'];
    if (/cejilla|\bbarre\b/.test(n)) return ['barre'];
    if (/bend|ligado|hammer|pull-?off|slide|vibrato/.test(n)) return ['bend'];
    if (/arpegio|fingerstyle|p i m a|\bpima\b|pulgar.*indice|pulgar toca el bajo|bossa/.test(n)) return ['fingers'];
    if (/tablatura|\briff|power chord/.test(n)) return ['tab'];
    if (/i–iv–v|i-iv-v|tonica|subdominante|transponer|familia/.test(n)) return ['family'];
    if (/digitacion de sol/.test(n)) return ['chord', 'G'];
    if (/\bdo pide\b/.test(n)) return ['chord', 'C'];
    if (/cambios de un minuto|acorde perfecto|cuerda por cuerda/.test(n)) return ['strings'];
    if (/dedo por traste|cada dedo/.test(n)) return ['hand'];
    if (/paciencia|practica(r)? como|transcribir|rutina|cada dia|minutos al dia|cantante/.test(n)) return ['practice'];
    if (/patron|palm mute|silenciar/.test(n)) return ['rhythm'];
    if (/escala|pentatonica|\bmodo/.test(n)) return ['scale'];
    for (const k in ES) if (n.includes(k)) return ['chord', ES[k]];
    const m = raw.match(/\b(Em|Am|Dm|Bm|E7|A7|D7|G7|B7|C|G|D|E|A|F)\b(?![a-zñ])/);
    if (m && /acorde|forma|dedo/.test(n)) return ['chord', m[1]];
    if (/mano izquierda|yema|detras del traste|numer.*dedos|dedos.*numer/.test(n)) return ['hand'];
    if (/ritmo|rasgue|pulso|compas|metronomo|tempo|acento|groove|golpe/.test(n)) return ['rhythm'];
    if (/notas|semitono|sostenido|bemol|intervalo|tonalidad|octava|teoria/.test(n)) return ['notes'];
    return ['wave'];
  }
  function render(h, t) { const [k, arg] = pick(h, t); return { kind: k, html: (S[k] || S.wave)(arg) }; }

  // Posición (0..1) en el texto de cada palabra clave, para iluminarla cuando el tutor la dice
  function wire(root, spokenText) {
    const n = norm(spokenText), els = [...root.querySelectorAll('[data-w]')];
    const seen = {};
    els.forEach((e, i) => { const w = e.dataset.w; if (!(w in seen)) { const p = n.indexOf(w); seen[w] = p >= 0 ? p / Math.max(1, n.length) : 0.08 + (i / els.length) * 0.8; } e.dataset.at = seen[w]; });
    // Toques: oír notas y acordes
    root.querySelectorAll('[data-midi]').forEach(e => e.addEventListener('click', () => { M.pluck(+e.dataset.midi, 0, 0.5, 1.6); e.classList.remove('hit'); e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 500); }));
    root.querySelectorAll('[data-strum]').forEach(b => b.addEventListener('click', () => M.strum(b.dataset.strum)));
    root.querySelectorAll('[data-strumc]').forEach(b => b.addEventListener('click', () => { M.strum(b.dataset.strumc); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 500); }));
    const rc = root.querySelector('[data-click]'); if (rc) rc.addEventListener('click', () => { const a = M.audio(); [0, 1, 2, 3].forEach(i => M.click(a.currentTime + 0.05 + i * 0.5, i === 0)); });
    root.addEventListener('pointermove', e => { const r = root.getBoundingClientRect(); root.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); root.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
    // Entrada escalonada de cada parte del dibujo
    const svg = root.querySelector('svg.scene');
    if (svg) [...svg.children].forEach((c, i) => { if (c.tagName === 'defs') return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'in'); g.style.setProperty('--n', Math.min(i, 24)); c.replaceWith(g); g.appendChild(c); });
    // Brillo y destellos cuando el tutor nombra algo
    const burst = e => { if (!svg) return; try { const b = e.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'burst');
      g.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * Math.PI * 2; return `<circle cx="${cx}" cy="${cy}" r="3" style="--x:${Math.cos(a) * 26}px;--y:${Math.sin(a) * 22}px;fill:${['var(--pri)', 'var(--sec)', 'var(--acc)'][k % 3]}"/>`; }).join('') + `<circle class="ring" cx="${cx}" cy="${cy}" r="${Math.max(b.width, b.height) / 2 + 4}"/>`;
      svg.appendChild(g); setTimeout(() => g.remove(), 900); } catch (x) { } };
    return p => els.forEach(e => { const on = p >= +e.dataset.at - 0.01; if (on && !e.classList.contains('lit')) { e.classList.add('lit'); if (p < 0.999) burst(e); } else if (!on) e.classList.remove('lit'); });
  }
  window.Scenes = { render, wire, pick, S };
})();
