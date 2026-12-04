/* Cuerda · reproductor de lecciones, herramientas y el juego de canciones */
'use strict';
{
  const C = window.Course, M = window.Music, U = window.UI, A = window.App, esc = U.esc;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const P = { active: false, offs: [] };
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const off = fn => { P.offs.push(fn); return fn; };
  function cleanup() { P.offs.splice(0).forEach(f => { try { f(); } catch (e) { } }); }
  const phrase = k => A.pick(C.PHRASES[k]);

  /* ---------- Componentes reutilizables ---------- */
  function micBar(id = 'mb') {
    return `<div class="micbox"><div class="row" style="justify-content:space-between;align-items:center"><button class="btn soft sm mic" data-mic>${U.icon('mic')}<span class="dot"></span><span class="mlab">Activar micrófono</span></button><div class="meter" id="${id}" style="width:120px;height:30px">${'<i></i>'.repeat(10)}</div></div>
      <div class="micstat" data-ms></div><div class="row micact"><button class="btn ghost sm" data-mcal>${U.icon('tuner')} Calibrar</button><button class="btn ghost sm" data-mre>↺ Reiniciar micrófono</button></div></div>`;
  }
  // Barra del micrófono: muestra si de verdad llega sonido y permite calibrar o reiniciar
  function wireMic(el, onFrame) {
    const btn = $('[data-mic]', el), meter = $('.meter', el), stat = $('[data-ms]', el);
    const paint = () => {
      if (btn) { btn.classList.toggle('on', M.Ear.on); $('.mlab', btn).textContent = M.Ear.on ? 'Te estoy escuchando' : 'Activar micrófono'; }
      if (!stat) return; const st = M.Ear.status(), cal = A.S.settings.mic && !A.S.settings.mic.quick;
      const txt = { off: 'Micrófono apagado. Tócalo para activarlo.', suspended: 'El micrófono está en pausa: toca la pantalla para activarlo.', silent: 'No me llega sonido del micrófono. Toca “Reiniciar micrófono” o revisa el permiso.', ok: cal ? 'Micrófono calibrado ✓ · toca y mira cómo se mueve la barra' : 'Te escucho. Para mejores resultados, calibra el micrófono.' }[st];
      stat.textContent = txt; stat.className = 'micstat ' + st;
    };
    paint(); const iv = setInterval(paint, 1000); off(() => clearInterval(iv));
    if (btn) btn.onclick = async () => { if (M.Ear.on) { if (M.Ear.status() === 'suspended') try { await M.audio().resume(); } catch (e) { } return paint(); } await A.ensureMic(); paint(); };
    const re = $('[data-mre]', el); if (re) re.onclick = async () => { re.disabled = true; const ok = await M.Ear.restart(); if (ok) A.ensureMic(true); re.disabled = false; A.toast(ok ? 'Micrófono reiniciado.' : 'No pude abrir el micrófono. Revisa el permiso del navegador.'); paint(); };
    const ca = $('[data-mcal]', el); if (ca) ca.onclick = () => { const box = document.createElement('div'); box.className = 'mc-overlay'; document.body.appendChild(box); let dis = null; const close = () => { box.remove(); if (dis) dis(); paint(); }; box.onclick = e => { if (e.target === box) close(); }; dis = micCheck(box, close, { auto: true, own: true }); };
    off(M.Ear.listen(fr => {
      if (meter) { const n = Math.round(fr.level * 10); $$('i', meter).forEach((b, i) => { b.style.height = (i < n ? 30 + i * 7 : 12) + '%'; b.style.background = i < n ? (fr.active ? 'var(--pri)' : 'var(--mut)') : 'var(--soft)'; }); }
      onFrame && onFrame(fr);
    }));
    if (!M.Ear.on && !A.IN_CLAUDE) A.ensureMic(true).then(paint);
  }
  function playNotes(tab, bpm = 70) {
    const a = M.audio(), spb = 60 / bpm; tab.forEach((n, i) => M.pluck(M.tabMidi(n[0], n[1]), a.currentTime + 0.05 + i * spb, 0.4, 1.2));
  }
  const playMidis = (ms, gap = 0.03) => { const a = M.audio(); ms.forEach((m, i) => M.pluck(m, a.currentTime + 0.05 + i * gap, 0.34, 2)); };

  // Escucha un acorde completo o cuerda por cuerda
  function chordCheck(el, name, onOk, capo = 0) {
    let good = 0, bad = 0, lastHint = 0, done = false, mode = 'full', k = 0;
    const sh = M.shapeFor(name), ms = M.shapeMidis(sh).map((m, i) => m === null ? null : [m + capo, 6 - i]).filter(Boolean);
    el.innerHTML = `<div class="listen">${micBar()}<div class="verdict" id="cv">Rasguea el acorde ${esc(name)}</div>
      <div class="row"><button class="btn ghost sm" id="cmode">Cuerda por cuerda</button><button class="btn ghost sm" id="cok">Seguir sin puntos</button></div><div id="cstr" class="small mut"></div></div>`;
    const v = $('#cv', el), str = $('#cstr', el);
    const win = (msg, heard = true) => { if (done) return; done = true; v.textContent = msg || A.cheerWord(); v.classList.add('ok'); if (heard) { A.say(v.textContent, 'cheer'); A.addXP(5, 'acordes', 'T:acorde:' + name); if (L) L.heard = true; } else v.classList.remove('ok'); onOk && onOk(heard); };
    const paintStr = () => { str.innerHTML = mode === 'str' ? 'Toca la cuerda <b>' + ms[k][1] + 'ª</b> (' + M.midiName(ms[k][0]) + ') · ' + ms.map((m, i) => `<span style="color:${i < k ? 'var(--ok)' : i === k ? 'var(--pri)' : 'var(--mut)'};font-weight:800">${m[1]}</span>`).join(' ') : ''; };
    $('#cmode', el).onclick = () => { mode = mode === 'full' ? 'str' : 'full'; k = 0; done = false; v.classList.remove('ok'); $('#cmode', el).textContent = mode === 'full' ? 'Cuerda por cuerda' : 'Acorde completo'; v.textContent = mode === 'full' ? 'Rasguea el acorde ' + name : 'Cuerda por cuerda, despacio'; paintStr(); };
    $('#cok', el).onclick = () => win('Puedes seguir. Los puntos llegan cuando te escucho tocar.', false);
    let held = 0;
    wireMic(el, fr => {
      if (done || !fr.active) { held = 0; return; }
      if (mode === 'full') {
        const r = M.Ear.chordMatch(fr, name, capo);
        if (r.ok) { good++; if (good >= 5) win(); } else { bad++; good = Math.max(0, good - 1); }
        if (bad > 45 && Date.now() - lastHint > 7000) { lastHint = Date.now(); bad = 0; A.say(phrase('near'), 'think'); }
      } else if (M.Ear.noteMatch(fr, ms[k][0], 0.45)) { held++; if (held >= 3) { held = 0; k++; if (k >= ms.length) win('¡Todas las cuerdas suenan limpias!'); else paintStr(); } }
      else held = 0;
    });
    paintStr();
  }

  // El acompañamiento solo toca raíz y quinta: para contar, exigimos que suene la tercera (la nota que solo da tu guitarra)
  function fullChord(fr, name) { const p = M.parseChord(name); if (!p || !fr.chroma) return false; const third = p.pcs.find(x => x !== p.root && x !== (p.root + 7) % 12); const on = p.pcs.filter(x => fr.chroma[x] > 0.2).length; return on >= Math.min(3, p.pcs.length) - 0 && (third === undefined || fr.chroma[third] > 0.25); }
  // Reproductor de la canción original: Apple Music (embebido oficial) o un fragmento de 30 s
  async function origPlayer(box, so) {
    if (!box || !window.Covers) return;
    const info = await Covers.info(so.t, so.a);
    if (!document.body.contains(box)) return;
    if (!info) { box.innerHTML = '<span class="small mut">No encontré la grabación aquí; ábrela en Spotify o YouTube.</span>'; return; }
    box.innerHTML = info.apple ? `<iframe allow="autoplay *; encrypted-media *; clipboard-write" height="175" style="width:100%;max-width:660px;overflow:hidden;border-radius:14px;border:0" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation" src="${info.apple}" loading="lazy"></iframe>` :
      info.preview ? `<div class="row">${info.art ? `<img src="${info.art}" alt="" width="64" height="64" style="border-radius:12px">` : ''}<div><b>${esc(info.t || so.t)}</b><br><span class="small mut">${esc(info.a || so.a)} · fragmento de 30 s</span></div></div><audio controls preload="none" src="${info.preview}" style="width:100%;margin-top:8px"></audio>` : '<span class="small mut">Ábrela en Spotify o YouTube.</span>';
  }
  const songKey = so => (String(so.t || '') + '|' + String(so.a || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  P.songKey = songKey;
  /* ---------- Prueba guiada de un acorde: cuerda por cuerda y luego completo, dos veces ---------- */
  const FING = ['', 'índice', 'medio', 'anular', 'meñique'];
  function guidedChord(el, name, onOk, capo = 0) {
    const sh = M.shapeFor(name);
    if (!sh) return chordCheck(el, name, onOk, capo);
    const strs = sh.f.map((f, i) => f < 0 ? null : { str: 6 - i, fret: f, fing: sh.g[i] || 0, midi: M.tabMidi(6 - i, f) + capo, open: M.tabMidi(6 - i, 0) + capo }).filter(Boolean);
    let round = 1, phase = 'str', k = 0, held = 0, wrong = 0, lastHint = 0, good = 0, done = false;
    el.innerHTML = `<div class="gch card">
      <div class="gch-top"><span class="gch-round" id="gr"></span><div class="gch-rounds"><i id="r1"></i><i id="r2"></i></div></div>
      <div class="gch-main"><div class="gch-dia">${U.chordSVG(name, { label: name + ' · ' + M.chordEs(name) })}</div>
        <div class="gch-side"><div class="gch-now" id="gnow"></div><div class="gch-strs" id="gstrs"></div>${micBar()}<div class="verdict" id="gv"></div></div></div>
      <div class="row" style="justify-content:center"><button class="btn soft sm" id="ghear">${U.icon('speaker')} Escuchar</button><button class="btn ghost sm" id="gskip">Saltar esta cuerda</button><button class="btn ghost sm" id="gno">Seguir sin micrófono</button></div></div>`;
    const now = $('#gnow', el), list = $('#gstrs', el), v = $('#gv', el);
    const paint = () => {
      $('#gr', el).textContent = `Ronda ${round} de 2`;
      ['r1', 'r2'].forEach((id, i) => $('#' + id, el).className = i + 1 < round || (i + 1 === round && done) ? 'ok' : i + 1 === round ? 'on' : '');
      list.innerHTML = strs.map((s, i) => `<span class="${phase !== 'str' || i < k ? 'ok' : i === k ? 'on' : ''}"><b>${s.str}ª</b><small>${s.fret ? 'tr. ' + s.fret : 'aire'}</small></span>`).join('') + `<span class="${phase === 'full' ? 'on' : done ? 'ok' : ''} all"><b>♪</b><small>todo</small></span>`;
      if (phase === 'str') { const s = strs[k]; now.innerHTML = `<small>Toca solo la</small><b>cuerda ${s.str}ª</b><span>${s.fret ? `traste ${s.fret} · dedo ${s.fing} (${FING[s.fing]})` : 'al aire, sin pisar'}</span>`; $('#gskip', el).hidden = false; }
      else if (phase === 'full') { now.innerHTML = `<small>Ahora</small><b>rasguea todo</b><span>el acorde ${esc(name)} completo</span>`; $('#gskip', el).hidden = true; }
    };
    const ding = () => { if (A.S.settings.tunerSound !== false) M.beep(2093, 0, 0.12, 0.12, 'triangle'); };
    const nextStr = () => { k++; held = 0; wrong = 0; ding(); if (k >= strs.length) { phase = 'full'; good = 0; v.textContent = '¡Todas las cuerdas suenan! Ahora el acorde completo.'; } paint(); };
    const roundDone = () => {
      M.chime(false);
      if (round === 1) { round = 2; phase = 'str'; k = 0; v.textContent = '¡Muy bien! Otra vez para confirmar.'; A.say('¡Muy bien! Hazlo otra vez para confirmar.', 'cheer'); paint(); return; }
      done = true; phase = 'done'; paint(); v.innerHTML = '✓ ¡Lo estás haciendo perfectamente bien!'; v.classList.add('ok'); el.querySelector('.gch').classList.add('win');
      setTimeout(() => M.chime(true), 350); A.addXP(10, 'acordes', 'T:acorde2:' + name); if (L) L.heard = true; A.say('¡Perfecto! Tu ' + M.chordEs(name) + ' suena limpio.', 'cheer'); onOk && onOk(true);
    };
    $('#ghear', el).onclick = () => phase === 'str' ? M.pluck(strs[k].midi, 0, 0.5, 1.8) : M.strum(name);
    $('#gskip', el).onclick = () => phase === 'str' && nextStr();
    $('#gno', el).onclick = () => { if (done) return; done = true; v.textContent = 'Puedes seguir. Los puntos llegan cuando te escucho tocar.'; onOk && onOk(false); };
    wireMic(el, fr => {
      if (done) return;
      if (phase === 'str') {
        const s = strs[k], m = fr.stable;
        // Dos formas de reconocer la nota: por su altura (tolerando octavas) o por su color (croma) cuando el micrófono es débil
        const pc = ((s.midi % 12) + 12) % 12, ch = fr.chroma;
        const byChroma = fr.active && ch && ch.indexOf(Math.max(...ch)) === pc && ch[pc] > 0.35;
        const d = m == null ? 99 : m - s.midi, byPitch = m != null && [0, 12, -12, 24].some(o => Math.abs(d - o) < 0.5);
        if (m == null && !byChroma) { held = Math.max(0, held - 1); return; }
        if (byPitch || byChroma) { held++; wrong = 0; if (held >= 3) nextStr(); return; }
        held = 0; wrong++;
        if (wrong > 30 && performance.now() - lastHint > 5000) { lastHint = performance.now(); wrong = 0;
          const hint = s.fret && Math.abs(m - s.open) < 0.5 ? `Suena al aire: presiona con el dedo ${s.fing} justo detrás del traste ${s.fret}.` : s.fret && Math.abs(m - s.midi) < 1.5 ? 'Casi: presiona un poco más fuerte, cerca del traste.' : `Esa nota es ${M.midiName(m)}. Busca la cuerda ${s.str}ª.`;
          v.textContent = hint; }
      } else if (phase === 'full') {
        if (!fr.active) return;
        if (M.Ear.chordMatch(fr, name, capo).ok) { good++; if (good >= 5) roundDone(); } else good = Math.max(0, good - 1);
      }
    });
    paint();
  }

  /* ---------- Prueba y calibración del micrófono ---------- */
  // 1) silencio para medir el cuarto, 2) tocar la 6ª cuerda al aire, 3) ajustar volumen y compuerta solos.
  function micCheck(el, onDone, opts = {}) {
    let stage = 'start', vals = [], peak = 0, hits = 0, t0 = 0, tries = 0, unl = null;
    const S = A.S;
    const ring = (txt, sub, cls = '') => `<div class="mc-ring ${cls}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="mcp" pathLength="100"/></svg><div><b id="mct">${txt}</b><small id="mcs">${sub || ''}</small></div></div>`;
    const meter = '<div class="mc-meter"><i id="mcl"></i><span id="mcg"></span></div>';
    const paint = html => { el.innerHTML = `<div class="miccheck card">${html}</div>`; };
    const prog = f => { const c = $('#mcp', el); if (c) c.style.strokeDasharray = `${Math.max(0, Math.min(100, f * 100))} 100`; };
    const finish = ok => { if (unl) unl(); unl = null; if (ok) { S.settings.mic = { gain: M.Ear.gain, gate: M.Ear.gate, floor: M.Ear.floor, at: Date.now() }; S.settings.micDay = A.today(); A.save(); } onDone && onDone(ok); };
    function intro() {
      paint(`<div class="mc-hero">${U.icon('mic', 'icon big')}</div><h2>Prueba rápida del micrófono</h2><p class="mut">Toma 10 segundos. Así te escucho bien a ti y a tu guitarra, y no al ruido del cuarto.</p>
        <ol class="mc-steps"><li>Silencio 3 segundos</li><li>Toca la 6ª cuerda al aire (la más gruesa)</li><li>¡Listo!</li></ol>
        <div class="row" style="justify-content:center"><button class="btn" id="mcgo">${U.icon('mic')} Empezar prueba</button>${opts.skip !== false ? '<button class="btn ghost" id="mcskip">Ahora no</button>' : ''}</div>`);
      $('#mcgo', el).onclick = async () => { A.hush(); const ok = await A.ensureMic(true); if (!ok) { A.toast('Necesito permiso para usar el micrófono. Revisa los permisos del navegador.', 4500); return; } silence(); };
      const sk = $('#mcskip', el); if (sk) sk.onclick = () => finish(false);
    }
    function silence() {
      stage = 'silence'; vals = []; t0 = performance.now(); M.Ear.setGain(1);
      paint(`<h2>Shhh… silencio</h2><p class="mut">Estoy midiendo el ruido de tu cuarto.</p>${ring('3', 'segundos', 'calm')}${meter}`);
    }
    function pluck() {
      stage = 'pluck'; peak = 0; hits = 0; t0 = performance.now();
      paint(`<h2>Ahora toca la 6ª cuerda</h2><p class="mut">Al aire, la más gruesa (Mi grave). Tócala fuerte un par de veces y déjala sonar.</p>
        <div class="mc-guitar">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === 0 ? 'on' : ''}" style="--w:${4 - i * 0.5}px"></i>`).join('')}</div>${ring('', 'Esperando…', 'listen')}${meter}`);
    }
    function result(ok) {
      stage = 'done';
      if (ok) {
        paint(`<div class="mc-hero ok">${U.icon('check', 'icon big')}</div><h2>¡Te escucho perfecto!</h2><p class="mut">Micrófono listo. Volumen ajustado ×${M.Ear.gain.toFixed(1)} y ruido del cuarto medido.</p><div class="row" style="justify-content:center"><button class="btn" id="mcok">Seguir</button></div>`);
        A.say('¡Te escucho perfecto! Sigamos.', 'cheer'); $('#mcok', el).onclick = () => finish(true);
      } else {
        paint(`<div class="mc-hero bad">${U.icon('mic', 'icon big')}</div><h2>No alcancé a escucharte</h2>
          <ul class="mut small" style="text-align:left"><li>Acerca el celular o la tableta a la guitarra (a unos 30–50 cm, frente a la boca de la guitarra).</li><li>Quita fundas que tapen el micrófono.</li><li>Si usas audífonos con micrófono, desconéctalos.</li><li>Revisa que el navegador tenga permiso de micrófono.</li></ul>
          <div class="row" style="justify-content:center"><button class="btn" id="mcre">Intentar de nuevo</button><button class="btn ghost" id="mcno">Seguir sin micrófono</button></div>`);
        $('#mcre', el).onclick = () => silence(); $('#mcno', el).onclick = () => finish(false);
      }
    }
    unl = M.Ear.listen(fr => {
      const now = performance.now(), lv = $('#mcl', el), gl = $('#mcg', el);
      if (lv) lv.style.width = Math.min(100, Math.sqrt(fr.rms / 0.08) * 100) + '%';
      if (gl) gl.style.left = Math.min(100, Math.sqrt((fr.gate || M.Ear.gate) / 0.08) * 100) + '%';
      if (stage === 'silence') {
        vals.push(fr.rms); const f = (now - t0) / 3000; prog(f); const t = $('#mct', el); if (t) t.textContent = Math.max(1, Math.ceil(3 - (now - t0) / 1000));
        if (f >= 1) { vals.sort((a, b) => a - b); M.Ear.floor = Math.max(0.0004, vals[vals.length >> 1]); M.Ear.gate = Math.min(0.03, Math.max(0.0025, (vals[Math.floor(vals.length * 0.9)] || 0.002) * 2.2)); pluck(); }
      } else if (stage === 'pluck') {
        peak = Math.max(peak, fr.rms); const f = (now - t0) / 12000; prog(hits / 6);
        const ok = fr.stable != null && fr.stable > 36 && fr.stable < 96;
        if (ok) { hits++; const t = $('#mct', el), sb = $('#mcs', el); if (t) t.textContent = M.midiName(fr.stable); if (sb) sb.textContent = Math.abs(fr.stable - 40) < 1.2 || Math.abs(fr.stable - 52) < 1.2 ? 'Mi grave ✓' : 'Te escucho'; }
        // Si suena muy bajito, subimos el volumen del micrófono
        if (peak > M.Ear.floor * 3 && peak < 0.02 && now - t0 > 1500 && M.Ear.gain < 10) { M.Ear.setGain(Math.min(10, M.Ear.gain * Math.min(3, 0.025 / peak))); peak = 0; }
        if (hits >= 6) result(true);
        else if (f >= 1) { tries++; if (tries < 2 && M.Ear.gain < 10) { M.Ear.setGain(Math.min(10, M.Ear.gain * 3)); t0 = now; peak = 0; const sb = $('#mcs', el); if (sb) sb.textContent = 'Subí el volumen. Toca otra vez…'; } else result(false); }
      }
    });
    const dispose = () => { if (unl) unl(); unl = null; };
    if (!opts.own) off(dispose);
    if (opts.auto) { (async () => { A.hush(); const ok = await A.ensureMic(true); if (ok) silence(); else intro(); })(); } else intro();
    return dispose;
  }
  P.micCheck = micCheck;
  // ¿Hay que hacer la prueba hoy? (una vez al día, antes de la primera actividad con micrófono)
  P.needsMicCheck = () => !A.IN_CLAUDE && A.S.settings.micDay !== A.today();

  /* ---------- Afinador ---------- */
  function tuner(el, onAll) {
    const S = A.S; let tuning = M.TUNINGS[S.settings.tuning] || M.OPEN, target = -1, okTime = {}, tuned = new Set(), smooth = null;
    el.innerHTML = `<div class="tuner"><div class="card"><div class="dial"><svg viewBox="0 0 400 230" id="dial"></svg></div>
        <div style="text-align:center"><div class="bignum" id="tnote">–</div><div class="mut" id="tinfo">Toca cualquier cuerda al aire: reconozco cuál es</div></div></div>
      <div class="card"><label class="lab" for="tun">Afinación</label><select class="inp" id="tun">${Object.keys(M.TUNINGS).map(k => `<option ${k === S.settings.tuning ? 'selected' : ''}>${k}</option>`).join('')}</select>
        <label class="lab">Cuerdas <span class="mut small">(toca un botón para oír la nota de referencia)</span></label><div class="strs" id="strs"></div>
        <div style="margin-top:14px">${micBar()}</div><div class="row" style="margin-top:10px"><button class="btn ghost sm" id="tcal">${U.icon('tuner')} Calibrar micrófono</button><label class="switch sm">Sonidos de guía<input type="checkbox" id="tsnd" ${S.settings.tunerSound !== false ? 'checked' : ''}></label></div><p class="small mut" style="margin-bottom:0">Consejo: afina siempre subiendo hacia la nota; si te pasas, baja un poco y vuelve a subir.</p></div></div>`;
    const paintStrings = () => { $('#strs', el).innerHTML = tuning.map((m, i) => `<button data-s="${i}" class="${tuned.has(i) ? 'on' : ''} ${target === i ? 'tgt' : ''}">${6 - i}ª<small>${M.midiName(m)}</small></button>`).join(''); };
    const dial = (cents, on) => {
      const ang = Math.max(-50, Math.min(50, cents || 0)) / 50 * 60, ok = on && Math.abs(cents) <= 5;
      let s = '';
      for (let c = -50; c <= 50; c += 5) { const a = c / 50 * 60 * Math.PI / 180, r1 = c % 25 === 0 ? 150 : 162; s += `<line x1="${200 + Math.sin(a) * r1}" y1="${210 - Math.cos(a) * r1}" x2="${200 + Math.sin(a) * 176}" y2="${210 - Math.cos(a) * 176}" stroke="${Math.abs(c) <= 5 ? 'var(--ok)' : 'var(--line)'}" stroke-width="${c % 25 === 0 ? 4 : 2}" stroke-linecap="round"/>`; }
      s += `<path d="M${200 - Math.sin(Math.PI / 30) * 190} ${210 - Math.cos(Math.PI / 30) * 190} A190 190 0 0 1 ${200 + Math.sin(Math.PI / 30) * 190} ${210 - Math.cos(Math.PI / 30) * 190}" stroke="var(--ok)" stroke-width="8" fill="none" stroke-linecap="round" opacity=".5"/>`;
      s += `<text x="40" y="225" font-size="15" font-weight="800" fill="var(--mut)">♭ baja</text><text x="360" y="225" text-anchor="end" font-size="15" font-weight="800" fill="var(--mut)">alta ♯</text>`;
      if (on) s += `<g transform="rotate(${ang} 200 210)"><line x1="200" y1="210" x2="200" y2="52" stroke="${ok ? 'var(--ok)' : 'var(--pri)'}" stroke-width="6" stroke-linecap="round"/></g>`;
      s += `<circle cx="200" cy="210" r="13" fill="${ok ? 'var(--ok)' : 'var(--ink)'}"/>`;
      $('#dial', el).innerHTML = s;
    };
    dial(0, false); paintStrings();
    $('#tsnd', el).onchange = e => { S.settings.tunerSound = e.target.checked; A.save(); };
    const calib = auto => { const box = document.createElement('div'); box.className = 'mc-overlay'; document.body.appendChild(box); let dis = null; const close = () => { box.remove(); if (dis) dis(); }; box.onclick = e => { if (e.target === box) close(); }; dis = micCheck(box, () => { close(); }, { auto, own: true }); };
    $('#tcal', el).onclick = () => calib(true);
    if (P.needsMicCheck() && !P.micAsked && !P.active) { P.micAsked = true; calib(false); }
    $('#tun', el).onchange = e => { S.settings.tuning = e.target.value; tuning = M.TUNINGS[e.target.value]; tuned.clear(); A.save(); paintStrings(); };
    // Tocar un botón solo hace sonar la nota de referencia; el afinador reconoce solo qué cuerda estás tocando
    $('#strs', el).onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const k = +b.dataset.s; M.pluck(tuning[k], 0, 0.5, 2.2); b.classList.add('ref'); setTimeout(() => b.classList.remove('ref'), 900); };
    let lastHeard = 0, lastTick = 0;
    wireMic(el, fr => {
      const now = performance.now();
      if (fr.stable === null || fr.stable === undefined) { if (now - lastHeard > 1500 && smooth !== null) { smooth = null; dial(0, false); $('#tinfo', el).textContent = 'Toca una cuerda al aire y déjala sonar'; } return; }
      let m = fr.stable; lastHeard = now;
      // Cuerda más cercana, con un poco de “memoria” para que no salte entre cuerdas
      let i = 0, best = 99; tuning.forEach((t, j) => { const d = Math.abs(m - t); if (d < best) { best = d; i = j; } });
      if (target >= 0 && target !== i && Math.abs(m - tuning[target]) < best + 0.8) i = target;
      if (i !== target) { target = i; paintStrings(); }
      // Si el micrófono capta la octava (armónico), la doblamos hacia la cuerda que estás afinando
      const d0 = m - tuning[i], oct = Math.round(d0 / 12); if (oct && Math.abs(d0 - oct * 12) < 1) m -= oct * 12;
      if (smooth !== null && Math.abs(m - smooth) > 0.8) smooth = null;
      smooth = smooth === null ? m : smooth * 0.55 + m * 0.45;
      const ref = tuning[i], cents = Math.round((smooth - ref) * 100);
      if (Math.abs(cents) > 300) { $('#tinfo', el).textContent = 'Esa nota es ' + M.midiName(smooth) + '. Busca la cuerda ' + (6 - i) + 'ª (' + M.midiName(ref) + ')'; return; }
      $('#tnote', el).textContent = M.NOTE_ES[((Math.round(ref) % 12) + 12) % 12];
      $('#tinfo', el).textContent = `Cuerda ${6 - i}ª · ${cents > 0 ? '+' : ''}${cents} cents · ${Math.abs(cents) <= 5 ? '¡Afinada!' : cents < 0 ? 'Aprieta la clavija (sube)' : 'Afloja la clavija (baja)'}`;
      dial(cents, true);
      const ac = Math.abs(cents);
      // Sonido que se acelera cuando te acercas a la nota
      if (ac > 6 && ac <= 35 && S.settings.tunerSound !== false && now - lastTick > 140 + ac * 16) { lastTick = now; M.beep(1500 + (35 - ac) * 22, 0, 0.04, 0.09); }
      if (ac <= 6) { okTime[i] = (okTime[i] || 0) + 1; if (okTime[i] === 8) { if (S.settings.tunerSound !== false) M.chime(false); el.querySelector('.dial')?.classList.add('okp'); setTimeout(() => el.querySelector('.dial')?.classList.remove('okp'), 700); if (!tuned.has(i)) { tuned.add(i); paintStrings(); A.toast(`Cuerda ${6 - i}ª afinada ✓`); if (tuned.size === 6) { setTimeout(() => S.settings.tunerSound !== false && M.chime(true), 450); A.toast('¡Toda tu guitarra está afinada! 🎉', 3500); onAll && onAll(); } } } }
      else okTime[i] = 0;
    });
  }

  /* ---------- Juegos de oído ---------- */
  function earGame(el, mode, n, onDone) {
    let q = 0, ok = 0, cur = null;
    const roots = [48, 50, 52, 53, 55, 57];
    const gen = () => {
      const r = A.pick(roots);
      if (mode === 'majmin') { const maj = Math.random() < 0.5; return { play: () => playMidis([r, r + (maj ? 4 : 3), r + 7, r + 12], 0.18), opts: ['Mayor (alegre)', 'Menor (triste)'], a: maj ? 0 : 1, q: '¿El acorde es mayor o menor?' }; }
      if (mode === 'chordq') { const k = Math.floor(Math.random() * 3), iv = [[0, 4, 7, 12], [0, 3, 7, 12], [0, 4, 7, 10]][k]; return { play: () => playMidis(iv.map(x => r + x), 0.16), opts: ['Mayor', 'Menor', 'Séptima (dominante)'], a: k, q: '¿Qué tipo de acorde es?' }; }
      if (mode === 'pitch') { const d = A.pick([1, 2, 3, 4, 5, 7]) * (Math.random() < 0.5 ? 1 : -1); return { play: () => playMidis([r + 12, r + 12 + d], 0.7), opts: ['La segunda es más aguda', 'La segunda es más grave'], a: d > 0 ? 0 : 1, q: 'Escucha dos notas: ¿la segunda sube o baja?' }; }
      const ivs = [[3, '3ª menor'], [4, '3ª mayor'], [5, '4ª justa'], [7, '5ª justa'], [12, 'Octava']], k = Math.floor(Math.random() * ivs.length);
      return { play: () => playMidis([r + 12, r + 12 + ivs[k][0]], 0.7), opts: ivs.map(x => x[1]), a: k, q: '¿Qué intervalo escuchas?' };
    };
    const show = () => {
      if (q >= n) { el.innerHTML = `<div class="card" style="text-align:center"><div class="bignum">${ok}/${n}</div><p>${ok / n >= 0.8 ? '¡Tienes un oído increíble!' : ok / n >= 0.5 ? '¡Muy bien! El oído se entrena como un músculo.' : 'Cada intento entrena tu oído. ¡Vuelve a jugar mañana!'}</p></div>`; A.S.prog.ear.ok += ok; A.S.prog.ear.n += n; A.addXP(ok * 3, 'oido', 'T:oido:' + (typeof mode !== 'undefined' ? mode : 'juego')); onDone && onDone(); return; }
      cur = gen();
      el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><b>${q + 1} de ${n}</b><button class="btn soft sm" id="eplay">${U.icon('speaker')} Escuchar otra vez</button></div><h3 style="margin:12px 0">${cur.q}</h3><div class="opts">${cur.opts.map((o, i) => `<button class="opt" data-o="${i}">${o}</button>`).join('')}</div><p id="ew" class="mut small"></p></div>`;
      $('#eplay', el).onclick = cur.play; setTimeout(cur.play, 250);
      $$('.opt', el).forEach(b => b.onclick = () => {
        if (el.dataset.lock) return; el.dataset.lock = 1;
        const i = +b.dataset.o, right = i === cur.a; if (right) ok++;
        b.classList.add(right ? 'right' : 'wrong'); $$('.opt', el)[cur.a].classList.add('right');
        $('#ew', el).textContent = right ? A.pick(C.PHRASES.ok) : 'Era: ' + cur.opts[cur.a] + '. ¡A la próxima!';
        setTimeout(() => { delete el.dataset.lock; q++; show(); }, 1100);
      });
    };
    show();
  }

  /* ---------- Metrónomo ---------- */
  function metronome(el) {
    let bpm = 80, bpb = 4, taps = [];
    el.innerHTML = `<div class="card" style="max-width:560px;margin:auto;text-align:center"><div class="metro-dot" id="mdot">1</div>
      <div class="bignum" style="margin-top:14px"><span id="mb">${bpm}</span> <span class="mut" style="font-size:20px">BPM</span></div>
      <input type="range" id="mr" min="40" max="208" value="${bpm}" aria-label="Tempo">
      <div class="row" style="justify-content:center"><button class="btn ghost sm" data-d="-5">−5</button><button class="btn ghost sm" data-d="-1">−1</button><button class="btn ghost sm" data-d="1">+1</button><button class="btn ghost sm" data-d="5">+5</button><button class="btn soft sm" id="mtap">Marcar tempo</button></div>
      <div class="row" style="justify-content:center;margin-top:10px">${[2, 3, 4, 6].map(b => `<button class="chip" data-b="${b}" aria-pressed="${b === bpb}">${b}/${b === 6 ? 8 : 4}</button>`).join('')}</div>
      <button class="btn" id="mgo" style="margin-top:16px">${U.icon('play')} Empezar</button></div>`;
    const dot = $('#mdot', el);
    const sch = M.Scheduler((beat, t) => { M.click(t, beat % bpb === 0); const d = (t - M.audio().currentTime) * 1000; setTimeout(() => { dot.textContent = beat % bpb + 1; dot.classList.add('hit'); setTimeout(() => dot.classList.remove('hit'), 90); }, Math.max(0, d)); });
    off(() => sch.stop());
    const set = v => { bpm = Math.max(40, Math.min(208, v)); $('#mb', el).textContent = bpm; $('#mr', el).value = bpm; sch.setBpm(bpm); };
    $('#mr', el).oninput = e => set(+e.target.value);
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) set(bpm + +b.dataset.d);
      if (b.dataset.b) { bpb = +b.dataset.b; $$('[data-b]', el).forEach(x => x.setAttribute('aria-pressed', +x.dataset.b === bpb)); }
      if (b.id === 'mtap') { const now = performance.now(); taps = taps.filter(t => now - t < 2500).concat(now); if (taps.length > 1) set(Math.round(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)))); }
      if (b.id === 'mgo') { if (sch.running) { sch.stop(); A.track(false); b.innerHTML = U.icon('play') + ' Empezar'; } else { sch.start(bpm); A.track(true); b.innerHTML = U.icon('pause') + ' Detener'; off(() => { if (sch.running) A.track(false); }); } }
    };
  }

  /* ---------- Diccionario de acordes ---------- */
  function chordLib(el) {
    const cats = { 'Abiertos mayores': ['C', 'D', 'E', 'G', 'A'], 'Abiertos menores': ['Am', 'Em', 'Dm'], 'Séptimas': ['A7', 'B7', 'C7', 'D7', 'E7', 'G7', 'Am7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'Gmaj7', 'Dmaj7', 'Amaj7'],
      'Suspendidos y color': ['Asus2', 'Asus4', 'Dsus2', 'Dsus4', 'Esus4', 'Cadd9', 'A7sus4', 'G/B', 'D/F#'], 'Cejilla': ['F', 'Bm', 'F#m', 'F#', 'B', 'Bb', 'Cm', 'Gm', 'Fm', 'C#m', 'G#m', 'Bm7'], 'Power chords': ['E5', 'A5', 'D5'] };
    el.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start" id="clw"><div>${Object.entries(cats).map(([k, v]) => `<h3 style="margin:14px 0 8px">${k}</h3><div class="chords">${v.map(c => `<button class="chordcard" data-c="${esc(c)}">${U.chordSVG(c, { noTitle: true })}<div>${esc(c)}</div></button>`).join('')}</div>`).join('')}
      <h3 style="margin:18px 0 8px">Busca cualquier acorde</h3><div class="row" style="flex-wrap:nowrap"><input class="inp" id="cq" placeholder="Ej. Ebmaj7, C#m, Bb7"><button class="btn" id="cgo">Ver</button></div></div>
      <div class="card" id="cdet" style="position:sticky;top:16px"></div></div>`;
    const det = $('#cdet', el);
    const show = c => {
      const p = M.parseChord(c); if (!p) return A.toast('No reconozco ese acorde.');
      det.innerHTML = `<h2>${esc(c)}</h2><p class="mut">${esc(M.chordEs(c))} · notas: ${p.pcs.map(x => M.NOTE_ES[x]).join(', ')}</p>${U.chordSVG(c, { noTitle: true })}
        <div class="row" style="margin-top:10px"><button class="btn soft sm" id="chear">${U.icon('speaker')} Escuchar</button></div><div id="cchk" style="margin-top:12px"></div>`;
      $('#chear', det).onclick = () => M.strum(c); cleanup(); A.track(true); off(() => A.track(false)); chordCheck($('#cchk', det), c);
    };
    el.onclick = e => { const b = e.target.closest('[data-c]'); if (b) show(b.dataset.c); };
    $('#cgo', el).onclick = () => show($('#cq', el).value.trim());
    if (window.innerWidth < 720) $('#clw', el).style.gridTemplateColumns = 'minmax(0,1fr)';
    show('G');
  }

  /* ---------- Calculadora de capo ---------- */
  function capoCalc(el) {
    el.innerHTML = `<div class="card" style="max-width:820px"><h2>¿Qué capo me conviene?</h2><p class="mut">Escribe los acordes reales de la canción y te muestro qué formas usar con cada capo.</p>
      <input class="inp" id="cc" value="Bm G D A"><div id="ccout" style="margin-top:14px"></div></div>`;
    const go = () => {
      const ch = $('#cc', el).value.split(/[\s,|]+/).filter(x => M.parseChord(x)); if (!ch.length) return;
      const best = M.bestCapo(ch);
      $('#ccout', el).innerHTML = `<div class="note">Recomendado: <b>${best.capo ? 'capo en el traste ' + best.capo : 'sin capo'}</b> con las formas <b>${best.shapes.join(' · ')}</b></div>
        <div class="scroll"><table style="width:100%;border-collapse:collapse;margin-top:10px">${Array.from({ length: 8 }, (_, c) => `<tr style="border-bottom:1px solid var(--line)${c === best.capo ? ';background:var(--soft)' : ''}"><td style="padding:8px;font-weight:800;white-space:nowrap">${c ? 'Capo ' + c : 'Sin capo'}</td><td style="padding:8px">${[...new Set(ch)].map(x => M.transpose(x, -c)).map(s => `<span style="font-weight:800;color:${M.OPEN_SET.has(s) ? 'var(--ok)' : 'var(--mut)'}">${esc(s)}</span>`).join(' · ')}</td></tr>`).join('')}</table></div>`;
    };
    $('#cc', el).oninput = go; go();
  }

  P.tool = (name, el) => {
    cleanup(); P.toolOn = name; A.track(false); A.track(true); off(() => A.track(false));
    ({ afinador: () => tuner(el), acordes: () => chordLib(el), metronomo: () => metronome(el), oido: () => { el.innerHTML = `<div class="row" style="margin-bottom:12px">${[['majmin', 'Mayor o menor'], ['chordq', 'Tipo de acorde'], ['interval', 'Intervalos'], ['pitch', '¿Sube o baja?']].map(m => `<button class="chip" data-em="${m[0]}">${m[1]}</button>`).join('')}</div><div id="eg"></div>`; el.onclick = e => { const b = e.target.closest('[data-em]'); if (b) { $$('[data-em]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); earGame($('#eg', el), b.dataset.em, 8); } }; $('[data-em]', el).click(); }, capo: () => capoCalc(el) }[name] || (() => tuner(el)))();
  };
  P.closeTool = () => { if (!P.active) cleanup(); };

  /* ================= LECCIÓN ================= */
  let L = null, idx = 0, canNext = false, stepXp = 0;
  P.lesson = l => {
    cleanup(); P.active = true; L = l; L.heard = false; idx = 0; stepXp = 0; A.track(true); A.beginSession(l.id);
    document.body.insertAdjacentHTML('beforeend', `<div class="player" id="player" role="dialog" aria-modal="true" aria-label="Lección">${DECO}<div class="pc" id="pc"></div></div>`);
    step();
  };
  function close() {
    cleanup(); A.hush(); A.endSession(); const el = $('#player'); if (el) el.remove(); P.active = false; A.track(false); A.render(); document.dispatchEvent(new Event('visibilitychange'));
  }
  function frame(inner, foot, mood, text, spoken, onProgress) {
    const el = $('#pc'), pl = $('#player'); const n = L.steps.length;
    el.innerHTML = `<div class="ptop"><button class="x" data-x aria-label="Cerrar">×</button><div class="bar"><i style="width:${idx / n * 100}%"></i></div><span class="small mut" style="font-weight:800">${idx + 1}/${n}</span>
      <button class="x" data-vctl aria-label="Voz del tutor: velocidad y volumen" aria-expanded="${!!P.vOpen}">${U.icon('speaker')}</button>
      ${A.Voice.supported() ? `<button class="x" data-voice aria-pressed="${A.Voice.on}" title="Comandos de voz: di “siguiente”, “repite” o “listo”">${U.icon('mic')}</button>` : ''}</div>
      ${vctl()}<div class="pbody"><div class="small mut pday" style="font-weight:800">Día ${L.n} · ${esc(L.title)}</div>${A.coach(text, mood)}${inner}</div><div class="pfoot">${foot}</div>`;
    pl.scrollTop = 0; A.paintVoice();
    $('[data-x]', el).onclick = close; wireVctl(el);
    shownAt = performance.now();
    return A.speak(spoken || text, null, onProgress);
  }
  const DECO = `<div class="pdeco" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i>${['♪', '♫', '♩', '♬', '♪'].map((n, i) => `<span style="--i:${i}">${n}</span>`).join('')}</div>`;
  // Controles de la voz del tutor dentro de la lección: velocidad, volumen, repetir y silenciar
  function vctl() {
    const st = A.S.settings, r = st.rate || 1, v = st.vol ?? 1;
    return `<div class="vctl" ${P.vOpen ? '' : 'hidden'}><div class="vc-row"><label for="vc-rate">${U.icon('play')} Velocidad</label><input type="range" id="vc-rate" min="0.7" max="1.5" step="0.05" value="${r}"><b id="vc-rv">${r.toFixed(2).replace(/0$/, '')}×</b></div>
      <div class="vc-row"><label for="vc-vol">${U.icon('speaker')} Volumen</label><input type="range" id="vc-vol" min="0" max="1" step="0.05" value="${v}"><b id="vc-vv">${Math.round(v * 100)}%</b></div>
      <div class="row" style="justify-content:center"><button class="btn soft sm" id="vc-rep">↺ Repetir</button><button class="btn ghost sm" id="vc-mute" aria-pressed="${!st.voice}">${st.voice ? 'Silenciar al tutor' : 'Activar la voz'}</button></div></div>`;
  }
  function replay() { clearTimeout(autoT); step(); }
  function wireVctl(el) {
    const st = A.S.settings, b = $('[data-vctl]', el), box = $('.vctl', el);
    b.onclick = () => { P.vOpen = !P.vOpen; box.hidden = !P.vOpen; b.setAttribute('aria-expanded', P.vOpen); };
    const rate = $('#vc-rate', el), vol = $('#vc-vol', el);
    rate.oninput = () => { st.rate = +rate.value; $('#vc-rv', el).textContent = st.rate.toFixed(2).replace(/0$/, '') + '×'; if (window.Voz) Voz.live(st.rate, null); };
    rate.onchange = () => { A.save(); if (!(window.Voz && Voz.ready() && st.accent === true)) { replay(); } };
    vol.oninput = () => { st.vol = +vol.value; $('#vc-vv', el).textContent = Math.round(st.vol * 100) + '%'; if (window.Voz) Voz.live(null, st.vol); };
    vol.onchange = () => { A.save(); if (!(window.Voz && Voz.ready() && st.accent === true)) { replay(); } };
    $('#vc-rep', el).onclick = () => replay();
    $('#vc-mute', el).onclick = () => { st.voice = !st.voice; A.save(); if (!st.voice) A.hush(); const m = $('#vc-mute', el); m.textContent = st.voice ? 'Silenciar al tutor' : 'Activar la voz'; m.setAttribute('aria-pressed', !st.voice); if (st.voice) replay(); };
  }
  // Avance automático: cuando el tutor termina de explicar, pasa solo al siguiente paso
  let autoT = null, shownAt = 0;
  // Si la voz terminó demasiado rápido (o falló), damos tiempo para leer
  function autoNext(ms = 1700, minShow = 0) {
    clearTimeout(autoT); if (minShow) ms = Math.max(ms, minShow - (performance.now() - shownAt)); const b = $('#next'); if (!b || A.S.settings.autoNext === false) return;
    b.classList.add('auto'); b.style.setProperty('--ms', ms + 'ms');
    const myIdx = idx; autoT = setTimeout(() => { if (idx === myIdx && P.active && !P.hold) go(); }, ms);
    off(() => clearTimeout(autoT));
  }
  const readMs = txt => Math.min(16000, 2200 + String(txt).replace(/<[^>]+>/g, '').split(/\s+/).length * 330);
  // Envuelve cada palabra para iluminarla mientras el tutor habla
  function karaoke(root) {
    if (!root) return () => { };
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; let n; while ((n = walk.nextNode())) if (n.textContent.trim()) nodes.push(n);
    nodes.forEach(t => { const f = document.createDocumentFragment(); t.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const sp = document.createElement('span'); sp.className = 'kw'; sp.textContent = w; f.appendChild(sp); } }); t.replaceWith(f); });
    const ws = [...root.querySelectorAll('.kw')], total = ws.reduce((a, w) => a + w.textContent.length + 1, 0); let acc = 0; ws.forEach(w => { acc += w.textContent.length + 1; w.dataset.at = acc / total; });
    let lastCur = null; return p => { let cur = null; ws.forEach(w => { const on = p >= +w.dataset.at - 0.02; w.classList.toggle('rd', on); if (on) cur = w; }); if (p >= 0.999) cur = null; if (cur !== lastCur) { if (lastCur) lastCur.classList.remove('cur'); if (cur) cur.classList.add('cur'); lastCur = cur; } };
  }
  function setNext(on) { canNext = on; const b = $('#next'); if (b) b.disabled = !on; }
  const HOLD = '<button class="btn ghost sm" id="hold" title="Quedarme en este paso">Pausar</button>';
  function wireHold() { P.hold = false; const h = $('#hold'); if (!h) return; h.onclick = () => { P.hold = !P.hold; clearTimeout(autoT); const b = $('#next'); if (b) b.classList.remove('auto'); h.textContent = P.hold ? 'Pausado' : 'Pausar'; h.setAttribute('aria-pressed', P.hold); }; }
  const NEXT = (label = 'Continuar', on = true) => `<button class="btn" id="next" ${on ? '' : 'disabled'}>${label}</button>`;

  let stepTok = 0;
  function step() {
    cleanup(); A.hush(); stepTok++;
    if (idx >= L.steps.length) return finish();
    const s = L.steps[idx]; canNext = false;
    A.Voice.handler = t => { if (/siguiente|listo|continu|ya/.test(t) && canNext) go(); else if (/repit|otra vez|escuchar/.test(t)) A.speak($('.coach .bubble').textContent); else if (/ayuda/.test(t)) A.speak('Di siguiente para avanzar, repite para escucharme otra vez.'); };
    if (MIC_STEPS.has(s.k) && P.needsMicCheck() && !P.micAsked) {
      P.micAsked = true;
      frame('<div id="lmc"></div>', '', 'happy', 'Antes de tocar, probemos tu micrófono para escucharte bien.');
      return micCheck($('#lmc'), () => step());
    }
    const K = STEPS[s.k] || STEPS.say; K(s);
    const nb = $('#next'); if (nb) nb.onclick = () => canNext && go();
  }
  const MIC_STEPS = new Set(['chord', 'notes', 'changes', 'strum', 'tune']);
  function go() { clearTimeout(autoT); const b = $('#pc .pbody'); if (b && !b.classList.contains('out')) { b.classList.add('out'); A.hush(); const i0 = idx; setTimeout(() => { if (idx === i0 && P.active) { idx++; step(); } }, 200); } else if (!b) { idx++; step(); } }

  const STEPS = {
    say(s) {
      const first = idx === 0, last = idx === L.steps.length - 1;
      let kar = () => { };
      const pr = frame(`<section class="sayscene ${first ? 'hello' : last ? 'bye' : ''}"><div class="sayart">${first ? `<div class="daybadge"><small>Día</small><b>${L.n}</b></div>` : last ? '<div class="daybadge done"><b>✓</b></div>' : Scenes.S.wave()}</div><p class="saytext kara">${s.t}</p></section>`,
        NEXT() + HOLD, first ? 'cheer' : 'happy', s.t, s.t, p => kar(p));
      $('#pc .pbody > .coach').classList.add('solo'); kar = karaoke($('.saytext')); setNext(true); wireHold();
      const tk = stepTok; pr.then(spoke => { if (tk !== stepTok) return; kar(1); if (!spoke) setTimeout(() => autoNext(1200), readMs(s.t) - 1200); else autoNext(1700, readMs(s.t) * 0.55); });
    },
    learn(s) {
      const sc = Scenes.render(s.h, s.t), spoken = s.h + '. ' + s.t.replace(/<[^>]+>/g, ''), hl = (s.h.length + 2) / spoken.length;
      let kar = () => { }, lit = () => { };
      const pr = frame(`<section class="learn2 card"><div class="scene-wrap sc-${sc.kind}">${sc.html}</div><div class="ltext"><span class="eyebrow">Paso ${idx + 1} de ${L.steps.length}</span><h2>${esc(s.h)}</h2><p class="kara">${s.t}</p></div></section>`,
        NEXT('Entendido') + HOLD, 'happy', A.pick(['Mira esto 👇', 'Te cuento algo importante 👇', 'Esto te va a servir 👇', 'Fíjate en esto 👇']), spoken, p => { lit(p); kar(Math.max(0, (p - hl) / (1 - hl))); });
      kar = karaoke($('.learn2 .kara')); lit = Scenes.wire($('.scene-wrap'), spoken);
      setNext(true); A.addXP(2, L.skill); wireHold();
      const nx = L.steps[idx + 1]; if (nx && window.Voz && Voz.ready()) Voz.prefetch(nx.k === 'learn' ? nx.h + '. ' + nx.t.replace(/<[^>]+>/g, '') : nx.t || nx.q || '', A.S.settings.tutor);
      const tk = stepTok; pr.then(spoke => { if (tk !== stepTok) return; lit(1); kar(1); if (!spoke) setTimeout(() => autoNext(1400), readMs(spoken) - 1400); else autoNext(1700, readMs(spoken) * 0.55); });
    },
    chord(s) {
      frame('<div id="chk"></div>', NEXT('Continuar', false), 'happy', s.tip || ('Forma el acorde ' + s.c + ' y vamos a revisarlo cuerda por cuerda.'));
      guidedChord($('#chk'), s.c, () => setNext(true));
    },
    notes(s) {
      let k = 0, held = 0, last = null, lastT = 0, done = false, env = 0, minEnv = 1, armed = true;
      const draw = () => { $('#fb').innerHTML = U.fretboardSVG(s.tab, k, { names: !!s.scale }); $('#tb').innerHTML = U.tabStaffSVG(s.tab, k); $('#nc').textContent = k < s.tab.length ? `Nota ${k + 1} de ${s.tab.length}: cuerda ${s.tab[k][0]}ª, traste ${s.tab[k][1]} (${M.midiName(M.tabMidi(s.tab[k][0], s.tab[k][1]))})` : '¡Completado!'; };
      frame(`<section class="card"><div class="tabview" id="fb"></div><div class="tabview" id="tb" style="margin-top:6px"></div><p id="nc" style="font-weight:800"></p>
          <div class="row"><button class="btn soft sm" id="hear">${U.icon('speaker')} Escuchar</button><button class="btn ghost sm" id="skipn">Siguiente nota</button><button class="btn ghost sm" id="okn">Seguir sin puntos</button></div></section>
        <div class="listen">${micBar()}<div class="verdict" id="nv"></div></div>`, NEXT('Continuar', false), 'happy', s.t);
      let micHits = 0; const win = (heard = true) => { if (done) return; done = true; setNext(true); if (heard && micHits) { $('#nv').textContent = A.cheerWord(); $('#nv').classList.add('ok'); A.addXP(8, L.skill); L.heard = true; A.say('¡Muy bien! Lo tocaste completo.', 'cheer'); } else $('#nv').textContent = 'Puedes seguir. Los puntos llegan cuando te escucho tocar.'; };
      const adv = () => { k++; held = 0; armed = false; lastT = performance.now(); if (k >= s.tab.length) { draw(); win(); } else draw(); };
      $('#hear').onclick = () => playNotes(s.tab, s.bpm); $('#skipn').onclick = () => k < s.tab.length && adv(); $('#okn').onclick = () => { k = s.tab.length; draw(); win(false); };
      draw();
      const pv = $('.listen');
      wireMic(pv, fr => {
        if (done || k >= s.tab.length) return;
        env = fr.rms; minEnv = Math.min(minEnv * 1.02 + 1e-5, env);
        if (!armed && (env > minEnv * 1.7 || performance.now() - lastT > 700)) { armed = true; minEnv = env; }
        const tgt = M.tabMidi(s.tab[k][0], s.tab[k][1]);
        const same = k > 0 && M.tabMidi(s.tab[k - 1][0], s.tab[k - 1][1]) === tgt;
        if (fr.active && M.Ear.noteMatch(fr, tgt, 0.45) && (armed || !same)) { held++; if (held >= 2) { micHits++; adv(); } } else held = 0;
      });
    },
    changes(s) {
      // Entrenador: alterna dos acordes con metrónomo y bajo de acompañamiento, en 3 velocidades; el micrófono revisa cada compás
      const ST = [{ n: 'Lento', bpm: 50 }, { n: 'Medio', bpm: 68 }, { n: 'Rápido', bpm: 86 }], BARS = 8;
      const key = s.a + '-' + s.b, rec = A.S.prog.changes[key] || 0;
      let sch = null, res = ST.map(() => []), barOk = 0, barFr = 0, curBar = -1, heardAny = false, finished = false;
      const root = c => { const p = M.parseChord(c); return p ? 40 + ((p.root - 4 + 12) % 12) : 40; };
      frame(`<div class="trainer card">
        <div class="tr-stages">${ST.map((x, i) => `<div class="tr-st" data-st="${i}"><b>${x.n}</b><small>${x.bpm} BPM</small><div class="tr-dots">${'<i></i>'.repeat(BARS)}</div></div>`).join('')}</div>
        <div class="tr-stage"><div class="tr-cur" id="tcur">${U.chordSVG(s.a)}</div><div class="tr-mid"><div class="tr-beats" id="tbeats">${[1, 2, 3, 4].map(n => `<i>${n}</i>`).join('')}</div><div class="tr-msg" id="tmsg">Toca ${esc(s.a)} y ${esc(s.b)}, un compás cada uno</div></div><div class="tr-next"><small>Sigue</small><div id="tnext">${U.chordSVG(s.b)}</div></div></div>
        <div class="row" style="justify-content:center"><button class="btn" id="tgo">${U.icon('play')} Empezar</button><label class="switch sm">Guitarra guía <span class="mut">(mejor con audífonos)</span><input type="checkbox" id="tgu"></label></div>
        <div class="listen">${micBar()}</div></div>`, NEXT('Continuar', false), 'happy', `Vamos a alternar ${M.chordEs(s.a)} y ${M.chordEs(s.b)}: primero lento, luego medio y al final rápido. Yo te escucho en cada cambio.`);
      const g = $('.trainer'), msg = $('#tmsg'), beats = $$('#tbeats i');
      const at = (t, fn) => setTimeout(fn, Math.max(0, (t - M.audio().currentTime) * 1000));
      const markBar = (bi) => { const st = Math.floor(bi / BARS), d = $$(`.tr-st[data-st="${st}"] .tr-dots i`, g)[bi % BARS]; const ok = M.Ear.on && barOk >= 3; if (M.Ear.on && barFr > 0) { res[st].push(ok); if (ok) heardAny = true; } if (d) d.className = !M.Ear.on ? 'na' : ok ? 'ok' : 'no'; barOk = 0; barFr = 0; };
      const end = () => {
        if (finished) return; finished = true; stop();
        const tot = res.reduce((a, r) => a + r.filter(Boolean).length, 0), best = Math.max(rec, tot); A.S.prog.changes[key] = best;
        const msgEnd = !M.Ear.on ? '¡Terminaste las tres velocidades! Activa el micrófono para que revise cada cambio.' : `¡${tot} de ${ST.length * BARS} cambios limpios!${tot > rec && rec ? ' ¡Nuevo récord!' : ''} ${tot >= ST.length * BARS * 0.7 ? 'Excelente.' : 'Repite cuando quieras para mejorar.'}`;
        msg.textContent = msgEnd; if (heardAny) { A.addXP(10 + tot, 'acordes'); L.heard = true; M.chime(true); A.confetti && tot > rec && A.confetti(); }
        A.say(msgEnd, 'cheer'); setNext(true); $('#tgo').innerHTML = '↺ Otra vez';
      };
      function stop() { if (sch) sch.stop(); sch = null; A.track(false); }
      off(stop);
      $('#tgo').onclick = () => {
        if (sch) { stop(); $('#tgo').innerHTML = U.icon('play') + ' Seguir'; return; }
        res = ST.map(() => []); finished = false; curBar = -1; $$('.tr-dots i', g).forEach(d => d.className = ''); A.hush(); A.track(true);
        $('#tgo').innerHTML = U.icon('pause') + ' Pausar';
        let stIdx = 0;
        sch = M.Scheduler((beat, t, spb) => {
          const inBar = beat % 4;
          if (beat < 4) { M.click(t, inBar === 0); at(t, () => { msg.textContent = 'Prepárate… ' + (4 - inBar); beats.forEach((b, i) => b.classList.toggle('on', i === inBar)); }); return; }
          const bi = Math.floor((beat - 4) / 4), st = Math.floor(bi / BARS);
          if (st >= ST.length) { at(t, () => { markBar(bi - 1); end(); }); return; }
          if (st !== stIdx) { stIdx = st; sch.setBpm(ST[st].bpm); }
          const ch = bi % 2 ? s.b : s.a, nx = bi % 2 ? s.a : s.b;
          M.click(t, inBar === 0);
          if (inBar === 0) M.pluck(root(ch), t, 0.32, spb * 2);
          if (inBar === 2) M.pluck(root(ch) + 7, t, 0.22, spb * 1.5);
          if ($('#tgu') && $('#tgu').checked && (inBar === 0 || inBar === 2)) M.strum(ch, t, 'D', 0.14, 0.5);
          at(t, () => {
            beats.forEach((b, i) => b.classList.toggle('on', i === inBar));
            if (inBar === 0) {
              if (curBar >= 0) markBar(curBar); curBar = bi;
              $('#tcur').innerHTML = U.chordSVG(ch); $('#tcur').classList.remove('swap'); void $('#tcur').offsetWidth; $('#tcur').classList.add('swap'); $('#tnext').innerHTML = U.chordSVG(nx);
              $$('.tr-st', g).forEach((x, i) => x.className = 'tr-st' + (i === st ? ' on' : i < st ? ' done' : ''));
              msg.textContent = `${ST[st].n} · compás ${bi % BARS + 1} de ${BARS}`;
            }
          });
        });
        sch.start(ST[0].bpm);
      };
      wireMic($('.trainer .listen'), fr => {
        if (!sch || curBar < 0 || !fr.active) return;
        const ch = curBar % 2 ? s.b : s.a; barFr++; if (M.Ear.chordMatch(fr, ch).ok && fullChord(fr, ch)) barOk++;
      });
    },
    strum(s) {
      const bpb = s.p.length / 2; let sch = null, bar = 0, pos = -1, hits = 0, frames = 0, okFr = 0;
      const cells = [...s.p].map((c, i) => `<i data-i="${i}">${c === 'D' ? '↓' : c === 'U' ? '↑' : c === 'X' ? '✕' : '·'}<small>${i % 2 ? 'y' : i / 2 + 1}</small></i>`).join('');
      frame(`<div class="stage"><div class="card"><div class="row" style="justify-content:center" id="sch">${U.chordSVG(s.c[0])}</div><p class="small mut" style="text-align:center">Secuencia: ${s.c.map(esc).join(' → ')}</p></div>
        <div class="card"><div class="pat" id="pat">${cells}</div><p class="small mut">↓ abajo · ↑ arriba · ✕ golpe apagado · · la mano pasa sin tocar</p>
        <label class="lab" for="sbpm">Tempo: <span id="sb">${s.bpm}</span> BPM</label><input type="range" id="sbpm" min="40" max="140" value="${s.bpm}">
        <label class="switch">Guitarra de ejemplo sonando<input type="checkbox" id="sback" checked></label>
        <button class="btn" id="sgo">${U.icon('play')} Empezar</button><div class="listen" style="margin-top:12px">${micBar()}<div id="sv" class="small mut">Toca 4 compases y avanzas.</div></div></div></div>`, NEXT('Continuar', false), 'happy', s.t);
      let bpm = s.bpm;
      $('#sbpm').oninput = e => { bpm = +e.target.value; $('#sb').textContent = bpm; if (sch) sch.setBpm(bpm); };
      const stop = () => { if (sch) sch.stop(); sch = null; $('#sgo').innerHTML = U.icon('play') + ' Empezar'; };
      off(stop);
      $('#sgo').onclick = () => {
        if (sch) return stop();
        bar = 0; frames = 0; okFr = 0; $('#sgo').innerHTML = U.icon('pause') + ' Detener';
        sch = M.Scheduler((beat, t, spb) => {
          const inBar = beat % bpb; if (beat < bpb) { M.click(t, inBar === 0); return; } // compás de entrada
          const b = Math.floor((beat - bpb) / bpb), ch = s.c[b % s.c.length];
          M.click(t, inBar === 0);
          [0, 1].forEach(h => { const i = inBar * 2 + h, c = s.p[i]; if ($('#sback').checked && (c === 'D' || c === 'U')) M.strum(ch, t + h * spb / 2, c, 0.16, 0.6); setTimeout(() => { $$('#pat i').forEach(x => x.classList.toggle('on', +x.dataset.i === i)); }, Math.max(0, (t + h * spb / 2 - M.audio().currentTime) * 1000)); });
          if (inBar === 0) setTimeout(() => { pos = b; const el = $('#sch'); if (el) el.innerHTML = U.chordSVG(ch); if (b >= 4 && !canNext) { setNext(true); if (okFr > 20) { A.addXP(8, 'ritmo'); L.heard = true; } A.say(okFr > 20 ? '¡Te escuché tocando con ritmo! Excelente.' : 'Puedes seguir. Activa el micrófono para que te escuche y sumes puntos.', 'cheer'); } }, Math.max(0, (t - M.audio().currentTime) * 1000));
        });
        sch.start(bpm);
      };
      wireMic($('.listen'), fr => { if (!sch || pos < 0 || !fr.active) return; frames++; if (M.Ear.chordMatch(fr, s.c[pos % s.c.length]).ok) okFr++; const sv = $('#sv'); if (sv && frames % 10 === 0) sv.textContent = `Te escucho · ${Math.round(okFr / frames * 100)}% del tiempo en el acorde correcto`; });
    },
    quiz(s) {
      frame(`<section class="card"><h2 style="margin-bottom:12px">${esc(s.q)}</h2><div class="opts">${s.o.map((o, i) => `<button class="opt" data-o="${i}">${esc(o)}</button>`).join('')}</div><p id="qw" class="mut" style="margin-top:12px"></p></section>`, NEXT('Continuar', false), 'think', s.q);
      $$('.opt').forEach(b => b.onclick = () => {
        if (canNext) return; const i = +b.dataset.o, ok = i === s.a;
        b.classList.add(ok ? 'right' : 'wrong'); $$('.opt')[s.a].classList.add('right');
        $('#qw').textContent = s.w || ''; A.say((ok ? A.cheerWord() + ' ' : 'Casi. ') + (s.w || ''), ok ? 'cheer' : 'think');
        if (ok) A.addXP(5, L.skill); setNext(true); setTimeout(() => autoNext(2200), 2600);
      });
    },
    ear(s) {
      frame('<div id="eg"></div>', NEXT('Continuar', false), 'happy', 'Juego de oído. Escucha con atención y elige la respuesta. Puedes repetir el sonido las veces que quieras.');
      earGame($('#eg'), s.mode, s.n, () => setNext(true));
    },
    tune() {
      frame('<div id="tn"></div>', NEXT('Continuar', false) + '<button class="btn ghost" id="tok">Ya afiné</button>', 'happy', 'Activa el micrófono y toca cada cuerda al aire, una por una. Te digo si debes apretar o aflojar la clavija.');
      tuner($('#tn'), () => setNext(true)); $('#tok').onclick = () => setNext(true);
    },
    song(s) {
      const so = A.songById(s.id);
      frame(`<section class="card"><div class="song" style="box-shadow:none;border:0;padding:0"><span class="art" data-cover-t="${esc(so.t)}" data-cover-a="${esc(so.a || '')}" style="background:var(--pri)"><span class="ini">${esc(so.t[0])}</span></span><span><b>${esc(so.t)}</b><small>${esc(so.a)}</small></span></div>
        <p class="mut">Se juega como un videojuego: los acordes avanzan con la música y yo te escucho. Puedes bajar la velocidad y usar capo.</p><button class="btn" id="play">${U.icon('play')} Jugar la canción</button><button class="btn ghost" id="sok" style="margin-left:8px">Ya la toqué</button></section>`, NEXT('Continuar', false), 'cheer', `¡Hora de tocar ${so.t}!`);
      $('#play').onclick = () => P.song(so, () => setNext(true)); $('#sok').onclick = () => setNext(true);
    },
    timer(s) {
      let left = s.m * 60, iv = null, dr = null;
      frame(`<section class="card" style="text-align:center"><div class="bignum" id="tm">${s.m}:00</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="tgo">${U.icon('play')} Empezar</button><button class="btn ghost" id="tend">Terminé</button></div>
        ${s.drone ? '<p class="small mut">Sonará un bordón de fondo para que improvises encima.</p>' : ''}</section>`, NEXT('Continuar', false), 'happy', s.t);
      const paint = () => $('#tm').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      const stop = () => { clearInterval(iv); iv = null; if (dr) dr.stop(); dr = null; };
      off(stop);
      $('#tgo').onclick = () => { if (iv) { stop(); $('#tgo').innerHTML = U.icon('play') + ' Seguir'; return; } if (s.drone) dr = M.drone(s.drone, left); iv = setInterval(() => { left--; paint(); if (left <= 0) { stop(); A.say('¡Tiempo! Muy bien trabajado.', 'cheer'); setNext(true); } }, 1000); $('#tgo').innerHTML = U.icon('pause') + ' Pausa'; };
      $('#tend').onclick = () => { stop(); A.addXP(5, L.skill); setNext(true); go(); };
    }
  };

  function finish() {
    cleanup();
    const r = A.completeLesson(L, !!L.heard), next = window.Course.LESSONS[L.n] || null;
    const ci = A.curIndex(), nextOpen = next && (window.App.lessonState(next) !== 'lock');
    let msg = A.pick(C.PHRASES.lesson); if (r.plays && !r.heard) msg += ' Esta vez no te escuché tocar, así que sumaste solo los puntos de teoría. Con el micrófono activo ganas los completos.';
    if (r.newGoal) msg += ' ' + A.pick(C.PHRASES.goal) + ' ' + C.PHRASES.streak(A.streak());
    if (!r.first && r.prevXp) msg += r.xp > r.prevXp ? ` ¡Nuevo récord en este día! Antes tenías ${r.prevXp} puntos.` : ` Tu mejor resultado en este día sigue siendo ${r.prevXp} puntos; solo cuenta el mejor.`;
    if (next && next.lvl !== L.lvl) msg = `¡Completaste el Nivel ${L.lvl}! Te espera “${C.LEVELS[next.lvl - 1].name}”.`;
    const el = $('#pc') || $('#player');
    el.innerHTML = `<div class="ptop"><button class="x" data-x aria-label="Cerrar">×</button><div class="bar"><i style="width:100%"></i></div></div>
      <div class="pbody done-screen">${U.tutorSVG(A.S.settings.tutor, 'cheer', 'tutor big')}<h1>¡Día ${L.n} completado!</h1><p class="mut" style="max-width:520px">${msg}</p>
      <div class="stats" style="width:min(420px,100%)"><div class="stat"><b>${r.best}</b><span>tu mejor puntaje aquí</span></div><div class="stat"><b>${A.streak()}</b><span>racha</span></div><div class="stat"><b>${A.minsToday()}</b><span>min hoy</span></div></div>
      <div class="row" style="justify-content:center">${nextOpen ? `<button class="btn" id="nx">${U.icon('play')} Seguir aprendiendo: día ${next.n}</button>` : ''}<button class="btn ghost" id="home">Terminar por hoy</button></div></div>`;
    A.confetti(); A.speak(msg);
    $('[data-x]', el).onclick = close; $('#home', el).onclick = close;
    if ($('#nx', el)) $('#nx', el).onclick = () => { L = next; L.heard = false; idx = 0; A.beginSession(next.id); step(); };
  }

  /* ================= JUEGO DE CANCIONES ================= */
  P.song = (so, onDone) => {
    if (!so) return;
    const wasActive = P.active; P.active = true; A.track(true);
    const g = document.createElement('div'); g.className = 'game'; setTimeout(() => window.Views && window.Views.fab(), 0); g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', so.t); document.body.appendChild(g);
    const real = so.riff ? [] : so.sec.flatMap(x => x[1].split(/\s+/).map(t => t.split(':')[0]));
    const uniq = [...new Set(real)];
    const rec = so.riff ? { capo: 0 } : M.bestCapo(uniq);
    let capo = rec.capo, speed = 100, useMic = true, backing = A.S.settings.songBack || 'bajo', phones = !!A.S.settings.phones, metro = true, sch = null, raf = null, unl = null;
    const q = encodeURIComponent(so.t + ' ' + so.a);
    const quit = () => { if (sch) sch.stop(); cancelAnimationFrame(raf); if (unl) unl(); g.remove(); A.track(false); if (!wasActive) { P.active = false; A.render(); } else window.Views.fab(); };
    function setup() {
      const shapes = uniq.map(c => M.transpose(c, -capo));
      g.innerHTML = `<div class="gtop"><button class="x" data-q aria-label="Cerrar">×</button><h3>${esc(so.t)} <span class="mut small">· ${esc(so.a)}</span></h3></div>
        <div style="overflow:auto;flex:1"><div class="setup">
        ${so.tip ? `<div class="note">${esc(so.tip)}</div>` : ''}${so.ai ? '<p class="tiny mut">Arreglo preparado por tu tutor IA para tu nivel; compáralo con la grabación.</p>' : ''}
        ${!so.riff ? `<div class="card"><div class="row" style="justify-content:space-between"><b>${so.full ? 'Canción completa' : 'Versión corta para practicar'}</b><span class="small mut">${so.full && so.dur ? 'Dura ' + esc(so.dur) + ' · ' : ''}${A.plural(so.sec.length, 'parte', 'partes')}</span></div><div class="sform">${so.sec.map(x => `<span title="${esc(x[3] || '')}">${esc(x[0])}</span>`).join('')}</div>${!so.full && (A.hasAI() || A.caps.sample) ? '<button class="btn soft sm" id="gfull" style="margin-top:10px">✨ Preparar la canción completa</button>' : ''}</div>` : ''}
        ${so.riff ? `<div class="card tabview">${U.tabStaffSVG(so.riff.map(r => [r[0], r[1]]))}</div>` : `
        <div class="card"><b>Acordes reales:</b> ${uniq.map(esc).join(' · ')}
          ${(() => { const k = M.guessKey(real); if (!k) return ''; const hard = uniq.filter(c => !M.shapeFor(c) || !['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm', 'E7', 'A7', 'D7', 'G7', 'B7', 'C7'].includes(c)).length; return `<div class="keybox"><span>🎼 Suena en <b>${esc(k.es)}</b>${so.key && so.key !== k.name ? ` <span class="mut small">(la IA dijo ${esc(so.key)})</span>` : ''}.</span> <span class="small mut">${rec.capo ? `Con capo en el traste ${rec.capo} tocas formas fáciles (${rec.shapes.map(esc).join(', ')}) y suena igual que la original.${hard ? ' Sin capo tendrías ' + hard + ' acorde' + (hard > 1 ? 's' : '') + ' con cejilla.' : ''}` : 'Ya se toca con formas abiertas, sin capo.'}</span></div>`; })()}
          <label class="lab">Capo ${rec.capo ? `<span class="mut small">· recomendado: traste ${rec.capo}</span>` : ''}</label>
          <div class="capos">${Array.from({ length: 8 }, (_, c) => `<button data-capo="${c}" aria-pressed="${c === capo}">${c || 'Sin'}</button>`).join('')}</div>
          <label class="lab">Formas que vas a tocar</label><div class="chords">${shapes.map(s => `<div class="chordcard">${U.chordSVG(s, { noTitle: true })}<div>${esc(s)}</div></div>`).join('')}</div></div>`}
        <div class="card"><label class="lab" for="spd">Velocidad: <span id="spv">${speed}</span>% · ${Math.round(so.bpm * speed / 100)} BPM</label><input type="range" id="spd" min="40" max="120" step="5" value="${speed}">
          <label class="lab">Acompañamiento mientras tocas</label>
          <div class="row bkopts">${[['bajo', 'Banda: batería y bajo'], ['guitarra', 'Banda + guitarra guía'], ['nada', 'Solo metrónomo']].map(([k, n]) => `<button class="chip" data-bk="${k}" aria-pressed="${backing === k}">${n}</button>`).join('')}</div>
          <p class="small mut" id="bknote"></p>
          <label class="switch">Estoy usando audífonos<input type="checkbox" id="uphones" ${phones ? 'checked' : ''}></label>
          <label class="switch">Metrónomo<input type="checkbox" id="umet" ${metro ? 'checked' : ''}></label></div>
        ${!so.riff ? `<div class="card lyrc"><b>Letra con acordes ${so.sec.some(x => x[4]) ? '<span class="okline small">✓ agregada</span>' : ''}</b><p class="small mut">${so.sec.some(x => x[4]) ? 'Mientras tocas verás la letra con cada acorde encima de la palabra justa.' : 'Pega aquí la letra con acordes de esta canción (por ejemplo, copiada de tu página de acordes favorita). Mientras tocas, verás cada acorde encima de la palabra justa.'}</p>
          <ol class="small lysteps"><li>Ábrela en una página de acordes: <a href="https://www.cifraclub.com/?q=${q}" target="_blank" rel="noopener">Cifra Club ↗</a> · <a href="https://www.ultimate-guitar.com/search.php?search_type=title&value=${q}" target="_blank" rel="noopener">Ultimate Guitar ↗</a></li>
            <li>Mantén presionado el primer acorde y arrastra hasta el final de la canción para seleccionarla. Toca “Copiar”.</li>
            <li>Pégala aquí abajo. Si la página dice “capo 4” o “cejilla 4”, elige 4; si no dice nada, déjalo en “Sin”. Yo detecto la tonalidad y te pongo el capo más fácil.</li></ol>
          <textarea class="inp" id="lyx" rows="5" placeholder="[Verso]\nG        D\nTexto de la letra aquí…"></textarea>
          <label class="lab">Capo en la página que copiaste</label><div class="capos" id="lycapo">${Array.from({ length: 8 }, (_, c) => `<button data-lyc="${c}" aria-pressed="${c === 0}">${c || 'Sin'}</button>`).join('')}</div>
          <div class="row"><button class="btn soft sm" id="lyok">Usar esta letra</button></div></div>` : ''}
        ${!so.riff && !so.full ? `<div class="card"><b>¿Quieres la canción completa?</b><p class="small mut">Pídesela a tu app de Claude o ChatGPT (sin claves) y pega aquí su respuesta.</p><button class="btn soft sm" id="gask">✨ Preparar con mi app de IA</button></div>` : ''}
        ${so.mine ? `<div class="row" style="justify-content:flex-end"><button class="btn ghost sm" id="gdel">Quitar de Mis canciones</button></div>` : ''}
        <div class="card orig"><b>Escucha la original</b><p class="small mut">Óyela antes de tocar para aprender el ritmo y dónde cambia cada acorde.</p><div id="origp" class="origp"><span class="small mut">Buscando la canción…</span></div>
          <div class="row"><a class="btn soft sm" href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify ↗</a><a class="btn soft sm" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube ↗</a><a class="btn soft sm" href="https://www.musixmatch.com/search?query=${q}" target="_blank" rel="noopener">Ver la letra ↗</a></div>
          </div>
        <button class="btn" id="gstart" style="min-height:56px;font-size:18px">${U.icon('play')} ¡A tocar!</button></div></div>`;
      $('[data-q]', g).onclick = quit;
      $$('[data-capo]', g).forEach(b => b.onclick = () => { capo = +b.dataset.capo; setup(); });
      $('#spd', g).oninput = e => { speed = +e.target.value; $('#spv', g).textContent = speed; };
      const bkNote = () => { const n = $('#bknote', g); if (n) n.textContent = backing === 'guitarra' && !phones ? '⚠ Sin audífonos el micrófono oiría la guitarra guía: en este modo solo cuentan puntos si usas audífonos.' : backing === 'bajo' ? 'Suena una pista instrumental de batería y bajo, sin parlante de guitarra: el micrófono solo cuenta tu guitarra.' : backing === 'guitarra' ? 'Pista completa con guitarra guía: la mejor para aprender. Con audífonos también cuenta puntos.' : 'Solo el clic del metrónomo.'; };
      $$('[data-bk]', g).forEach(b => b.onclick = () => { backing = b.dataset.bk; A.S.settings.songBack = backing; A.save(); $$('[data-bk]', g).forEach(x => x.setAttribute('aria-pressed', x === b)); bkNote(); });
      $('#uphones', g).onchange = e => { phones = e.target.checked; A.S.settings.phones = phones; A.save(); bkNote(); }; bkNote();
      $('#umet', g).onchange = e => metro = e.target.checked;
      origPlayer($('#origp', g), so);
      if ($('#gdel', g)) $('#gdel', g).onclick = () => { if (!confirm('¿Quitar “' + so.t + '” de Mis canciones? Sus puntos también se quitan.')) return; A.S.mySongs = (A.S.mySongs || []).filter(x => x.id !== so.id); A.dropXP('S:' + songKey(so)); A.save(); A.toast('Canción quitada.'); quit(); };
      if ($('#gask', g)) $('#gask', g).onclick = () => { quit(); window.Views.askApp(so.t, so.a, so); };
      let lyCapo = 0; const setLyC = c => { lyCapo = c; $$('[data-lyc]', g).forEach(b => b.setAttribute('aria-pressed', +b.dataset.lyc === c)); };
      $$('[data-lyc]', g).forEach(b => b.onclick = () => setLyC(+b.dataset.lyc));
      // Si el texto pegado dice “capo 4” o “cejilla 4”, lo marcamos solo
      if ($('#lyx', g)) $('#lyx', g).oninput = e => { const m = /(?:capo(?:traste)?|cejilla)\s*(?:en\s*(?:el\s*)?(?:traste\s*)?)?:?\s*(\d)/i.exec(e.target.value); if (m) setLyC(Math.min(7, +m[1])); };
      if ($('#lyok', g)) $('#lyok', g).onclick = () => { const sec = A.parseSheet($('#lyx', g).value);
        // Los acordes de la página suenan con capo: los pasamos a los acordes reales y Cuerda vuelve a calcular el capo para ti
        if (lyCapo) sec.forEach(x => { x[1] = x[1].split(' ').map(c => M.transpose(c, lyCapo)).join(' '); }); if (!sec.length || !sec.some(x => x[4])) return A.toast('No encontré letra con acordes. Pega las líneas de acordes y debajo la letra.', 4500);
        const keep = so.sec[0] || []; sec.forEach(x => { x[2] = x[2] || keep[2] || so.strum; }); const mine = (A.S.mySongs || []).find(x => x.id === so.id);
        so.sec = sec; so.lyr = true; if (mine) Object.assign(mine, so); else { so.id = 'u' + Date.now(); so.mine = true; A.S.mySongs = (A.S.mySongs || []).concat(so); } A.save(); A.toast('¡Letra lista! Ahora la verás mientras tocas.'); const nr = M.bestCapo([...new Set(sec.flatMap(x => x[1].split(' ')))]); capo = nr.capo; setup(); };
      $('#gstart', g).onclick = async () => { useMic = await A.ensureMic(true); if (!useMic) return micGate(); if (P.needsMicCheck() && !P.micAsked) { P.micAsked = true; g.innerHTML = `<div class="gtop"><button class="x" data-q aria-label="Cerrar">×</button><h3>${esc(so.t)}</h3></div><div class="pbody" id="gmc"></div>`; $('[data-q]', g).onclick = quit; return micCheck($('#gmc', g), () => play(), { auto: true }); } play(); };
      if ($('#gfull', g)) $('#gfull', g).onclick = () => { quit(); A.playAny(so.t, so.a); };
    }
    function micGate() {
      g.innerHTML = `<div class="gtop"><button class="x" data-q aria-label="Cerrar">×</button><h3>${esc(so.t)}</h3></div><div class="done-screen pbody">${U.tutorSVG(A.S.settings.tutor, 'think', 'tutor big')}
        <h2>Necesito escucharte tocar</h2><p class="mut" style="max-width:520px">Los puntos solo cuentan cuando escucho tu guitarra siguiendo la canción. ${A.IN_CLAUDE ? 'Dentro de Claude el navegador no deja usar el micrófono: abre tu versión de Cuerda en tu enlace para jugar con puntos.' : 'Permite el micrófono en tu navegador (el ícono del candado junto a la dirección) y vuelve a intentar.'}</p>
        <div class="row" style="justify-content:center">${A.IN_CLAUDE ? '' : '<button class="btn" id="mtry">Activar micrófono</button>'}<button class="btn ghost" id="mlisten">Solo escuchar, sin puntos</button></div></div>`;
      $('[data-q]', g).onclick = quit;
      if ($('#mtry', g)) $('#mtry', g).onclick = async () => { useMic = await A.ensureMic(); if (useMic) play(); };
      $('#mlisten', g).onclick = () => { useMic = false; play(); };
    }
    function play() {
      if (useMic && backing === 'guitarra' && !phones) { useMic = false; A.toast('Con la guitarra guía sonando por el parlante no cuento puntos. Usa audífonos o el modo “Bajo y pulso”.', 5000); }
      const bpb = so.bpb || 4, bpm = so.bpm * speed / 100, pat = so.strum || 'D.DU.UDU';
      // Eventos: acordes por compás o notas del riff
      const ev = [], parts = []; let b = 0;
      if (so.riff) so.riff.forEach(r => { ev.push({ s: r[0], f: r[1], midi: M.tabMidi(r[0], r[1]), st: b, len: r[2], fr: 0, ok: 0 }); b += r[2]; });
      else so.sec.forEach(([name, bars, sp, feel, lyr], si) => { parts.push({ n: name, feel: feel || '', st: b, pat: sp || pat }); bars.split(/\s+/).forEach((tk, i) => { const [c, l] = tk.split(':'); const len = l ? +l : bpb; ev.push({ c, shape: M.transpose(c, -capo), st: b, len, sec: i === 0 ? name : '', si, pat: sp || pat, ly: lyr && lyr[i] || '', fr: 0, ok: 0 }); b += len; }); });
      parts.forEach((p, i) => p.end = i + 1 < parts.length ? parts[i + 1].st : b);
      const total = b, lead = bpb;
      g.innerHTML = `<div class="gtop"><button class="x" data-q aria-label="Salir">×</button><h3>${esc(so.t)}</h3><span class="small mut" id="gtime"></span><span class="score" id="gs">${useMic ? '0%' : 'Sin puntos'}</span><button class="btn ghost sm" id="gstop">Detener</button></div>
        ${parts.length > 1 ? `<div class="gform" id="gform">${parts.map((p, i) => `<i data-i="${i}" style="flex:${p.end - p.st}"><b>${esc(p.n)}</b></i>`).join('')}</div>` : ''}
        <div class="hw"><canvas id="cv"></canvas></div>
        ${ev.some(e => e.ly) ? '<div class="glyr" id="glyr"></div>' : ''}
        <div class="gside"><div id="gcur"></div><div><div class="disp" id="gmsg" style="font-size:22px">Prepárate…</div><div class="small mut" id="gnext"></div><div class="small" id="gfb" style="font-weight:800"></div></div><div class="meter" id="gm" style="width:90px;height:44px">${'<i></i>'.repeat(8)}</div></div>`;
      $('[data-q]', g).onclick = quit; $('#gstop', g).onclick = () => results(true);
      const cv = $('#cv', g), cx = cv.getContext('2d'), a = M.audio(), spb = 60 / bpm;
      let t0 = 0, curI = -1, finished = false;
      const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim() || '#999';
      const colors = { pri: col('--pri'), soft: col('--soft'), ink: col('--ink'), mut: col('--mut'), ok: col('--ok'), bad: col('--bad'), line: col('--line'), surf: '#fff', pri2: col('--pri2') };
      sch = M.Scheduler((beat, t) => {
        const sb = beat - lead; const inBar = ((beat % bpb) + bpb) % bpb;
        if (metro || beat < lead) M.click(t, inBar === 0);
        if (sb < 0 || sb >= total) { if (sb >= total + 1 && !finished) setTimeout(() => results(false), 300); return; }
        if (backing === 'guitarra' && !so.riff) { const e = ev.find(x => sb >= x.st && sb < x.st + x.len); if (e) [0, 1].forEach(h => { const c = e.pat[(inBar * 2 + h) % e.pat.length]; if (c === 'D' || c === 'U') M.strum(e.shape, t + h * spb / 2, c, 0.13, 0.7, capo); }); }
        // Pista instrumental: batería + bajo (y guitarra guía en el modo completo)
        if ((backing === 'bajo' || backing === 'guitarra') && !so.riff) {
          const e = ev.find(x => sb >= x.st && sb < x.st + x.len); const pc = e && M.parseChord(e.c);
          if (inBar === 0 || (bpb === 4 && inBar === 2)) M.drum('kick', t, 0.55); if (bpb === 4 && (inBar === 1 || inBar === 3)) M.drum('snare', t, 0.45);
          M.drum('hat', t, 0.5); M.drum('hat', t + spb / 2, 0.35);
          if (pc && (inBar === 0 || inBar === 2)) M.pluck(40 + ((pc.root - 4 + 12) % 12) + (inBar === 2 ? 7 : 0), t, 0.3, spb * 1.6);
        }
        if (backing === 'guitarra' && so.riff) { const e = ev.find(x => Math.abs(x.st - sb) < 0.01); if (e) M.pluck(e.midi, t, 0.22, 0.8); ev.filter(x => x.st > sb && x.st < sb + 1).forEach(x => M.pluck(x.midi, t + (x.st - sb) * spb, 0.22, 0.8)); }
      });
      sch.start(bpm); t0 = sch.t0;
      const beatNow = () => (a.currentTime - t0) / spb - lead;
      if (useMic) unl = M.Ear.listen(fr => {
        const m = $('#gm', g); if (m) { const n = Math.round(fr.level * 8); $$('i', m).forEach((x, i) => { x.style.height = (i < n ? 30 + i * 9 : 12) + '%'; x.style.background = i < n ? colors.pri : colors.soft; }); }
        const bn = beatNow(); const e = ev.find(x => bn >= x.st + 0.15 && bn < x.st + x.len); if (!e || !fr.active) return;
        e.fr++; if (so.riff ? M.Ear.noteMatch(fr, e.midi, 0.45) : (M.Ear.chordMatch(fr, e.shape, capo).ok && (backing !== 'bajo' || fullChord(fr, e.c)))) e.ok++;
      });
      const judge = e => { if (e.done) return; e.done = true; const r = e.fr ? e.ok / e.fr : 0; e.res = !useMic ? 'free' : r >= (so.riff ? 0.3 : 0.4) ? 'perfect' : r >= 0.2 ? 'good' : 'miss'; if (useMic) { const fb = $('#gfb', g); if (fb) { fb.textContent = e.res === 'perfect' ? A.cheerWord() : e.res === 'good' ? '¡Bien! Un poco más limpio' : (e.fr ? 'Casi: revisa los dedos' : 'No te escuché'); fb.style.color = e.res === 'miss' ? 'var(--bad)' : 'var(--ok)'; } } };
      const scorePct = () => { const d = ev.filter(e => e.done); if (!d.length || !useMic) return 0; return Math.round(d.reduce((s, e) => s + (e.res === 'perfect' ? 100 : e.res === 'good' ? 60 : 0), 0) / d.length); };
      function draw() {
        raf = requestAnimationFrame(draw);
        const W = cv.clientWidth, H = cv.clientHeight, dpr = window.devicePixelRatio || 1;
        if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
        cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
        const bn = beatNow(), nowX = Math.max(90, W * 0.22), ppb = Math.max(46, Math.min(110, W / 9));
        // líneas de pulso
        for (let k = Math.floor(bn) - 4; k < bn + W / ppb + 2; k++) { const x = nowX + (k - bn) * ppb; cx.fillStyle = ((k % bpb) + bpb) % bpb === 0 ? colors.line : colors.soft; cx.fillRect(x, 0, ((k % bpb) + bpb) % bpb === 0 ? 2 : 1, H); }
        if (so.riff) {
          const top = H * 0.16, gap = (H * 0.68) / 5;
          for (let i = 0; i < 6; i++) { cx.fillStyle = colors.line; cx.fillRect(0, top + i * gap, W, 1.5 + i * 0.4); cx.fillStyle = colors.mut; cx.font = '800 12px Nunito'; cx.fillText(String(i + 1), 8, top + i * gap - 4); }
          ev.forEach((e, i) => { const x = nowX + (e.st - bn) * ppb; if (x < -60 || x > W + 60) return; if (bn > e.st + e.len) judge(e); const y = top + (e.s - 1) * gap; cx.fillStyle = e.done ? (e.res === 'miss' ? colors.bad : colors.ok) : (bn >= e.st && bn < e.st + e.len ? colors.pri : colors.surf); cx.strokeStyle = colors.pri; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(x, y - 16, Math.max(34, e.len * ppb - 6), 32, 16); cx.fill(); cx.stroke(); cx.fillStyle = e.done || (bn >= e.st && bn < e.st + e.len) ? '#fff' : colors.ink; cx.font = '800 16px Nunito'; cx.fillText(String(e.f), x + 12, y + 6); if (bn >= e.st && bn < e.st + e.len) curI = i; });
        } else {
          const y = H * 0.5 - 40, hgt = 80;
          ev.forEach((e, i) => {
            const x = nowX + (e.st - bn) * ppb, w = e.len * ppb - 8; if (x + w < -20 || x > W + 20) return;
            if (bn > e.st + e.len) judge(e);
            const on = bn >= e.st && bn < e.st + e.len; if (on) curI = i;
            cx.fillStyle = e.done ? (e.res === 'miss' ? colors.bad : e.res === 'free' ? colors.mut : colors.ok) : on ? colors.pri : colors.soft;
            cx.beginPath(); cx.roundRect(x, y, w, hgt, 18); cx.fill();
            cx.fillStyle = e.done || on ? '#fff' : colors.ink; cx.font = '600 28px Fredoka, Nunito'; cx.fillText(e.shape, x + 14, y + 50);
            if (e.ly) { cx.fillStyle = on ? colors.ink : colors.mut; cx.font = (on ? '800 ' : '700 ') + '15px Nunito'; let tx = e.ly; while (tx.length > 3 && cx.measureText(tx).width > w - 8) tx = tx.slice(0, -2); cx.fillText(tx + (tx !== e.ly ? '…' : ''), x + 6, y + hgt + 22); }
            if (e.sec) { cx.fillStyle = colors.mut; cx.font = '800 13px Nunito'; cx.fillText(e.sec, x + 4, y - 12); }
          });
          // flechas de rasgueo
          for (let k = Math.floor(bn * 2) - 6; k < (bn + W / ppb) * 2; k++) { if (k < 0 || k / 2 >= total) continue; const ek = ev.find(x => k / 2 >= x.st && k / 2 < x.st + x.len); const pp = ek ? ek.pat : pat; const c = pp[(k - (ek ? Math.round(ek.st * 2) % 2 : 0)) % pp.length]; if (c !== 'D' && c !== 'U') continue; const x = nowX + (k / 2 - bn) * ppb; cx.fillStyle = Math.abs(k / 2 - bn) < 0.25 ? colors.pri : colors.mut; cx.font = '800 20px Nunito'; cx.fillText(c === 'D' ? '↓' : '↑', x - 6, y + hgt + 34); }
        }
        cx.fillStyle = colors.pri; cx.fillRect(nowX - 2, 0, 4, H);
        if (bn < 0) { cx.fillStyle = colors.ink; cx.font = '600 64px Fredoka, Nunito'; cx.fillText(String(Math.ceil(-bn)), W / 2 - 18, H * 0.3); }
        // panel inferior
        if (curI !== draw.last) {
          draw.last = curI; const e = ev[curI], n = ev[curI + 1];
          // Letra con el acorde encima de la palabra justa; se ilumina la parte que estás tocando
          const gl = $('#glyr', g); if (gl && e) { const from = Math.max(0, curI - 1), list = ev.slice(from, curI + 5); gl.innerHTML = list.map((x, k) => `<span class="lyb ${from + k === curI ? 'on' : from + k < curI ? 'past' : ''}"><i>${esc(x.shape)}</i><b>${esc(x.ly || '…')}</b></span>`).join(''); }
          if (e) { $('#gcur', g).innerHTML = so.riff ? `<div class="bignum" style="font-size:44px">${e.s}ª·${e.f}</div>` : U.chordSVG(e.shape); $('#gnext', g).textContent = n ? 'Sigue: ' + (so.riff ? `cuerda ${n.s}ª traste ${n.f}` : n.shape + (n.si !== e.si && parts[n.si] ? ' · empieza ' + parts[n.si].n : '')) : 'Último'; const pt = parts[e.si]; $('#gmsg', g).textContent = so.riff ? 'Cuerda ' + e.s + 'ª, traste ' + e.f : (pt ? pt.n + (pt.feel ? ' · ' + pt.feel : '') : e.shape + ' · ' + M.chordEs(e.shape)); $$('#gform i', g).forEach(x => x.classList.toggle('on', +x.dataset.i === e.si)); $$('#gform i', g).forEach(x => x.classList.toggle('past', +x.dataset.i < e.si)); }
        }
        if (useMic) $('#gs', g).textContent = scorePct() + '%'; const sec = Math.max(0, bn) * spb, tot = total * spb, fm = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0'); const gt = $('#gtime', g); if (gt) gt.textContent = fm(sec) + ' / ' + fm(tot);
      }
      draw();
      function results(early) {
        if (finished) return; finished = true; sch.stop(); cancelAnimationFrame(raf); if (unl) unl(); unl = null;
        ev.forEach(judge); const pct = scorePct(), stars = pct >= 85 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0;
        const heard = ev.reduce((x, e) => x + e.fr, 0) > 8, played = ev.filter(e => e.done).length / ev.length;
        if (useMic && heard && !early) { A.S.prog.best[so.id] = Math.max(A.S.prog.best[so.id] || 0, pct); }
        const xp = useMic && heard ? Math.round((10 + pct / 3) * played) : 0;
        // Solo cuenta tu mejor resultado en esta canción (repetirla no suma de más)
        const aw = xp ? A.award('S:' + songKey(so), xp, 'repertorio') : null;
        const msg = !useMic ? 'Escuchaste la canción completa. Para sumar puntos tengo que escucharte tocarla con el micrófono.' : !heard ? 'No te escuché tocar, así que esta vez no sumaste puntos. Revisa que el micrófono esté cerca de la guitarra.' : (xp ? (aw && aw.prev ? (xp > aw.prev ? `¡Nuevo récord! ${xp} puntos (antes ${aw.prev}). ` : `${xp} puntos esta vez; tu mejor sigue siendo ${aw.prev} y solo cuenta el mejor. `) : `${xp} puntos. `) : '') + (pct >= 85 ? '¡Increíble! Tocaste como un profesional.' : pct >= 65 ? '¡Muy bien! Unas vueltas más y la dominas.' : pct >= 40 ? '¡Buen trabajo! Prueba al 70% de velocidad para limpiar los cambios.' : 'Cada intento cuenta. Baja la velocidad y practica los cambios difíciles en la lección de acordes.');
        g.innerHTML = `<div class="gtop"><button class="x" data-q aria-label="Cerrar">×</button><h3>${esc(so.t)}</h3></div><div class="done-screen pbody">${U.tutorSVG(A.S.settings.tutor, stars >= 2 || !useMic ? 'cheer' : 'happy', 'tutor big')}
          ${useMic && heard ? `<div class="bignum">${pct}%</div><div class="disp" style="font-size:34px;color:var(--pri)">${'★'.repeat(stars)}<span style="color:var(--line)">${'★'.repeat(3 - stars)}</span></div>` : ''}<p style="max-width:520px">${msg}</p>
          <div class="row" style="justify-content:center"><button class="btn" id="again">Otra vez</button>${speed > 50 ? '<button class="btn soft" id="slow">Más lento</button>' : ''}<button class="btn ghost" id="fin">Terminar</button></div></div>`;
        A.speak(msg); if (stars >= 2) A.confetti();
        $('[data-q]', g).onclick = $('#fin', g).onclick = () => { quit(); onDone && onDone(); };
        $('#again', g).onclick = () => play(); if ($('#slow', g)) $('#slow', g).onclick = () => { speed = Math.max(40, speed - 20); play(); };
      }
    }
    setup();
  };

  window.Player = P;
}
