// Server Arena Bertanding: sesi Tamu bertanda tangan, data pemain di Vercel Blob, poin dihitung server.
import crypto from 'node:crypto';
import { put, list } from '@vercel/blob';

const KEY = crypto.createHash('sha256').update('ab-session:' + (process.env.BLOB_READ_WRITE_TOKEN || '')).digest();
const b64u = b => Buffer.from(b).toString('base64url');
export function signSession(p) { const body = b64u(JSON.stringify(p)); return body + '.' + crypto.createHmac('sha256', KEY).update(body).digest('base64url'); }
export function readSession(tok) {
  if (typeof tok !== 'string' || !tok.includes('.')) return null;
  const [body, sig] = tok.split('.'); const ok = crypto.createHmac('sha256', KEY).update(body).digest('base64url');
  if (!sig || sig.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(ok))) return null;
  try { const p = JSON.parse(Buffer.from(body, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch (e) { return null; }
}
export const bearer = req => { const h = req.headers.authorization || ''; return h.startsWith('Bearer ') ? h.slice(7) : null; };
const pid = sub => crypto.createHash('sha256').update('ab-player:' + sub).update(KEY).digest('hex').slice(0, 32);
const pathOf = sub => 'players/' + pid(sub) + '.json';
export async function loadPlayer(sub) { const p = pathOf(sub); const { blobs } = await list({ prefix: p, limit: 1 }); const b = blobs.find(x => x.pathname === p); if (!b) return null; const r = await fetch(b.url + '?v=' + new Date(b.uploadedAt).getTime()); return r.ok ? r.json() : null; }
export async function savePlayer(sub, rec) { await put(pathOf(sub), JSON.stringify(rec), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 }); }
export async function allPlayers() {
  const out = []; let cursor;
  do { const r = await list({ prefix: 'players/', cursor, limit: 1000 }); cursor = r.hasMore ? r.cursor : null; const got = await Promise.all(r.blobs.map(b => fetch(b.url + '?v=' + new Date(b.uploadedAt).getTime()).then(x => x.ok ? x.json() : null).catch(() => null))); out.push(...got.filter(Boolean)); } while (cursor);
  return out;
}
export function weekId(d = new Date()) { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3); const y = t.getUTCFullYear(); const f = new Date(Date.UTC(y, 0, 4)); return y + '-W' + String(1 + Math.round(((t - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7)).padStart(2, '0'); }
export const today = (d = new Date()) => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
export const clean = (s, n = 40) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
export const num = (v, max = 1e9) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(0, Math.min(max, x)) : 0; };
export function send(res, code, obj, cache) { res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', cache || 'no-store'); res.status(code).send(JSON.stringify(obj)); }

// ---- poin peringkat (hanya server yang menghitung) ----
export const MULT = { mudah: 1, sedang: 1.5, sulit: 2, online: 2 };
export const MIN_DUR = 25, MIN_GAP = 20, DAY_CAP = 80;
export function validRounds(r) { const a = num(r.myRounds, 9), b = num(r.oppRounds, 9); return r.win ? a === 2 && b <= 1 : b === 2 && a <= 1; }
export function points(r) {
  const m = MULT[r.mode === 'online' ? 'online' : r.diff] || 1;
  let p = (r.win ? 100 : 20) + (r.win && r.perfect ? 50 : 0);
  p = Math.round(p * m);
  if (r.win && r.mode === 'arcade' && r.stageClear) p += 200;
  if (r.win && r.mode === 'turnamen' && r.champion) p += 300;
  return p;
}
