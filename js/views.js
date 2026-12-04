/* Cuerda · pantallas: bienvenida, inicio, curso, canciones, herramientas, progreso, perfil y la burbuja del tutor */
'use strict';
{
  const A = window.App, C = window.Course, M = window.Music, U = window.UI, TH = window.Themes, TS = window.Taste, esc = U.esc;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('#root'), LES = C.LESSONS;
  const S = () => A.S;
  const chip = (attr, v, on, label) => `<button class="chip" ${attr}="${esc(v)}" aria-pressed="${!!on}">${esc(label || v)}</button>`;

  /* ================= Componentes ================= */
  function themeGallery(sel, sug) {
    const card = id => { const t = TH.T[id]; return `<button class="skin" data-theme-pick="${id}" aria-pressed="${sel === id}">${TH.swatch(t)}<b>${esc(t.name)}</b></button>`; };
    const sim = TH.similar(sel, 6), cur = TH.T[sel];
    const fams = TH.families.map(f => `<h4>${esc(f)}</h4><div class="skins">${Object.values(TH.T).filter(t => t.fam === f).map(t => card(t.id)).join('')}</div>`).join('');
    return `<div id="tg">${cur ? `<div class="curskin">${TH.swatch(cur)}<div><span class="eyebrow">Tu paleta ahora</span><b>${esc(cur.name)}</b></div></div>` : ''}
      ${sim.length ? `<h4>Porque elegiste ${esc(cur.name)}, te podrían gustar</h4><div class="skins">${sim.map(card).join('')}</div>` : ''}
      ${sug && sug.length ? `<h4>Sugeridas para ti</h4><div class="skins">${sug.filter(x => x !== sel && !sim.includes(x)).map(card).join('')}</div>` : ''}
      <details class="more"><summary>Ver todas las paletas (${Object.keys(TH.T).length})</summary>${fams}</details></div>`;
  }
  function tcard(k, t, sel, locked) {
    return `<div class="tcard ${sel === k ? 'on' : ''} ${locked ? 'locked' : ''}"><button class="tpick" data-tutor-pick="${k}" aria-pressed="${sel === k}">${U.tutorSVG(k, 'happy', 'tutor')}<span><b>${esc(t.name)}</b><em class="vibe">${esc(t.vibe || '')}</em></span></button><p class="small mut">${esc(t.bio)}</p>${locked ? `<button class="btn ghost sm" data-act="voz-open">✨ Crear su voz</button>` : `<button class="btn soft sm" data-hear="${k}">${U.icon('speaker')} Oír su voz</button>`}</div>`;
  }
  function tutorGallery(sel, compact) {
    const all = Object.entries(U.TUTORS), base = all.filter(([, t]) => !t.ai), more = all.filter(([, t]) => t.ai), ok = A.aiVoice();
    return `<div class="tutors">${base.map(([k, t]) => tcard(k, t, sel)).join('')}</div>
      ${compact && !ok ? `<p class="small mut tmore-note">¿Quieres más tutores con otras voces? Después puedes crearlas con IA en Perfil → Tutor.</p>` : `<div class="tmore"><div class="fh"><span class="ic">✨</span><div><h3>Más tutores con voces creadas con IA</h3><p class="small mut">${ok ? 'Sus voces se crean con tu IA conectada.' : 'Tu dispositivo trae pocas voces en español, por eso estos tutores necesitan voces creadas con IA (opcional).'}</p></div></div>
      <div class="tutors">${more.map(([k, t]) => tcard(k, t, sel, !ok)).join('')}</div></div>`}`;
  }


  // Conectar apps de música (Spotify por conector, o importando lo que exportas/copias de cualquier app)
  let musicSel = null;
  function musicConnect() {
    const T = S().taste, h = T.hist || {}, app = TS.APPS.find(a => a.id === musicSel);
    const live = app && app.id === 'spotify' && (A.IN_CLAUDE || A.spotifyPKCE());
    return `<div class="apps">${TS.APPS.map(a => `<button class="appc ${T.sources.includes(a.name) ? 'got' : ''}" data-app="${a.id}" aria-pressed="${musicSel === a.id}"><i style="background:${a.color}">${esc(a.name[0])}</i><span>${esc(a.name)}</span>${T.sources.includes(a.name) ? '<em>✓</em>' : ''}</button>`).join('')}</div>
      ${app ? `<div class="card appbox" style="--appc:${app.color}"><h3>${esc(app.name)}</h3>
        ${live ? `${A.spLinked() ? '<div class="note okline">✓ Tu Spotify ya está conectado a tu cuenta de Cuerda. Funciona en todos tus dispositivos.</div>' : ''}<div class="row" style="margin:8px 0 12px"><button class="btn" data-act="sp-connect">${U.icon('music')} ${A.spLinked() ? 'Actualizar mi música de Spotify' : 'Conectar mi Spotify'}</button>${!A.IN_CLAUDE && A.spId() ? '<button class="linkb" data-act="sp-setup">Usar otra app de Spotify</button>' : ''}${A.IN_CLAUDE && A.caps.spotify !== 'connected' ? `<span class="small mut">Si te pide permiso, acéptalo. Si aún no conectaste Spotify en Claude: Configuración → Conectores → Spotify (puede ser otra cuenta y otro correo).</span>` : ''}</div><p class="small mut">O también:</p>` : ''}
        <label class="lab" for="m-paste">Pega tu lista ${hint(app)}</label><textarea class="inp" id="m-paste" placeholder="${esc(app.how)}"></textarea>
        <div class="row" style="margin-top:8px"><button class="btn ${live ? 'ghost' : ''}" data-act="m-paste">Traer estas canciones</button>
        ${app.export ? `<label class="btn ghost" for="m-file">${U.icon('paste')} Subir archivo exportado</label><input type="file" id="m-file" class="hide" accept=".json,.csv,.txt" multiple>` : ''}</div>
        ${app.export ? `<p class="small mut" style="margin-bottom:0"><b>Para traer todo tu historial:</b> ${esc(app.export)}</p>` : ''}</div>` : '<p class="small mut">Toca la app donde escuchas música.</p>'}
      ${(h.top || []).length ? `<div class="note"><b>${A.plural((h.top || []).length, 'canción', 'canciones')} y ${A.plural((h.artists || []).length, 'artista', 'artistas')}</b> de ${esc(T.sources.join(', '))}. Tus artistas más escuchados: ${esc((h.artists || []).slice(0, 6).join(', '))}.</div>` : ''}`;
    function hint(a) { return a.id === 'spotify' ? '<span class="mut small">(abre una playlist, Ctrl+A, Ctrl+C)</span>' : '<span class="mut small">(selecciona todo y copia)</span>'; }
  }
  async function musicAction(act, el) {
    if (act === 'sp-connect') {
      if (A.spotifyPKCE()) { if (A.spLinked()) { el.disabled = true; el.textContent = 'Trayendo tu música…'; await A.spotifyRefresh(); return refresh(); } return A.spotifyLogin(); }
      el.disabled = true; el.textContent = 'Conectando…';
      try { const plays = await TS.Spotify.pull(); A.caps.spotify = 'connected'; await A.absorb(plays, 'Spotify'); }
      catch (e) { const c = e && e.code; A.toast(c === 'server_not_connected' ? 'Primero conecta Spotify en Claude: Configuración → Conectores → Spotify. Luego vuelve y toca “Conectar”.' : c === 'needs_reauth' ? 'Tu Spotify necesita reconectarse en Configuración → Conectores.' : c === 'none' ? 'Esta conexión funciona dentro de Claude. Aquí puedes pegar tu lista o subir tu historial.' : 'No pude leer tu Spotify ahora. Prueba pegando una playlist.', 6500); }
      return refresh();
    }
    if (act === 'm-paste') {
      const txt = $('#m-paste').value.trim(); if (!txt) return A.toast('Pega primero la lista que copiaste.');
      el.disabled = true; el.textContent = 'Leyendo…';
      let plays = A.hasAI() ? await A.aiExtract(txt) : null; if (!plays || !plays.length) plays = TS.parseText(txt);
      await A.absorb(plays, TS.APPS.find(a => a.id === musicSel).name); refresh();
    }
  }
  async function musicFiles(files) {
    let plays = [];
    for (const f of files) { const txt = await f.text(); plays = plays.concat(TS.parseText(txt, f.name)); }
    await A.absorb(plays, TS.APPS.find(a => a.id === musicSel).name); refresh();
  }

  // Gustos con opciones: géneros, artistas y canciones
  let tasteQ = '', songBusy = false;
  function tastePicker() {
    const T = S().taste, sel = new Set(T.genres);
    const pool = []; const addA = a => { if (a && !pool.some(x => x.toLowerCase() === a.toLowerCase())) pool.push(a); };
    (T.hist.artists || []).forEach(addA); T.artists.forEach(addA); T.genres.forEach(g => (TS.G[g] || []).forEach(addA));
    if (!T.genres.length) ['Pop', 'Pop latino', 'Reguetón', 'K-pop', 'Rock'].forEach(g => TS.G[g].slice(0, 4).forEach(addA));
    const q = A.low(tasteQ), all = Object.values(TS.G).flat();
    const found = q ? [...new Set(all.filter(a => A.low(a).includes(q)))].slice(0, 12) : [];
    const songs = []; const addS = s => { if (s && s.t && !songs.some(x => A.low(x.t) === A.low(s.t))) songs.push(s); };
    (T.hist.top || []).slice(0, 16).forEach(addS); (T.artSongs || []).forEach(addS);
    C.SONGS.filter(s => T.artists.some(a => A.low(s.a).includes(A.low(a)))).forEach(s => addS({ t: s.t, a: s.a }));
    T.wish.forEach(addS);
    const isWish = s => T.wish.some(w => A.low(w.t) === A.low(s.t));
    return `<div class="fh"><span class="ic">${U.icon('spark')}</span><div><h3>Géneros que escuchas</h3><p class="small mut">${T.sources.length ? 'Marqué los que vi en tu música. ' : ''}Toca todos los que te gusten.</p></div></div>
      <div class="row gen">${TS.GENRES.map(g => chip('data-genre', g, sel.has(g))).join('')}</div>
      <h3 class="th">Tus artistas</h3><input class="inp" id="t-q" value="${esc(tasteQ)}" placeholder="Busca un artista (ej. BTS, Morat, Karol G…)" autocomplete="off">
      <div class="row" style="margin-top:10px">${(q ? found.concat(found.some(x => A.low(x) === q) ? [] : [tasteQ.trim()]) : pool.slice(0, 40)).map(a => chip('data-artist', a, T.artists.some(x => A.low(x) === A.low(a)), (q && !found.includes(a) ? '+ Agregar “' + a + '”' : a))).join('')}</div>
      <h3 class="th">Canciones que sueñas tocar</h3>
      <p class="small mut">${A.hasAI() ? (songBusy ? 'Buscando canciones de tus artistas…' : 'Te muestro canciones de tus artistas y de lo que más escuchas.') : 'De tu música y de tus artistas.'}</p>
      <div class="row">${songs.slice(0, 40).map(s => `<button class="chip song-chip" data-wish-t="${esc(s.t)}" data-wish-a="${esc(s.a || '')}" aria-pressed="${isWish(s)}">${esc(s.t)}${s.a ? ` <span class="mut">· ${esc(s.a)}</span>` : ''}</button>`).join('') || '<span class="small mut">Elige artistas y aparecerán sus canciones.</span>'}</div>
      ${A.hasAI() ? '<button class="btn soft sm" data-act="more-songs" style="margin-top:10px">' + U.icon('spark') + ' Más canciones de mis artistas</button>' : ''}`;
  }
  async function loadArtistSongs() {
    const T = S().taste; if (!A.hasAI() || songBusy || !T.artists.length) return;
    songBusy = true; refresh();
    const list = await A.songsForArtists(T.artists.slice(0, 10));
    songBusy = false; T.artSongs = list.concat(T.artSongs || []).slice(0, 60); A.save(); refresh();
  }

  /* ---------- Tu propia IA ---------- */
  let aiSel = null, aiMsg = '';
  function aiPanel() {
    const c = window.MyAI && MyAI.get(), P = MyAI.P;
    if (A.IN_CLAUDE) return `<div class="note">Estás dentro de Claude: aquí la IA de Claude ya viene incluida, no necesitas conectar nada. En tu enlace de Cuerda puedes conectar la IA que prefieras.</div>`;
    const sel = aiSel || (c && c.provider) || 'gemini', p = P[sel];
    const u = MyAI.usage();
    return `${c ? `<div class="note okline">✓ Conectada: ${esc(P[c.provider].name)} · modelo ${esc(c.model)}</div>
        <div class="aiest"><div><b>~${MyAI.estSecs()} s</b><small>por canción</small></div><div><b>${u.songs}</b><small>canciones hoy</small></div><div class="wide"><small>${esc((P[c.provider].est || {}).day || '')}</small></div></div>
        <p class="tiny mut">Son estimados aproximados: cada proveedor cambia sus límites y los ves exactos en tu cuenta.${c.provider === 'gemini' ? ' En el plan gratis de Gemini rinde mucho más el modelo “flash-lite”.' : ''}</p>
        ${c.models && c.models.length > 1 ? `<label class="lab" for="ai-model">Modelo</label><select class="inp" id="ai-model">${c.models.slice(0, 120).map(m => `<option ${m === c.model ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>` : ''}
        <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="ai-test">Probar</button><button class="btn ghost sm" data-act="ai-off">Desconectar</button></div><h4>Cambiar de IA</h4>` : ''}
      <div class="aiprov">${Object.entries(P).map(([k, v]) => `<button data-aip="${k}" aria-pressed="${sel === k}"><span>${esc(v.name)}</span><small>${esc(v.how)}</small><small class="estl">${esc((v.est || {}).day || '')} · ~${(v.est || {}).secs || 30} s por canción</small>${v.free ? '<span class="free">Tiene plan gratis</span>' : ''}</button>`).join('')}</div>
      <div class="card" style="margin-top:12px;box-shadow:none"><h3>${esc(p.name)}</h3><ol class="steps-ol">${p.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <a class="btn soft sm" href="${p.get}" target="_blank" rel="noopener">Abrir ${esc(p.name)} para crear mi clave ↗</a>
        <label class="lab" for="ai-key">Pega tu clave</label><input class="inp" id="ai-key" type="password" autocomplete="off" placeholder="Tu clave de ${esc(p.name)}">
        <div class="row" style="margin-top:10px"><button class="btn" data-act="ai-connect">Conectar</button><span id="ai-msg" class="small">${aiMsg}</span></div>
        <p class="tiny mut" style="margin-bottom:0">Tu clave se guarda solo en este dispositivo y va directo de tu navegador a ${esc(p.name)}. El uso y los costos dependen de tu plan con ${esc(p.name)}; Cuerda no cobra nada.</p></div>`;
  }
  /* ---------- Voces con acento ---------- */
  let vozSel = 'gemini', vozMsg = '';
  function voicePanel() {
    if (A.IN_CLAUDE) return `<div class="note">Dentro de Claude se usan las voces de Claude.</div>`;
    const dev = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)) : [];
    const tv = S().settings.tvoice || {}, c = window.Voz && Voz.cfg(), ai = S().settings.accent === true && c;
    const rows = Object.entries(U.TUTORS).filter(([k, t]) => !t.ai).map(([k, t]) => { const v = A.devVoice(k);
      return `<div class="vrow">${U.tutorSVG(k, 'happy', 'tutor mini')}<b>${esc(t.name)}</b>
        <select class="inp" data-tvoice="${k}" ${ai ? 'disabled' : ''}><option value="">Automática${v && !tv[k] ? ' (' + esc(v.name.replace(/\s*\(.*\)/, '')) + ')' : ''}</option>${dev.map(d => `<option value="${esc(d.name)}" ${tv[k] === d.name ? 'selected' : ''}>${esc(d.name.replace(/\s*\(.*\)/, ''))} · ${esc(d.lang)}</option>`).join('')}</select>
        <button class="btn soft sm" data-hear="${k}">${U.icon('speaker')}</button></div>`; }).join('');
    return `<div class="vozbox on">
      <div class="fh"><span class="ic">${U.icon('speaker')}</span><div><h3>Voces de tus tutores</h3><p class="small mut">Usan las voces de tu dispositivo, sin cuentas ni pagos. Cada tutor tiene su propia voz y su tono; si quieres, cámbiala aquí.</p></div></div>
      ${ai ? `<div class="note okline">Ahora tus tutores hablan con voces creadas con ${esc(MyAI.P[c.provider].name)}.</div>` : ''}
      <div class="vrows">${rows}</div>
      <p class="small mut">${dev.length} ${dev.length === 1 ? 'voz' : 'voces'} en español en este dispositivo. ¿Quieres más? Se descargan gratis: <b>iPhone/iPad</b>: Ajustes → Accesibilidad → Contenido leído → Voces → Español. <b>Android</b>: Ajustes → Idioma → Salida de texto a voz. <b>Computador</b>: Configuración de voz del sistema.</p>
      <details class="devv" ${S().settings.accent === true ? 'open' : ''}><summary>✨ Crear voces diferentes con IA (opcional)</summary>
        ${c ? `<label class="switch">Usar voces con IA también para Lía y Valentina<input type="checkbox" id="set-accent" ${S().settings.accent === true ? 'checked' : ''}></label>
          ${(Voz.get() || {}).key ? '<button class="btn ghost sm" data-act="voz-off">Quitar esta clave de voz</button>' : ''}` :
        `<p class="small">Con voces creadas con IA se desbloquean Camila, Mateo, Santiago, Diego y Ari. Se crean con tu propia cuenta de <b>Google Gemini</b> (tiene plan gratis con límite diario) o de <b>OpenAI</b>. Es opcional: Cuerda funciona igual sin esto.</p>
        <div class="row">${['gemini', 'openai'].map(k => `<button class="chip" data-vozp="${k}" aria-pressed="${vozSel === k}">${esc(MyAI.P[k].name)}</button>`).join('')}</div>
        <ol class="steps-ol">${MyAI.P[vozSel].steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <a class="btn soft sm" href="${MyAI.P[vozSel].get}" target="_blank" rel="noopener">Crear mi clave ↗</a>
        <label class="lab" for="voz-key">Pega tu clave</label><input class="inp" id="voz-key" type="password" autocomplete="off" placeholder="Tu clave de ${esc(MyAI.P[vozSel].name)}">
        <div class="row" style="margin-top:10px"><button class="btn" data-act="voz-connect">Crear voces con IA</button><span class="small">${vozMsg}</span></div>
        <p class="tiny mut">La clave se guarda solo en este dispositivo.</p>`}</details></div>`;
  }
  function openVoz() { const d = $('#vozp details'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } else { location.hash = '#perfil-tutor'; setTimeout(openVoz, 400); } }
  function refreshVoz() { const el = $('#vozp'); if (el) el.innerHTML = voicePanel(); }
  function refreshAI() { const el = $('#aip'); if (el) el.innerHTML = aiPanel(); }
  function spotifySetup() {
    const red = A.spRedirect();
    sheet(`<h2>Conecta tu propio Spotify</h2><p class="mut">Spotify solo deja conectar apps de forma personal: cada persona crea su “llave” gratis en Spotify y así entra con su propia cuenta. Toma unos 2 minutos y solo se hace una vez.</p>
      <ol class="steps-ol"><li>Abre <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">Spotify for Developers</a> e inicia sesión con tu Spotify.</li>
      <li>Toca <b>Create app</b>. Nombre: <b>Cuerda</b>. Descripción: lo que quieras.</li>
      <li>En <b>Redirect URIs</b> pega exactamente:<div class="row" style="margin:6px 0"><code class="note" style="margin:0;flex:1;overflow-wrap:anywhere">${esc(red)}</code><button class="btn ghost sm" data-copy="${esc(red)}">Copiar</button></div></li>
      <li>Marca <b>Web API</b>, acepta los términos y guarda.</li><li>Copia el <b>Client ID</b> y pégalo aquí:</li></ol>
      <input class="inp" id="sp-id" placeholder="Client ID de tu app de Spotify" autocomplete="off" value="${esc(localStorage.getItem('cuerda.spid') || '')}">
      <button class="btn" data-act="sp-save" style="margin-top:10px">Conectar mi Spotify</button>
      <p class="tiny mut">Spotify pide que la cuenta que crea la app tenga Premium. Si tu Spotify es gratis, usa “Pega tu lista” o sube tu historial de Spotify: funciona igual de bien.</p>`);
  }

  /* ================= BIENVENIDA ================= */
  const OB = { step: 0, d: { name: '', user: '', gender: '', orient: '', hand: 'diestro', exp: '', aim: [], goal: 15 } };
  const GENDERS = ['Mujer', 'Hombre', 'Mujer trans', 'Hombre trans', 'No binario', 'Género fluido', 'Prefiero no decir', 'Otro'];
  const ORIENT = ['Heterosexual', 'Gay', 'Lesbiana', 'Bisexual', 'Pansexual', 'Asexual', 'Queer', 'Prefiero no decir'];
  const N = 9;
  function onboarding() {
    const d = OB.d, st = OB.step, s = S();
    const dots = `<div class="steps">${Array.from({ length: N }, (_, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>`;
    const nav = (next = 'Continuar', can = true, skip) => `<div class="row obnav">${st > 0 ? '<button class="btn ghost" data-ob="back">Atrás</button>' : ''}<button class="btn" data-ob="next" ${can ? '' : 'disabled'}>${next}</button>${skip ? `<button class="btn ghost" data-ob="next">${skip}</button>` : ''}</div>`;
    let body = '';
    if (st === 0) body = `<h1>Aprende guitarra desde cero, a tu ritmo y con tu música</h1><p class="mut">Un curso completo y gratis: de tu primer acorde a improvisar como experto. Una meta pequeña cada día, un tutor que te habla y las canciones que tú escuchas.</p>${nav('Empezar')}`;
    else if (st === 1) {
      const fb = !A.IN_CLAUDE && A.CONFIG.firebase && A.CONFIG.firebase.apiKey;
      body = `<h2>Tu cuenta</h2><p class="mut">Guarda tu progreso para seguir desde cualquier dispositivo.</p>
        ${A.IN_CLAUDE ? `<div class="note">✓ Estás dentro de Claude: tu progreso se guarda solo con tu cuenta de Claude.</div>` : ''}
        ${fb ? `<button class="btn gbtn" data-ob="google">${gLogo()} Continuar con Google</button><label class="lab" for="ob-mail">O con tu correo</label><input class="inp" id="ob-mail" type="email" placeholder="tucorreo@ejemplo.com" autocomplete="email"><input class="inp" id="ob-pass" type="password" placeholder="Contraseña (6 o más caracteres)" style="margin-top:8px" autocomplete="new-password"><button class="btn ghost" data-ob="email" style="margin-top:8px">Entrar o crear cuenta</button>` : (!A.IN_CLAUDE ? `<div class="note">En esta copia tu progreso queda en este dispositivo.</div>` : '')}
        ${nav(fb ? 'Continuar sin cuenta' : 'Continuar')}`;
    } else if (st === 2) body = `<h2>Cuéntame de ti</h2>
        <label class="lab" for="ob-name">¿Cómo te llamo?</label><input class="inp" id="ob-name" value="${esc(d.name)}" placeholder="Tu nombre" autocomplete="given-name">
        <label class="lab" for="ob-user">Nombre de usuario</label><input class="inp" id="ob-user" value="${esc(d.user)}" placeholder="@guitarrista" autocomplete="username">
        <label class="lab">Género</label><div class="row">${GENDERS.map(g => chip('data-ob-gender', g, d.gender === g)).join('')}</div>
        <label class="lab">Orientación <span class="mut small">(opcional)</span></label><div class="row">${ORIENT.map(g => chip('data-ob-orient', g, d.orient === g)).join('')}</div>
        <label class="lab">¿Con qué mano rasgueas?</label><div class="row">${['diestro', 'zurdo'].map(g => chip('data-ob-hand', g, d.hand === g, g === 'diestro' ? 'Derecha' : 'Izquierda')).join('')}</div>
        ${nav('Continuar', d.name.trim().length > 0)}`;
    else if (st === 3) body = `<h2>Elige tu paleta</h2><p class="mut">Cada paleta combina varios colores. Pruébalas: la app cambia al instante.</p>${themeGallery(s.settings.skin, TH.suggest(d.gender, d.orient))}${nav()}`;
    else if (st === 4) body = `<h2>Elige a tu tutor</h2><p class="mut">Cada uno tiene su propia voz, su personalidad y su estilo. Puedes cambiarlo cuando quieras.</p>${tutorGallery(s.settings.tutor, true)}${nav()}`;
    else if (st === 5) body = `<h2>¿Desde dónde arrancamos?</h2>
        <div class="choices">${[['nunca', 'Nunca he tocado', 'Empezamos desde lo más básico'], ['poco', 'He tocado un poquito', 'Conozco 1 o 2 acordes'], ['abiertos', 'Toco canciones con acordes abiertos', 'G, C, D, Em, Am… sin cejilla'], ['cejilla', 'Toco cejilla y algunas escalas', 'Quiero técnica y estilos'], ['avanzado', 'Ya toco bastante', 'Armonía avanzada e improvisación']].map(o => `<button class="choice" data-ob-exp="${o[0]}" aria-pressed="${d.exp === o[0]}"><span><b>${o[1]}</b><small>${o[2]}</small></span></button>`).join('')}</div>
        <label class="lab">¿Qué te gustaría lograr?</label><div class="row">${['Acompañar canciones', 'Cantar y tocar', 'Hacer solos', 'Fingerstyle', 'Componer', 'Un poco de todo'].map(g => chip('data-ob-aim', g, d.aim.includes(g))).join('')}</div>
        <label class="lab">Minutos al día <span class="mut small">(tu meta mínima)</span></label><div class="row">${[10, 15, 20, 30, 45, 60].map(g => chip('data-ob-goal', g, d.goal === g, g + ' min')).join('')}</div>
        ${nav('Continuar', !!d.exp)}`;
    else if (st === 6) body = `<h2>Conecta tu música</h2><p class="mut">Así aprendes con lo que de verdad escuchas. Puede ser una cuenta distinta a la de esta app. Conecta una o varias.</p><div id="mc">${musicConnect()}</div>${nav((s.taste.hist.top || []).length ? 'Continuar' : 'Continuar', true, (s.taste.hist.top || []).length ? '' : 'Saltar por ahora')}`;
    else if (st === 7) body = `<h2>Conecta tu IA <span class="mut small">(opcional)</span></h2><p class="mut">Con una IA, Cuerda prepara solas las canciones completas que pidas, te recomienda música y responde tus dudas. Elige la que quieras; varias tienen plan gratis.</p><div id="aip">${aiPanel()}</div>${nav(window.MyAI && MyAI.ready() || A.IN_CLAUDE ? 'Continuar' : 'Continuar', true, window.MyAI && MyAI.ready() || A.IN_CLAUDE ? '' : 'Ahora no')}`;
    else if (st === 8) body = `<h2>Tus gustos</h2><div id="tp">${tastePicker()}</div>${nav('¡Listo, empecemos!')}`;
    const art = st === 4 ? U.tutorSVG(s.settings.tutor, 'cheer', 'tutor big') : `<div class="brandart">${U.logo('logo', st === 0)}${U.wordmark(st === 0)}</div>`;
    root.innerHTML = `<main class="onb"><div class="art">${art}<div class="floaty">${['♪', '♫', '♬', '♩'].map((n, i) => `<span style="--i:${i}">${n}</span>`).join('')}</div></div><section class="form">${dots}${body}</section></main>`;
    if (st === 8 && !(s.taste.artSongs || []).length) loadArtistSongs();
  }
  function gLogo() { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.5z"/><path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.2 13.6a6 6 0 0 1 0-3.8V7.1H2.7a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 6c1.5 0 2.9.5 4 1.5l3-3A10 10 0 0 0 2.7 7.1l3.5 2.7C7 7.8 9.3 6 12 6z"/></svg>'; }
  function obCollect() { const d = OB.d; ['name', 'user'].forEach(k => { const e = $('#ob-' + k); if (e) d[k] = e.value; }); }
  function obFinish() {
    const d = OB.d, s = S();
    const startBy = { nunca: 0, poco: 3, abiertos: LES.findIndex(l => l.lvl === 2), cejilla: LES.findIndex(l => l.lvl === 4), avanzado: LES.findIndex(l => l.lvl === 7) };
    s.profile = Object.assign(s.profile || {}, { name: d.name.trim(), user: d.user.trim(), gender: d.gender, orient: d.orient, hand: d.hand, exp: d.exp, aim: d.aim, goal: d.goal, since: s.profile && s.profile.since || A.today() });
    s.prog.start = Math.max(0, startBy[d.exp] || 0); A.save(); location.hash = '#inicio'; render();
    const end = d.gender === 'Mujer' || d.gender === 'Mujer trans' ? 'a' : d.gender === 'Hombre' || d.gender === 'Hombre trans' ? 'o' : 'e';
    setTimeout(() => A.say(`¡Bienvenid${end}, ${esc(s.profile.name)}! ${esc(A.tutor().hi)}. Tu primera meta de hoy ya está lista.`), 500);
    A.refreshRecs(true);
  }

  /* ================= ESTRUCTURA ================= */
  const NAV = [['inicio', 'Inicio', 'home'], ['curso', 'Curso', 'book'], ['canciones', 'Canciones', 'music'], ['herramientas', 'Herramientas', 'tools'], ['progreso', 'Progreso', 'chart'], ['perfil', 'Perfil', 'user']];
  function shell(view, html) {
    const nav = NAV.map(n => `<a href="#${n[0]}" ${view === n[0] ? 'aria-current="page"' : ''}>${U.icon(n[2])}<span>${n[1]}</span></a>`);
    const st = A.streak();
    root.innerHTML = `<div class="app"><aside class="side"><div class="brand">${U.logo()}Cuerda</div><nav class="nav">${nav.join('')}</nav>
      <a class="me" href="#perfil">${U.tutorSVG(S().settings.tutor, 'happy', 'tutor mini')}<span><b>${esc(S().profile.name)}</b><br><span class="mut tiny">${A.plural(st, 'día', 'días')} de racha</span></span></a><span class="ver-l">Versión ${VER}</span></aside>
      <main class="main view-in" id="view"><div class="mtop"><span class="brand">${U.logo()}Cuerda</span><a href="#perfil" aria-label="Tu perfil">${U.tutorSVG(S().settings.tutor, 'happy', 'tutor mini')}</a></div>${html}</main><nav class="bottom">${nav.filter((_, i) => i !== 5).join('')}</nav></div>`;
  }
  function ring(frac) { const r = 54, c = 2 * Math.PI * r; return `<svg viewBox="0 0 132 132"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="var(--pri)"/><stop offset="1" stop-color="var(--acc)"/></linearGradient></defs><circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--soft)" stroke-width="14"/>${frac > 0 ? `<circle class="ringv" cx="66" cy="66" r="${r}" fill="none" stroke="url(#rg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${c * Math.min(1, frac)} ${c}"/>` : ''}</svg>`; }

  /* ---------- Tarjetas y estantes de canciones ---------- */
  const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  // Portadas con los colores de la paleta elegida (varían por canción, pero siempre combinan)
  const tileBg = h => { const c = ['--pri', '--sec', '--acc'][h % 3], k = 22 + (h % 4) * 8; return `linear-gradient(${125 + (h % 5) * 12}deg,var(${c}),color-mix(in oklch,var(${c}),#fff ${k}%))`; };
  function tile(t, a, why) {
    const have = A.findSong(t, a), best = have && S().prog.best[have.id], h = hue(t + a);
    return `<button class="tile" data-play-t="${esc(t)}" data-play-a="${esc(a || '')}"><span class="art" data-cover-t="${esc(t)}" data-cover-a="${esc(a || '')}" style="background-color:transparent;background:${tileBg(h)};${a && !/^cuerda$/i.test(a) && Covers.cached(t, a) ? `background-image:url('${esc(Covers.cached(t, a))}')` : ''}">${Covers.cached(t, a) ? '' : `<span class="ini">${esc((t[0] || '♪').toUpperCase())}</span>`}<i>${U.icon('play')}</i></span><b>${esc(t)}</b><small>${esc(a || '')}</small>
      <span class="badge ${have ? 'ready' : ''}">${have ? (best ? 'Tu récord ' + best + '%' : 'Lista para tocar') : (A.hasAI() ? '✨ Se prepara sola' : 'Buscar acordes')}</span>${why ? `<em>${esc(why)}</em>` : ''}</button>`;
  }
  function shelf(title, sub, items, id) {
    if (!items.length) return '';
    return `<section class="shelf" id="${id || ''}"><div class="shead"><div><h3>${esc(title)}</h3>${sub ? `<span class="small mut">${esc(sub)}</span>` : ''}</div><div class="row"><button class="x sm" data-scroll="-1" aria-label="Anterior">‹</button><button class="x sm" data-scroll="1" aria-label="Siguiente">›</button></div></div><div class="srow">${items.join('')}</div></section>`;
  }
  function shelves(max = 14) {
    const T = S().taste, out = [];
    const top = (T.hist.top || []).slice(0, max), rec = (T.hist.recent || []).slice(0, max), recs = (T.recs && T.recs.list || []).slice(0, 18);
    out.push(shelf('Tus más escuchadas', T.sources.length ? 'Según ' + T.sources.join(', ') : '', top.map(x => tile(x.t, x.a)), 'sh-top'));
    out.push(shelf('Escuchaste hace poco', '', rec.map(x => tile(x.t, x.a))));
    out.push(shelf('Recomendadas para ti', A.hasAI() ? 'Tus artistas, parecidos y géneros cercanos' : '', recs.map(x => tile(x.t, x.a, x.why))));
    out.push(shelf('De tus artistas', '', (T.artSongs || []).slice(0, max).map(x => tile(x.t, x.a))));
    out.push(shelf('Listas para tocar ya', 'Con acordes revisados, ordenadas para ti', A.allSongs().slice().sort((a, b) => A.songScore(b) - A.songScore(a)).slice(0, 16).map(s => tile(s.t, s.a))));
    return out.join('');
  }

  /* ================= INICIO ================= */
  function viewHome() {
    const s = S(), ci = A.curIndex(), l = LES[Math.min(ci, LES.length - 1)], lv = C.LEVELS[l.lvl - 1];
    const m = A.minsToday(), g = A.goalMin(), rec = s.prog.days[A.today()] || { les: 0 }, met = A.dayMet(A.today());
    const hr = new Date().getHours(), hi = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
    const msg = ci >= LES.length ? '¡Terminaste el curso completo! Ahora a disfrutar tus canciones y crear las tuyas.' : met ? `${hi}, ${esc(s.profile.name)}. ${esc(A.cheerWord())} ¡Meta de hoy cumplida! ${rec.les ? 'Si quieres seguir, la próxima lección ya está abierta.' : ''}` : `${hi}, ${esc(s.profile.name)}. Tu meta de hoy: la lección ${l.n} y ${g} minutos de práctica.`;
    const st = A.streak();
    const linked = A.IN_CLAUDE ? !!A.caps.cloud : !!(A.FB && A.FB.user), canLink = !A.IN_CLAUDE && A.FB && A.FB.ready;
    shell('inicio', `
      ${!linked && canLink ? `<section class="linkbar"><div class="lb-ic">☁️</div><div><b>Este dispositivo no está enlazado a tu cuenta</b><p class="small">Lo que hagas aquí no aparece en tus otros dispositivos. Entra con tu cuenta y uno todo: lecciones, canciones, puntos y minutos.</p></div><button class="btn" data-act="link-open">Enlazar mi cuenta</button></section>` : ''}
      <section class="hero">${A.coach(msg, met ? 'cheer' : 'happy')}<div class="ringbox"><div class="ring">${ring(m / g)}<b><span>${m}<small>min</small></span></b></div><span class="ringcap">de ${g} min hoy</span></div></section>
      <div class="today">
        <button class="card next" data-open="${l.id}"><span class="num">${l.n}</span><span class="nx"><span class="eyebrow">${met ? 'Sigue aprendiendo' : 'Lección de hoy'} · Nivel ${l.lvl}</span><h2>${esc(l.title)}</h2><span class="mut small">${l.mins} min · ${l.steps.length} pasos</span><span class="btn sm">${U.icon('play')} ${s.prog.done[l.id] ? 'Repasar' : 'Empezar'}</span></span></button>
        <div class="card"><div class="stats"><div class="stat s1"><b>${st}</b><span>${st === 1 ? 'día' : 'días'} de racha</span></div><div class="stat s2"><b>${Object.keys(s.prog.done).length}</b><span>lecciones</span></div><div class="stat s3"><b>${s.prog.xp}</b><span>puntos</span></div></div><p class="small mut" style="margin:12px 0 0">${C.PHRASES.streak(st)}</p></div>
      </div>
      <section class="neck card"><div class="neckhead"><div><span class="eyebrow">Nivel ${lv.id} de 10</span><h2>${esc(lv.name)}</h2><span class="mut small">${esc(lv.sub)}</span></div><a class="btn ghost sm" href="#curso">Todo el curso</a></div>
        <div class="neckscroll">${U.neckSVG(LES.filter(x => x.lvl === l.lvl), A.lessonState)}</div></section>
      ${!S().taste.sources.length ? `<section class="card cta"><div>${U.icon('music', 'icon big')}</div><div><h3>Conecta tu música</h3><p class="small mut">Trae tus canciones más escuchadas de Spotify, YouTube Music, Apple Music, Shazam y más para aprender con ellas.</p></div><a class="btn" href="#perfil-musica">Conectar</a></section>` : ''}
      <div class="shelves">${shelves(12)}</div>
      <h3 class="center" style="margin-top:30px">Para practicar hoy</h3>
      <div class="tools">${TOOLS.slice(0, 4).map((t, i) => `<a class="tool t${i}" href="#herramientas-${t[0]}">${U.icon(t[2])}<b>${t[1]}</b><span>${t[3]}</span></a>`).join('')}</div>
      <footer class="appfoot">${U.logo('logo', true)}<div><b>Cuerda</b><span>Versión ${esc(VER)}</span><span>${linked ? '☁️ Enlazada a ' + esc(A.caps.cloud || 'tu cuenta') : '📱 Solo en este dispositivo'}</span></div></footer>`);
    scrollNeck(); A.refreshRecs();
  }
  function scrollNeck() { const sc = $('.neckscroll'), c = sc && sc.querySelector('[data-cur]'); if (c) sc.scrollLeft = Math.max(0, +c.dataset.cur - sc.clientWidth / 2); }

  /* ================= CURSO ================= */
  function viewCourse() {
    shell('curso', `<div class="neckhead"><div><h1>Tu curso</h1><p class="mut">${LES.length} lecciones en 10 niveles. Cada día cumples con una; si quieres más, la siguiente se abre al terminar.</p></div><a class="btn soft sm" href="#fuentes">${U.icon('book')} ¿De dónde sale este curso?</a></div>` + C.LEVELS.map(lv => {
      const ls = LES.filter(l => l.lvl === lv.id), done = ls.filter(l => A.lessonState(l) === 'done').length;
      return `<section class="lvl"><div class="lvlhead"><span class="badge b${lv.id % 3}">${lv.id}</span><div style="flex:1"><h2>${esc(lv.name)}</h2><span class="mut small">${esc(lv.sub)} · ${done}/${ls.length}</span><div class="bar" style="margin-top:6px;max-width:320px"><i style="width:${done / ls.length * 100}%"></i></div></div></div>
        <div class="lessons">${ls.map(l => { const st = A.lessonState(l); return `<button class="les ${st}" data-open="${l.id}"><span class="d">${st === 'done' ? '✓' : l.n}</span><span><b>${esc(l.title)}</b><small>${st === 'skip' ? 'Repaso opcional · ' : st === 'lock' ? '🔒 ' : ''}${l.mins} min</small></span></button>`; }).join('')}</div></section>`;
    }).join(''));
  }

  /* ================= CANCIONES ================= */
  let searchQ = '', remote = [], rtimer = null;
  function suggestions(q) {
    const T = S().taste, out = [], add = (t, a, k) => { if (t && !out.some(x => A.low(x.t) === A.low(t) && A.low(x.a) === A.low(a))) out.push({ t, a: a || '', k }); };
    const L = A.low(q); if (!L) return [];
    const m = x => A.low(x.t).includes(L) || A.low(x.a).includes(L);
    A.allSongs().filter(m).forEach(s => add(s.t, s.a, 'Lista para tocar'));
    (T.hist.top || []).filter(m).forEach(s => add(s.t, s.a, 'De tu música'));
    (T.recs && T.recs.list || []).filter(m).forEach(s => add(s.t, s.a, 'Recomendada'));
    (T.artSongs || []).filter(m).forEach(s => add(s.t, s.a, 'De tus artistas'));
    remote.forEach(s => add(s.t, s.a, 'Spotify'));
    return out.slice(0, 10);
  }
  function viewSongs() {
    shell('canciones', `<h1>Canciones</h1><p class="mut">Escribe cualquier canción y la preparo sola: acordes, capo y rasgueo para tu nivel. Luego se juega como un videojuego.</p>
      ${!A.hasAI() ? `<div class="note">Para que prepare sola cualquier canción completa, <a href="#perfil-ia">conecta tu IA</a> (Gemini, ChatGPT, Claude y otras; varias son gratis). Mientras tanto puedes tocar las canciones incluidas.</div>` : ''}
      <div class="search"><span>${U.icon('music')}</span><input id="sq" class="inp" value="${esc(searchQ)}" placeholder="Busca una canción o un artista…" autocomplete="off"><button class="btn sm" data-act="go-search">Tocar</button><div class="sugg" id="sugg"></div></div>
      ${(S().mySongs || []).length ? shelf('Preparadas para ti', 'Ya las tienes listas', S().mySongs.slice().reverse().map(s => tile(s.t, s.a))) : ''}
      <div class="shelves">${shelves(18)}</div>
      <h3 class="th" style="margin-top:30px">Explora por género</h3><p class="small mut">Toca un género para ver sus canciones.</p><div class="row gen">${[...new Set(C.SONGS.flatMap(s => s.g))].map(g => `<button class="chip" data-genre-browse="${esc(g)}">${esc(g)}</button>`).join('')}</div><div id="gb" style="margin-top:12px"></div>
      <p class="small mut" style="margin-top:22px">¿Tienes los acordes de una canción en otra página? <button class="linkb" data-act="paste-open">Pégalos aquí</button>.</p>`);
    paintSugg(); A.refreshRecs();
  }
  function paintSugg() {
    const box = $('#sugg'); if (!box) return; const list = suggestions(searchQ);
    box.innerHTML = searchQ.trim() ? list.map(x => `<button class="sg" data-play-t="${esc(x.t)}" data-play-a="${esc(x.a)}"><b>${esc(x.t)}</b><span>${esc(x.a)}</span><em>${esc(x.k)}</em></button>`).join('') + `<button class="sg" data-act="go-search"><b>Tocar “${esc(searchQ.trim())}”</b><span>${A.hasAI() ? 'La preparo automáticamente' : 'Buscar acordes'}</span></button>` : '';
    box.classList.toggle('on', !!searchQ.trim());
  }
  function noAI(t, a, failed) {
    const q = encodeURIComponent((t + ' ' + (a || '')).trim());
    sheet(`<h2>${failed ? 'No estoy seguro de esta canción' : 'Busquemos los acordes'}</h2><p class="mut">${failed ? 'No quiero enseñarte acordes equivocados de “' + esc(t) + '”.' : 'Conecta tu IA en <a href="#perfil-ia" data-act="sheet-x">Perfil → Mi IA</a> y la preparo sola, completa.'} También puedes abrir una de estas páginas, copia los acordes y pégalos aquí: la convierto en juego.</p>
      <div class="note"><b>Sin claves:</b> prepárala con tu app de Claude o ChatGPT. <button class="btn soft sm" data-act="ask-open" data-t="${esc(t || '')}" data-a="${esc(a || '')}">✨ Preparar con mi app de IA</button></div>
      <p><a href="https://www.cifraclub.com/?q=${q}" target="_blank" rel="noopener">Cifra Club</a> · <a href="https://www.lacuerda.net/busca.php?req=${q}" target="_blank" rel="noopener">LaCuerda.net</a> · <a href="https://www.ultimate-guitar.com/search.php?search_type=title&value=${q}" target="_blank" rel="noopener">Ultimate Guitar</a></p>
      <input class="inp" id="ps-t" value="${esc(t || '')}" placeholder="Canción"><input class="inp" id="ps-a" value="${esc(a || '')}" placeholder="Artista" style="margin-top:8px"><textarea class="inp" id="ps-x" style="margin-top:8px" placeholder="[Verso]&#10;G       D        Em      C"></textarea><button class="btn" data-act="paste-save" style="margin-top:10px">Crear juego</button>`);
  }
  // Enlazar este dispositivo a la cuenta: une lo que hay aquí con lo que hay en la cuenta
  function linkSheet(msg) {
    sheet(`<h2>Enlaza tu cuenta</h2><p class="mut">Usa la misma forma de entrar que en tus otros dispositivos (Google o correo). Lo que tengas aquí se une con tu cuenta, sin borrar nada.</p>
      ${msg ? `<div class="note badline">${msg}</div>` : ''}
      <button class="btn big" data-act="link-google" style="width:100%">Entrar con Google</button>
      <div class="or"><span>o con tu correo</span></div>
      <input class="inp" id="lk-m" type="email" autocomplete="email" placeholder="tu@correo.com"><input class="inp" id="lk-p" type="password" autocomplete="current-password" placeholder="Contraseña" style="margin-top:8px">
      <button class="btn soft" data-act="link-email" style="width:100%;margin-top:10px">Entrar con correo</button>
      <p class="tiny mut">En el iPhone o iPad, si instalaste Cuerda en la pantalla de inicio y Google no abre, entra con tu correo, o abre Cuerda una vez en Safari.</p>`);
  }
  async function afterLink(r) {
    A.toast('Uniendo tus datos…', 2000); const ok = await A.FB.synced(r); closeSheet();
    A.toast(ok ? '¡Listo! Este dispositivo quedó enlazado a tu cuenta.' : 'Entraste a tu cuenta.', 3500); render();
  }
  // Reproductor propio para los pedacitos de canciones, con los colores de tu diseño
  const mp = { a: null };
  function miniHTML(info, label) {
    return `<div class="mplayer" data-mp="${esc(info.preview)}"><button class="mp-b" aria-label="Reproducir">${U.icon('play')}</button>
      <div class="mp-mid"><div class="mp-top"><b>${esc(label || 'Escuchar un pedacito')}<span class="mp-eq">${'<em></em>'.repeat(4)}</span></b><span class="mp-t">0:00 / 0:30</span></div><div class="mp-bar"><i></i><u></u></div></div></div>`;
  }
  function miniWire(root, autoplay) {
    const el = root && root.querySelector('[data-mp]'); if (!el) return;
    const b = el.querySelector('.mp-b'), bar = el.querySelector('.mp-bar'), fill = bar.querySelector('i'), knob = bar.querySelector('u'), tt = el.querySelector('.mp-t');
    const pos = f => { f = Math.max(0, Math.min(1, f || 0)) * 100; fill.style.width = f + '%'; knob.style.left = f + '%'; };
    const tick = () => { const a = mp.a; if (!document.body.contains(el) || !a || a.dataset.src !== el.dataset.mp || a.paused) { el._raf = 0; return; } pos(a.currentTime / (a.duration || 30)); el._raf = requestAnimationFrame(tick); };
    const fmt = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0');
    const paint = () => { const a = mp.a, mine = a && a.dataset.src === el.dataset.mp, on = mine && !a.paused; el.classList.toggle('on', !!on); b.innerHTML = U.icon(on ? 'pause' : 'play'); if (on && !el._raf) el._raf = requestAnimationFrame(tick); if (mine) { pos(a.currentTime / (a.duration || 30)); tt.textContent = fmt(a.currentTime) + ' / ' + fmt(a.duration || 30); } };
    const play = () => { if (!mp.a) { mp.a = new Audio(); mp.a.preload = 'auto'; ['timeupdate', 'play', 'pause', 'ended'].forEach(ev => mp.a.addEventListener(ev, () => document.querySelectorAll('[data-mp]').forEach(x => x._paint && x._paint()))); }
      if (mp.a.dataset.src !== el.dataset.mp) { mp.a.src = el.dataset.mp; mp.a.dataset.src = el.dataset.mp; } A.hush(); return mp.a.play().catch(() => { }); };
    el._paint = paint;
    b.onclick = () => { const a = mp.a; if (a && a.dataset.src === el.dataset.mp && !a.paused) a.pause(); else play(); };
    const seek = e => { const r = bar.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); pos(f); if (!mp.a || mp.a.dataset.src !== el.dataset.mp) play(); setTimeout(() => { if (mp.a) mp.a.currentTime = f * (mp.a.duration || 30); }, 60); };
    bar.onpointerdown = e => { e.preventDefault(); bar.classList.add('drag'); try { bar.setPointerCapture(e.pointerId); } catch (x) { } seek(e); bar.onpointermove = seek; };
    bar.onpointerup = bar.onpointercancel = () => { bar.classList.remove('drag'); bar.onpointermove = null; };
    paint(); if (autoplay) play();
  }
  function miniStop() { if (mp.a) mp.a.pause(); }
  // Antes de preparar: escucha un pedacito y decide
  function songCard(t, a) {
    const have = A.findSong(t, a), full = have && have.full, ai = A.hasAI(), best = have && S().prog.ledger && S().prog.ledger['S:' + Player.songKey(have)];
    const cov = Covers.cached(t, a);
    sheet(`<div class="scard"><div class="scover" data-cover-t="${esc(t)}" data-cover-a="${esc(a || '')}" style="${cov ? `background-image:url('${esc(cov)}')` : ''}">${cov ? '' : '♪'}</div>
      <div><h2>${esc(t)}</h2><p class="mut">${esc(a || '')}</p>${have ? `<span class="badge ready">${full ? 'Lista completa' : 'Versión corta lista'}</span>` : '<span class="badge">Aún no está preparada</span>'}${best ? ` <span class="badge">Tu mejor: ${best.xp} pts</span>` : ''}</div></div>
      <div id="scp"><div class="mplayer ghost"><span class="small mut">Buscando un pedacito de la canción…</span></div></div>
      <div class="sbtns">${have ? `<button class="btn big" data-act="sc-play">${U.icon('play')} ${full ? 'Tocar ya' : 'Tocar la versión corta'}</button>` : ''}
        ${!full && ai ? `<button class="btn ${have ? 'soft' : 'big'}" data-act="sc-prep">✨ Preparar ${have ? 'la canción completa' : 'esta canción'} con mi IA</button>` : ''}
        ${!full ? `<button class="btn ${ai || have ? 'ghost' : 'soft'}" data-act="sc-app">Preparar con mi app de Claude o ChatGPT</button>` : ''}
        ${!have && !ai ? `<button class="btn ghost" data-act="sc-find">Buscar acordes y pegarlos</button>` : ''}</div>`);
    songCard.cur = { t, a };
    Covers.paint(); (async () => { const box = $('#scp'), info = await Covers.info(t, a); if (!box || !document.body.contains(box)) return;
      if (!info || !info.preview) { box.innerHTML = `<div class="mplayer ghost"><span class="small mut">No encontré un pedacito para escuchar.</span>${info && info.apple ? ` <a href="${info.apple.replace('embed.music', 'music')}" target="_blank" rel="noopener">Abrir en Apple Music ↗</a>` : ''}</div>`; return; }
      // Si ya la tienes lista, no suena sola: tú decides si escucharla otra vez o tocar ya
      box.innerHTML = miniHTML(info, have ? 'Escucharla otra vez' : 'Escuchando un pedacito'); miniWire(box, !have); })();
  }
  // Preparar una canción con la app de Claude o ChatGPT de la persona (sin claves de API)
  function askApp(t, a, base) {
    const pr = A.songPrompt(t, a, base) + '\n\nResponde solo con el JSON dentro de un bloque de código, sin explicación.';
    const enc = encodeURIComponent(pr);
    sheet(`<h2>Prepárala con tu app de IA</h2><p class="mut">Usa tu plan de Claude (Pro o gratis) o ChatGPT, sin claves ni consola.</p>
      <ol class="lysteps"><li>Abre tu app con la petición ya escrita:<div class="row" style="margin:8px 0"><a class="btn" href="https://claude.ai/new?q=${enc}" target="_blank" rel="noopener">Abrir en Claude ↗</a><a class="btn soft" href="https://chatgpt.com/?q=${enc}" target="_blank" rel="noopener">Abrir en ChatGPT ↗</a><button class="btn ghost sm" data-act="ask-copy">Copiar petición</button></div></li>
      <li>Espera a que responda y copia todo su mensaje (el bloque de código con el JSON).</li>
      <li>Pégalo aquí:</li></ol>
      <textarea class="inp" id="ask-x" rows="6" placeholder='{"t": "…", "secs": { … }, "form": [ … ] }'></textarea>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="ask-go">Crear la canción</button></div>
      <p class="tiny mut">La petición pide los acordes reales sin capo; Cuerda calcula el capo para tu nivel. Si quieres la letra, después la puedes pegar en “Letra con acordes”.</p>`);
    askApp.cur = { t, a, pr };
  }
  function sheet(html) { closeSheet(); const el = document.createElement('div'); el.className = 'sheet'; el.innerHTML = `<div class="card"><button class="x" data-act="sheet-x" aria-label="Cerrar">×</button>${html}</div>`; document.body.appendChild(el); }
  function closeSheet() { const s = $('.sheet'); if (s) s.remove(); miniStop(); }

  /* ================= HERRAMIENTAS ================= */
  const TOOLS = [
    ['afinador', 'Afinador', 'tuner', 'Deja tu guitarra afinada', 'Escucha cada cuerda por el micrófono y te dice si la nota está baja o alta.', ['Toca una cuerda al aire (sin pisar).', 'Si la aguja va a la izquierda, aprieta la clavija; si va a la derecha, aflójala.', 'Cuando quede en verde, pasa a la siguiente cuerda.'], 'Una guitarra desafinada hace que hasta los acordes perfectos suenen mal. Afina cada vez que vayas a tocar.'],
    ['acordes', 'Acordes', 'grid', 'Diccionario y práctica', 'Un diccionario con la forma de cada acorde: dónde va cada dedo, cómo suena y qué notas tiene.', ['Toca un acorde para verlo en grande y escucharlo.', 'Forma el acorde y rasguea: te digo si sonó limpio.', 'Usa “cuerda por cuerda” para encontrar la que zumba.'], 'Los acordes son la base para acompañar canciones. Aquí puedes buscar cualquiera, incluso los raros.'],
    ['metronomo', 'Metrónomo', 'metro', 'Tu reloj musical', 'Un “tic” constante que marca el pulso de la música a la velocidad que elijas (BPM = pulsos por minuto).', ['Elige la velocidad o toca “Marcar tempo” al ritmo de una canción.', 'Toca siempre junto al clic, marcando el pie.', 'Cuando algo te salga limpio 3 veces, sube 5 BPM.'], 'Practicar con metrónomo es el secreto para tener buen ritmo y tocar con otras personas.'],
    ['oido', 'Oído', 'ear', 'Juegos para tu oído', 'Juegos cortos para reconocer sonidos: si un acorde es mayor o menor, la distancia entre notas y si una nota sube o baja.', ['Escucha el sonido (puedes repetirlo).', 'Elige tu respuesta.', 'Juega un ratito cada día: el oído se entrena como un músculo.'], 'Un buen oído te deja sacar canciones sin buscar acordes, afinar mejor e improvisar.'],
    ['capo', 'Calculadora de capo', 'capo', '¿Dónde poner el capo?', 'El capo es una pinza que aprieta todas las cuerdas en un traste y sube el sonido de la guitarra. Esta calculadora te dice en qué traste ponerlo para tocar una canción con acordes fáciles.', ['Escribe los acordes de la canción (por ejemplo Bm G D A).', 'Mira la fila recomendada: capo y formas fáciles.', 'Pon el capo en ese traste y toca las formas que te muestra.'], 'Te ahorra acordes difíciles con cejilla y te deja tocar en el tono original de la canción o en el tono de tu voz.']
  ];
  // Animación pequeña para cada herramienta
  function toolArt(k) { const S2 = window.Scenes && Scenes.S; if (!S2) return ''; try { return k === 'afinador' ? S2.tune() : k === 'acordes' ? S2.swap('G', 'C') : k === 'metronomo' ? S2.rhythm() : k === 'capo' ? S2.capo() : S2.notes(); } catch (e) { return ''; } }
  function viewTools(sub) {
    const t = TOOLS.find(x => x[0] === sub) || TOOLS[0];
    shell('herramientas', `<h1>Herramientas</h1><div class="tabs">${TOOLS.map(x => `<a class="chip" href="#herramientas-${x[0]}" aria-pressed="${x === t}">${U.icon(x[2])}${x[1]}</a>`).join('')}</div>
      <section class="explain2"><div class="ex-head"><div class="ex-ico">${U.icon(t[2])}</div><h2>${t[1]}</h2><p>${t[4]}</p></div>
        <div class="ex-cols"><div class="ex-col"><h4>Cómo se usa</h4><div class="ex-steps">${t[5].map((x, i) => `<div class="ex-step"><b>${i + 1}</b><span>${x}</span></div>`).join('')}</div></div>
        <div class="ex-col ex-why"><h4>Para qué te sirve</h4><p>${t[6]}</p><div class="ex-art">${toolArt(t[0])}</div></div></div></section>
      <div id="toolbox"></div>`);
    const ea = $('.ex-art'); if (ea && window.Scenes) { const lit = Scenes.wire(ea, ''); lit(1); }
    window.Player.tool(t[0], $('#toolbox'));
  }

  /* ================= PROGRESO ================= */
  let calOff = 0;
  function viewProgress() {
    const s = S();
    // Calendario del mes: empieza el mes en que comenzaste, no meses vacíos de antes
    const keys = [...Object.keys(s.prog.secs || {}), ...Object.keys(s.prog.days || {}), ...Object.values(s.prog.done || {}).map(x => x && x.d)].filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k || '')).sort();
    const first = keys[0] ? new Date(keys[0] + 'T12:00') : new Date(), now = new Date();
    const minOff = (first.getFullYear() - now.getFullYear()) * 12 + first.getMonth() - now.getMonth();
    calOff = Math.max(minOff, Math.min(0, calOff));
    const mDate = new Date(now.getFullYear(), now.getMonth() + calOff, 1), dim = new Date(mDate.getFullYear(), mDate.getMonth() + 1, 0).getDate(), lead = (mDate.getDay() + 6) % 7;
    const cal = []; let practiced = 0, monthMin = 0;
    for (let d = 1; d <= dim; d++) {
      const x = new Date(mDate.getFullYear(), mDate.getMonth(), d, 12), k = A.today(x), fut = k > A.today(), before = keys[0] && k < keys[0];
      const mins = (s.prog.secs[k] || 0) / 60, r = s.prog.days[k], les = Object.values(s.prog.done || {}).filter(v => v && v.d === k).length;
      const v = fut || before ? -1 : A.dayMet(k) ? (mins >= A.goalMin() * 1.5 ? 3 : 2) : (mins > 0 || (r && r.xp) ? 1 : 0);
      if (v > 0) { practiced++; monthMin += mins; }
      cal.push(`<div class="cd h${v} ${k === A.today() ? 'today' : ''}" style="${d === 1 ? 'grid-column-start:' + (lead + 1) : ''}" title="${v > 0 ? Math.round(mins) + ' min' + (les ? ' · ' + les + ' lección' + (les > 1 ? 'es' : '') : '') : ''}"><b>${d}</b><i class="ld ${les ? 'on' : ''}"></i></div>`);
    }
    const mName = mDate.toLocaleDateString('es', { month: 'long', year: 'numeric' });
    const sk = s.prog.skill || {}, names = { acordes: 'Acordes', ritmo: 'Ritmo', teoria: 'Teoría', tecnica: 'Técnica', oido: 'Oído', repertorio: 'Repertorio', creatividad: 'Creatividad' };
    const mx = Math.max(100, ...Object.values(sk)), total = Math.round(Object.values(s.prog.secs).reduce((a, b) => a + b, 0) / 60), lv = LES[Math.min(A.curIndex(), LES.length - 1)].lvl, st = A.streak();
    shell('progreso', `<h1>Tu progreso</h1>
      <div class="stats big">${[[st, st === 1 ? 'día de racha' : 'días de racha'], [Object.keys(s.prog.done).length + '/' + LES.length, 'lecciones'], [total, 'minutos tocados'], [lv, 'nivel actual'], [s.prog.xp, 'puntos']].map((x, i) => `<div class="stat s${i % 3 + 1}"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
      <section class="card calcard" style="margin-top:16px"><div class="neckhead"><div><h2>Tu práctica día a día</h2><span class="small mut">Desde que empezaste${keys[0] ? ' (' + first.toLocaleDateString('es', { day: 'numeric', month: 'long' }) + ')' : ''}. ${practiced} ${practiced === 1 ? 'día' : 'días'} con práctica este mes · ${Math.round(monthMin)} min.</span></div><div class="legend">Menos ${[0, 1, 2, 3].map(v => `<i class="h${v}"></i>`).join('')} Más</div></div>
        <div class="calnav"><button class="x" data-cal="-1" ${calOff <= minOff ? 'disabled' : ''} aria-label="Mes anterior">‹</button><b>${mName.charAt(0).toUpperCase() + mName.slice(1)}</b><button class="x" data-cal="1" ${calOff >= 0 ? 'disabled' : ''} aria-label="Mes siguiente">›</button></div>
        <div class="calg">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span class="cw">${x}</span>`).join('')}${cal.join('')}</div>
        <div class="calkey"><span><i class="cd-s h1"></i>Practicaste</span><span><i class="cd-s h2"></i>Cumpliste tu meta</span><span><i class="cd-s h3"></i>¡Tocaste de más!</span><span><i class="cd-dot"></i>Completaste un día del curso</span></div></section>
      <div class="grid two" style="margin-top:16px">
        <section class="card skills"><h2>Habilidades</h2>${Object.entries(names).map(([k, n]) => `<div class="r"><span>${n}</span><div class="bar"><i style="width:${(sk[k] || 0) / mx * 100}%"></i></div><span>${sk[k] || 0}</span></div>`).join('')}</section>
        <section class="card"><h2>Récords</h2>${Object.keys(s.prog.changes).length ? Object.entries(s.prog.changes).map(([k, v]) => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>Cambios ${esc(k.replace('-', ' ↔ '))}</span><b>${v} / min</b></div>`).join('') : '<p class="mut">Tus récords de cambios de acordes aparecerán aquí.</p>'}
          ${Object.keys(s.prog.best).length ? '<h4 style="margin-top:14px">Canciones</h4>' + Object.entries(s.prog.best).map(([id, v]) => { const so = A.songById(id); return so ? `<div class="row" style="justify-content:space-between;padding:6px 0"><span>${esc(so.t)}</span><b>${v}%</b></div>` : ''; }).join('') : ''}
          <p class="mut small">Oído: ${s.prog.ear.n ? Math.round(s.prog.ear.ok / s.prog.ear.n * 100) + '% de aciertos en ' + s.prog.ear.n + ' preguntas' : 'aún sin jugar'}.</p></section></div>`);
  }

  /* ================= PERFIL ================= */
  function viewProfile(sub) {
    const s = S(), p = s.profile;
    shell('perfil', `<h1>${esc(p.name)} ${p.user ? `<span class="mut handle">${esc(p.user.startsWith('@') ? p.user : '@' + p.user)}</span>` : ''}</h1>
      <p class="mut">${A.caps.cloud ? '☁️ Todo se guarda en tu cuenta (' + esc(A.caps.cloud) + ') y aparece en todos tus dispositivos.' : 'Tu progreso se guarda en este dispositivo. Inicia sesión para tenerlo en todos tus dispositivos.'} <span class="verpill">Versión ${esc(VER)}</span></p>
      ${A.caps.cloud ? (() => { const st = A.syncState(); return `<div class="syncst ${st && !st.ok ? 'bad' : ''}"><span>${!st ? '⏳ Conectando con la nube…' : st.ok ? '✅ Todo guardado en tu cuenta · ' + new Date(st.at).toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' }) : '⚠️ No se pudo guardar en la nube (' + esc(st.err || '') + '). Lo reintento solo.'}</span><button class="btn soft sm" data-act="sync-now">Sincronizar ahora</button></div>`; })() : ''}
      ${S().devices && Object.keys(S().devices).length ? `<div class="devs">${Object.entries(S().devices).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([k, d]) => `<span class="dev${k === A.DEV ? ' me' : ''}">${/iPhone|Celular/.test(d.name) ? '📱' : /iPad|Tableta/.test(d.name) ? '📲' : '💻'} ${esc(d.name || 'Dispositivo')}${k === A.DEV ? ' · este' : ''}</span>`).join('')}</div>` : ''}
      <div class="tabs">${[['musica', 'Mi música'], ['ia', 'Mi IA'], ['tutor', 'Tutor'], ['diseno', 'Diseño'], ['cuenta', 'Cuenta y ajustes']].map(x => `<a class="chip" href="#perfil-${x[0]}" aria-pressed="${(sub || 'musica') === x[0]}">${x[1]}</a>`).join('')}</div>
      ${(sub || 'musica') === 'musica' ? `<section class="card feat"><div class="fh"><span class="ic">${U.icon('music')}</span><div><h2>Conecta tu música</h2><p class="small mut">Trae lo que escuchas desde cualquier app. Puede ser otra cuenta y otro correo distintos a los de Cuerda.</p></div></div><div id="mc">${musicConnect()}</div></section><section class="card feat" style="margin-top:16px"><div id="tp">${tastePicker()}</div></section>` : ''}
      ${sub === 'ia' ? `<section class="card"><h2>Tu propia IA</h2><p class="mut">Conecta la IA que prefieras para que Cuerda prepare canciones completas, te recomiende música y responda tus preguntas.</p><div id="aip">${aiPanel()}</div></section>` : ''}
      ${sub === 'tutor' ? `<section class="card tutorsec"><h2>Tu tutor</h2><p class="mut">Elige quién te acompaña. Puedes cambiarlo cuando quieras.</p>${tutorGallery(s.settings.tutor)}<div id="vozp" style="margin-top:18px">${voicePanel()}</div><label class="switch">Pasar solo al siguiente paso cuando el tutor termina de explicar<input type="checkbox" id="set-auto" ${s.settings.autoNext !== false ? 'checked' : ''}></label><label class="switch">Voz del tutor<input type="checkbox" id="set-voice" ${s.settings.voice ? 'checked' : ''}></label><label class="lab" for="set-rate">Velocidad de la voz</label><input type="range" id="set-rate" min="0.7" max="1.3" step="0.05" value="${s.settings.rate}"></section>` : ''}
      ${sub === 'diseno' ? `<section class="card"><h2>Tu paleta</h2>${themeGallery(s.settings.skin, TH.suggest(p.gender, p.orient))}</section>` : ''}
      ${sub === 'cuenta' ? `<section class="card"><h2>Cuenta y ajustes</h2><p class="small mut">Género: ${esc(p.gender || '—')} · Mano: ${p.hand === 'zurdo' ? 'izquierda' : 'derecha'}</p>
        <label class="lab">Meta diaria</label><div class="row">${[10, 15, 20, 30, 45, 60].map(g => chip('data-goal', g, A.goalMin() === g, g + ' min')).join('')}</div>
        <label class="lab" for="set-sens">Sensibilidad del micrófono</label><input type="range" id="set-sens" min="0.5" max="2.5" step="0.1" value="${s.settings.sens}"><button class="btn ghost sm" data-act="recal">Volver a medir el ruido del cuarto</button>
        <div class="row" style="margin-top:18px"><button class="btn ghost sm" data-act="redo">Repetir la encuesta inicial</button>${A.FB.user ? '<button class="btn ghost sm" data-act="logout">Cerrar sesión</button>' : ''}<button class="btn ghost sm" data-act="reset">Borrar mi progreso</button></div></section>` : ''}`);
    if ((sub || 'musica') === 'musica' && A.hasAI() && !(s.taste.artSongs || []).length && s.taste.artists.length) loadArtistSongs();
  }

  /* ================= BURBUJA DEL TUTOR ================= */
  // Entra una vez con un pequeño paseo, luego se queda quieta en una esquina. Se aparta mientras lees (scroll).
  const chat = []; let corner = null, tipsShown = 0, tuckT = null;
  const TIPS = ['¿Tienes una duda? ¡Pregúntame!', '¿Te duelen los dedos? Te digo por qué.', '¿Qué canción quieres aprender?'];
  function fab() {
    let el = $('#fab');
    const show = S().profile && S().profile.name && !$('.game');
    if (!show) { if (el) el.remove(); const p = $('#fabp'); if (p) p.remove(); return; }
    if (!el) {
      el = document.createElement('button'); el.id = 'fab'; el.setAttribute('aria-label', 'Pregúntale a tu tutor'); document.body.appendChild(el);
      try { corner = JSON.parse(localStorage.getItem('cuerda.fab') || 'null'); } catch (e) { }
      let sx, sy, ox, oy, moved = false;
      el.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; const r = el.getBoundingClientRect(); ox = r.left; oy = r.top; moved = false; el.setPointerCapture(e.pointerId); el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (sx === undefined) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; if (moved) { el.style.left = ox + dx + 'px'; el.style.top = oy + dy + 'px'; } });
      el.addEventListener('pointerup', e => { el.classList.remove('drag'); sx = undefined; if (!moved) return openChat(); const r = el.getBoundingClientRect(); corner = { x: r.left + r.width / 2 < innerWidth / 2 ? 'l' : 'r', y: r.top + r.height / 2 < innerHeight / 2 ? 't' : 'b' }; try { localStorage.setItem('cuerda.fab', JSON.stringify(corner)); } catch (er) { } dock(); });
      addEventListener('resize', () => dock(true));
      addEventListener('scroll', () => { el.classList.add('tuck'); clearTimeout(tuckT); tuckT = setTimeout(() => el.classList.remove('tuck'), 900); }, { passive: true });
      // Entrada: aparece abajo, da un paseíto y se acomoda en su esquina
      el.style.transition = 'none'; el.style.left = (innerWidth * 0.5) + 'px'; el.style.top = (innerHeight + 40) + 'px';
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; el.style.left = (innerWidth * 0.62) + 'px'; el.style.top = (innerHeight * 0.55) + 'px'; setTimeout(() => { dock(); setTimeout(() => tip(), 1300); }, 1300); }));
    }
    el.innerHTML = `${U.tutorSVG(S().settings.tutor, 'happy', 'tutor fabt')}`;
  }
  function spot() {
    const W = innerWidth, H = innerHeight, sz = W < 720 ? 62 : 72, c = corner || { x: 'r', y: 'b' }, nav = W < 900 ? 84 : 0;
    return { x: c.x === 'l' ? (W < 900 ? 12 : 252) : W - sz - 16, y: c.y === 't' ? 76 : H - sz - 16 - nav, sz, c };
  }
  function dock(now) { const el = $('#fab'); if (!el) return; const p = spot(); el.style.setProperty('--tx', p.c.x === 'l' ? -1 : 1); if (now) el.style.transition = 'none'; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; if (now) requestAnimationFrame(() => el.style.transition = ''); }
  // Globo de diálogo que se acomoda según dónde esté el tutor, sin salirse de la pantalla
  function tip(text) {
    const el = $('#fab'); if (!el || $('#fabp.on') || tipsShown >= 2) return; tipsShown++;
    let t = $('#fabtip'); if (!t) { t = document.createElement('div'); t.id = 'fabtip'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text || TIPS[(tipsShown - 1) % TIPS.length];
    const r = el.getBoundingClientRect(), p = spot(), w = Math.min(240, innerWidth - 32);
    t.style.maxWidth = w + 'px'; t.className = 'on ' + (p.c.x === 'l' ? 'fl' : 'fr') + ' ' + (p.c.y === 't' ? 'ft' : 'fb');
    const tw = t.offsetWidth, th = t.offsetHeight;
    let x = p.c.x === 'l' ? r.left : r.right - tw, y = p.c.y === 't' ? r.bottom + 10 : r.top - th - 10;
    x = Math.max(12, Math.min(innerWidth - tw - 12, x)); t.style.left = x + 'px'; t.style.top = y + 'px';
    t.onclick = () => { t.className = ''; openChat(); };
    setTimeout(() => { t.className = t.className.replace('on', ''); }, 4500);
  }
  function openChat() {
    let p = $('#fabp'); const t = A.tutor();
    if (!p) { p = document.createElement('section'); p.id = 'fabp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Chat con tu tutor'); document.body.appendChild(p); }
    p.innerHTML = `<header>${U.tutorSVG(S().settings.tutor, 'happy', 'tutor')}<div><b>${esc(t.name)}</b><small>${esc(t.vibe || 'Tu tutor')}</small></div><button class="x" data-act="chat-x" aria-label="Cerrar">×</button></header>
      <div class="chat" id="chat">${chat.length ? chat.map(m => `<div class="msg ${m[0]}">${esc(m[1])}</div>`).join('') : `<div class="msg bot">${esc(t.hi)}. Pregúntame lo que quieras: acordes, ritmo, teoría, posturas o qué canción practicar.</div>`}</div>
      <div class="quick">${['¿Por qué me duelen los dedos?', '¿Cómo hago la cejilla?', '¿Qué practico hoy?', '¿Qué es el capo?'].map(q => `<button class="chip" data-ask="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <form id="askf"><input class="inp" id="ask" placeholder="Escribe tu pregunta…" autocomplete="off">${A.Voice.supported() ? `<button type="button" class="x" data-act="ask-voice" aria-label="Dictar">${U.icon('mic')}</button>` : ''}<button class="btn sm">Enviar</button></form>`;
    p.classList.add('on'); const tt = $('#fabtip'); if (tt) tt.className = ''; $('#chat').scrollTop = 1e6; setTimeout(() => $('#ask') && $('#ask').focus(), 60);
  }
  async function ask(q) {
    const box = $('#chat'); chat.push(['me', q]); box.insertAdjacentHTML('beforeend', `<div class="msg me">${esc(q)}</div>`);
    const a = document.createElement('div'); a.className = 'msg bot typing'; a.innerHTML = '<i></i><i></i><i></i>'; box.appendChild(a); box.scrollTop = 1e6;
    const l = LES[Math.min(A.curIndex(), LES.length - 1)], t = A.tutor();
    let ans = null;
    if (A.hasAI()) ans = await A.ai(`Eres ${t.name}, tutor${t.g === 'f' ? 'a' : ''} de guitarra acústica, cálid${t.g === 'f' ? 'a' : 'o'} y motivador${t.g === 'f' ? 'a' : ''}, dentro de la app "Cuerda". Habla en un español latinoamericano claro, amable y neutro, sin jerga ni modismos regionales (nada de palabras como parce, che, carnal, órale o similares). Responde breve (máximo 110 palabras), concreto y práctico, en texto plano sin markdown. Nunca reproduzcas letras de canciones. El estudiante se llama ${S().profile.name}, va en la lección "${l.title}" (nivel ${l.lvl}: ${C.LEVELS[l.lvl - 1].name}). Conversación previa: ${chat.slice(-6, -1).map(m => (m[0] === 'me' ? 'Estudiante: ' : 'Tú: ') + m[1]).join(' | ')}. Pregunta: ${q}`, false, 'quick');
    if (!ans) { const hit = C.FAQ.find(f => f[0].test(q.toLowerCase())); ans = hit ? hit[1] : 'Buena pregunta. Repasa la lección actual con calma, toca despacio con el metrónomo y escucha cada cuerda. Si es sobre un acorde, ábrelo en Herramientas → Acordes para verlo y oírlo.'; }
    a.classList.remove('typing'); a.textContent = ans; chat.push(['bot', ans]); box.scrollTop = 1e6; A.speak(ans);
  }

  /* ================= FUENTES Y METODOLOGÍA ================= */
  const SOURCES = [
    ['Cómo está organizada la práctica', 'Cada día tiene una meta corta y concreta, empiezas lento y limpio, corriges errores con calma y te evalúas tú mismo. La investigación sobre práctica musical muestra que lo que más predice el progreso es practicar con objetivos claros y atención a los errores, no solo acumular horas.', [
      ['Ericsson, Krampe y Tesch-Römer (1993). The role of deliberate practice in the acquisition of expert performance. Psychological Review, 100(3).', 'https://doi.org/10.1037/0033-295X.100.3.363'],
      ['Platz, Kopiez, Lehmann y Wolf (2014). The influence of deliberate practice on musical achievement: a meta-analysis. Frontiers in Psychology, 5.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4073287'],
      ['Macnamara y Maitra (2019). The role of deliberate practice in expert performance: revisiting Ericsson, Krampe & Tesch-Römer (1993). Royal Society Open Science. (Muestra que la práctica importa, pero no lo explica todo).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745'],
      ['Duke, Simmons y Cash (2009). It’s not how much; it’s how: characteristics of practice behavior and retention of performance skills. Journal of Research in Music Education, 56(4).', 'https://doi.org/10.1177/0022429408328851'],
      ['Passarotto, Preckel, Schneider y Müllensiefen (2022). Deliberate practice in music: development and psychometric validation of a standardized measurement instrument. Psychology of Music.', 'https://doi.org/10.1177/03057356211065172']
    ]],
    ['Por qué es mejor un poco cada día', 'La meta diaria y la racha existen porque repartir la práctica en varias sesiones, con descanso y sueño entre ellas, ayuda a que la memoria motora se consolide.', [
      ['Simmons (2011). Distributed practice and procedural memory consolidation in musicians’ skill learning. Journal of Research in Music Education, 59(4).', 'https://doi.org/10.1177/0022429411424798'],
      ['Center for Music Learning, Universidad de Texas en Austin: Intelligent Music Practice.', 'https://cml.music.utexas.edu/online-resources/intelligent-music-practice']
    ]],
    ['El orden de los acordes y los ejercicios de guitarra', 'Empezamos con acordes de pocos dedos (Em, Am), luego A, D, E, G y C, y usamos los “cambios de un minuto” para ganar velocidad. Es la secuencia que usan los cursos para principiantes más usados del mundo.', [
      ['JustinGuitar: Beginner Course (grados 1 a 3).', 'https://justinguitar.com/begin'],
      ['JustinGuitar: One Minute Changes Exercise.', 'https://justinguitar.com/guitar-lessons/one-minute-changes-exercise-b1-110']
    ]],
    ['Teoría musical y términos', 'Las notas, intervalos, escala mayor, acordes de la tonalidad, funciones armónicas, modos, progresiones de pop (I–V–vi–IV) y el blues de 12 compases siguen la teoría musical estándar.', [
      ['Gotham, Gullings, Hamm, Hughes, Jarvis, Lavengood y Peterson. Open Music Theory, versión 2 (libro de texto abierto y gratuito).', 'https://viva.pressbooks.pub/openmusictheory/']
    ]],
    ['Cómo te escucha el micrófono', 'El afinador usa el algoritmo YIN para encontrar la nota exacta. Para reconocer acordes, la app reparte el sonido en las 12 notas (un “cromagrama”) y lo compara con cada acorde, restando los armónicos que engañan al oído digital.', [
      ['de Cheveigné y Kawahara (2002). YIN, a fundamental frequency estimator for speech and music. Journal of the Acoustical Society of America, 111(4).', 'https://doi.org/10.1121/1.1458024'],
      ['Fujishima (1999). Realtime chord recognition of musical sound: a system using Common Lisp Music. Proceedings of the International Computer Music Conference.', '']
    ]]
  ];
  function viewSources() {
    shell('curso', `<a class="linkb" href="#curso">← Volver al curso</a><h1 style="margin-top:8px">¿De dónde sale este curso?</h1>
      <p class="mut" style="max-width:760px">Cuerda fue diseñada por Claude, una inteligencia artificial de Anthropic, a partir de investigación publicada sobre aprendizaje musical, cursos de guitarra reconocidos y textos abiertos de teoría musical. Aquí están las fuentes para que puedas revisarlas tú mismo.</p>
      <div class="note" style="max-width:760px">Cuerda no reemplaza a un profesor. Las canciones son arreglos simplificados para aprender; compáralos siempre con la grabación original.</div>
      ${SOURCES.map(([h, t, refs], i) => `<section class="card src"><span class="srcn">${i + 1}</span><div><h2>${esc(h)}</h2><p>${esc(t)}</p><ul>${refs.map(r => `<li>${r[1] ? `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>` : esc(r[0])}</li>`).join('')}</ul></div></section>`).join('')}`);
  }

  /* ================= VERSIONES Y ACTUALIZACIONES ================= */
  const VER = window.CUERDA_VERSION || '1.0.0', BUILD = window.CUERDA_BUILD || '';
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; };
  async function checkUpdate() {
    if ($('#upd') || A.IN_CLAUDE || (window.Player && Player.active)) return; // dentro de Claude, Claude mismo carga la versión nueva
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const v = await r.json(); if (!v || !v.version) return;
      const isNew = v.build ? v.build !== BUILD : newer(v.version, VER); if (!isNew) return;
      const box = document.createElement('div'); box.id = 'upd'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      box.innerHTML = `<div class="card">${U.tutorSVG(S().settings ? S().settings.tutor : 'lia', 'cheer', 'tutor')}<h2>Hay una actualización de Cuerda</h2>
        <p class="small mut">Se instala sola en <b id="updn">5</b> segundos. Tu progreso no se pierde.</p>
        <button class="btn" id="updgo">Actualizar ahora</button></div>`;
      document.body.appendChild(box); A.hush();
      // Se aplica sola en 5 segundos (nunca aparece en medio de una lección)
      let n = 5; const cd = setInterval(() => { n--; const e = $('#updn'); if (e) e.textContent = Math.max(0, n); if (n <= 0) { clearInterval(cd); $('#updgo') && $('#updgo').click(); } }, 1000);
      $('#updgo').onclick = async () => { clearInterval(cd); if ($('#updgo').disabled) return;
        $('#updgo').disabled = true; $('#updgo').textContent = 'Actualizando…';
        // En iPhone/iPad (y algunos Android) ciertas promesas del service worker nunca terminan: todo va con tiempo límite
        const u = location.pathname + '?v=' + encodeURIComponent(v.build || v.version) + '&t=' + Date.now();
        let went = false; const go = () => { if (went) return; went = true; if (A.IN_CLAUDE) location.reload(); else { location.replace(u + location.hash); setTimeout(() => location.reload(), 1500); } };
        setTimeout(go, 3500);
        const lim = (p, ms = 1200) => Promise.race([p, new Promise(r => setTimeout(r, ms))]).catch(() => { });
        try {
          if (window.caches) await lim(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))));
          if (navigator.serviceWorker) await lim(navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister()))));
          if (!A.IN_CLAUDE) await lim(fetch(u, { cache: 'reload' }), 1500);
        } catch (e) { }
        go();
      };
    } catch (e) { }
  }
  // Busca actualizaciones al abrir, cada minuto, al volver a la app y al recuperar internet
  setTimeout(checkUpdate, 2500); setInterval(checkUpdate, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  ['focus', 'online', 'pageshow'].forEach(ev => window.addEventListener(ev, () => setTimeout(checkUpdate, 500)));
  function changesHTML() { return (window.CUERDA_CHANGES || []).map(([v, t, list], i) => `<section class="card ver ${i === 0 ? 'now' : ''}"><div class="row" style="justify-content:space-between"><h3>Versión ${esc(v)} · ${esc(t)}</h3>${i === 0 ? '<span class="badge ready">La que tienes</span>' : ''}</div><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join(''); }

  /* ================= RUTAS Y EVENTOS ================= */
  function refresh() { const mc = $('#mc'); if (mc) mc.innerHTML = musicConnect(); const tp = $('#tp'); if (tp) { const q = $('#t-q'), had = q && document.activeElement === q, pos = q && q.selectionStart; tp.innerHTML = tastePicker(); if (had) { const n = $('#t-q'); n.focus(); n.setSelectionRange(pos, pos); } } }
  let splashed = false;
  function splash() {
    if (splashed) return; splashed = true;
    const el = document.createElement('div'); el.id = 'splash'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${U.logo('logo', true)}${U.wordmark(true)}<p>Aprende guitarra con tu música</p>`;
    document.body.appendChild(el);
    const go = () => { el.classList.add('out'); setTimeout(() => el.remove(), 600); };
    el.onclick = go; setTimeout(go, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 2100);
  }
  async function obAfterLogin(r) {
    const b = root.querySelector('.onb .form'); if (b) b.classList.add('busy');
    A.toast('Buscando tu cuenta…', 1800);
    const back = await A.FB.synced(r);
    if (back) { OB.step = 0; if (window.Themes) Themes.apply(S().settings.skin); A.toast('¡Qué bueno verte de nuevo, ' + S().profile.name + '! Todo tu progreso está aquí.', 3500); location.hash = '#inicio'; render(); return; }
    if (b) b.classList.remove('busy'); OB.step++; onboarding();
  }
  function render() {
    if (A.fixTutor) A.fixTutor();
    TH.apply(S().settings.skin); splash();
    if (window.Player && window.Player.active) return;
    if (!S().profile || !S().profile.name) { onboarding(); fab(); return; }
    const [view, sub] = (location.hash || '#inicio').slice(1).split('-');
    ({ inicio: viewHome, curso: viewCourse, fuentes: viewSources, canciones: viewSongs, herramientas: () => viewTools(sub), progreso: viewProgress, perfil: () => viewProfile(sub) }[view] || viewHome)();
    fab(); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => { document.querySelectorAll('.mc-overlay').forEach(x => x.click()); if (window.Player) window.Player.closeTool(); render(); });

  document.addEventListener('click', async e => {
    const b = e.target.closest('button,a,[data-les]'); if (!b) return; const ds = b.dataset;
    if (!b.closest('.search')) { const sg = $('#sugg'); if (sg) sg.classList.remove('on'); }
    // Bienvenida
    if (ds.ob) {
      obCollect();
      if (ds.ob === 'next') { if (OB.step >= N - 1) return obFinish(); OB.step++; onboarding(); if (OB.step === 4) A.speak('Elige quién te acompaña. Toca “Oír su voz” para conocerlos.'); if (OB.step === 6) A.speak('Conecta la app donde escuchas música, así aprendes con tus canciones.'); window.scrollTo(0, 0); }
      else if (ds.ob === 'back') { OB.step = Math.max(0, OB.step - 1); onboarding(); }
      else if (ds.ob === 'google') { let r; try { r = await A.FB.google(); } catch (err) { return A.toast('No se pudo entrar con Google.'); } obAfterLogin(r); }
      else if (ds.ob === 'email') { const m = $('#ob-mail').value.trim(), p = $('#ob-pass').value; if (!m || p.length < 6) return A.toast('Escribe tu correo y una contraseña de 6 o más caracteres.'); let r; try { r = await A.FB.email(m, p); } catch (err) { return A.toast('No se pudo entrar: revisa el correo y la contraseña.'); } obAfterLogin(r); }
      return;
    }
    const d = OB.d;
    if (ds.obGender) { obCollect(); d.gender = d.gender === ds.obGender ? '' : ds.obGender; return onboarding(); }
    if (ds.obOrient) { obCollect(); d.orient = d.orient === ds.obOrient ? '' : ds.obOrient; return onboarding(); }
    if (ds.obHand) { obCollect(); d.hand = ds.obHand; return onboarding(); }
    if (ds.obExp) { d.exp = ds.obExp; return onboarding(); }
    if (ds.obAim) { d.aim = d.aim.includes(ds.obAim) ? d.aim.filter(x => x !== ds.obAim) : d.aim.concat(ds.obAim); return onboarding(); }
    if (ds.obGoal) { d.goal = +ds.obGoal; return onboarding(); }
    if (ds.themePick) { S().settings.skin = ds.themePick; A.save(); TH.apply(ds.themePick); const tg = $('#tg'), d2 = OB.d, p = S().profile || {}; if (tg) { const open = tg.querySelector('details') && tg.querySelector('details').open; tg.outerHTML = themeGallery(ds.themePick, TH.suggest(p.gender || d2.gender, p.orient || d2.orient)); if (open) $('#tg details').open = true; } return; }
    if (ds.tutorPick && !A.tutorOk(ds.tutorPick)) { A.toast('Para elegir a ' + U.TUTORS[ds.tutorPick].name + ' primero crea su voz con IA (abajo).', 3500); openVoz(); return; }
    if (ds.tutorPick) { S().settings.tutor = ds.tutorPick; A.save(); const t = U.TUTORS[ds.tutorPick]; A.speak(`${t.hi}. Vamos a tocar juntos.`, ds.tutorPick); if (root.querySelector('.onb')) onboarding(); else viewProfile('tutor'); return; }
    if (ds.hear) { const t = U.TUTORS[ds.hear]; A.speak(`${t.hi}. ¿Tocamos juntos?`, ds.hear); return; }
    if (ds.app) { musicSel = musicSel === ds.app ? null : ds.app; refresh(); const ta = $('#m-paste'); if (ta) ta.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (ds.genre) { const T = S().taste, g = ds.genre; T.genres = T.genres.includes(g) ? T.genres.filter(x => x !== g) : T.genres.concat(g); T.recs = null; A.save(); refresh(); return; }
    if (ds.artist) { const T = S().taste, a = ds.artist.trim(); if (!a) return; const has = T.artists.some(x => A.low(x) === A.low(a)); T.artists = has ? T.artists.filter(x => A.low(x) !== A.low(a)) : T.artists.concat(a); tasteQ = ''; T.recs = null; A.save(); refresh(); if (!has) { clearTimeout(window._ast); window._ast = setTimeout(loadArtistSongs, 1200); } return; }
    if (ds.wishT !== undefined) { const T = S().taste, t = ds.wishT, has = T.wish.some(w => A.low(w.t) === A.low(t)); T.wish = has ? T.wish.filter(w => A.low(w.t) !== A.low(t)) : T.wish.concat({ t, a: ds.wishA }); A.save(); b.setAttribute('aria-pressed', !has); return; }
    if (ds.playT !== undefined) { e.preventDefault(); A.hush(); songCard(ds.playT, ds.playA); return; }
    if (ds.scroll) { const r = b.closest('.shelf').querySelector('.srow'); r.scrollBy({ left: +ds.scroll * r.clientWidth * 0.85, behavior: 'smooth' }); return; }
    if (ds.genreBrowse) { const g = ds.genreBrowse; $('#gb').innerHTML = `<div class="srow wrap">${C.SONGS.filter(s => s.g.includes(g)).map(s => tile(s.t, s.a)).join('')}</div>`; return; }
    if (ds.open) { const l = LES.find(x => x.id === ds.open); if (A.lessonState(l) === 'lock') return A.toast('Se abre al completar la lección ' + LES[A.curIndex()].n + '.'); A.hush(); window.Player.lesson(l); return; }
    if (b.matches('[data-les]')) { const l = LES.find(x => x.id === ds.les); if (A.lessonState(l) === 'lock') return A.toast('Esta lección se abre al completar las anteriores.'); A.hush(); window.Player.lesson(l); return; }
    if (ds.goal) { S().profile.goal = +ds.goal; A.save(); viewProfile('cuenta'); return; }
    if (ds.voice !== undefined) { A.Voice.toggle(); return; }
    if (ds.ask) { ask(ds.ask); return; }
    if (ds.aip) { aiSel = ds.aip; aiMsg = ''; refreshAI(); return; }
    if (ds.cal) { calOff += +ds.cal; return viewProgress(); }
    if (ds.vozp) { vozSel = ds.vozp; vozMsg = ''; refreshVoz(); return; }
    if (ds.copy) { try { await navigator.clipboard.writeText(ds.copy); A.toast('Copiado'); } catch (err) { A.toast('Selecciona el texto y cópialo.'); } return; }
    switch (ds.act) {
      case 'sp-connect': case 'm-paste': return musicAction(ds.act, b);
      case 'ai-connect': { const k = ($('#ai-key').value || '').trim(); if (k.length < 10) { aiMsg = '<span class="badline">Pega tu clave completa.</span>'; return refreshAI(); } const sel = aiSel || (MyAI.get() && MyAI.get().provider) || 'gemini'; b.disabled = true; b.textContent = 'Conectando…'; aiMsg = '';
        try { const c = await MyAI.connect(sel, k); aiMsg = c.warn === 'busy' ? '<span class="small mut">Quedó conectada. Ahora mismo sus servidores están saturados; volverá a responder en unos minutos.</span>' : ''; A.toast('¡Listo! Tu IA quedó conectada.'); if (c.warn !== 'busy') A.refreshRecs(true); }
        catch (err) { aiMsg = '<span class="badline">No pude conectar. ' + esc(MyAI.explain(err)) + (err.status === 0 ? ' Si persiste, prueba Gemini u OpenRouter.' : '') + '</span>'; }
        finally { b.disabled = false; b.textContent = 'Conectar'; }
        return refreshAI(); }
      case 'voz-connect': { const k = ($('#voz-key').value || '').trim(); if (k.length < 10) { vozMsg = '<span class="badline">Pega tu clave completa.</span>'; return refreshVoz(); } b.disabled = true; b.textContent = 'Probando la voz…'; try { await Voz.connect(vozSel, k); A.save(); vozMsg = ''; viewProfile('tutor'); A.speak('¡Hola! Esta es mi nueva voz.'); } catch (err) { vozMsg = '<span class="badline">No pude activar la voz' + (err.status === 429 ? ': tu plan llegó al límite de hoy.' : err.status === 400 || err.status === 401 || err.status === 403 ? ': revisa la clave.' : '.') + '</span>'; refreshVoz(); } return; }
      case 'ask-open': return askApp(b.dataset.t, b.dataset.a);
      case 'sync-now': { b.disabled = true; b.textContent = 'Sincronizando…'; const st = await A.syncNow(); A.toast(st && st.ok ? '¡Listo! Todo quedó igual en tus dispositivos.' : 'No pude conectar con la nube. Revisa el internet.', 3500); return render(); }
      case 'link-open': return linkSheet();
      case 'link-google': { b.disabled = true; let r; try { r = await A.FB.google(); } catch (err) { b.disabled = false; return linkSheet('Google no se pudo abrir aquí (' + esc(err.code || err.message || '') + '). Prueba con tu correo.'); } return afterLink(r); }
      case 'link-email': { const m = ($('#lk-m').value || '').trim(), pw = $('#lk-p').value || ''; if (!m || pw.length < 6) return A.toast('Escribe tu correo y una contraseña de al menos 6 caracteres.'); b.disabled = true; let r; try { r = await A.FB.email(m, pw); } catch (err) { b.disabled = false; return linkSheet('No pude entrar: revisa el correo y la contraseña.'); } return afterLink(r); }
      case 'sc-play': { const c = songCard.cur; miniStop(); closeSheet(); return A.playAny(c.t, c.a, true); }
      case 'sc-prep': { const c = songCard.cur; miniStop(); closeSheet(); return A.playAny(c.t, c.a); }
      case 'sc-app': { const c = songCard.cur; miniStop(); closeSheet(); return askApp(c.t, c.a, A.findSong(c.t, c.a)); }
      case 'sc-find': { const c = songCard.cur; closeSheet(); return noAI(c.t, c.a); }
      case 'ask-copy': { try { await navigator.clipboard.writeText(askApp.cur.pr); A.toast('Petición copiada. Pégala en tu app de IA.'); } catch (err) { A.toast('No pude copiar; usa el botón “Abrir en Claude”.'); } return; }
      case 'ask-go': { const j = A.parseJSONLoose($('#ask-x').value), c = askApp.cur || {}; const s2 = A.songFromJSON(j, c.t, c.a);
        if (!s2) return A.toast('No encontré una canción en lo que pegaste. Copia todo el bloque de código que respondió la IA.', 5000);
        if (s2.mismatch) return A.toast(`Eso es “${s2.got}”, no “${c.t}”. Pídele a la IA la canción exacta.`, 5000);
        (S().mySongs || []).filter(x => x.t.toLowerCase() === s2.t.toLowerCase() && x.full).forEach(x => { S().deleted = Object.assign({}, S().deleted, { [x.id]: Date.now() }); }); S().mySongs = (S().mySongs || []).filter(x => !(x.t.toLowerCase() === s2.t.toLowerCase() && x.full)).concat(s2); A.save(); closeSheet(); A.toast('¡Lista! “' + s2.t + '” quedó en Mis canciones.'); window.Player.song(s2); return; }
      case 'voz-open': return openVoz();
      case 'voz-off': Voz.set(null); A.fixTutor(); A.save(); A.toast('Clave de voz quitada.'); return viewProfile('tutor');
      case 'ai-off': MyAI.set(null); aiSel = null; A.toast('IA desconectada de este dispositivo.'); return refreshAI();
      case 'ai-test': { b.disabled = true; const t0 = b.textContent; b.textContent = 'Probando…'; try { const r = await MyAI.ask('Saluda en una frase corta a un estudiante de guitarra.', false, null, 20000); A.toast(r ? '✓ ' + r.slice(0, 120) : 'No respondió.', 4500); } catch (err) { A.toast(MyAI.explain(err), 5000); } finally { b.disabled = false; b.textContent = t0; refreshAI(); } return; }
      case 'sp-setup': return spotifySetup();
      case 'sp-save': { const id = ($('#sp-id').value || '').trim(); if (!/^[a-f0-9]{32}$/i.test(id)) return A.toast('Ese no parece un Client ID (son 32 letras y números).'); A.spSetId(id); closeSheet(); return A.spotifyLogin(); }
      case 'more-songs': S().taste.artSongs = []; return loadArtistSongs();
      case 'go-search': { const q = ($('#sq') && $('#sq').value.trim()) || searchQ.trim(); if (!q) return A.toast('Escribe una canción o un artista.'); const p = q.split(/\s+[-–—]\s+/); return songCard(p[0], p[1] || ''); }
      case 'paste-open': return noAI('', '');
      case 'paste-save': { const sec = A.parseSheet($('#ps-x').value); if (!sec.length) return A.toast('No encontré acordes. Pega las líneas que tienen los acordes (G, Am, D…).'); const s = { id: 'u' + Date.now(), mine: true, t: $('#ps-t').value.trim() || 'Mi canción', a: $('#ps-a').value.trim(), g: ['Mis canciones'], lvl: 2, bpm: 80, bpb: 4, strum: 'D.DU.UDU', key: '', sec }; S().mySongs.push(s); A.save(); closeSheet(); window.Player.song(s); return; }
      case 'sheet-x': return closeSheet();
      case 'chat-x': { const p = $('#fabp'); if (p) p.classList.remove('on'); return; }
      case 'ask-voice': { A.Voice.handler = t => { $('#ask').value = t; }; A.Voice.toggle(); return; }
      case 'recal': if (await A.ensureMic()) { A.toast('Silencio por 2 segundos…'); S().settings.gate = await M.Ear.calibrate(2000); A.save(); A.toast('¡Listo! Micrófono calibrado.'); } return;
      case 'redo': { const p = S().profile; Object.assign(OB.d, { name: p.name, user: p.user || '', gender: p.gender || '', orient: p.orient || '', hand: p.hand || 'diestro', exp: p.exp || '', aim: p.aim || [], goal: A.goalMin() }); OB.step = 2; p.name = ''; render(); return; }
      case 'logout': await A.FB.out(); A.toast('Sesión cerrada.'); return;
      case 'reset': if (b.dataset.sure) { localStorage.removeItem(A.KEY); A.S = A.fresh(); A.save(); OB.step = 0; render(); } else { b.dataset.sure = 1; b.textContent = '¿Seguro? Toca otra vez para borrar todo'; } return;
    }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-les]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } if (e.key === 'Enter' && e.target.id === 'sq') { e.preventDefault(); $('[data-act=go-search]').click(); } if (e.key === 'Escape') { closeSheet(); const p = $('#fabp'); if (p) p.classList.remove('on'); } });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'set-rate') { S().settings.rate = +t.value; A.save(); }
    if (t.id === 'ai-model') { const c = MyAI.get(); c.model = t.value; MyAI.set(c); A.toast('Modelo cambiado.'); }
    if (t.id === 'set-sens') { S().settings.sens = +t.value; M.Ear.sens = +t.value; A.save(); }
    if (t.id === 't-q') { tasteQ = t.value; refresh(); }
    if (t.id === 'ob-name') { const nb = $('[data-ob=next]'); if (nb) nb.disabled = !t.value.trim(); }
    if (t.id === 'sq') { searchQ = t.value; paintSugg(); clearTimeout(rtimer); if (A.IN_CLAUDE && A.caps.spotify === 'connected' && searchQ.trim().length > 2) rtimer = setTimeout(async () => { remote = await TS.Spotify.search(searchQ.trim()); paintSugg(); }, 450); }
  });
  document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.tvoice !== undefined) { const st = S().settings; st.tvoice = Object.assign({}, st.tvoice, { [e.target.dataset.tvoice]: e.target.value }); A.save(); A.resetVoices(); A.speak(U.TUTORS[e.target.dataset.tvoice].hi + '. Así suena mi voz.', e.target.dataset.tvoice); } if (e.target.id === 'set-auto') { S().settings.autoNext = e.target.checked; A.save(); } if (e.target.id === 'set-accent') { S().settings.accent = e.target.checked; A.save(); refreshVoz(); } if (e.target.id === 'set-voice') { S().settings.voice = e.target.checked; if (!e.target.checked) A.hush(); A.save(); } if (e.target.id === 'm-file' && e.target.files.length) musicFiles([...e.target.files]); });
  document.addEventListener('submit', e => { if (e.target.id === 'askf') { e.preventDefault(); const q = $('#ask').value.trim(); if (q) { $('#ask').value = ''; ask(q); } } });

  window.Views = { miniHTML, miniWire, miniStop, askApp, render, noAI, fab, spotifySetup, _ob: (n) => { OB.step = n; onboarding(); } };
}
