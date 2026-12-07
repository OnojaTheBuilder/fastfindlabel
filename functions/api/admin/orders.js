// GET  /api/admin/orders?filter=unprinted|printed|shipped|check|all   -> paid orders (newest first)
// POST /api/admin/orders {ids:[...], status:"printed"|"shipped"|"paid"|"refunded"}  or  {ids:[...], credit:"<partner code>"|""}
import { json, fail, db, requireAdmin, getSettings, paidToday, reconcile } from '../../../server/lib.js';
export const FILTERS = {
  unprinted: "status = 'paid'", printed: "status = 'printed'", shipped: "status = 'shipped'",
  check: "status = 'check'", refunded: "status = 'refunded'", all: "status != 'pending'"
};
export async function onRequestGet({ request, env }) {
  const no = await requireAdmin(request, env); if (no) return no;
  const f = new URL(request.url).searchParams.get('filter') || 'unprinted';
  const where = FILTERS[f] || FILTERS.unprinted;
  const d = await db(env);
  try { await reconcile(env); } catch (e) { console.log('reconcile failed', e && e.message); }
  const { results } = await d.prepare(`SELECT * FROM orders WHERE ${where} ORDER BY created_at DESC LIMIT 1000`).all();
  const counts = {};
  for (const [k, w] of Object.entries(FILTERS)) counts[k] = (await d.prepare(`SELECT COUNT(*) AS n FROM orders WHERE ${w}`).first()).n;
  let partners = [];
  try { partners = (await d.prepare('SELECT code, name FROM partners ORDER BY created_at').all()).results || []; } catch {}
  return json({ ok: true, orders: results || [], partners, counts, settings: await getSettings(env), today: await paidToday(env), env: env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox' });
}
const STAMP = { printed: 'printed_at', shipped: 'shipped_at' };
export async function onRequestPost({ request, env }) {
  const no = await requireAdmin(request, env); if (no) return no;
  const b = await request.json().catch(() => ({}));
  const ids = Array.isArray(b.ids) ? b.ids.filter((x) => /^FFL-[\w-]{4,20}$/.test(x)).slice(0, 500) : [];
  const d = await db(env), now = new Date().toISOString();
  // Bob sets or fixes who gets credit for an order: {ids, credit: "<partner code>" | ""} ("" = nobody)
  if (ids.length && typeof b.credit === 'string') {
    const code = b.credit.trim().toLowerCase();
    if (code && !(await d.prepare('SELECT 1 FROM partners WHERE code = ?').bind(code).first())) return fail('That partner was not found.');
    await d.batch(ids.map((id) => d.prepare('UPDATE orders SET ref = ? WHERE id = ?').bind(code || null, id)));
    return json({ ok: true, updated: ids.length });
  }
  if (!ids.length || !['printed', 'shipped', 'paid', 'refunded'].includes(b.status)) return fail('Nothing to update.');
  const col = STAMP[b.status];
  await d.batch(ids.map((id) => d.prepare(`UPDATE orders SET status = ?${col ? `, ${col} = COALESCE(${col}, ?)` : ''} WHERE id = ? AND status != 'pending'`)
    .bind(...(col ? [b.status, now, id] : [b.status, id]))));
  return json({ ok: true, updated: ids.length });
}
