// Cuerda · asistente IA opcional para tu propia publicación en Netlify.
// Configura la variable de entorno ANTHROPIC_API_KEY en Netlify y pon aiEndpoint: '/.netlify/functions/ai' en js/config.js.
export default async (req) => {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const { prompt, json } = await req.json();
  if (!prompt || prompt.length > 12000) return new Response('Petición inválida', { status: 400 });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.CUERDA_MODEL || 'claude-haiku-5-5', max_tokens: 1500,
      messages: [{ role: 'user', content: prompt + (json ? '\n\nResponde únicamente con JSON válido, sin texto adicional.' : '') }] })
  });
  const data = await r.json();
  const text = (data.content || []).map(c => c.text || '').join('').trim();
  return new Response(JSON.stringify({ text }), { headers: { 'content-type': 'application/json' } });
};
