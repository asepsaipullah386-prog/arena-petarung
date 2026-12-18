// POST -> tiket pertandingan (waktu mulai dicatat server)
import crypto from 'node:crypto';
import { bearer, readSession, loadPlayer, savePlayer, send } from './_lib.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST saja' });
  const s = readSession(bearer(req)); if (!s) return send(res, 401, { error: 'sesi' });
  const rec = await loadPlayer(s.sub); if (!rec) return send(res, 401, { error: 'pemain' });
  const id = crypto.randomBytes(8).toString('hex');
  rec.tix = [...(rec.tix || []).filter(t => Date.now() - t.t < 3600e3).slice(-4), { id, t: Date.now() }];
  await savePlayer(s.sub, rec); send(res, 200, { ticket: id });
}
