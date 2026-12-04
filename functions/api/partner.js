// GET /api/partner?k=KEY -> a partner's own order counts. No customer details, ever.
import { json, fail, db, limited, ip, CREDITED } from '../../server/lib.js';
import { partnerStats } from './admin/partners.js';

export async function onRequestGet({ request, env }) {
  if (await limited(env, `partner:${ip(request)}`, 60, 3600)) return fail('Too many tries. Please try again later.', 429);
  const k = new URL(request.url).searchParams.get('k') || '';
  if (!/^[\w-]{12,40}$/.test(k)) return fail('This link is not valid.', 404);
  const d = await db(env);
  const p = await d.prepare('SELECT code, name FROM partners WHERE key = ?').bind(k).first();
  if (!p) return fail('This link is not valid.', 404);
  const { results } = await d.prepare(`SELECT day, pack_q FROM orders WHERE ref = ? AND ${CREDITED} ORDER BY created_at DESC LIMIT 50`).bind(p.code).all();
  return json({ ok: true, name: p.name, link: `https://fastfindlabel.com/?ref=${p.code}`, ...(await partnerStats(d, p.code)), recent: results || [] });
}
