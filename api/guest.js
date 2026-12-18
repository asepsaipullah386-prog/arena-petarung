// POST {name} -> sesi Tamu untuk peringkat online
import crypto from 'node:crypto';
import { signSession, savePlayer, clean, send } from './_lib.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST saja' });
  const now = Date.now(), sub = 'guest:' + crypto.randomBytes(9).toString('base64url');
  await savePlayer(sub, { sub, name: clean((req.body || {}).name, 16), firstSeen: now, lastSeen: now, total: 0, week: 0, weekId: '', wins: 0, losses: 0, plays: 0, tix: [], day: { date: '', n: 0 } });
  send(res, 200, { session: signSession({ sub, exp: now + 730 * 864e5 }) });
}
