// Cloudflare Worker + D1 (SQLite). Bind your database with the name DB.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization', 'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS' };
const reply = (body, status = 200) => new Response(body, { status, headers: { ...cors, 'Content-Type': 'application/json' } });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (new URL(req.url).pathname !== '/state') return reply('{"ok":true}');
    const key = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    if (key.length < 16) return reply('{"error":"bad key"}', 401);
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
    const id = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL)').run();
    if (req.method === 'GET') {
      const row = await env.DB.prepare('SELECT data FROM users WHERE id = ?').bind(id).first();
      return reply(row ? row.data : 'null');
    }
    if (req.method !== 'PUT') return reply('{}', 405);
    const data = await req.text();
    let updated;
    try { updated = JSON.parse(data).updated; } catch {}
    if (!Number.isFinite(updated) || data.length > 500000) return reply('{"error":"bad data"}', 400);
    await env.DB.prepare('INSERT INTO users VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET data = ?2, updated = ?3 WHERE ?3 > users.updated').bind(id, data, updated).run();
    return reply('{"ok":true}');
  }
};
