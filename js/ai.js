/* Cuerda · tu propia IA. Cada persona conecta la IA que quiera con su propia clave.
   La clave se guarda solo en este dispositivo y se usa directo desde tu navegador hacia el proveedor. */
'use strict';
(function () {
  const KEY = 'cuerda.ai';
  const P = {
    gemini: { name: 'Google Gemini', free: true, how: 'Gratis con tu cuenta de Google (con límites diarios).', get: 'https://aistudio.google.com/apikey',
      steps: ['Entra a Google AI Studio con tu cuenta de Google.', 'Toca “Create API key” (Crear clave de API).', 'Copia la clave y pégala aquí.'],
      pref: [/^gemini-[\d.]+-flash-lite$/, /^gemini-[\d.]+-flash-lite/, /^gemini-[\d.]+-flash$/, /gemini-[\d.]+-flash/, /gemini/],
      // Aproximado: cuántas canciones al día y cuánto tarda cada una
      est: { day: 'Gratis: unas 400 canciones al día con Flash-Lite (con Flash serían solo unas 15). Cuerda usa Flash-Lite.', secs: 20 } },
    openrouter: { name: 'OpenRouter', free: true, how: 'Una cuenta para muchas IAs; tiene modelos gratis.', get: 'https://openrouter.ai/keys',
      steps: ['Crea una cuenta gratis en OpenRouter.', 'Ve a “Keys” y crea una clave.', 'Pégala aquí: uso un modelo gratis si hay disponible.'],
      pref: [/:free$/],
      est: { day: 'Gratis: unas 40 canciones al día (unas 900 si cargas 10 dólares de saldo).', secs: 40 } },
    openai: { name: 'ChatGPT (OpenAI)', free: false, how: 'Usa tu clave de la plataforma de OpenAI (se cobra aparte de ChatGPT Plus).', get: 'https://platform.openai.com/api-keys',
      steps: ['Entra a platform.openai.com con tu cuenta.', 'En “API keys” crea una clave nueva.', 'Pégala aquí. OpenAI cobra por uso según tu plan de API.'],
      pref: [/^gpt-[\d.]+-mini$/, /^gpt-[\d.]+o?-mini/, /mini/, /^gpt/],
      est: { day: 'De pago: cada canción cuesta menos de 1 centavo de dólar con el modelo mini.', secs: 25 } },
    claude: { name: 'Claude (Anthropic)', free: false, how: 'Usa tu clave de la consola de Anthropic (se cobra por uso).', get: 'https://console.anthropic.com/settings/keys',
      steps: ['Entra a console.anthropic.com.', 'En “API Keys” crea una clave.', 'Pégala aquí. Anthropic cobra por uso.'],
      pref: [/haiku/, /sonnet/],
      est: { day: 'De pago: cada canción cuesta alrededor de 1 centavo de dólar con Haiku.', secs: 25 } },
    groq: { name: 'Groq', free: true, how: 'Muy rápida y con plan gratis.', get: 'https://console.groq.com/keys',
      steps: ['Crea una cuenta gratis en console.groq.com.', 'En “API Keys” crea una clave.', 'Pégala aquí.'],
      pref: [/llama-3\.3-70b/, /70b/, /gpt-oss/, /llama/],
      est: { day: 'Gratis: varios cientos de canciones al día; es la más rápida.', secs: 10 } },
    deepseek: { name: 'DeepSeek', free: false, how: 'Económica; se paga por uso.', get: 'https://platform.deepseek.com/api_keys',
      steps: ['Crea una cuenta en platform.deepseek.com.', 'Crea una clave en “API keys”.', 'Pégala aquí.'],
      pref: [/deepseek-chat/, /deepseek/],
      est: { day: 'De pago y muy económica: cientos de canciones por un dólar.', secs: 45 } },
    mistral: { name: 'Mistral', free: true, how: 'IA europea con plan gratis para probar.', get: 'https://console.mistral.ai/api-keys',
      steps: ['Crea una cuenta en console.mistral.ai.', 'En “API Keys” crea una clave.', 'Pégala aquí.'],
      pref: [/mistral-small-latest/, /mistral-medium/, /mistral/],
      est: { day: 'Gratis para probar: decenas de canciones al día.', secs: 25 } }
  };
  const OAI = { openai: 'https://api.openai.com/v1', openrouter: 'https://openrouter.ai/api/v1', groq: 'https://api.groq.com/openai/v1', deepseek: 'https://api.deepseek.com', mistral: 'https://api.mistral.ai/v1' };

  // Toda llamada tiene tiempo límite: nunca se queda “conectando” para siempre
  async function fetchT(url, opts = {}, ms = 25000) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try { return await fetch(url, Object.assign({}, opts, { signal: ac.signal })); }
    catch (e) { throw Object.assign(new Error(e.name === 'AbortError' ? 'tiempo' : 'red'), { status: e.name === 'AbortError' ? 408 : 0 }); }
    finally { clearTimeout(t); }
  }
  // Lee el detalle del error: ¿límite por minuto o por día? ¿cuántos segundos esperar?
  async function errR(who, r) {
    let body = ''; try { body = await r.text(); } catch (e) { }
    const e = Object.assign(new Error(who + ' ' + r.status), { status: r.status, body: body.slice(0, 600) });
    const m = /retryDelay"?\s*:\s*"?(\d+(?:\.\d+)?)s/.exec(body) || /try again in (\d+(?:\.\d+)?)s/i.exec(body); if (m) e.retry = Math.ceil(+m[1]);
    e.kind = /PerDay|per day|daily/i.test(body) ? 'day' : /PerMinute|per minute|rate/i.test(body) ? 'minute' : '';
    e.search = /search|grounding/i.test(body);
    return e;
  }
  const err = (who, r) => Object.assign(new Error(who + ' ' + r.status), { status: r.status });
  const RETRY = s => s === 408 || s === 429 || s === 500 || s === 502 || s === 503 || s === 504 || s === 0;
  const get = () => { let c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
    if (c && c.provider === 'gemini' && !c.v2 && Array.isArray(c.models)) { const m = pickModel('gemini', c.models); if (m) c.model = m; c.v2 = 1; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } }
    return c; };
  const set = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } };
  const ready = () => { const c = get(); return !!(c && c.provider && c.key && c.model); };

  async function listModels(provider, key) {
    if (provider === 'gemini') {
      const r = await fetchT('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key), {}, 12000); if (!r.ok) throw err('gemini', r);
      return ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
    }
    if (provider === 'claude') {
      const r = await fetchT('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } }, 12000); if (!r.ok) throw err('claude', r);
      return ((await r.json()).data || []).map(m => m.id);
    }
    const r = await fetchT(OAI[provider] + '/models', { headers: { Authorization: 'Bearer ' + key } }, 12000); if (!r.ok) throw err(provider, r);
    const j = await r.json(); return (j.data || j.models || []).map(m => m.id || m.name).filter(Boolean);
  }
  function pickModel(provider, list) {
    const clean = list.filter(m => !/(embed|whisper|tts|audio|image|vision-preview|moderation|realtime|transcribe|dall|search|guard|instruct-|-001$|aqa)/i.test(m));
    for (const re of P[provider].pref) { const c = clean.filter(m => re.test(m)).sort((a, b) => stab(a) - stab(b) || (a < b ? 1 : -1)); if (c.length) return c[0]; }
    return clean[0] || list[0] || '';
  }
  // Primero los modelos estables (sin “preview” ni “exp”), que fallan menos
  const stab = m => (/preview|exp|thinking|latest/i.test(m) ? 1 : 0);
  // Modelos de respaldo del mismo proveedor, por si el principal está saturado (error 503)
  function backups(c) {
    // Todos los modelos de texto disponibles, en orden de preferencia: si uno falla, se prueba el siguiente
    const bad = /(embed|whisper|tts|audio|image|vision-preview|moderation|realtime|transcribe|dall|search|guard|aqa|robotics|computer|learnlm|live|native|-001$|instruct-)/i;
    const list = (c.models || []).filter(m => m !== c.model && !bad.test(m) && (c.provider !== 'gemini' || /gemini/i.test(m)));
    const rank = m => { const pr = P[c.provider].pref || []; const i = pr.findIndex(re => re.test(m)); return (i < 0 ? 50 : i) * 10 + stab(m); };
    return list.sort((a, b) => rank(a) - rank(b) || (a < b ? 1 : -1)).slice(0, 6);
  }
  async function connect(provider, key) {
    const list = await listModels(provider, key);
    const model = pickModel(provider, list);
    if (!model) throw new Error('sin modelos');
    const cfg = { provider, key, model, models: list.slice(0, 300), v2: 1 };
    // La clave ya es válida (pudimos listar los modelos). Si el servicio está saturado, igual queda conectada.
    try { await ask('Responde exactamente con la palabra: listo', false, cfg, 15000); cfg.warn = ''; }
    catch (e) { if (e.status === 401 || e.status === 403 || e.status === 400 && provider !== 'gemini') throw e; cfg.warn = RETRY(e.status) ? 'busy' : ''; }
    set(cfg); return cfg;
  }
  const strip = t => String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  function parseJSON(t) { t = strip(t); try { return JSON.parse(t); } catch (e) { } const a = t.indexOf('{'), b = t.indexOf('['); const i = a < 0 ? b : b < 0 ? a : Math.min(a, b); if (i < 0) return null; const close = t[i] === '{' ? '}' : ']'; const j = t.lastIndexOf(close); try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; } }
  async function one(prompt, json, c, ms, o = {}) {
    const p = json ? prompt + '\n\nResponde únicamente con JSON válido, sin texto adicional ni bloques de código.' : prompt;
    let text = '';
    if (c.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(c.model)}:generateContent?key=${encodeURIComponent(c.key)}`;
      const gc = json ? { responseMimeType: 'application/json', temperature: 0.4 } : { temperature: 0.7 };
      // Pensar poco = respuestas mucho más rápidas
      const think = /gemini-2\.5/.test(c.model) ? (/pro/.test(c.model) ? null : { thinkingBudget: 0 }) : /gemini-[3-9]/.test(c.model) ? { thinkingLevel: 'low' } : null;
      // Con búsqueda en Google (grounding) la IA consulta los acordes reales en la web
      const body = (t, srch) => { const g2 = Object.assign({}, gc, t ? { thinkingConfig: t } : {}); if (srch) delete g2.responseMimeType; const b = { contents: [{ role: 'user', parts: [{ text: p }] }], generationConfig: g2 }; if (srch) b.tools = [{ google_search: {} }]; return JSON.stringify(b); };
      const post = (t, srch) => fetchT(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body(t, srch) }, ms);
      const noS = (() => { try { return localStorage.getItem('cuerda.nosearch') === new Date().toISOString().slice(0, 10); } catch (e) { return false; } })();
      let r = await post(think, o.search && !noS);
      // Si la búsqueda en Google no está disponible en tu plan (o llegó a su límite), seguimos sin ella
      if (!r.ok && o.search && !noS && r.status !== 401) { try { localStorage.setItem('cuerda.nosearch', new Date().toISOString().slice(0, 10)); } catch (e) { } r = await post(think, false); }
      if (r.status === 400 && think) r = await post(null, false);
      if (!r.ok) throw await errR('gemini', r);
      const j = await r.json(); text = ((j.candidates || [])[0] || {}).content ? j.candidates[0].content.parts.map(x => x.text || '').join('') : '';
    } else if (c.provider === 'claude') {
      const r = await fetchT('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: c.model, max_tokens: 4000, messages: [{ role: 'user', content: p }] }) }, ms);
      if (!r.ok) throw await errR('claude', r);
      text = ((await r.json()).content || []).map(x => x.text || '').join('');
    } else {
      const body = { model: c.model, messages: [{ role: 'user', content: p }], temperature: json ? 0.4 : 0.7 };
      if (json && c.provider !== 'deepseek') body.response_format = { type: 'json_object' };
      const h = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key };
      if (c.provider === 'openrouter') { h['HTTP-Referer'] = location.origin; h['X-Title'] = 'Cuerda'; }
      let r = await fetchT(OAI[c.provider] + '/chat/completions', { method: 'POST', headers: h, body: JSON.stringify(body) }, ms);
      if (!r.ok && r.status === 400 && body.response_format) { delete body.response_format; r = await fetchT(OAI[c.provider] + '/chat/completions', { method: 'POST', headers: h, body: JSON.stringify(body) }, ms); }
      if (!r.ok) throw await errR(c.provider, r);
      const j = await r.json(); text = (((j.choices || [])[0] || {}).message || {}).content || '';
    }
    if (!text.trim()) throw Object.assign(new Error('vacío'), { status: 500 });
    if (!json) return text.trim();
    let v = parseJSON(text);
    if (v === null || v === undefined) throw Object.assign(new Error('json'), { status: 500 });
    // json_object obliga a un objeto: si pedimos una lista, puede venir envuelta
    if (v && !Array.isArray(v) && /^\s*\[/.test(prompt.match(/Devuelve SOLO JSON[^:]*:\s*(.)/) ? prompt.match(/Devuelve SOLO JSON[^:]*:\s*(.)/)[1] : '')) { const arr = Object.values(v).find(Array.isArray); if (arr) v = arr; }
    return v;
  }
  // Uso de hoy y tiempo promedio por canción (para mostrar estimados)
  const USE = 'cuerda.aiuse', day = () => new Date().toISOString().slice(0, 10);
  function usage() { try { const u = JSON.parse(localStorage.getItem(USE) || '{}'); return u.d === day() ? u : { d: day(), songs: 0, asks: 0, avg: u.avg || {} }; } catch (e) { return { d: day(), songs: 0, asks: 0, avg: {} }; } }
  function note(kind, secs) { const u = usage(), c = get(); if (kind === 'song') { u.songs++; if (c && secs) { const a = u.avg[c.provider]; u.avg[c.provider] = a ? a * 0.6 + secs * 0.4 : secs; } } else u.asks++; try { localStorage.setItem(USE, JSON.stringify(u)); } catch (e) { } }
  function estSecs() { const c = get(); if (!c) return 30; const u = usage(); return Math.round(u.avg[c.provider] || (P[c.provider].est || {}).secs || 30); }
  // Pregunta con reintento corto y modelos de respaldo si el principal está saturado
  async function ask(prompt, json, cfgIn, ms = 45000, o = {}) {
    const c = cfgIn || get(); if (!c) return null;
    const tries = [c.model, ...backups(c)];
    let last;
    for (let i = 0; i < tries.length; i++) {
      try {
        const out = await one(prompt, json, Object.assign({}, c, { model: tries[i] }), ms, o);
        // Si funcionó con otro modelo, ese queda como principal (cambio automático)
        if (!cfgIn) { const s2 = get(); if (s2 && (s2.model !== tries[i] || s2.warn)) { s2.model = tries[i]; s2.warn = ''; set(s2); } }
        return out;
      } catch (e) {
        last = e;
        if (e.status === 401 || (e.status === 403 && c.provider !== 'gemini')) throw e; // clave inválida: cambiar de modelo no sirve
        if (e.status === 429 && e.kind !== 'day' && (e.retry || 0) <= 60 && !o.waited) {
          // Límite por minuto: esperamos lo que pide el proveedor y repetimos con el mismo modelo
          const w = Math.max(5, e.retry || 20); o.onWait && o.onWait(w); await new Promise(r => setTimeout(r, w * 1000)); o.waited = true;
          try { const out = await one(prompt, json, Object.assign({}, c, { model: tries[i] }), ms, o); if (!cfgIn) { const s2 = get(); if (s2 && s2.model !== tries[i]) { s2.model = tries[i]; set(s2); } } return out; } catch (e2) { last = e2; }
        }
        if (i === 0 && (e.status === 503 || e.status === 500)) { await new Promise(r => setTimeout(r, 1000)); try { const out = await one(prompt, json, Object.assign({}, c, { model: tries[0] }), ms, o); return out; } catch (e2) { last = e2; } }
      }
    }
    throw last;
  }
  // Mensaje claro según el error
  function explain(e) {
    const s = e && e.status;
    if (s === 401 || s === 403) return 'La clave no es válida o no tiene permiso. Revisa que la copiaste completa.';
    if (s === 400) return 'El proveedor rechazó la clave o el modelo. Revisa la clave.';
    if (s === 429) return e.kind === 'day' ? 'Tu plan gratis llegó al límite de hoy en todos los modelos que probé. Se renueva a medianoche (hora del Pacífico, 3 a. m. en Colombia). Si quieres seguir hoy, conecta otra IA gratis como Groq u OpenRouter.' : 'Tu IA pide esperar un momento (límite por minuto). Inténtalo de nuevo en un minuto.';
    if (s === 408) return 'La IA tardó demasiado en responder. Inténtalo de nuevo en un momento.';
    if (s === 500 || s === 502 || s === 503 || s === 504) return 'Los servidores de tu IA están saturados en este momento (no es tu clave). Ya probé con otros modelos; inténtalo en unos minutos.';
    if (s === 0) return 'No hay conexión con tu IA. Revisa tu internet.';
    return 'No respondió (' + (e && e.message || 'error') + ').';
  }
  window.MyAI = { P, get, set, ready, connect, ask, explain, listModels, pickModel, usage, note, estSecs };
})();
