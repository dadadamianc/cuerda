/* Cuerda · motor musical: teoría, acordes, síntesis de guitarra, metrónomo y oído (micrófono) */
'use strict';
(function () {
  const NOTE_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const NOTE_ES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const FLAT_EN = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  // Cuerdas al aire, de la 6ª (Mi grave) a la 1ª (Mi agudo), en número MIDI
  const OPEN = [40, 45, 50, 55, 59, 64];
  const STRING_MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
  const TUNINGS = {
    'Estándar (Mi La Re Sol Si Mi)': [40, 45, 50, 55, 59, 64],
    'Drop D (Re La Re Sol Si Mi)': [38, 45, 50, 55, 59, 64],
    'DADGAD': [38, 45, 50, 55, 57, 62],
    'Sol abierto (Re Sol Re Sol Si Re)': [38, 43, 50, 55, 59, 62],
    'Medio tono abajo': [39, 44, 49, 54, 58, 63]
  };

  const QUAL = {
    '': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
    'sus2': [0, 2, 7], 'sus4': [0, 5, 7], '5': [0, 7], 'add9': [0, 4, 7, 2], '6': [0, 4, 7, 9],
    'm6': [0, 3, 7, 9], 'dim': [0, 3, 6], 'dim7': [0, 3, 6, 9], 'aug': [0, 4, 8], '9': [0, 4, 7, 10, 2],
    'm9': [0, 3, 7, 10, 2], '7sus4': [0, 5, 7, 10], 'm7b5': [0, 3, 6, 10], 'maj9': [0, 4, 7, 11, 2],
    '6add9': [0, 4, 7, 9, 2], 'madd9': [0, 3, 7, 2], 'mmaj7': [0, 3, 7, 11], '11': [0, 4, 7, 10, 5], '13': [0, 4, 7, 10, 9]
  };
  const QUAL_ES = {
    '': 'mayor', 'm': 'menor', '7': 'séptima', 'm7': 'menor séptima', 'maj7': 'séptima mayor', 'sus2': 'suspendido 2',
    'sus4': 'suspendido 4', '5': 'quinta (power chord)', 'add9': 'con novena', '6': 'sexta', 'm6': 'menor sexta',
    'dim': 'disminuido', 'dim7': 'disminuido 7', 'aug': 'aumentado', '9': 'novena', 'm9': 'menor novena',
    '7sus4': 'séptima sus 4', 'm7b5': 'semidisminuido', 'maj9': 'novena mayor', '6add9': 'sexta y novena',
    'madd9': 'menor con novena', 'mmaj7': 'menor 7 mayor', '11': 'oncena', '13': 'trecena'
  };
  const QALIAS = { 'M7': 'maj7', 'Maj7': 'maj7', 'ma7': 'maj7', 'min': 'm', '-': 'm', 'mi': 'm', 'min7': 'm7', '-7': 'm7',
    'sus': 'sus4', 'dim7': 'dim7', '°': 'dim', 'o': 'dim', '+': 'aug', 'ø': 'm7b5', 'add2': 'add9', '2': 'sus2', '4': 'sus4',
    '6/9': '6add9', 'm(add9)': 'madd9', '(add9)': 'add9', 'maj': '', 'M': '' };

  function pcOf(n) {
    const m = /^([A-Ga-g])([#b♯♭]?)/.exec(n); if (!m) return -1;
    let pc = NOTE_EN.indexOf(m[1].toUpperCase());
    if (m[2] === '#' || m[2] === '♯') pc++; if (m[2] === 'b' || m[2] === '♭') pc--;
    return (pc + 12) % 12;
  }
  // Interpreta un acorde escrito como "Am", "F#m7", "Bb", "G/B", "Dsus4"
  function parseChord(name) {
    const m = /^([A-G])([#b♯♭]?)([^/]*)(?:\/([A-G][#b♯♭]?))?$/.exec(String(name || '').trim());
    if (!m) return null;
    const root = pcOf(m[1] + m[2]);
    let q = m[3] || '';
    if (QALIAS[q] !== undefined) q = QALIAS[q];
    if (QUAL[q] === undefined) {
      q = q.replace(/[()]/g, '');
      if (QALIAS[q] !== undefined) q = QALIAS[q];
      if (QUAL[q] === undefined) q = /^m(?!aj)/.test(q) ? (/7/.test(q) ? 'm7' : 'm') : (/7/.test(q) ? '7' : (/sus/.test(q) ? 'sus4' : ''));
    }
    const bass = m[4] ? pcOf(m[4]) : root;
    const pcs = QUAL[q].map(i => (root + i) % 12);
    return { root, q, bass, pcs, name: String(name).trim() };
  }
  function chordEs(name) {
    const c = parseChord(name); if (!c) return name;
    return NOTE_ES[c.root] + ' ' + (QUAL_ES[c.q] || '') + (c.bass !== c.root ? ' con bajo en ' + NOTE_ES[c.bass] : '');
  }
  function transpose(name, semis) {
    const c = /^([A-G][#b♯♭]?)([^/]*)(?:\/([A-G][#b♯♭]?))?$/.exec(String(name).trim());
    if (!c) return name;
    const useFlat = /b|♭/.test(c[1]);
    const t = p => (useFlat ? FLAT_EN : NOTE_EN)[(pcOf(p) + semis + 120) % 12];
    return t(c[1]) + c[2] + (c[3] ? '/' + t(c[3]) : '');
  }

  // Digitaciones (de 6ª a 1ª cuerda). -1 = no se toca. g = dedos (0 = al aire). b = cejilla [traste, desde cuerda, hasta cuerda]
  const S = (f, g, b) => ({ f, g, b });
  const SHAPES = {
    'Em': S([0, 2, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]), 'E': S([0, 2, 2, 1, 0, 0], [0, 2, 3, 1, 0, 0]),
    'Am': S([-1, 0, 2, 2, 1, 0], [0, 0, 2, 3, 1, 0]), 'A': S([-1, 0, 2, 2, 2, 0], [0, 0, 1, 2, 3, 0]),
    'D': S([-1, -1, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2]), 'Dm': S([-1, -1, 0, 2, 3, 1], [0, 0, 0, 2, 3, 1]),
    'G': S([3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]), 'C': S([-1, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]),
    'Asus2': S([-1, 0, 2, 2, 0, 0], [0, 0, 1, 2, 0, 0]), 'Asus4': S([-1, 0, 2, 2, 3, 0], [0, 0, 1, 2, 3, 0]),
    'Dsus2': S([-1, -1, 0, 2, 3, 0], [0, 0, 0, 1, 3, 0]), 'Dsus4': S([-1, -1, 0, 2, 3, 3], [0, 0, 0, 1, 2, 3]),
    'Esus4': S([0, 2, 2, 2, 0, 0], [0, 2, 3, 4, 0, 0]),
    'A7': S([-1, 0, 2, 0, 2, 0], [0, 0, 2, 0, 3, 0]), 'D7': S([-1, -1, 0, 2, 1, 2], [0, 0, 0, 2, 1, 3]),
    'E7': S([0, 2, 0, 1, 0, 0], [0, 2, 0, 1, 0, 0]), 'G7': S([3, 2, 0, 0, 0, 1], [3, 2, 0, 0, 0, 1]),
    'C7': S([-1, 3, 2, 3, 1, 0], [0, 3, 2, 4, 1, 0]), 'B7': S([-1, 2, 1, 2, 0, 2], [0, 2, 1, 3, 0, 4]),
    'Am7': S([-1, 0, 2, 0, 1, 0], [0, 0, 2, 0, 1, 0]), 'Em7': S([0, 2, 2, 0, 3, 3], [0, 1, 2, 0, 3, 4]),
    'Dm7': S([-1, -1, 0, 2, 1, 1], [0, 0, 0, 2, 1, 1]), 'Cmaj7': S([-1, 3, 2, 0, 0, 0], [0, 3, 2, 0, 0, 0]),
    'Fmaj7': S([-1, -1, 3, 2, 1, 0], [0, 0, 3, 2, 1, 0]), 'Gmaj7': S([3, 2, 0, 0, 0, 2], [3, 2, 0, 0, 0, 1]),
    'Dmaj7': S([-1, -1, 0, 2, 2, 2], [0, 0, 0, 1, 1, 1]), 'Amaj7': S([-1, 0, 2, 1, 2, 0], [0, 0, 2, 1, 3, 0]),
    'Cadd9': S([-1, 3, 2, 0, 3, 3], [0, 2, 1, 0, 3, 4]), 'A7sus4': S([-1, 0, 2, 0, 3, 3], [0, 0, 1, 0, 3, 4]),
    'G/B': S([-1, 2, 0, 0, 3, 3], [0, 1, 0, 0, 3, 4]), 'D/F#': S([2, 0, 0, 2, 3, 2], [1, 0, 0, 2, 4, 3]),
    'C/G': S([3, 3, 2, 0, 1, 0], [3, 4, 2, 0, 1, 0]), 'E5': S([0, 2, 2, -1, -1, -1], [0, 1, 2, 0, 0, 0]),
    'A5': S([-1, 0, 2, 2, -1, -1], [0, 0, 1, 2, 0, 0]), 'D5': S([-1, -1, 0, 2, 3, -1], [0, 0, 0, 1, 3, 0]),
    'F': S([1, 3, 3, 2, 1, 1], [1, 3, 4, 2, 1, 1], [1, 6, 1]), 'Bm': S([-1, 2, 4, 4, 3, 2], [0, 1, 3, 4, 2, 1], [2, 5, 1]),
    'F#m': S([2, 4, 4, 2, 2, 2], [1, 3, 4, 1, 1, 1], [2, 6, 1]), 'F#': S([2, 4, 4, 3, 2, 2], [1, 3, 4, 2, 1, 1], [2, 6, 1]),
    'B': S([-1, 2, 4, 4, 4, 2], [0, 1, 2, 3, 4, 1], [2, 5, 1]), 'Bb': S([-1, 1, 3, 3, 3, 1], [0, 1, 2, 3, 4, 1], [1, 5, 1]),
    'Cm': S([-1, 3, 5, 5, 4, 3], [0, 1, 3, 4, 2, 1], [3, 5, 1]), 'Gm': S([3, 5, 5, 3, 3, 3], [1, 3, 4, 1, 1, 1], [3, 6, 1]),
    'Fm': S([1, 3, 3, 1, 1, 1], [1, 3, 4, 1, 1, 1], [1, 6, 1]), 'C#m': S([-1, 4, 6, 6, 5, 4], [0, 1, 3, 4, 2, 1], [4, 5, 1]),
    'G#m': S([4, 6, 6, 4, 4, 4], [1, 3, 4, 1, 1, 1], [4, 6, 1]), 'Bm7': S([-1, 2, 4, 2, 3, 2], [0, 1, 3, 1, 2, 1], [2, 5, 1]),
    'Cm7': S([-1, 3, 5, 3, 4, 3], [0, 1, 3, 1, 2, 1], [3, 5, 1]), 'F#m7': S([2, 4, 2, 2, 2, 2], [1, 3, 1, 1, 1, 1], [2, 6, 1]),
    'Bdim': S([-1, 2, 3, 4, 3, -1], [0, 1, 2, 4, 3, 0])
  };
  // Formas móviles (forma de Mi en 6ª, forma de La en 5ª) relativas a la raíz
  const MOVE_E = { '': [0, 2, 2, 1, 0, 0], 'm': [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], 'm7': [0, 2, 0, 0, 0, 0],
    'sus4': [0, 2, 2, 2, 0, 0], '5': [0, 2, 2, null, null, null], 'maj7': [0, null, 1, 1, 0, null] };
  const MOVE_A = { '': [null, 0, 2, 2, 2, 0], 'm': [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], 'm7': [null, 0, 2, 0, 1, 0],
    'maj7': [null, 0, 2, 1, 2, 0], 'sus2': [null, 0, 2, 2, 0, 0], 'sus4': [null, 0, 2, 2, 3, 0], '5': [null, 0, 2, 2, null, null],
    'dim': [null, 0, 1, 2, 1, null], 'm7b5': [null, 0, 1, 0, 1, null], 'add9': [null, 0, 2, 2, 0, 0], '6': [null, 0, 2, 2, 2, 2], '9': [null, 0, -1, 0, 0, 0] };
  function shapeFor(name) {
    const clean = String(name).trim();
    if (SHAPES[clean]) return Object.assign({ name: clean }, SHAPES[clean]);
    const c = parseChord(clean); if (!c) return null;
    const base = NOTE_EN[c.root] + c.q;
    if (SHAPES[base]) return Object.assign({ name: clean }, SHAPES[base]);
    const flatName = FLAT_EN[c.root] + c.q;
    if (SHAPES[flatName]) return Object.assign({ name: clean }, SHAPES[flatName]);
    const q = MOVE_E[c.q] || MOVE_A[c.q] ? c.q : (c.q.startsWith('m') ? 'm' : (/7/.test(c.q) ? '7' : ''));
    const fe = (c.root - 4 + 12) % 12 || 12, fa = (c.root - 9 + 12) % 12 || 12;
    let tpl, r;
    if (MOVE_E[q] && (!MOVE_A[q] || fe <= fa)) { tpl = MOVE_E[q]; r = fe; } else { tpl = MOVE_A[q] || MOVE_A['']; r = fa; }
    const f = tpl.map(x => x === null ? -1 : x + r);
    const first = f.findIndex(x => x >= 0);
    return { name: clean, f, g: f.map(x => x < 0 ? 0 : (x === r ? 1 : Math.min(4, x - r + 1))), b: [r, 6 - first, 1], gen: true };
  }
  function shapeMidis(shape, tuning) {
    const t = tuning || OPEN;
    return shape.f.map((x, i) => x < 0 ? null : t[i] + x);
  }
  const OPEN_SET = new Set(['C', 'D', 'E', 'G', 'A', 'Am', 'Em', 'Dm', 'E7', 'A7', 'D7', 'G7', 'C7', 'B7', 'Am7', 'Em7', 'Dm7',
    'Cmaj7', 'Fmaj7', 'Asus2', 'Asus4', 'Dsus2', 'Dsus4', 'Esus4', 'Cadd9']);
  // Busca el capo que deja formas más fáciles para una lista de acordes reales
  // Adivina la tonalidad por los acordes (la que mejor los contiene, con más peso al primero y al último)
  function guessKey(chords) {
    const list = chords.map(parseChord).filter(Boolean); if (!list.length) return null;
    let best = null;
    for (let r = 0; r < 12; r++) for (const minor of [false, true]) {
      const scale = (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (r + x) % 12);
      let sc = 0; list.forEach((c, i) => { const inS = c.pcs.every(p => scale.includes(p)) ? 1 : scale.includes(c.root) ? 0.4 : -0.6; sc += inS * (i === 0 || i === list.length - 1 ? 1.6 : 1); if (c.root === r && (minor ? c.q.startsWith('m') && !c.q.startsWith('maj') : !c.q.startsWith('m') || c.q.startsWith('maj'))) sc += (i === 0 ? 2.5 : i === list.length - 1 ? 1.5 : 1.2); });
      if (!best || sc > best.sc) best = { sc, root: r, minor };
    }
    const n = NOTE_EN[best.root]; return { name: n + (best.minor ? 'm' : ''), es: chordEs(n + (best.minor ? 'm' : '')) };
  }
  function bestCapo(chords) {
    const uniq = [...new Set(chords)];
    let best = { capo: 0, score: -1, shapes: uniq };
    for (let capo = 0; capo <= 7; capo++) {
      const shapes = uniq.map(c => transpose(c, -capo));
      const score = shapes.reduce((s, c) => s + (OPEN_SET.has(c) ? 3 : (SHAPES[c] ? 1 : 0)), 0) - capo * 0.25 - Math.max(0, capo - 5) * 0.8;
      if (score > best.score) best = { capo, score, shapes };
    }
    return best;
  }

  /* ---------- Audio: síntesis de cuerdas (Karplus–Strong), metrónomo ---------- */
  let ctx = null, master = null;
  const bufCache = new Map();
  // Si la app pasa a segundo plano, el micrófono se apaga
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Ear.on) { Ear.stop(); Ear.resume = true; } } else if (Ear.resume) { Ear.resume = false; if (Ear.listeners.size) Ear.start().catch(() => { }); } });
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, () => { if (ctx && ctx.state !== 'running') ctx.resume(); }, { passive: true }));
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function stringBuffer(midi) {
    if (bufCache.has(midi)) return bufCache.get(midi);
    const a = audio(), sr = a.sampleRate, f = 440 * 2 ** ((midi - 69) / 12);
    const N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2.6);
    const buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0), ring = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev * 0.55 + r * 0.45; ring[i] = prev; }
    const decay = 0.9985 - Math.min(0.006, f / 200000);
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const nx = (idx + 1) % N, v = decay * 0.5 * (ring[idx] + ring[nx]);
      d[i] = ring[idx]; ring[idx] = v; idx = nx;
    }
    let mx = 0; for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[i]));
    for (let i = 0; i < len; i++) d[i] = d[i] / (mx || 1) * (1 - i / len) ** 0.6;
    bufCache.set(midi, buf); return buf;
  }
  function pluck(midi, when, gain = 0.32, dur = 2.4) {
    const a = audio(); const t = when || a.currentTime;
    const src = a.createBufferSource(); src.buffer = stringBuffer(midi);
    const g = a.createGain(); g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0, t + dur * 0.8, 0.12);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    src.connect(lp); lp.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.5);
    return src;
  }
  function strum(chordName, when, dir = 'D', gain = 0.26, dur = 1.6, capo = 0) {
    const sh = shapeFor(chordName); if (!sh) return;
    const a = audio(); const t0 = when || a.currentTime;
    let ms = shapeMidis(sh).map(m => m === null ? null : m + capo);
    const order = dir === 'U' ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
    let k = 0;
    order.forEach(i => { if (ms[i] === null) return; if (dir === 'U' && k > 3) return; pluck(ms[i], t0 + k * 0.014, gain * (dir === 'U' ? 0.7 : 1), dur); k++; });
  }
  // Sonidos agudos del afinador (por encima del rango de la guitarra, para no confundir al micrófono)
  function beep(f, when = 0, dur = 0.07, vol = 0.18, type = 'sine') {
    const a = audio(), t = when || a.currentTime + 0.01, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // Batería sintetizada (no tiene notas, así no confunde al micrófono)
  let noiseBuf = null;
  function drum(kind, when, vol = 0.5) {
    const a = audio(), t = when || a.currentTime + 0.01;
    if (kind === 'kick') { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.2); return; }
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.3, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = noiseBuf;
    if (kind === 'snare') { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8; g.gain.setValueAtTime(vol * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); }
    else { f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(vol * 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); }
    n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + 0.3);
  }
  function chime(all) { const a = audio(), t = a.currentTime + 0.02; (all ? [1568, 2093, 2637, 3136] : [2093, 2637]).forEach((f, i) => beep(f, t + i * 0.1, 0.35, 0.16, 'triangle')); }
  function click(when, accent) {
    const a = audio(); const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = accent ? 1760 : 1180; o.type = 'triangle';
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    o.connect(g); g.connect(master); o.start(when); o.stop(when + 0.08);
  }
  function drone(midi, secs) {
    const a = audio(), t = a.currentTime; const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
    o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); o2.frequency.value = o.frequency.value / 2;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.8); g.gain.setValueAtTime(0.08, t + secs - 1); g.gain.linearRampToValueAtTime(0, t + secs);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + secs); o2.stop(t + secs);
    return { stop() { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, a.currentTime, 0.1); o.stop(a.currentTime + 0.4); o2.stop(a.currentTime + 0.4); } catch (e) { } } };
  }

  // Programador con anticipación (lookahead) para metrónomo y acompañamiento
  function Scheduler(onBeat) {
    let timer = null, next = 0, beat = 0, spb = 0.5;
    const api = {
      bpm: 80, running: false,
      start(bpm, startAt) {
        const a = audio(); api.bpm = bpm || api.bpm; spb = 60 / api.bpm; beat = 0; next = startAt || a.currentTime + 0.12; api.running = true; api.t0 = next;
        const tick = () => {
          while (next < a.currentTime + 0.15) { onBeat(beat, next, spb); beat++; next += spb; }
          timer = setTimeout(tick, 25);
        };
        tick();
      },
      setBpm(b) { api.bpm = b; spb = 60 / b; },
      stop() { clearTimeout(timer); api.running = false; }
    };
    return api;
  }

  /* ---------- Oído: micrófono, afinación (YIN) y detección de acordes (croma) ---------- */
  function yin(buf, sr, minF = 70, maxF = 1300, thr = 0.15) {
    const W = 2048, tauMax = Math.min(Math.floor(sr / minF), buf.length - W - 1), tauMin = Math.max(2, Math.floor(sr / maxF));
    if (tauMax <= tauMin) return null;
    const d = new Float32Array(tauMax + 2);
    for (let tau = 1; tau <= tauMax; tau++) {
      let s = 0; for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s;
    }
    d[0] = 1; let run = 0;
    for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
    let tau = -1;
    for (let t = tauMin; t < tauMax; t++) { if (d[t] < thr) { while (t + 1 < tauMax && d[t + 1] < d[t]) t++; tau = t; break; } }
    if (tau < 0) return null;
    let bt = tau;
    if (tau > 1 && tau < tauMax) { const s0 = d[tau - 1], s1 = d[tau], s2 = d[tau + 1], den = 2 * (2 * s1 - s2 - s0); if (den) bt = tau + (s2 - s0) / den; }
    return { freq: sr / bt, clarity: 1 - d[tau] };
  }
  function chordScore(chroma, pcs) {
    let tot = 0, inC = 0, cov = 0;
    for (let i = 0; i < 12; i++) tot += chroma[i];
    if (!tot) return 0;
    pcs.forEach(p => { inC += chroma[p]; if (chroma[p] > 0.18) cov++; });
    return 0.6 * (inC / tot) + 0.4 * (cov / pcs.length);
  }
  const TRIADS = [];
  for (let r = 0; r < 12; r++) { TRIADS.push({ n: NOTE_EN[r], pcs: [r, (r + 4) % 12, (r + 7) % 12] }); TRIADS.push({ n: NOTE_EN[r] + 'm', pcs: [r, (r + 3) % 12, (r + 7) % 12] }); }
  function bestTriad(chroma) {
    let best = null; TRIADS.forEach(t => { const s = chordScore(chroma, t.pcs); if (!best || s > best.s) best = { n: t.n, s }; }); return best;
  }

  const Ear = {
    on: false, gate: 0.012, floor: 0.003, gain: 1, sens: 1, flatMax: 0.45, hist: [], listeners: new Set(), frame: null, error: null,
    async start() {
      if (Ear.on) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { Ear.error = 'unsupported'; return false; }
      try {
        Ear.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      } catch (e) { Ear.error = e && e.name || 'denied'; return false; }
      const a = audio(); try { await a.resume(); } catch (e) { }
      Ear.src = a.createMediaStreamSource(Ear.stream);
      Ear.amp = a.createGain(); Ear.amp.gain.value = Ear.gain || 1;
      // Filtros: solo dejamos pasar el rango de la guitarra (aprox. 70 Hz – 5 kHz)
      const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 68; hp.Q.value = 0.7;
      const hp2 = a.createBiquadFilter(); hp2.type = 'highpass'; hp2.frequency.value = 68; hp2.Q.value = 0.7;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000;
      Ear.ta = a.createAnalyser(); Ear.ta.fftSize = 4096; Ear.ta.smoothingTimeConstant = 0;
      Ear.fa = a.createAnalyser(); Ear.fa.fftSize = 16384; Ear.fa.smoothingTimeConstant = 0.15;
      Ear.src.connect(Ear.amp); Ear.amp.connect(hp); hp.connect(hp2); hp2.connect(lp); lp.connect(Ear.ta); lp.connect(Ear.fa);
      // Safari (iPhone/iPad) no procesa el micrófono si la cadena no termina en la salida: la conectamos en silencio
      Ear.sink = a.createGain(); Ear.sink.gain.value = 0; Ear.ta.connect(Ear.sink); Ear.sink.connect(a.destination);
      Ear.t0 = performance.now(); Ear.lastSig = 0;
      Ear.tbuf = new Float32Array(Ear.ta.fftSize); Ear.fbuf = new Float32Array(Ear.fa.frequencyBinCount);
      Ear.on = true; Ear.error = null; Ear.loop();
      return true;
    },
    stop() {
      Ear.on = false; Ear.used = 0; cancelAnimationFrame(Ear.raf); clearTimeout(Ear.idle);
      try { if (Ear.src) Ear.src.disconnect(); if (Ear.sink) Ear.sink.disconnect(); } catch (e) { }
      if (Ear.stream) Ear.stream.getTracks().forEach(t => t.stop()); Ear.stream = null;
    },
    loop() {
      if (!Ear.on) return;
      Ear.raf = requestAnimationFrame(Ear.loop);
      const now = performance.now(); if (Ear.last && now - Ear.last < 45) return; Ear.last = now;
      // Vigilante: si ninguna pantalla escucha durante 3 s, el micrófono se apaga solo
      if (Ear.listeners.size) Ear.used = now; else if (now - (Ear.used || now) > 3000) { Ear.stop(); return; } else if (!Ear.used) Ear.used = now;
      if (ctx && ctx.state !== 'running') { Ear.susp = true; } else Ear.susp = false;
      Ear.ta.getFloatTimeDomainData(Ear.tbuf);
      let rms = 0; for (let i = 0; i < Ear.tbuf.length; i++) rms += Ear.tbuf[i] * Ear.tbuf[i];
      rms = Math.sqrt(rms / Ear.tbuf.length); if (rms > 2e-5) Ear.lastSig = now;
      // El ruido de fondo se sigue midiendo todo el tiempo: la compuerta se adapta sola al cuarto
      if (rms < Ear.floor * 1.6) Ear.floor = Ear.floor * 0.97 + rms * 0.03; else Ear.floor = Math.min(0.05, Ear.floor * 1.0008);
      Ear.floor = Math.max(0.0004, Ear.floor);
      const gate = Math.max(0.0025, Math.min(Ear.gate, 0.03), Ear.floor * 2.4) / Ear.sens;
      const fr = { t: now, rms, gate, level: Math.min(1, rms / (gate * 6)), active: false, freq: 0, midi: null, stable: null, cents: 0, chroma: null, best: null };
      if (rms > gate) {
        const sr = audio().sampleRate;
        Ear.fa.getFloatFrequencyData(Ear.fbuf);
        const bin = sr / Ear.fa.fftSize, k0 = Math.ceil(75 / bin), k1 = Math.floor(2100 / bin);
        let mx = -200; for (let k = k0; k <= k1; k++) if (Ear.fbuf[k] > mx) mx = Ear.fbuf[k];
        const chroma = new Float32Array(12), peaks = []; let lg = 0, ar = 0, n = 0;
        for (let k = k0; k <= k1; k++) {
          const db = Ear.fbuf[k], p = 10 ** (db / 10); lg += Math.log(p + 1e-12); ar += p; n++;
          if (db < mx - 42 || db < Ear.fbuf[k - 1] || db < Ear.fbuf[k + 1]) continue;
          // interpolación parabólica del pico para afinar la frecuencia
          const a0 = Ear.fbuf[k - 1], a2 = Ear.fbuf[k + 1], den = a0 - 2 * db + a2, off = den ? 0.5 * (a0 - a2) / den : 0;
          const f = (k + off) * bin, mm = 69 + 12 * Math.log2(f / 440), rm = Math.round(mm), dev = Math.abs(mm - rm);
          if (dev > 0.33) continue;
          peaks.push({ f, pc: (rm % 12 + 12) % 12, w: (10 ** (db / 20)) ** 1.4 * (1 - dev) * (f < 400 ? 1 : 400 / f + 0.4), a: 10 ** (db / 20) });
        }
        // Los armónicos 3, 5, 6 y 7 de una nota grave caen en otras notas (quinta, tercera mayor…): los atenuamos
        for (let i = 0; i < peaks.length; i++) for (let j = 0; j < i; j++) {
          const r = peaks[i].f / peaks[j].f, h = Math.round(r);
          if ([3, 5, 6, 7].includes(h) && Math.abs(r - h) / h < 0.012 && peaks[j].a > peaks[i].a * 0.5) { peaks[i].w *= h === 5 || h === 7 ? 0.2 : 0.45; break; }
        }
        peaks.forEach(p => chroma[p.pc] += p.w);
        const flat = Math.exp(lg / n) / (ar / n + 1e-12); // planitud espectral: alto = ruido
        let cm = 0; for (let i = 0; i < 12; i++) cm = Math.max(cm, chroma[i]);
        if (cm > 0) for (let i = 0; i < 12; i++) chroma[i] /= cm;
        fr.flat = flat;
        if (flat < Ear.flatMax) {
          fr.active = true; fr.chroma = chroma; fr.best = bestTriad(chroma);
          const p = yin(Ear.tbuf, sr, 70, 1300, 0.2);
          if (p && p.clarity > 0.62 && p.freq > 70 && p.freq < 1400) {
            const mm = 69 + 12 * Math.log2(p.freq / 440); fr.freq = p.freq; fr.midi = mm; fr.cents = Math.round((mm - Math.round(mm)) * 100); fr.clarity = p.clarity;
          }
        }
      }
      if (fr.midi !== null) { Ear.hist.push(fr.midi); if (Ear.hist.length > 5) Ear.hist.shift(); } else if (!fr.active) Ear.hist.length = 0;
      if (Ear.hist.length >= 3) { const h = Ear.hist.slice().sort((a, b) => a - b), md = h[h.length >> 1]; const near = Ear.hist.filter(x => Math.abs(x - md) < 0.35); fr.stable = near.reduce((a, b) => a + b, 0) / near.length; }
      Ear.frame = fr; Ear.listeners.forEach(fn => { try { fn(fr); } catch (e) { console.warn(e); } });
    },
    // El micrófono se apaga solo cuando ninguna pantalla lo está usando
    listen(fn) { Ear.listeners.add(fn); clearTimeout(Ear.idle); return () => { Ear.listeners.delete(fn); if (!Ear.listeners.size) { clearTimeout(Ear.idle); Ear.idle = setTimeout(() => { if (!Ear.listeners.size && Ear.on) Ear.stop(); }, 2500); } }; },
    // Estado del micrófono para mostrarlo en pantalla
    status() { if (!Ear.on) return 'off'; if (ctx && ctx.state !== 'running') return 'suspended'; const now = performance.now(); if (now - (Ear.t0 || now) > 2500 && now - (Ear.lastSig || 0) > 2500) return 'silent'; return 'ok'; },
    async restart() { Ear.stop(); try { await audio().resume(); } catch (e) { } return Ear.start(); },
    setGain(g) { Ear.gain = Math.max(0.5, Math.min(12, g || 1)); if (Ear.amp) Ear.amp.gain.value = Ear.gain; },
    // Mide el ruido ambiente durante ms milisegundos y ajusta la compuerta
    calibrate(ms = 1800) {
      return new Promise(res => {
        if (!Ear.on) return res(false);
        const vals = []; const old = Ear.gate; Ear.gate = 10;
        const off = Ear.listen(f => vals.push(f.rms));
        setTimeout(() => {
          off(); vals.sort((a, b) => a - b);
          const p90 = vals[Math.floor(vals.length * 0.9)] || old;
          Ear.floor = Math.max(0.0004, vals[vals.length >> 1] || Ear.floor); Ear.gate = Math.min(0.03, Math.max(0.0025, p90 * 2.2)); res(Ear.gate);
        }, ms);
      });
    },
    // ¿Este cuadro coincide con la nota esperada? (tolera errores de octava)
    noteMatch(fr, midi, tol = 0.5) {
      if (!fr || fr.midi === null) return false;
      const d = fr.midi - midi, r = d - 12 * Math.round(d / 12);
      return Math.abs(r) < tol && Math.abs(d) < 13;
    },
    chordMatch(fr, chordName, capo = 0) {
      if (!fr || !fr.chroma) return { ok: false, s: 0 };
      const c = parseChord(transpose(chordName, capo)); if (!c) return { ok: false, s: 0 };
      const s = chordScore(fr.chroma, c.pcs);
      const b = fr.best ? fr.best.s : 0;
      // La tercera decide mayor o menor: debe sonar más la que pide el acorde
      const iv = M_QUAL(c.q), r = c.root, ch = fr.chroma;
      let thirdOk = true;
      if (iv.includes(4) && !iv.includes(3)) thirdOk = ch[(r + 4) % 12] >= ch[(r + 3) % 12] * 0.9;
      if (iv.includes(3) && !iv.includes(4)) thirdOk = ch[(r + 3) % 12] >= ch[(r + 4) % 12] * 0.9;
      return { ok: thirdOk && s >= 0.6 && s >= b - 0.06, s };
    }
  };

  function M_QUAL(q) { return QUAL[q] || QUAL['']; }
  const midiName = (m, es = true) => { const r = Math.round(m); return (es ? NOTE_ES : NOTE_EN)[(r % 12 + 12) % 12] + (Math.floor(r / 12) - 1); };
  const tabMidi = (s, f, tuning) => (tuning ? tuning[6 - s] : STRING_MIDI[s]) + f;

  window.Music = { guessKey, drum, beep, chime, NOTE_EN, NOTE_ES, FLAT_EN, OPEN, STRING_MIDI, TUNINGS, QUAL, QUAL_ES, SHAPES, OPEN_SET, pcOf, parseChord, chordEs,
    transpose, shapeFor, shapeMidis, bestCapo, audio, pluck, strum, click, drone, Scheduler, Ear, yin, chordScore, midiName, tabMidi };
})();
