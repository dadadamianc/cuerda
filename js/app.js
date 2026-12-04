/* Cuerda · núcleo: estado, cuentas, voz, progreso, IA y tu música */
'use strict';
{
  const C = window.Course, M = window.Music, U = window.UI, TH = window.Themes, TS = window.Taste, esc = U.esc;
  const CONFIG = window.CUERDA_CONFIG || {};
  const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const caps = {};
  const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const KEY = 'cuerda.v1';
  const DEV = (() => { try { let d = localStorage.getItem('cuerda.dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('cuerda.dev', d); } return d; } catch (e) { return 'd0'; } })();
  const fresh = () => ({ v: 2, profile: null, prog: { done: {}, start: 0, xp: 0, days: {}, secs: {}, best: {}, changes: {}, ear: { ok: 0, n: 0 } },
    settings: { voice: true, rate: 1, tutor: 'lia', skin: 'cuerda', sens: 1, tuning: 'Estándar (Mi La Re Sol Si Mi)' },
    taste: { genres: [], artists: [], wish: [], hist: { top: [], recent: [], artists: [] }, sources: [], recs: null, artSongs: [] }, mySongs: [], updatedAt: 0 });
  let S = fresh();
  const norm = d => { const f = fresh(); const s = Object.assign(f, d); s.taste = Object.assign(fresh().taste, d.taste || {}); s.settings = Object.assign(f.settings, d.settings || {}); if (!TH.T[s.settings.skin]) s.settings.skin = 'cuerda'; if (!U.TUTORS[s.settings.tutor]) s.settings.tutor = 'lia'; return s; };
  try { const raw = localStorage.getItem(KEY); if (raw) S = norm(JSON.parse(raw)); } catch (e) { }

  /* ---------- Guardado y sincronización entre dispositivos ---------- */
  // Une dos copias de la cuenta sin perder nada: canciones, progreso, minutos y puntos de todos tus dispositivos.
  // La nube (Firestore) no acepta listas dentro de listas (las secciones de las canciones lo son),
  // así que guardamos todo el estado como un solo texto. Leemos ambos formatos.
  const nested = v => Array.isArray(v) ? v.some(x => Array.isArray(x) || nested(x)) : !!(v && typeof v === 'object') && Object.values(v).some(nested);
  // (perfil y ajustes también sueltos, para que una versión vieja que aún esté abierta no los pierda)
  const pack = st => { const o = { fmt: 2, data: JSON.stringify(st), updatedAt: st.updatedAt || Date.now(), by: DEV }; ['profile', 'settings'].forEach(k => { if (st[k] && !nested(st[k])) o[k] = JSON.parse(JSON.stringify(st[k])); }); return o; };
  const unpack = d => { if (!d) return null; if (d.fmt === 2 && typeof d.data === 'string') { try { return JSON.parse(d.data); } catch (e) { return null; } } return d; };
  function mergeState(a, b) {
    if (!b) return a; if (!a) return b;
    const has = x => !!(x && x.profile && x.profile.name), newer = (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
    const out = JSON.parse(JSON.stringify(newer));
    if (!has(out)) out.profile = has(a) ? a.profile : b.profile;
    const P = out.prog = out.prog || {}, pa = a.prog || {}, pb = b.prog || {};
    const maxMap = (x, y) => { const o = Object.assign({}, x || {}); Object.entries(y || {}).forEach(([k, v]) => { if (typeof v === 'number') o[k] = Math.max(o[k] || 0, v); else if (!(k in o)) o[k] = v; }); return o; };
    P.done = Object.assign({}, pb.done || {}, pa.done || {});
    P.start = Math.max(pa.start || 0, pb.start || 0);
    P.best = maxMap(pa.best, pb.best); P.changes = maxMap(pa.changes, pb.changes);
    P.ledger = Object.assign({}, pa.ledger || {}); Object.entries(pb.ledger || {}).forEach(([k, v]) => { if (!P.ledger[k] || (v.xp || 0) > (P.ledger[k].xp || 0)) P.ledger[k] = v; });
    P.lxp = Object.assign({}, pa.lxp || {}); Object.entries(pb.lxp || {}).forEach(([k, v]) => { if (!P.lxp[k] || (v.xp || 0) > (P.lxp[k].xp || 0)) P.lxp[k] = v; });
    P.days = {}; [pa.days || {}, pb.days || {}].forEach(D => Object.entries(D).forEach(([k, v]) => { const c = P.days[k] || { xp: 0, les: 0 }; P.days[k] = { xp: Math.max(c.xp || 0, v.xp || 0), les: Math.max(c.les || 0, v.les || 0) }; }));
    // Minutos: cada dispositivo lleva su cuenta y se suman
    P.dsecs = {}; [pa.dsecs || {}, pb.dsecs || {}].forEach(D => Object.entries(D).forEach(([dev, days]) => { P.dsecs[dev] = maxMap(P.dsecs[dev], days); }));
    P.ear = maxMap(pa.ear, pb.ear); P.xpv2 = pa.xpv2 || pb.xpv2;
    // Canciones: todas las de ambos lados, menos las que quitaste
    const del = Object.assign({}, a.deleted || {}, b.deleted || {}); out.deleted = del;
    const songs = {}; [...(a.mySongs || []), ...(b.mySongs || [])].forEach(x => { if (x && x.id && !del[x.id]) { const o = songs[x.id]; if (!o || (x.sec || []).some(z => z[4]) && !(o.sec || []).some(z => z[4])) songs[x.id] = x; } });
    const seen = {}; out.mySongs = Object.values(songs).filter(x => { const k = low(x.t || '') + '|' + low(x.a || ''); if (k === '|') return true; if (seen[k]) return false; return seen[k] = true; });
    // Gustos: listas unidas; recomendaciones, las más nuevas
    const ta = a.taste || {}, tb = b.taste || {}, T = out.taste = out.taste || {};
    ['sources', 'artSongs'].forEach(k => { T[k] = [...new Set([...(ta[k] || []), ...(tb[k] || [])].map(x => typeof x === 'string' ? x : JSON.stringify(x)))].map(x => { try { return x[0] === '{' ? JSON.parse(x) : x; } catch (e) { return x; } }); });
    const ra = ta.recs, rb = tb.recs; T.recs = !ra ? rb : !rb ? ra : (ra.at || 0) > (rb.at || 0) ? ra : rb;
    out.devices = Object.assign({}, b.devices || {}, a.devices || {}); Object.entries(b.devices || {}).forEach(([k, v]) => { if (!out.devices[k] || (v.at || 0) > (out.devices[k].at || 0)) out.devices[k] = v; });
    const sa = a.spotify, sb = b.spotify; out.spotify = !sa ? sb : !sb ? sa : (sa.at || 0) >= (sb.at || 0) ? sa : sb;
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    return out;
  }
  // Lista de dispositivos enlazados (para que veas dónde está tu cuenta)
  function devName() { const u = navigator.userAgent; return /iPad|Macintosh.*Mobile|Macintosh(?=.*Safari)(?!.*Chrome)/.test(u) && navigator.maxTouchPoints > 1 ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Celular Android' : 'Tableta Android') : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Computador Windows' : 'Navegador'; }
  function touchDevice() { S.devices = S.devices || {}; const d = S.devices[DEV] || {}; if (!d.at || Date.now() - d.at > 6 * 3600e3) { S.devices[DEV] = { name: devName(), at: Date.now() }; return true; } return false; }
  function recomputeSecs() {
    const P = S.prog; P.dsecs = P.dsecs || {};
    if (!P.secsv2) { if (Object.keys(P.secs || {}).length) P.dsecs.legacy = Object.assign({}, P.dsecs.legacy || {}, P.secs); P.secsv2 = 1; }
    const tot = {}; Object.values(P.dsecs).forEach(days => Object.entries(days || {}).forEach(([d, v]) => tot[d] = (tot[d] || 0) + v)); P.secs = tot;
  }
  const Store = {
    remote: null, st: null, writing: false, pending: false, timer: null, lastWrite: 0,
    saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } },
    save() { S.updatedAt = Date.now(); Store.saveLocal(); clearTimeout(Store.timer); Store.timer = setTimeout(Store.flush, 1200); },
    async flush() {
      if (!Store.remote) return; if (Store.writing) { Store.pending = true; return; }
      Store.writing = true;
      try {
        // Antes de escribir, unimos con lo que haya en la nube (por si otro dispositivo guardó algo)
        if (Store.remote.get) { const d = await Store.remote.get(); if (d) Store.absorb(d, true); }
        Store.lastWrite = S.updatedAt; await Store.remote.set(pack(S));
        Store.st = { ok: true, at: Date.now() };
      } catch (e) { console.warn('nube', e); Store.st = { ok: false, at: Date.now(), err: String(e && (e.code || e.message) || e).slice(0, 120) }; clearTimeout(Store.retry); Store.retry = setTimeout(Store.flush, 20000); }
      Store.writing = false; if (Store.pending) { Store.pending = false; Store.flush(); }
    },
    // Une lo que llegó de la nube con lo de este dispositivo
    absorb(d, quiet) {
      d = unpack(d); if (!d) return false; const sig = () => JSON.stringify([S.mySongs.map(x => x.id), S.prog.done, S.prog.ledger, S.settings.skin, S.settings.tutor, S.profile && S.profile.name, S.taste && S.taste.recs && S.taste.recs.at]), before = sig();
      const has = x => !!(x && x.profile && x.profile.name);
      S = norm(has(S) ? mergeState(S, d) : d); try { recomputeSecs(); migrateXP(); recomputeXP(); } catch (e) { }
      Store.saveLocal();
      const changed = before !== sig();
      if (changed && !quiet) softRender();
      return changed;
    },
    adopt(d) { const had = !!(S.profile && S.profile.name); const ch = Store.absorb(d, true); return ch || (!had && !!(S.profile && S.profile.name)); }
  };
  // Al volver a la app (iPhone/iPad la duermen), traemos lo último de la cuenta
  document.addEventListener('visibilitychange', async () => { if (document.visibilityState !== 'visible' || !FB.user || !FB.db) return; try { const sn = await FB.db.collection('cuerda_users').doc(FB.user.uid).get({ source: 'server' }); if (sn.exists) Store.absorb(sn.data()); if (Store.st && !Store.st.ok) Store.flush(); } catch (e) { } });
  // Vuelve a pintar sin interrumpir: nunca en medio de una lección, canción o mientras escribes
  let softT = null;
  function softRender() { clearTimeout(softT); softT = setTimeout(() => { const a = document.activeElement; if ((window.Player && Player.active) || document.querySelector('.sheet,.prep,.game') || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return softRender(); if (TH && S.settings && document.documentElement.dataset.skin !== S.settings.skin) TH.apply(S.settings.skin); document.body.classList.add('soft'); render(); setTimeout(() => document.body.classList.remove('soft'), 400); }, 600); }
  async function initClaude() {
    if (!IN_CLAUDE) return;
    const [db, user, tts, dict, sample] = await Promise.all(['db', 'user', 'tts', 'dictation', 'sample'].map(n => window.claude.use(n).catch(() => null)));
    caps.tts = tts; caps.dict = dict; caps.sample = sample;
    if (caps.tts) caps.tts.onState(({ state }) => talking(state === 'speaking'));
    if (db && user) {
      try {
        const id = await user.id();
        if (id) {
          const ref = db.doc('data/users/' + id + '/state'); Store.remote = { set: d => ref.set(d), get: async () => { const sn = await ref.get(); return sn && sn.exists ? sn.data() : null; } }; caps.cloud = 'tu cuenta de Claude';
          const snap = await Promise.race([ref.get(), new Promise(r => setTimeout(() => r(null), 10000))]);
          if (snap && snap.exists) Store.adopt(snap.data()); else if (S.profile) Store.flush();
        }
      } catch (e) { console.warn(e); }
    }
    caps.spotify = await TS.Spotify.status();
    render();
  }
  const FB = {
    async init() {
      if (IN_CLAUDE || !CONFIG.firebase || !CONFIG.firebase.apiKey) return;
      const v = '10.12.2', load = n => new Promise((res, rej) => { const s = document.createElement('script'); s.src = `https://www.gstatic.com/firebasejs/${v}/${n}.js`; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
      try { for (const n of ['firebase-app-compat', 'firebase-auth-compat', 'firebase-firestore-compat']) await load(n); } catch (e) { return; }
      firebase.initializeApp(CONFIG.firebase); FB.auth = firebase.auth(); FB.db = firebase.firestore(); FB.ready = true;
      FB.auth.getRedirectResult().catch(() => { });
      let done; FB.loaded = new Promise(r => done = r);
      FB.auth.onAuthStateChanged(async u => {
        FB.user = u; if (!u) { Store.remote = null; done(); return; }
        const ref = FB.db.collection('cuerda_users').doc(u.uid); Store.remote = { set: d => ref.set(d), get: async () => { try { const sn = await ref.get({ source: 'server' }); return sn.exists ? sn.data() : null; } catch (e) { return null; } } }; caps.cloud = u.email || 'Google';
        try { const snap = await ref.get(); if (snap.exists) Store.adopt(snap.data()); if (S.profile && S.profile.name) { touchDevice(); S.updatedAt = Date.now(); Store.saveLocal(); Store.flush(); } } catch (e) { }
        // En vivo: lo que hagas en otro dispositivo aparece aquí solo
        if (FB.unsub) FB.unsub();
        FB.unsub = ref.onSnapshot(sn => { if (!sn.exists || sn.metadata.hasPendingWrites) return; const d = sn.data(); if (d && d.updatedAt && d.updatedAt !== Store.lastWrite) Store.absorb(d); }, () => { });
        done(); FB.loaded = Promise.resolve();
        render();
      });
    },
    // Espera a que se cargue la cuenta: si ya existía, la persona entra directo sin repetir la bienvenida.
    async synced(u) { const uid = u && u.user && u.user.uid; for (let i = 0; i < 40 && FB.user && uid && FB.user.uid !== uid; i++) await new Promise(r => setTimeout(r, 100)); try { await Promise.race([FB.loaded, new Promise(r => setTimeout(r, 8000))]); } catch (e) { } const ref = FB.user && FB.db.collection('cuerda_users').doc(FB.user.uid); if (ref) { try { const snap = await ref.get(); if (snap.exists) Store.adopt(snap.data()); } catch (e) { } } return !!(S.profile && S.profile.name); },
    async google() {
      const pr = new firebase.auth.GoogleAuthProvider(); pr.setCustomParameters({ prompt: 'select_account' });
      try { return await FB.auth.signInWithPopup(pr); }
      catch (e) { if (/popup-blocked|operation-not-supported|web-storage|popup-closed-by-user/.test(e.code || '') && e.code !== 'auth/popup-closed-by-user') { await FB.auth.signInWithRedirect(pr); return null; } throw e; }
    },
    async email(m, p) { try { return await FB.auth.signInWithEmailAndPassword(m, p); } catch (e) { return FB.auth.createUserWithEmailAndPassword(m, p); } },
    out() { return FB.auth && FB.auth.signOut(); }
  };
  async function ai(prompt, json, tier = 'default', ms, o) {
    if (caps.sample) { try { return json ? await caps.sample.json(prompt, { modelTier: tier }) : (await caps.sample(prompt, { modelTier: tier })).text; } catch (e) { if (e && e.code === 'not_granted') caps.sample = null; return null; } }
    if (window.MyAI && MyAI.ready()) { try { return await MyAI.ask(prompt, json, null, ms, o || {}); } catch (e) { console.warn(e); toast(MyAI.explain(e), 5000); return null; } }
    if (CONFIG.aiEndpoint) { try { const r = await fetch(CONFIG.aiEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, json }) }).then(r => r.json()); return json ? (typeof r.text === 'string' ? JSON.parse(r.text.replace(/^```json|```$/g, '')) : r.json) : r.text; } catch (e) { return null; } }
    return null;
  }
  const hasAI = () => !!(caps.sample || CONFIG.aiEndpoint || (window.MyAI && MyAI.ready()));
  const arr = j => Array.isArray(j) ? j : (j && typeof j === 'object' ? Object.values(j).find(Array.isArray) || null : null);

  /* ---------- Voz ---------- */
  // Lía y Valentina usan las voces del dispositivo; los demás tutores necesitan voces creadas con IA
  const aiVoice = () => !IN_CLAUDE && window.Voz && Voz.ready();
  const tutorOk = k => !!U.TUTORS[k] && (!U.TUTORS[k].ai || aiVoice() || IN_CLAUDE);
  function fixTutor() { if (!tutorOk(S.settings.tutor)) S.settings.tutor = 'lia'; }
  const tutor = () => U.TUTORS[S.settings.tutor] || U.TUTORS.lia;
  function talking(on) { $$('.tutor').forEach(t => t.classList.toggle('talk', on)); }
  const plain = h => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  // Cada tutor recibe una voz distinta del sistema, del género correcto y lo más cerca posible de su país.
  const FEM = /(paulina|monica|mónica|helena|sabina|lucia|lucía|elvira|dalia|salome|salomé|camila|valentina|francisca|catalina|female|mujer|laura|marisol|elena|ximena|paloma|soledad|isabela|angelica|angélica|marisa|flo\b|sandy|shelley|renata|beatriz|carmen|larissa|maria|maría|ana\b|sofia|sofía|paola|lupe|andrea|estrella|belkys|karla|valeria|abril|vera|ximena|google español)/i;
  const MAS = /(jorge|diego|pablo|alvaro|álvaro|juan|carlos|raul|raúl|gonzalo|tomas|tomás|lorenzo|male|hombre|andrés|andres|alex\b|eddy|reed|rocko|enrique|federico|mateo|gerardo|cecilio|emilio|arnau|dario|darío|elias|elías|jose|josé|luciano|nicolas|nicolás|alonso|sebastian|sebastián|santiago|lucas|mario|miguel|antonio|ricardo|rodrigo)/i;
  const ODD = /(grandma|grandpa|abuel|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph)/i;
  const latamRx = /es[-_](mx|co|ar|cl|pe|us|419|ve|uy|ec|bo|py|cr|do|pr|gt|hn|ni|pa|sv|cu)/i;
  function voiceSex(v) { const n = v.name; if (MAS.test(n)) return 'm'; if (FEM.test(n)) return 'f'; return '?'; }
  const ELOQ = /^(eddy|flo|reed|rocko|sandy|shelley)\b/i;
  let vmap = null, vkey = '';
  function pickVoice(t = tutor()) {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang) && !ODD.test(v.name));
    if (!vs.length) return null;
    const tv = S.settings.tvoice || {}, key = vs.map(v => v.name).join('|') + JSON.stringify(tv);
    if (key !== vkey) { vkey = key; vmap = {}; const used = new Set();
      for (const k in tv) { const f = tv[k] && vs.find(v => v.name === tv[k]); if (f) { vmap[k] = f; used.add(f.name); } }
      const L = v => v.lang.toLowerCase().replace('_', '-');
      // Reparto: cada tutor toma la mejor voz libre de su género (primero su país, luego Latinoamérica, y las más naturales)
      for (const [k, tt] of Object.entries(U.TUTORS)) { if (vmap[k]) continue;
        const score = v => (L(v) === tt.lang.toLowerCase() ? 4 : 0) + (latamRx.test(v.lang) ? 2 : 0) + (/natural|neural|premium|enhanced|mejorad/i.test(v.name) ? 3 : 0) - (ELOQ.test(v.name) ? 2.5 : 0) + (v.localService ? 0.3 : 0);
        const sexOk = v => tt.g === 'n' ? voiceSex(v) !== '?' : voiceSex(v) === tt.g;
        const cands = vs.filter(sexOk).sort((a, b) => score(b) - score(a));
        const any = vs.slice().sort((a, b) => score(b) - score(a));
        vmap[k] = cands.find(v => !used.has(v.name)) || cands[0] || any.find(v => !used.has(v.name)) || any[0];
        if (vmap[k]) used.add(vmap[k].name);
      }
    }
    const id = Object.keys(U.TUTORS).find(k => U.TUTORS[k] === t) || 'lia';
    return vmap[id] || null;
  }
  // Si el sistema no tiene una voz del género del tutor, se ajusta el tono para que se note la diferencia.
  function voicePitch(t, v) {
    const sx = v ? voiceSex(v) : '?';
    if (t.g === 'm' && sx !== 'm') return Math.max(0.45, t.pitch * 0.62);
    if (t.g === 'f' && sx === 'm') return Math.min(2, t.pitch + 0.35);
    return t.pitch;
  }
  if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { }; }
  // Habla con la voz del tutor. Devuelve una promesa que se cumple al terminar.
  // onProgress(0..1) permite resaltar el texto mientras se escucha.
  let speakId = 0, lastSaid = null;
  const repeat = () => lastSaid && speak(...lastSaid);
  function speak(html, tid, onProgress) {
    const text = plain(html), id = ++speakId;
    if (!text || !S.settings.voice) return Promise.resolve(false);
    const tk = U.TUTORS[tid] ? tid : S.settings.tutor, t = U.TUTORS[tk] || tutor(); lastSaid = [html, tid, onProgress];
    const done = () => { if (id === speakId) talking(false); return true; };
    const device = () => new Promise(res => {
      if (caps.tts) { talking(true); caps.tts.speak(text.slice(0, 1900), { language: t.lang, voice: t.voice, rate: S.settings.rate * t.rate }).then(() => res(done()), e => { if (e && e.code === 'not_granted') caps.tts = null; res(done()); }); return; }
      if (!window.speechSynthesis) return res(false);
      // Frases cortas, una tras otra: así iPhone, iPad y Chrome no cortan ni traban textos largos
      const parts = (text.match(/[^.!?¡¿…]+[.!?…]*|[¡¿][^.!?]+[.!?]*/g) || [text]).map(x => x.trim()).filter(Boolean).reduce((a, x) => { const l = a[a.length - 1]; if (l && (l + ' ' + x).length < 160) a[a.length - 1] = l + ' ' + x; else a.push(x); return a; }, []);
      const total = parts.reduce((a, x) => a + x.length + 1, 0); let doneChars = 0, k = 0, finished = false, keep = null;
      const v = pickVoice(t), rate = S.settings.rate * t.rate;
      const end = () => { if (finished) return; finished = true; clearInterval(keep); onProgress && onProgress(1); res(done()); };
      const next = () => {
        if (id !== speakId) return end();
        if (k >= parts.length) return end();
        const part = parts[k], u = new SpeechSynthesisUtterance(part);
        if (v) u.voice = v; u.lang = v ? v.lang : t.lang; u.rate = rate; u.pitch = voicePitch(t, v); u.volume = S.settings.vol ?? 1;
        let t0 = 0, est = null, fired = false;
        const fin = () => { if (fired) return; fired = true; clearInterval(est); clearTimeout(guard); doneChars += part.length + 1; k++; setTimeout(next, 40); };
        u.onstart = () => { talking(true); t0 = performance.now(); if (onProgress) est = setInterval(() => onProgress(Math.min(0.99, (doneChars + Math.min(part.length, (performance.now() - t0) / 1000 * 14 * rate)) / total)), 120); };
        u.onboundary = e => { if (onProgress && e.charIndex != null) { clearInterval(est); est = null; onProgress(Math.min(0.99, (doneChars + e.charIndex) / total)); } };
        u.onend = fin; u.onerror = fin;
        // Si el sistema nunca avisa que terminó (pasa en iPhone), seguimos por tiempo
        const guard = setTimeout(fin, part.length / (9 * rate) * 1000 + 3500);
        try { speechSynthesis.resume(); } catch (e) { }
        speechSynthesis.speak(u);
      };
      try { speechSynthesis.cancel(); } catch (e) { }
      // Chrome detiene la voz si dura mucho: la mantenemos despierta
      keep = setInterval(() => { if (speechSynthesis.speaking && !speechSynthesis.paused && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) { speechSynthesis.pause(); speechSynthesis.resume(); } }, 9000);
      setTimeout(next, 120);
    });
    if (!IN_CLAUDE && window.Voz && Voz.ready() && (S.settings.accent === true || t.ai)) {
      return Voz.speak(text, tk, () => talking(true), onProgress).then(() => done(), () => id === speakId ? device() : false);
    }
    return device();
  }
  function hush() { speakId++; try { if (window.Voz) Voz.stop(); if (caps.tts) caps.tts.stop(); if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } talking(false); }
  const coach = (html, mood = 'happy', big) => `<div class="coach">${U.tutorSVG(S.settings.tutor, mood, big ? 'tutor big' : 'tutor')}<div class="bubble" aria-live="polite">${html}</div></div>`;
  function say(html, mood) {
    const b = $('.player .coach .bubble') || $('.coach .bubble'); if (b) b.innerHTML = html;
    if (mood) { const t = b && b.parentElement.querySelector('.tutor'); if (t) t.outerHTML = U.tutorSVG(S.settings.tutor, mood); }
    speak(html);
  }
  const cheerWord = () => pick(tutor().ok);

  /* ---------- Comandos de voz ---------- */
  const Voice = {
    on: false, rec: null, handler: null,
    supported() { return !!(caps.dict || window.SpeechRecognition || window.webkitSpeechRecognition); },
    toggle() { Voice.on ? Voice.stop() : Voice.start(); },
    start() {
      const onText = txt => { if (Voice.handler) Voice.handler(txt.toLowerCase()); toast('🎙 “' + txt + '”'); };
      if (caps.dict) { caps.dict.onFinal(({ text }) => onText(text)); caps.dict.onState(({ state }) => { Voice.on = state === 'listening'; paintVoice(); }); caps.dict.start().catch(() => { Voice.on = false; paintVoice(); }); Voice.on = true; paintVoice(); return; }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return toast('Tu navegador no reconoce voz. Prueba en Chrome.');
      Voice.rec = new SR(); Voice.rec.lang = tutor().lang; Voice.rec.continuous = true;
      Voice.rec.onresult = e => onText(e.results[e.results.length - 1][0].transcript.trim());
      Voice.rec.onend = () => { if (Voice.on) try { Voice.rec.start(); } catch (e) { } };
      try { Voice.rec.start(); Voice.on = true; } catch (e) { } paintVoice();
    },
    stop() { Voice.on = false; try { caps.dict ? caps.dict.stop() : Voice.rec && Voice.rec.stop(); } catch (e) { } paintVoice(); }
  };
  function paintVoice() { $$('[data-voice]').forEach(b => { b.classList.toggle('on', Voice.on); b.setAttribute('aria-pressed', Voice.on); }); }

  /* ---------- Progreso ---------- */
  const LES = C.LESSONS;
  const curIndex = () => { for (let i = S.prog.start || 0; i < LES.length; i++) if (!S.prog.done[LES[i].id]) return i; return LES.length; };
  const lessonState = l => { const i = LES.indexOf(l), c = curIndex(); return S.prog.done[l.id] ? 'done' : i === c ? 'cur' : i < (S.prog.start || 0) ? 'skip' : i < c ? 'done' : 'lock'; };
  const dayRec = (d = today()) => (S.prog.days[d] = S.prog.days[d] || { les: 0, xp: 0 });
  const goalMin = () => (S.profile && S.profile.goal) || 15;
  const minsToday = () => Math.floor((S.prog.secs[today()] || 0) / 60);
  const dayMet = d => { const r = S.prog.days[d]; return !!r && (r.les > 0 || ((S.prog.secs[d] || 0) / 60) >= goalMin()); };
  function streak() { let n = 0; const d = new Date(); if (!dayMet(today(d))) d.setDate(d.getDate() - 1); while (dayMet(today(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  // Puntos sin acumular: cada lección, canción o práctica guarda solo su MEJOR resultado.
  // El total es la suma de esos mejores resultados, así repetir algo no infla los puntos.
  function recomputeXP() {
    const L = S.prog.ledger || {}; let tot = 0; const sk = {};
    Object.values(L).forEach(v => { tot += v.xp || 0; Object.entries(v.skill || {}).forEach(([k, n]) => sk[k] = (sk[k] || 0) + n); });
    S.prog.xp = Math.round(tot); S.prog.skill = sk;
  }
  // Guarda un resultado; solo cuenta si supera el mejor anterior. Devuelve {xp, prev, best}
  function award(key, xp, skill) {
    S.prog.ledger = S.prog.ledger || {}; const prev = S.prog.ledger[key] || { xp: 0, skill: {} };
    const sk = typeof skill === 'object' ? skill : skill ? { [skill]: xp } : {};
    if (xp > prev.xp) { dayRec().xp += xp - prev.xp; S.prog.ledger[key] = { xp, skill: sk, at: Date.now() }; recomputeXP(); Store.save(); }
    return { xp, prev: prev.xp, best: Math.max(xp, prev.xp) };
  }
  function dropXP(key) { if (S.prog.ledger && S.prog.ledger[key]) { delete S.prog.ledger[key]; recomputeXP(); Store.save(); } }
  // Paso único: convierte los puntos viejos (que se sumaban al repetir) a mejores resultados
  function migrateXP() {
    if (S.prog.xpv2) return; S.prog.ledger = S.prog.ledger || {};
    Object.keys(S.prog.done || {}).forEach(id => { const l = LES.find(x => x.id === id), v = (S.prog.lxp || {})[id]; S.prog.ledger['L:' + id] = v ? { xp: v.xp, skill: v.skill } : { xp: 50, skill: l && l.skill ? { [l.skill]: 50 } : {} }; });
    const all = ((window.Course && Course.SONGS) || []).concat(S.mySongs || []), sk = so => (String(so.t || '') + '|' + String(so.a || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    Object.entries(S.prog.best || {}).forEach(([id, pct]) => { const so = all.find(x => x.id === id); if (!so) return; const x = Math.round(10 + pct / 3); S.prog.ledger['S:' + sk(so)] = { xp: x, skill: { repertorio: x } }; });
    S.prog.xpv2 = 1; recomputeXP(); Store.save();
  }
  let sess = null;
  function beginSession(id) { sess = { id, xp: 0, skill: {} }; }
  function endSession() { sess = null; }
  function addXP(n, skill, key) {
    if (sess) { sess.xp += n; if (skill) sess.skill[skill] = (sess.skill[skill] || 0) + n; return; }
    award(key || 'P:' + (skill || 'general'), n, skill);
  }
  function completeLesson(l, heard) {
    const first = !S.prog.done[l.id], before = dayMet(today());
    const plays = l.steps.some(x => ['chord', 'notes', 'changes', 'strum', 'song', 'tune'].includes(x.k));
    const base = !plays || heard ? 50 : 10;
    const cur = { xp: base + (sess && sess.id === l.id ? sess.xp : 0), skill: Object.assign({}, sess && sess.id === l.id ? sess.skill : {}) };
    if (l.skill) cur.skill[l.skill] = (cur.skill[l.skill] || 0) + base;
    sess = null; S.prog.done[l.id] = { d: today(), t: Date.now() }; dayRec().les++;
    const r = award('L:' + l.id, cur.xp, cur.skill); Store.save();
    return { first, xp: cur.xp, prevXp: r.prev, best: r.best, plays, heard, newGoal: !before && dayMet(today()) };
  }

  let practicing = 0;
  setInterval(() => { if (practicing > 0 && document.visibilityState === 'visible') { const d = today(), P = S.prog; P.dsecs = P.dsecs || {}; const my = P.dsecs[DEV] = P.dsecs[DEV] || {}; my[d] = (my[d] || 0) + 5; P.secs[d] = (P.secs[d] || 0) + 5; if (my[d] % 60 === 0) Store.save(); } }, 5000);
  const track = on => { practicing = Math.max(0, practicing + (on ? 1 : -1)); if (!on) Store.save(); };
  function toast(t, ms = 2800) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti'; const cols = ['var(--pri)', 'var(--sec)', 'var(--acc)', '#ffd166', '#4fd18b'];
    box.innerHTML = Array.from({ length: 70 }, (_, i) => i % 5 === 0 ? `<b style="left:${Math.random() * 100}%;color:${cols[i % 5]};animation-delay:${Math.random() * 0.7}s">${pick(['♪', '♫', '♬'])}</b>` : `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * 0.7}s"></i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
  }
  async function ensureMic(quiet) {
    if (M.Ear.on) return true;
    const ok = await M.Ear.start();
    if (!ok) { if (!quiet) toast(IN_CLAUDE ? 'Dentro de Claude el navegador bloquea el micrófono. En tu versión publicada sí te escucho; por ahora usa “Lo logré”.' : 'No pude usar el micrófono. Revisa el permiso del navegador.', 5000); return false; }
    M.Ear.sens = S.settings.sens || 1;
    const mc = S.settings.mic;
    if (mc) { M.Ear.setGain(mc.gain); M.Ear.gate = mc.gate; M.Ear.floor = mc.floor; }
    else if (!quiet) { hush(); toast('Silencio un momento: estoy midiendo el ruido de tu cuarto…', 2000); const g = await M.Ear.calibrate(1800); S.settings.mic = { gain: 1, gate: g, floor: M.Ear.floor, at: Date.now(), quick: true }; Store.save(); }
    return true;
  }

  /* ---------- Tu música: importar, gustos y recomendaciones ---------- */
  async function aiExtract(txt) {
    let j = await ai(`Este texto se copió de una app de música (playlist, biblioteca o historial). Extrae las canciones. Devuelve SOLO JSON: [{"t":"título","a":"artista"}]. Ignora duraciones, álbumes, botones y textos de la interfaz. Máximo 80.\n\n${txt.slice(0, 7000)}`, true, 'quick');
    j = arr(j); return Array.isArray(j) ? j.filter(x => x && x.t).map(x => ({ t: TS.clean(x.t), a: TS.clean(x.a || ''), when: '', ms: 0 })) : null;
  }
  async function absorb(plays, source) {
    if (!plays || !plays.length) return toast('No encontré canciones ahí. Prueba con otro archivo o copia la lista otra vez.', 4000);
    const prev = (S.taste.hist.top || []).map(x => Object.assign({}, x, { when: x.last }));
    const sum = TS.summarize(prev.flatMap(x => Array.from({ length: Math.min(x.n || 1, 30) }, () => x)).concat(plays));
    S.taste.hist = sum;
    S.taste.artists = [...new Set(sum.artists.slice(0, 12).concat(S.taste.artists))].slice(0, 40);
    let gs = TS.guessGenres(sum.artists);
    if (hasAI()) { const j = await ai(`Clasifica a estos artistas en géneros. Usa SOLO nombres de esta lista: ${TS.GENRES.join(' | ')}. Devuelve SOLO JSON: un arreglo con los géneros ordenados del más al menos escuchado (máximo 8). Artistas: ${sum.artists.slice(0, 30).join(', ')}`, true, 'quick'); const ja = arr(j); if (Array.isArray(ja)) gs = ja.filter(g => TS.GENRES.includes(g)).concat(gs); }
    S.taste.genres = [...new Set(gs.slice(0, 8).concat(S.taste.genres))];
    if (!S.taste.sources.includes(source)) S.taste.sources.push(source);
    S.taste.recs = null; Store.save();
    toast(`¡Listo! Traje ${plural(plays.length, 'canción', 'canciones')} y ${plural(sum.artists.length, 'artista', 'artistas')} de ${source}.`, 4000);
    return sum;
  }
  async function songsForArtists(artists) {
    const j = await ai(`Sugiere canciones POPULARES de estos artistas que se puedan tocar en guitarra acústica (de fáciles a medias): ${artists.slice(0, 12).join(', ')}. 2 o 3 por artista. Devuelve SOLO JSON: [{"t":"título exacto","a":"artista"}].`, true, 'quick');
    const ja = arr(j); return Array.isArray(ja) ? ja.filter(x => x && x.t && x.a).slice(0, 36) : [];
  }
  const tasteKey = () => [S.taste.genres.join(','), S.taste.artists.slice(0, 10).join(','), (S.taste.hist.top || []).slice(0, 5).map(x => x.t).join(',')].join('|');
  let recBusy = false;
  async function refreshRecs(force) {
    if (recBusy || !hasAI()) return; const k = tasteKey();
    if (!force && S.taste.recs && S.taste.recs.key === k && Date.now() - S.taste.recs.at < 3 * 864e5) return;
    recBusy = true;
    const lvl = LES[Math.min(curIndex(), LES.length - 1)].lvl;
    const j = await ai(`Eres el recomendador de una app para aprender guitarra acústica. Perfil musical: géneros ${S.taste.genres.join(', ') || 'variados'}; artistas ${S.taste.artists.slice(0, 15).join(', ') || 'no indicados'}; más escuchadas: ${(S.taste.hist.top || []).slice(0, 10).map(x => x.t + ' - ' + x.a).join('; ') || 'sin datos'}. Nivel ${lvl}/10. Recomienda 24 canciones reales que esta persona disfrutaría tocar en guitarra: mezcla sus artistas, artistas parecidos y algunos géneros cercanos para ampliar sus gustos. Devuelve SOLO JSON: [{"t":"título","a":"artista","why":"razón de 3-6 palabras en español","d":1-5 dificultad}].`, true);
    recBusy = false;
    const ja = arr(j); if (Array.isArray(ja)) { S.taste.recs = { key: k, at: Date.now(), list: ja.filter(x => x && x.t && x.a).slice(0, 24) }; Store.save(); if (!window.Player || !window.Player.active) render(); }
  }

  /* ---------- Canciones ---------- */
  const allSongs = () => C.SONGS.concat(S.mySongs || []);
  const songById = id => allSongs().find(s => s.id === id);
  const low = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '').trim();
  const findSong = (t, a) => { const m = allSongs().filter(s => low(s.t) === low(t) && (!a || !s.a || low(s.a).includes(low(a).split(' ')[0]) || low(a).includes(low(s.a).split(' ')[0]))); return m.find(x => x.full) || m[0]; };
  function songScore(s) {
    let sc = 0; const g = S.taste.genres.map(low).join(' '), a = S.taste.artists.map(low);
    (s.g || []).forEach(x => { if (g.includes(low(x))) sc += 3; });
    if (a.some(x => x && low(s.a || "").includes(x))) sc += 6; if (s.mine) sc += 5;
    const lvl = LES[Math.min(curIndex(), LES.length - 1)].lvl; if (s.lvl <= lvl) sc += 2; if (s.lvl > lvl + 1) sc -= 3;
    return sc;
  }
  // Prepara la canción COMPLETA: todas sus secciones en orden, repeticiones, rasgueo por sección y duración real
  // Instrucciones para preparar una canción (las usa tu IA conectada o tu app de Claude/ChatGPT)
  function songPrompt(t, a, base) {
    const lvl = LES[Math.min(curIndex(), LES.length - 1)].lvl;
    const hint = base ? ` Progresión de referencia ya conocida: ${base.sec.map(x => x[0] + ': ' + x[1]).join(' | ')}.` : '';
    return `Eres un arreglista de guitarra acústica. Busca en la web los acordes reales de la canción EXACTA "${t}"${a ? ' de ' + a : ''} (no otra canción del mismo artista). Prepara esa canción COMPLETA para que un estudiante de nivel ${lvl}/10 la toque de principio a fin, siguiendo la grabación original.${hint}
NO escribas letra. Devuelve SOLO JSON con esta forma:
{"t":"título","a":"artista","key":"tonalidad real","bpm":número,"bpb":4,"dur":"m:ss duración de la grabación",
"secs":{"Intro":{"bars":"G D Em C","strum":"D.D.D.D.","feel":"suave, solo rasgueos largos"},"Verso":{...},"Pre-coro":{...},"Coro":{...},"Puente":{...},"Outro":{...}},
"form":["Intro","Verso","Pre-coro","Coro","Verso","Pre-coro","Coro","Puente","Coro","Coro","Outro"],
"g":["género"],"tip":"consejo corto en español"}
Reglas: "form" es el orden REAL de toda la canción con todas sus repeticiones, para que la suma de compases dure lo mismo que la grabación (compases ≈ duración en segundos × bpm ÷ 60 ÷ bpb). En "bars" cada palabra es UN compás con un acorde en notación inglesa (G, Am, F#m, Bb, D/F#); usa "G:2 D:2" si hay dos acordes en un compás. Usa los acordes reales de la grabación (la app calcula el capo). "strum" son 8 corcheas con D (abajo), U (arriba), X (golpe apagado) y . (silencio); cambia el rasgueo y "feel" según la energía de cada sección (verso suave, coro fuerte, etc.). Si no conoces la canción con seguridad devuelve {"error":"no la conozco"}.`;
  }
  // Convierte la respuesta de la IA en una canción de Cuerda (y revisa que sea la que pediste)
  function songFromJSON(j, t, a) {
    const lvl = LES[Math.min(curIndex(), LES.length - 1)].lvl;
    if (!j || j.error || !j.secs || !Array.isArray(j.form)) return null;
    const nz = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|feat\..*$/g, '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 1);
    if (t) { const want = nz(t), got = nz(j.t), hit = want.filter(w => got.includes(w)).length; if (j.t && want.length && hit / want.length < 0.6) return { mismatch: true, got: j.t }; }
    const bpb = +j.bpb === 3 ? 3 : +j.bpb === 6 ? 6 : 4, pat = x => /^[DUX.]{6,12}$/.test(x || '') ? x : 'D.DU.UDU';
    const secs = {};
    Object.entries(j.secs).forEach(([n, v]) => { if (!v || typeof v.bars !== 'string') return; const bars = v.bars.split(/\s+/).filter(x => M.parseChord(x.split(':')[0])).join(' '); if (bars) secs[n] = [n.slice(0, 24), bars, pat(v.strum), String(v.feel || '').slice(0, 80)]; });
    const sec = j.form.filter(n => secs[n]).slice(0, 40).map(n => secs[n]);
    if (!sec.length) return null;
    return { id: 'u' + Date.now(), mine: true, ai: true, full: true, t: String(j.t || t).slice(0, 80), a: String(j.a || a || '').slice(0, 60), g: (Array.isArray(j.g) ? j.g : ['Mis canciones']).map(String).slice(0, 3), lvl, bpm: Math.min(200, Math.max(40, +j.bpm || 90)), bpb, strum: sec[0][2], key: String(j.key || ''), dur: String(j.dur || ''), tip: String(j.tip || '').slice(0, 200), sec };
  }
  async function aiSong(t, a, base) {
    const t0 = performance.now();
    const j = await ai(songPrompt(t, a, base), true, 'default', 120000, { search: true, onWait: w => toast(`Tu IA pidió esperar ${w} segundos (límite por minuto). Sigo intentando solo…`, 4000) });
    if (j && window.MyAI && MyAI.ready()) MyAI.note('song', (performance.now() - t0) / 1000);
    const s = songFromJSON(j, t, a);
    if (s && s.mismatch) toast(`Tu IA me dio “${s.got}” en vez de “${t}”. No la usé: intenta escribir el título y el artista exactos.`, 6000);
    return s;
  }
  // Abre cualquier canción: si no la tengo, la preparo automáticamente
  async function playAny(t, a, forceShort) {
    const have = findSong(t, a);
    if (have && (have.full || !hasAI() || forceShort)) { hush(); window.Player.song(have); return; }
    if (!hasAI()) return window.Views.noAI(t, a);
    const box = document.createElement('div'); box.className = 'prep';
    const est = window.MyAI && MyAI.ready() ? MyAI.estSecs() : 30, ST = ['Buscando la canción…', 'Sacando los acordes de cada parte…', 'Armando el orden completo: intro, versos, coros…', 'Eligiendo el rasgueo de cada sección…', 'Ajustando el capo para tu nivel…', 'Revisando que dure lo mismo que la grabación…'];
    box.innerHTML = `<div class="card">${U.tutorSVG(S.settings.tutor, 'think', 'tutor big')}<h2>Preparando “${esc(have ? have.t : t)}” completa</h2><p class="mut" id="pst">${ST[0]}</p>
      <div class="bar"><i id="pbar" style="width:3%"></i></div><p class="small mut"><b id="pel">0 s</b> · suele tardar unos ${est} segundos con tu IA</p>
      <div class="row" style="justify-content:center">${have ? '<button class="btn ghost sm" data-act="prep-short">Tocar ya la versión corta</button>' : ''}<button class="btn ghost sm" data-act="prep-cancel">Cancelar</button></div></div>`;
    document.body.appendChild(box); speak(`Dame un momento, estoy preparando ${have ? have.t : t} completa.`);
    const t0 = performance.now(), tick = setInterval(() => { const e = (performance.now() - t0) / 1000, f = 1 - Math.exp(-e / est * 1.6); box.querySelector('#pbar').style.width = Math.min(96, 3 + f * 93) + '%'; box.querySelector('#pel').textContent = Math.round(e) + ' s'; box.querySelector('#pst').textContent = e > est * 1.6 ? 'Tu IA está tardando más de lo normal; sigo esperando…' : ST[Math.min(ST.length - 1, Math.floor(e / Math.max(3, est / ST.length)))]; }, 500);
    let cancelled = false; const sb = box.querySelector('[data-act=prep-short]'); if (sb) sb.onclick = () => { cancelled = true; clearInterval(tick); box.remove(); window.Player.song(have); };
    box.querySelector('[data-act=prep-cancel]').onclick = () => { cancelled = true; clearInterval(tick); box.remove(); hush(); };
    const s = await aiSong(have ? have.t : t, have ? have.a : a, have);
    clearInterval(tick);
    if (cancelled) { if (s && !s.mismatch) { S.mySongs = (S.mySongs || []).concat(s); Store.save(); toast('“' + s.t + '” quedó lista en Mis canciones.'); } return; }
    box.remove();
    if (s && s.mismatch) return have ? window.Player.song(have) : null;
    if (!s) return have ? window.Player.song(have) : window.Views.noAI(t, a, true);
    (S.mySongs || []).filter(x => low(x.t) === low(s.t) && x.full).forEach(x => { S.deleted = Object.assign({}, S.deleted, { [x.id]: Date.now() }); });
    S.mySongs = (S.mySongs || []).filter(x => !(low(x.t) === low(s.t) && x.full)).concat(s); Store.save(); window.Player.song(s);
  }
  // Lee una hoja de acordes pegada por la persona (acordes encima de la letra, o formato [C]palabra).
  // Cada acorde es un compás y guarda el pedazo de letra que va con él, para mostrarlo en el momento justo.
  function parseSheet(txt) {
    const RE = /^[A-G][#b]?(m|maj7|maj9|M7|m7|m9|m6|7|9|11|13|6|5|sus2|sus4|sus|dim|dim7|aug|add9|add2|7sus4|m7b5|madd9|6\/9)?(\([^)]*\))?(\/[A-G][#b]?)?$/;
    const isChordLine = l => { const t = l.replace(/[|]/g, ' ').trim().split(/\s+/).filter(Boolean); return t.length && t.filter(x => RE.test(x)).length / t.length >= 0.7; };
    const sec = []; let cur = null; const lines = String(txt || '').replace(/\r/g, '').split('\n');
    const push = (c, ly) => { if (!cur) { cur = ['Canción', [], []]; sec.push(cur); } cur[1].push(c); cur[2].push((ly || '').replace(/\s+/g, ' ').trim()); };
    for (let n = 0; n < lines.length; n++) {
      const line = lines[n];
      const head = /^\s*\[([^\]]+)\]\s*$|^\s*(intro|verso|estrofa|coro|puente|pre-?coro|outro|final|verse|chorus|bridge|solo|interludio)[^a-z]*\s*:?\s*$/i.exec(line);
      if (head && !RE.test((head[1] || '').trim())) { cur = [(head[1] || head[2]).trim().replace(/:$/, ''), [], []]; sec.push(cur); continue; }
      if (/\[[A-G][^\]]*\]/.test(line)) { // formato ChordPro: [C]Hola [G]mundo
        const parts = line.split(/\[([^\]]+)\]/); for (let k = 1; k < parts.length; k += 2) if (RE.test(parts[k].trim())) push(parts[k].trim(), parts[k + 1]); continue; }
      if (isChordLine(line)) {
        const pos = []; line.replace(/\S+/g, (m, at) => { if (RE.test(m)) pos.push([m, at]); return m; });
        const ly = lines[n + 1] !== undefined && lines[n + 1].trim() && !isChordLine(lines[n + 1]) && !/^\s*\[/.test(lines[n + 1]) ? lines[++n] : '';
        // el corte se mueve al inicio de la palabra para no partirla
        const cut = at => { if (!ly || at <= 0 || at >= ly.length) return at; if (/\S/.test(ly[at]) && /\S/.test(ly[at - 1])) { const b = ly.lastIndexOf(' ', at); return b < 0 ? 0 : b + 1; } return at; };
        pos.forEach(([c, at], k) => push(c, ly ? ly.slice(k === 0 ? 0 : cut(at), k + 1 < pos.length ? cut(pos[k + 1][1]) : undefined) : ''));
      }
    }
    return sec.filter(s => s[1].length).map(s => { const ly = s[2].slice(0, 64); return [s[0], s[1].slice(0, 64).join(' '), undefined, undefined, ly.some(Boolean) ? ly : undefined]; });
  }


  /* ---------- Spotify en tu propia publicación (PKCE) ---------- */
  // El Client ID y la llave de Spotify se guardan en tu cuenta de Cuerda: en otro dispositivo ya queda conectado
  const spId = () => { let l = ''; try { l = localStorage.getItem('cuerda.spid') || ''; } catch (e) { } return CONFIG.spotifyClientId || (S.spotify && S.spotify.id) || l; };
  const spSetId = id => { S.spotify = Object.assign({}, S.spotify, { id }); try { localStorage.setItem('cuerda.spid', id); } catch (e) { } Store.save(); };
  const spLinked = () => !!(S.spotify && S.spotify.refresh && spId());
  const spotifyPKCE = () => !IN_CLAUDE;
  const spRedirect = () => CONFIG.spotifyRedirect || (location.origin + location.pathname);
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function spotifyLogin() {
    if (!spId()) return window.Views.spotifySetup();
    const v = b64url(crypto.getRandomValues(new Uint8Array(48))), ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    sessionStorage.setItem('sp_v', v); sessionStorage.setItem('sp_back', location.hash || '#inicio');
    const q = new URLSearchParams({ client_id: spId(), response_type: 'code', redirect_uri: spRedirect(), scope: 'user-top-read user-read-recently-played playlist-read-private user-library-read', code_challenge_method: 'S256', code_challenge: ch });
    location.href = 'https://accounts.spotify.com/authorize?' + q;
  }
  async function spotifyReturn() {
    if (IN_CLAUDE || !spId()) return; const p = new URLSearchParams(location.search), code = p.get('code'), v = sessionStorage.getItem('sp_v'); if (!code || !v) return;
    history.replaceState(null, '', location.pathname + (sessionStorage.getItem('sp_back') || '#inicio'));
    try {
      const tok = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: spId(), grant_type: 'authorization_code', code, redirect_uri: spRedirect(), code_verifier: v }) }).then(r => r.json());
      if (tok.refresh_token) { S.spotify = Object.assign({}, S.spotify, { id: spId(), refresh: tok.refresh_token, at: Date.now() }); Store.save(); }
      await spotifyImport(tok);
    } catch (e) { toast('Spotify no respondió. Revisa que en tu app de Spotify for Developers la dirección de regreso sea exactamente ' + spRedirect() + ' y que tu correo esté en “User Management”.', 7000); }
    render();
  }
  // Vuelve a traer tu música sin iniciar sesión otra vez (sirve en cualquier dispositivo con tu cuenta)
  async function spotifyRefresh() {
    if (!spLinked()) return spotifyLogin();
    try {
      const tok = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: spId(), grant_type: 'refresh_token', refresh_token: S.spotify.refresh }) }).then(r => r.json());
      if (!tok.access_token) { S.spotify = Object.assign({}, S.spotify, { refresh: '' }); Store.save(); toast('Tu Spotify pidió entrar de nuevo. Te llevo un momento…', 2500); return setTimeout(spotifyLogin, 1200); }
      if (tok.refresh_token) S.spotify.refresh = tok.refresh_token; S.spotify.at = Date.now(); Store.save();
      await spotifyImport(tok); render(); return true;
    } catch (e) { toast('No pude hablar con Spotify ahora. Intenta en un rato.', 4000); return false; }
  }
  async function spotifyImport(tok) {
    {
      const get = path => fetch('https://api.spotify.com/v1/' + path, { headers: { Authorization: 'Bearer ' + tok.access_token } }).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!tok.access_token) throw new Error('token');
      const [top, rec, liked, pls] = await Promise.all([get('me/top/tracks?limit=50&time_range=medium_term'), get('me/player/recently-played?limit=50'), get('me/tracks?limit=50'), get('me/playlists?limit=10')]);
      let plTracks = [];
      for (const pl of (pls && pls.items || []).slice(0, 5)) { const r = await get('playlists/' + pl.id + '/tracks?limit=50') || await get('playlists/' + pl.id + '/items?limit=50'); (r && r.items || []).forEach(x => { const tr = x.track || x.item; if (tr && tr.name) plTracks.push({ t: tr.name, a: (tr.artists || []).map(a => a.name).join(', '), when: x.added_at || '', ms: 0 }); }); }
      const plays = [];
      (top && top.items || []).forEach((t, i) => { for (let k = 0; k < Math.max(1, 6 - Math.floor(i / 10)); k++) plays.push({ t: t.name, a: t.artists.map(a => a.name).join(', '), when: '', ms: 0 }); });
      (rec && rec.items || []).forEach(x => plays.push({ t: x.track.name, a: x.track.artists.map(a => a.name).join(', '), when: x.played_at, ms: 0 }));
      (liked && liked.items || []).forEach(x => plays.push({ t: x.track.name, a: x.track.artists.map(a => a.name).join(', '), when: x.added_at, ms: 0 }));
      plays.push(...plTracks);
      if (!plays.length) throw new Error('vacío');
      await absorb(plays, 'Spotify');
    }
  }

  window.App = { get S() { return S; }, set S(v) { S = v; }, fresh, Store, save: () => Store.save(), say, speak, hush, coach, toast, confetti, addXP, completeLesson, track, ensureMic, songById, allSongs, findSong, playAny, songScore, parseSheet,
    syncNow: async () => { if (FB.user && FB.db) { const ref = FB.db.collection('cuerda_users').doc(FB.user.uid); if (!Store.remote) Store.remote = { set: d => ref.set(d), get: async () => { try { const sn = await ref.get({ source: 'server' }); return sn.exists ? sn.data() : null; } catch (e) { return null; } } }; try { const sn = await ref.get({ source: 'server' }); if (sn.exists) Store.absorb(sn.data()); } catch (e) { } } touchDevice(); S.updatedAt = Date.now(); Store.saveLocal(); await Store.flush(); return Store.st; }, syncState: () => Store.st, pack, unpack, devName, mergeState, award, dropXP, recomputeXP, DEV, aiSong, songPrompt, songFromJSON, parseJSONLoose: t => { t = String(t || '').replace(/^```(?:json)?/im, '').replace(/```\s*$/m, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; } }, beginSession, endSession, repeat, tutorOk, fixTutor, aiVoice, devVoice: k => pickVoice(U.TUTORS[k]), resetVoices: () => { vkey = ''; }, curIndex, lessonState, today, pick, IN_CLAUDE, CONFIG, caps, Voice, paintVoice, dayMet, streak, goalMin, minsToday, plural, tutor, cheerWord, ai, hasAI, absorb, aiExtract, songsForArtists, refreshRecs, spotifyLogin, spotifyRefresh, spLinked, spSetId, spotifyPKCE, spId, spRedirect, FB, KEY, low,
    render: () => render() };
  function render() { window.Views && window.Views.render(); }
  window.addEventListener('DOMContentLoaded', () => { recomputeSecs(); migrateXP(); fixTutor(); TH.apply(S.settings.skin); render(); spotifyReturn(); FB.init(); initClaude(); });
}
