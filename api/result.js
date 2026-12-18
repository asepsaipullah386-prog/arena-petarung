// POST hasil pertandingan -> poin dihitung & dicek server
import { bearer, readSession, loadPlayer, savePlayer, send, clean, weekId, today, validRounds, points, MIN_DUR, MIN_GAP, DAY_CAP } from './_lib.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST saja' });
  const s = readSession(bearer(req)); if (!s) return send(res, 401, { error: 'sesi' });
  const rec = await loadPlayer(s.sub); if (!rec) return send(res, 401, { error: 'pemain' });
  const b = req.body || {}, now = Date.now();
  if (b.name) rec.name = clean(b.name, 16) || rec.name;
  const wk = weekId(); if (rec.weekId !== wk) { rec.weekId = wk; rec.week = 0; }
  if (rec.day?.date !== today()) rec.day = { date: today(), n: 0 };
  let gained = 0, why = '';
  const tk = (rec.tix || []).find(t => t.id === b.tk);
  if (!tk) why = 'tanpa tiket';
  else if (now - tk.t < MIN_DUR * 1000) why = 'terlalu cepat';
  else if (rec.lastAt && now - rec.lastAt < MIN_GAP * 1000) why = 'jeda';
  else if (rec.day.n >= DAY_CAP) why = 'batas harian';
  else if (!['versus', 'arcade', 'online', 'turnamen'].includes(b.mode)) why = 'mode';
  else if (!validRounds(b)) why = 'skor tidak sah';
  else {
    gained = points({ ...b, win: !!b.win });
    rec.total += gained; rec.week += gained; rec.plays = (rec.plays || 0) + 1; rec.lastAt = now; rec.day.n++;
    if (b.win) rec.wins++; else rec.losses++;
  }
  if (tk) rec.tix = rec.tix.filter(t => t !== tk);
  rec.lastSeen = now; await savePlayer(s.sub, rec);
  send(res, 200, { gained, why, total: rec.total, week: rec.week });
}
