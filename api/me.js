// GET: Poin Peringkat, season & hadiah season milik pemain ini. POST {claim:true}: hadiah sudah diterima.
import { bearer, readSession, loadPlayer, savePlayer, send, seasonRoll, seasonId, seasonEnd } from './_lib.js';
export default async function handler(req, res) {
  const s = readSession(bearer(req)); if (!s) return send(res, 401, { error: 'sesi' });
  const rec = await loadPlayer(s.sub); if (!rec) return send(res, 401, { error: 'pemain' });
  let dirty = await seasonRoll(rec);
  if (req.method === 'POST' && (req.body || {}).claim && rec.reward) { rec.reward = null; dirty = true; }
  if (dirty) await savePlayer(s.sub, rec);
  send(res, 200, { rp: rec.rp, season: seasonId(), endsAt: seasonEnd(seasonId()), reward: rec.reward || null, badges: rec.badges || [] });
}
