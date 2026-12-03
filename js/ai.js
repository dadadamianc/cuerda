/* Cuerda · tu propia IA. Cada persona conecta la IA que quiera con su propia clave.
   La clave se guarda solo en este dispositivo y se usa directo desde tu navegador hacia el proveedor. */
'use strict';
(function () {
  const KEY = 'cuerda.ai';
  const P = {
    gemini: { name: 'Google Gemini', free: true, how: 'Gratis con tu cuenta de Google (con límites diarios).', get: 'https://aistudio.google.com/apikey',
      steps: ['Entra a Google AI Studio con tu cuenta de Google.', 'Toca “Create API key” (Crear clave de API).', 'Copia la clave y pégala aquí.'],
      pref: [/gemini-[\d.]+-flash(?!-lite)/, /gemini-[\d.]+-flash/, /gemini/] },
    openrouter: { name: 'OpenRouter', free: true, how: 'Una cuenta para muchas IAs; tiene modelos gratis.', get: 'https://openrouter.ai/keys',
      steps: ['Crea una cuenta gratis en OpenRouter.', 'Ve a “Keys” y crea una clave.', 'Pégala aquí: uso un modelo gratis si hay disponible.'],
      pref: [/:free$/] },
    openai: { name: 'ChatGPT (OpenAI)', free: false, how: 'Usa tu clave de la plataforma de OpenAI (se cobra aparte de ChatGPT Plus).', get: 'https://platform.openai.com/api-keys',
      steps: ['Entra a platform.openai.com con tu cuenta.', 'En “API keys” crea una clave nueva.', 'Pégala aquí. OpenAI cobra por uso según tu plan de API.'],
      pref: [/^gpt-[\d.]+-mini$/, /^gpt-[\d.]+o?-mini/, /mini/, /^gpt/] },
    claude: { name: 'Claude (Anthropic)', free: false, how: 'Usa tu clave de la consola de Anthropic (se cobra por uso).', get: 'https://console.anthropic.com/settings/keys',
      steps: ['Entra a console.anthropic.com.', 'En “API Keys” crea una clave.', 'Pégala aquí. Anthropic cobra por uso.'],
      pref: [/haiku/, /sonnet/] },
    groq: { name: 'Groq', free: true, how: 'Muy rápida y con plan gratis.', get: 'https://console.groq.com/keys',
      steps: ['Crea una cuenta gratis en console.groq.com.', 'En “API Keys” crea una clave.', 'Pégala aquí.'],
      pref: [/llama-3\.3-70b/, /70b/, /gpt-oss/, /llama/] },
    deepseek: { name: 'DeepSeek', free: false, how: 'Económica; se paga por uso.', get: 'https://platform.deepseek.com/api_keys',
      steps: ['Crea una cuenta en platform.deepseek.com.', 'Crea una clave en “API keys”.', 'Pégala aquí.'],
      pref: [/deepseek-chat/, /deepseek/] },
    mistral: { name: 'Mistral', free: true, how: 'IA europea con plan gratis para probar.', get: 'https://console.mistral.ai/api-keys',
      steps: ['Crea una cuenta en console.mistral.ai.', 'En “API Keys” crea una clave.', 'Pégala aquí.'],
      pref: [/mistral-small-latest/, /mistral-medium/, /mistral/] }
  };
  const OAI = { openai: 'https://api.openai.com/v1', openrouter: 'https://openrouter.ai/api/v1', groq: 'https://api.groq.com/openai/v1', deepseek: 'https://api.deepseek.com', mistral: 'https://api.mistral.ai/v1' };

  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const set = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } };
  const ready = () => { const c = get(); return !!(c && c.provider && c.key && c.model); };

  async function listModels(provider, key) {
    if (provider === 'gemini') {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key)); if (!r.ok) throw new Error(r.status);
      return ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
    }
    if (provider === 'claude') {
      const r = await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } }); if (!r.ok) throw new Error(r.status);
      return ((await r.json()).data || []).map(m => m.id);
    }
    const r = await fetch(OAI[provider] + '/models', { headers: { Authorization: 'Bearer ' + key } }); if (!r.ok) throw new Error(r.status);
    const j = await r.json(); return (j.data || j.models || []).map(m => m.id || m.name).filter(Boolean);
  }
  function pickModel(provider, list) {
    const clean = list.filter(m => !/(embed|whisper|tts|audio|image|vision-preview|moderation|realtime|transcribe|dall|search|guard|instruct-|-001$|aqa)/i.test(m));
    for (const re of P[provider].pref) { const c = clean.filter(m => re.test(m)).sort().reverse(); if (c.length) return c[0]; }
    return clean[0] || list[0] || '';
  }
  async function connect(provider, key) {
    const list = await listModels(provider, key);
    const model = pickModel(provider, list);
    if (!model) throw new Error('sin modelos');
    const cfg = { provider, key, model, models: list.slice(0, 300) };
    const ok = await ask('Responde exactamente con la palabra: listo', false, cfg);
    if (!ok) throw new Error('sin respuesta');
    set(cfg); return cfg;
  }
  const strip = t => String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  function parseJSON(t) { t = strip(t); try { return JSON.parse(t); } catch (e) { } const a = t.indexOf('{'), b = t.indexOf('['); const i = a < 0 ? b : b < 0 ? a : Math.min(a, b); if (i < 0) return null; const close = t[i] === '{' ? '}' : ']'; const j = t.lastIndexOf(close); try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; } }
  async function ask(prompt, json, cfgIn) {
    const c = cfgIn || get(); if (!c) return null;
    const p = json ? prompt + '\n\nResponde únicamente con JSON válido, sin texto adicional ni bloques de código.' : prompt;
    let text = '';
    if (c.provider === 'gemini') {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(c.model)}:generateContent?key=${encodeURIComponent(c.key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: p }] }], generationConfig: json ? { responseMimeType: 'application/json', temperature: 0.4 } : { temperature: 0.7 } }) });
      if (!r.ok) throw new Error('gemini ' + r.status);
      const j = await r.json(); text = ((j.candidates || [])[0] || {}).content ? j.candidates[0].content.parts.map(x => x.text || '').join('') : '';
    } else if (c.provider === 'claude') {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: c.model, max_tokens: 4000, messages: [{ role: 'user', content: p }] }) });
      if (!r.ok) throw new Error('claude ' + r.status);
      text = ((await r.json()).content || []).map(x => x.text || '').join('');
    } else {
      const body = { model: c.model, messages: [{ role: 'user', content: p }], temperature: json ? 0.4 : 0.7 };
      if (json && c.provider !== 'deepseek') body.response_format = { type: 'json_object' };
      const h = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key };
      if (c.provider === 'openrouter') { h['HTTP-Referer'] = location.origin; h['X-Title'] = 'Cuerda'; }
      let r = await fetch(OAI[c.provider] + '/chat/completions', { method: 'POST', headers: h, body: JSON.stringify(body) });
      if (!r.ok && body.response_format) { delete body.response_format; r = await fetch(OAI[c.provider] + '/chat/completions', { method: 'POST', headers: h, body: JSON.stringify(body) }); }
      if (!r.ok) throw new Error(c.provider + ' ' + r.status);
      const j = await r.json(); text = (((j.choices || [])[0] || {}).message || {}).content || '';
    }
    if (!json) return text.trim();
    let v = parseJSON(text);
    // json_object obliga a un objeto: si pedimos una lista, puede venir envuelta
    if (v && !Array.isArray(v) && /^\s*\[/.test(prompt.match(/Devuelve SOLO JSON[^:]*:\s*(.)/) ? prompt.match(/Devuelve SOLO JSON[^:]*:\s*(.)/)[1] : '')) { const arr = Object.values(v).find(Array.isArray); if (arr) v = arr; }
    return v;
  }
  window.MyAI = { P, get, set, ready, connect, ask, listModels, pickModel };
})();
