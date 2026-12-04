/* Cuerda · voces creadas con IA (opcional).
   Por defecto los tutores usan las voces del dispositivo. Si la persona quiere, puede crear voces más naturales con la IA que conecte
   (Google Gemini, gratis con límites, u OpenAI), usando su propia clave, que se guarda solo en su dispositivo.
   Si algo falla, Cuerda vuelve a las voces del dispositivo. */
'use strict';
(function () {
  const KEY = 'cuerda.voz';
  // Personalidad de cada voz: edad y energía. Las voces "prebuilt" se eligieron por su timbre.
  const STYLE = {
    lia: { g: 'Laomedeia', o: 'coral', d: 'una mujer joven latinoamericana, alegre, cálida y sonriente' },
    vale: { g: 'Vindemiatrix', o: 'shimmer', d: 'una mujer joven latinoamericana, dulce y amable' },
    cami: { g: 'Callirrhoe', o: 'sage', d: 'una mujer latinoamericana, tranquila y pausada' },
    mateo: { g: 'Sadachbia', o: 'ash', d: 'un hombre joven latinoamericano, enérgico y entusiasta' },
    santi: { g: 'Algieba', o: 'onyx', d: 'un hombre latinoamericano de voz grave, cálida y relajada' },
    diego: { g: 'Schedar', o: 'echo', d: 'un hombre latinoamericano, sereno y pausado' },
    ari: { g: 'Puck', o: 'verse', d: 'una persona joven latinoamericana, juvenil, creativa y relajada' }
  };
  const RULE = 'Usa un español claro y respetuoso, sin jerga ni groserías. Lee exactamente el texto, sin agregar ni quitar palabras.';

  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const set = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } };
  // Usa la clave de la IA conectada si es Gemini u OpenAI; si no, la clave propia de voz
  function cfg() {
    const v = get(); if (v && v.off) return null;
    if (v && v.provider && v.key) return v;
    const a = window.MyAI && MyAI.get();
    if (a && (a.provider === 'gemini' || a.provider === 'openai')) return { provider: a.provider, key: a.key, models: a.models || [] };
    return null;
  }
  const ready = () => !!cfg() && !(get() || {}).off && !blockedUntil();
  let blocked = 0; const blockedUntil = () => blocked > Date.now();

  function ttsModel(c) {
    if (c.ttsModel) return c.ttsModel;
    if (c.provider === 'openai') return 'gpt-4o-mini-tts';
    const list = (c.models || []).filter(m => /tts/i.test(m)).sort().reverse();
    return list.find(m => /flash/i.test(m)) || list[0] || 'gemini-2.5-flash-preview-tts';
  }
  async function fetchModels(c) {
    try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(c.key)); if (!r.ok) return []; return ((await r.json()).models || []).map(m => m.name.replace(/^models\//, '')); } catch (e) { return []; }
  }

  // Caché: memoria + IndexedDB, para no pagar dos veces la misma frase
  const mem = new Map();
  let dbp = null;
  const db = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open('cuerda-voz', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
  async function cget(k) { if (mem.has(k)) return mem.get(k); const d = await db(); if (!d) return null; return new Promise(res => { try { const q = d.transaction('a').objectStore('a').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); }
  async function cput(k, v) { mem.set(k, v); const d = await db(); if (!d) return; try { d.transaction('a', 'readwrite').objectStore('a').put(v, k); } catch (e) { } }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

  // Devuelve {kind:'pcm', data:ArrayBuffer, rate} o {kind:'enc', data:ArrayBuffer}
  async function synth(text, tid, cIn) {
    const c = cIn || cfg(); if (!c) throw new Error('sin voz');
    const st = STYLE[tid] || STYLE.lia, k = c.provider + ':' + tid + ':' + hash(text);
    const hit = await cget(k); if (hit) return hit;
    let out;
    if (c.provider === 'openai') {
      const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key },
        body: JSON.stringify({ model: ttsModel(c), voice: st.o, input: text, instructions: `Habla como ${st.d}. ${RULE}`, response_format: 'mp3' }) });
      if (!r.ok) throw Object.assign(new Error('openai ' + r.status), { status: r.status });
      out = { kind: 'enc', data: await r.arrayBuffer() };
    } else {
      if (!(c.models && c.models.some(m => /tts/i.test(m))) && !c.ttsModel) { c.models = await fetchModels(c); const v = get(); if (v && v.key === c.key) { v.models = c.models; set(v); } }
      const model = ttsModel(c);
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(c.key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `Lee en voz alta, con la voz de ${st.d}. ${RULE}\n\n${text}` }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: st.g } } } } }) });
      if (!r.ok) throw Object.assign(new Error('gemini ' + r.status), { status: r.status });
      const j = await r.json(), part = (((j.candidates || [])[0] || {}).content || {}).parts || [], inl = (part.find(p => p.inlineData) || {}).inlineData;
      if (!inl) throw new Error('sin audio');
      const bin = atob(inl.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const rate = +((inl.mimeType || '').match(/rate=(\d+)/) || [0, 24000])[1];
      out = { kind: 'pcm', data: u8.buffer, rate };
    }
    cput(k, out); return out;
  }

  let cur = null, curGain = null, token = 0;
  // Cambia velocidad y volumen mientras suena
  function live(rate, vol) { if (cur) { if (rate) cur.playbackRate.value = Math.max(0.7, Math.min(1.5, rate)); if (vol != null && curGain) curGain.gain.value = vol; } }
  function stop() { token++; if (cur) { try { cur.onended = null; cur.stop(); } catch (e) { } cur = null; } }
  // Habla y llama a onProgress(0..1). Resuelve al terminar. Rechaza si no puede (para usar la voz del dispositivo).
  async function speak(text, tid, onStart, onProgress) {
    stop(); const my = ++token;
    let a;
    try { a = await synth(text, tid); } catch (e) {
      if (e.status === 429 || e.status === 403 || e.status === 402) { blocked = Date.now() + 10 * 60 * 1000; if (!speak.warned) { speak.warned = 1; window.App && App.toast('Tu IA de voz llegó a su límite por ahora. Mientras tanto uso la voz del dispositivo.', 4500); } }
      throw e;
    }
    if (my !== token) return;
    const ctx = window.Music.audio();
    let buf;
    if (a.kind === 'pcm') { const i16 = new Int16Array(a.data.slice(0)), f = new Float32Array(i16.length); for (let i = 0; i < i16.length; i++) f[i] = i16[i] / 32768; buf = ctx.createBuffer(1, f.length, a.rate); buf.copyToChannel(f, 0); }
    else buf = await ctx.decodeAudioData(a.data.slice(0));
    if (my !== token) return;
    return new Promise(res => {
      const src = ctx.createBufferSource(), g = ctx.createGain(); const st = (window.App && App.S.settings) || {}; g.gain.value = st.vol ?? 1; src.playbackRate.value = Math.max(0.7, Math.min(1.5, st.rate || 1)); src.buffer = buf; src.connect(g); g.connect(ctx.destination);
      cur = src; curGain = g; const t0 = ctx.currentTime + 0.02; src.start(t0); onStart && onStart();
      let raf, pos = 0, last = ctx.currentTime; const tick = () => { if (cur !== src) return; const nw = ctx.currentTime; pos += (nw - last) * src.playbackRate.value; last = nw; onProgress && onProgress(Math.min(1, Math.max(0, pos - 0.02) / buf.duration)); raf = requestAnimationFrame(tick); }; tick();
      src.onended = () => { cancelAnimationFrame(raf); if (cur === src) cur = null; onProgress && onProgress(1); res(); };
    });
  }
  // Prepara el audio de la siguiente frase mientras suena la actual
  function prefetch(text, tid) { if (ready() && text) synth(text, tid).catch(() => { }); }

  async function connect(provider, key) {
    const c = { provider, key };
    if (provider === 'gemini') c.models = await fetchModels(c);
    await synth('Hola, ¿cómo estás?', 'lia', c); // prueba con la clave nueva
    set(c); return c;
  }
  window.Voz = { live, STYLE, get, set, cfg, ready, speak, stop, prefetch, connect, ttsModel, provider: () => (cfg() || {}).provider };
})();
