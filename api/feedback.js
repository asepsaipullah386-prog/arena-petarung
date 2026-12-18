// POST {type,text,name} (dengan sesi Tamu) -> simpan kritik & saran. GET ?key=ADMIN_KEY -> daftar semua pesan (admin).
import crypto from 'node:crypto';
import { put, list } from '@vercel/blob';
import { readSession, bearer, loadPlayer, savePlayer, clean, send } from './_lib.js';
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const key = String(req.query.key || ''), ok = process.env.ADMIN_KEY || '';
    if (!ok || key.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(key), Buffer.from(ok))) return send(res, 403, { error: 'Kode admin salah' });
    const out = []; let cursor;
    do { const r = await list({ prefix: 'feedback/', cursor, limit: 1000 }); cursor = r.hasMore ? r.cursor : null; const got = await Promise.all(r.blobs.map(b => fetch(b.url).then(x => x.ok ? x.json() : null).catch(() => null))); out.push(...got.filter(Boolean)); } while (cursor);
    out.sort((a, b) => b.t - a.t); return send(res, 200, { items: out });
  }
  if (req.method !== 'POST') return send(res, 405, { error: 'POST saja' });
  const ses = readSession(bearer(req)); if (!ses) return send(res, 401, { error: 'Sesi tidak valid' });
  const b = req.body || {}, text = clean(b.text, 600), type = ['saran', 'bug', 'kritik'].includes(b.type) ? b.type : 'saran';
  if (text.length < 3) return send(res, 400, { error: 'Tulis minimal 3 huruf.' });
  const rec = await loadPlayer(ses.sub); const now = Date.now();
  if (rec && rec.lastFb && now - rec.lastFb < 60e3) return send(res, 429, { error: 'Tunggu sebentar sebelum kirim lagi.' });
  if (rec) { rec.lastFb = now; await savePlayer(ses.sub, rec); }
  const item = { t: now, type, text, name: clean(b.name, 16) || rec?.name || 'Tamu' };
  await put('feedback/' + now + '-' + crypto.randomBytes(4).toString('hex') + '.json', JSON.stringify(item), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  send(res, 200, { ok: true });
}
