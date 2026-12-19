// GET peringkat mingguan & global
import { allPlayers, weekId, send, seasonId, seasonEnd, TIERS } from './_lib.js';
export default async function handler(req, res) {
  const ps = await allPlayers(), wk = weekId();
  const rows = ps.filter(r => r.total > 0).map(r => ({ name: r.name || 'Petarung', total: r.total, week: r.weekId === wk ? r.week : 0, wins: r.wins || 0, losses: r.losses || 0 }));
  const sid = seasonId(), season = ps.filter(r => r.rpSeason === sid && r.rp > 0).sort((a, b) => b.rp - a.rp).slice(0, 50).map((r, i) => ({ name: r.name || 'Petarung', rp: r.rp, wins: r.wins || 0, losses: r.losses || 0, legend: i < 10 && r.rp >= TIERS[6] }));
  send(res, 200, { weekId: wk, players: ps.length, season, seasonId: sid, endsAt: seasonEnd(sid), week: rows.filter(r => r.week > 0).sort((a, b) => b.week - a.week).slice(0, 50), all: [...rows].sort((a, b) => b.total - a.total).slice(0, 50) }, 'public, s-maxage=20');
}
