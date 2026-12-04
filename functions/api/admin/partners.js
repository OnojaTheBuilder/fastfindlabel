// Partners who share their own link (fastfindlabel.com/?ref=code) and get credit for the orders it brings.
// GET    /api/admin/partners                 -> list with order counts
// POST   /api/admin/partners {name, code?}   -> add a partner (code made from the name if left out)
// DELETE /api/admin/partners {code}          -> remove a partner (their past orders keep the tag)
import { json, fail, db, requireAdmin, normRef, CREDITED, today } from '../../../server/lib.js';

const newKey = () => { const b = crypto.getRandomValues(new Uint8Array(12)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

export async function partnerStats(d, code) {
  const month = today().slice(0, 7);
  const r = await d.prepare(`SELECT COUNT(*) AS orders, COALESCE(SUM(pack_q),0) AS labels,
      COALESCE(SUM(CASE WHEN substr(day,1,7) = ? THEN 1 ELSE 0 END),0) AS month
      FROM orders WHERE ref = ? AND ${CREDITED}`).bind(month, code).first();
  return { orders: r.orders, labels: r.labels, month: r.month };
}

export async function onRequestGet({ request, env }) {
  const no = await requireAdmin(request, env); if (no) return no;
  const d = await db(env);
  const { results } = await d.prepare('SELECT code, name, key, created_at FROM partners ORDER BY created_at').all();
  const partners = [];
  for (const p of results || []) partners.push({ ...p, ...(await partnerStats(d, p.code)) });
  return json({ ok: true, partners });
}

export async function onRequestPost({ request, env }) {
  const no = await requireAdmin(request, env); if (no) return no;
  const b = await request.json().catch(() => ({}));
  const name = String(b.name ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) return fail('Please type the partner\'s name.');
  const code = normRef(b.code || name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
  if (!code) return fail('Please use letters and numbers for the link name.');
  const d = await db(env);
  if (await d.prepare('SELECT 1 FROM partners WHERE code = ?').bind(code).first()) return fail(`The link name "${code}" is already used. Try another.`);
  await d.prepare('INSERT INTO partners (code, name, key, created_at) VALUES (?, ?, ?, ?)').bind(code, name, newKey(), new Date().toISOString()).run();
  return json({ ok: true, code });
}

export async function onRequestDelete({ request, env }) {
  const no = await requireAdmin(request, env); if (no) return no;
  const b = await request.json().catch(() => ({}));
  const code = normRef(b.code);
  if (!code) return fail('Nothing to remove.');
  const d = await db(env);
  await d.prepare('DELETE FROM partners WHERE code = ?').bind(code).run();
  return json({ ok: true });
}
