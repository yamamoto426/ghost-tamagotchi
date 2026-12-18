/**
 * Proxy del chat IA para Colombia Monster Tamagotchi.
 * Guarda la clave de API en el servidor para que nunca quede publica en GitHub Pages.
 *
 * Variables de entorno (Settings > Variables and Secrets en Cloudflare):
 *   ANTHROPIC_API_KEY  (Secret)  tu clave de API de Anthropic
 *   ALLOWED_ORIGIN     (Text)    opcional, por defecto https://yamamoto426.github.io
 *   MODEL              (Text)    opcional, por defecto claude-haiku-5-5
 */
const DEFAULT_ORIGIN = 'https://yamamoto426.github.io';
const DEFAULT_MODEL = 'claude-haiku-5-5';

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const reply = (obj, status) =>
      new Response(JSON.stringify(obj), { status: status || 200, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply({ error: 'Usa POST' }, 405);
    if (request.headers.get('Origin') !== allowed) return reply({ error: 'Origen no permitido' }, 403);
    if (!env.ANTHROPIC_API_KEY) return reply({ error: 'Falta ANTHROPIC_API_KEY en el Worker' }, 500);

    let body;
    try { body = await request.json(); } catch (e) { return reply({ error: 'JSON invalido' }, 400); }

    const system = typeof body.system === 'string' ? body.system.slice(0, 2000) : '';
    let messages = Array.isArray(body.messages) ? body.messages : [];
    messages = messages
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length) return reply({ error: 'Sin mensajes' }, 400);

    let r;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({ model: env.MODEL || DEFAULT_MODEL, max_tokens: 400, system, messages })
      });
    } catch (e) {
      return reply({ error: 'No se pudo contactar a la API' }, 502);
    }

    const data = await r.json().catch(() => ({}));
    if (!r.ok) return reply({ error: (data.error && data.error.message) || ('API ' + r.status) }, 502);

    const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    return reply({ reply: text || '...' });
  }
};
