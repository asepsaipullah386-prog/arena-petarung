// Arena Bertanding: menu, mode permainan, kontrol, koin, toko, peringkat online, lawan teman.
import { Arena, Match, CHARS, ARENAS, MINI, DIFF, preload, snd, music, musicNow, audio, Showcase } from './game.js';
const show3d = new Showcase();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- profil (tersimpan di HP) ----------
const KEY = 'ab_v1';
const P0 = { name: '', coins: 50, wins: 0, losses: 0, owned: ['biru'], aura: 'biru', char: 0, set: { music: 1, sfx: 1, voice: 1, gfx: 'tinggi' } };
let me; try { me = Object.assign({}, P0, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { me = { ...P0 }; }
me.set = Object.assign({}, P0.set, me.set);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { } paintMe(); };
const AURA = [{ id: 'biru', name: 'Biru Petir', col: '#4df3ff', price: 0 }, { id: 'merah', name: 'Merah Api', col: '#ff4d4d', price: 150 }, { id: 'hijau', name: 'Hijau Racun', col: '#4dff88', price: 150 }, { id: 'ungu', name: 'Ungu Gaib', col: '#b46bff', price: 200 }, { id: 'emas', name: 'Emas Juara', col: '#ffd21f', price: 300 }, { id: 'putih', name: 'Putih Suci', col: '#ffffff', price: 250 }];
const auraCol = () => (AURA.find(a => a.id === me.aura) || AURA[0]).col;
me.set.voice ??= 1; audio.music = !!me.set.music; audio.sfx = !!me.set.sfx; audio.voice = me.set.voice !== 0;

// ---------- arena 3D ----------
const arena = new Arena($('c')); arena.gfx(me.set.gfx);
// laptop tanpa akselerasi grafis (Chrome memakai SwiftShader) -> paksa ringan & beri tahu
try { const gl = arena.R.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) { arena.slow = true; arena.R.setPixelRatio(.6); setTimeout(() => { const n = document.createElement('div'); n.className = 'gpuTip'; n.innerHTML = 'Game berat karena <b>akselerasi grafis</b> Chrome mati. Buka <b>chrome://settings/system</b>, nyalakan <b>"Gunakan akselerasi grafis"</b>, lalu Luncurkan ulang.'; n.onclick = () => n.remove(); document.body.appendChild(n); }, 1500); } } catch (e) { }
let match = null, last = performance.now();
let fpsT = 0, fpsN = 0, autoOK = true;
function loop(now) { requestAnimationFrame(loop); const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
  if (match && match.state === 'fight' && !paused && autoOK && raw < .5) { fpsT += raw; fpsN++; if (fpsT > 2.5) { if (fpsN / fpsT < 50) autoOK = arena.autoDown(); fpsT = 0; fpsN = 0; } } if (match && !paused) match.step(dt, now); arena.frame(dt, now, match && match.state === 'fight'); }
requestAnimationFrame(loop);
let ready = false;
preload(p => { $('loadBar').style.width = Math.round(p * 100) + '%'; window.introProg?.(p); }).then(() => { ready = true; window.introProg?.(1); $('loadTx').textContent = 'Siap bertarung!'; setTimeout(() => $('loadBox').hidden = true, 900); }).catch(() => { $('loadTx').textContent = 'Gagal memuat petarung. Periksa internet lalu muat ulang.'; window.introProg?.(1); });

// ---------- layar ----------
const SCR = ['nameS', 'home', 'select', 'advS', 'path', 'room', 'rank', 'shop', 'charShop', 'set'];
let stack = [];
function show(id, push = true) { for (const s of SCR) $(s).hidden = s !== id; if (id === 'home' && !me.tourDone) setTimeout(startTour, 600); if (['home', 'select', 'rank', 'shop', 'charShop', 'set', 'path', 'room', 'nameS', 'advS'].includes(id)) menuMusic(); if (push && stack.at(-1) !== id) stack.push(id); if (id === 'home') stack = ['home']; }
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { snd(500, .05, 'triangle', .06); stack.pop(); if (stack.at(-1) === 'room' || stack.at(-1) === undefined) stack = ['home']; leaveRoom(); show(stack.at(-1) || 'home', false); });
const RANKS = [['BRONZE', '#d08a4c', 0], ['SILVER', '#cfd8e2', 300], ['GOLD', '#ffd23a', 600], ['PLATINUM', '#6ff0d8', 900], ['DIAMOND', '#7ec4ff', 1200], ['MASTER', '#c58cff', 1500], ['IMMORTAL', '#ff5a4a', 1800], ['LEGEND', '#ffcf3a', 2100]];
const rpOf = () => (me.rp ??= Math.max(0, (me.wins || 0) * 25 - (me.losses || 0) * 10));
function tierOf(rp) { let t = 0; RANKS.forEach((r, i) => { if (i < 7 && rp >= r[2]) t = i; }); return me.legend && rp >= RANKS[6][2] ? 7 : t; } // Legend = Top 10 season
function rankOf(rp) { const t = tierOf(rp), r = RANKS[t], sub = t === RANKS.length - 1 ? 3 : Math.min(3, 1 + Math.floor((rp - r[2]) / 100)); return [t === RANKS.length - 1 ? r[0] : r[0] + ' ' + ['III', 'II', 'I'][sub - 1], r[1], t, sub]; }
// lencana peringkat (SVG buatan sendiri)
function badge(t, sz = 64, pips = -1) {
  const C = [['#f2b27a', '#a85a24', '#5e2c0c'], ['#f4f8fb', '#9fb0c0', '#4c5966'], ['#fff1a0', '#e6a51c', '#7a4a06'], ['#d8fff6', '#4fd0bd', '#14675d'], ['#dff3ff', '#4ea6f2', '#123f7a'], ['#f0dcff', '#9a5ae6', '#3e1670'], ['#ffd2a0', '#e8402e', '#6e0e08'], ['#fff6c0', '#f0b21e', '#7a4a00']][t];
  const id = 'b' + t + Math.random().toString(36).slice(2, 7), sh = 'M50 14 L80 24 Q80 62 50 84 Q20 62 20 24 Z';
  let x = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient><radialGradient id="${id}g" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  if (t === 6) x += `<path d="M50 0 Q60 10 58 18 Q70 8 72 22 Q84 18 82 34 L18 34 Q16 18 28 22 Q30 8 42 18 Q40 10 50 0Z" fill="#ff8a1e"/><path d="M50 6 Q56 14 54 22 Q64 16 64 28 L36 28 Q36 16 46 22 Q44 14 50 6Z" fill="#ffd23a"/>`;
  if (t >= 4) { const w = t === 7 ? C[1] : C[0]; x += `<g fill="${w}" stroke="${C[2]}" stroke-width="1.5"><path d="M22 30 Q4 22 2 6 Q10 14 14 12 Q8 24 22 22Z M22 40 Q2 38 0 22 Q8 30 14 28 Q6 38 22 34Z"/><path d="M78 30 Q96 22 98 6 Q90 14 86 12 Q92 24 78 22Z M78 40 Q98 38 100 22 Q92 30 86 28 Q94 38 78 34Z"/></g>`; }
  if (t === 1 || t === 2) x += `<g fill="${C[1]}"><path d="M20 70 Q8 56 10 38 Q14 50 22 58Z"/><path d="M80 70 Q92 56 90 38 Q86 50 78 58Z"/></g>`;
  x += `<path d="${sh}" fill="url(#${id})" stroke="${C[2]}" stroke-width="3"/><path d="M50 20 L74 28 Q74 60 50 77 Q26 60 26 28 Z" fill="none" stroke="#fff6" stroke-width="1.5"/>`;
  const M = { 0: `<path d="M50 26 L53 32 L53 66 L50 72 L47 66 L47 32Z M42 36 H58 V39 H42Z" fill="${C[2]}"/>`, 1: `<path d="M36 30 L66 66 M64 30 L34 66" stroke="${C[2]}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="48" r="5" fill="${C[0]}" stroke="${C[2]}" stroke-width="2"/>`, 2: `<path d="M50 28 L56 40 L69 41 L59 50 L62 63 L50 56 L38 63 L41 50 L31 41 L44 40Z" fill="#fff8d0" stroke="${C[2]}" stroke-width="2"/>`, 3: `<path d="M50 30 L62 46 L50 64 L38 46Z" fill="#b8fff0" stroke="${C[2]}" stroke-width="2"/>`, 4: `<path d="M38 38 L44 30 H56 L62 38 L50 64Z" fill="#c8ecff" stroke="${C[2]}" stroke-width="2"/><path d="M38 38 H62 M44 30 L50 64 L56 30" stroke="${C[2]}" stroke-width="1.2" fill="none"/>`, 5: `<path d="M50 30 L60 46 L50 66 L40 46Z" fill="#e3c8ff" stroke="${C[2]}" stroke-width="2"/><path d="M40 24 L44 18 L50 23 L56 18 L60 24Z" fill="#ffd23a"/>`, 6: `<path d="M50 30 L61 44 L50 66 L39 44Z" fill="#ff2a3c" stroke="#ffd23a" stroke-width="2.5"/>`, 7: `<path d="M50 30 Q62 36 66 50 Q58 46 56 52 L50 68 L44 52 Q42 46 34 50 Q38 36 50 30Z" fill="#fff2b0" stroke="${C[2]}" stroke-width="2"/><path d="M38 22 L42 12 L50 19 L58 12 L62 22Z" fill="#ffd23a" stroke="${C[2]}" stroke-width="1.5"/>` };
  x += M[t] + `<ellipse cx="44" cy="34" rx="14" ry="9" fill="url(#${id}g)" opacity=".5"/>`;
  if (pips >= 0) for (let i = 0; i < 3; i++) x += `<rect x="${37 + i * 9.5}" y="88" width="7" height="6" rx="1" fill="${i < pips ? '#fff' : '#ffffff33'}"/>`;
  return `<svg viewBox="0 0 100 ${pips >= 0 ? 96 : 88}" width="${sz}" height="${sz * (pips >= 0 ? .96 : .88)}">${x}</svg>`;
}
function tierRow() { const rp = rpOf(), [, , ct, sub] = rankOf(rp); return '<div class="tiers">' + RANKS.map((r, i) => `<div class="tr${i === ct ? ' on' : ''}${i > ct ? ' lk' : ''}">${badge(i, 58, i < ct ? 3 : i === ct ? sub : 0)}<b style="color:${r[1]}">${r[0]}</b><span>${i === 7 ? 'TOP 10' : r[2] + '+'}</span></div>`).join('') + '</div>' + (ct < RANKS.length - 1 ? `<p class="note" style="text-align:center">Poin Peringkat kamu <b style="color:#ffd23a">${rp}</b> · ${ct === 6 ? 'masuk 10 besar season untuk jadi LEGEND' : 'butuh ' + (RANKS[ct + 1][2] - rp) + ' Poin Peringkat lagi ke ' + RANKS[ct + 1][0]}</p>` : `<p class="note" style="text-align:center">Poin Peringkat kamu <b style="color:#ffd23a">${rp}</b> · kamu sudah LEGEND!</p>`) + '<p class="note" style="text-align:center">Menang +25 Poin Peringkat (menang sempurna +10), kalah −10 Poin Peringkat.</p>' + seasonBan(); }
function seasonBan() { if (!SEASON.id) return ''; const d = Math.max(0, Math.ceil((SEASON.endsAt - Date.now()) / 864e5)); return `<div class="seaBan"><b>SEASON ${SEASON.id} &nbsp;·&nbsp; BERAKHIR ${d} HARI LAGI</b><p>Akhir season: hadiah poin sesuai rank + lencana season, lalu Poin Peringkat dipotong setengah. Legend = 10 pemain teratas season ini (minimal 1800 Poin Peringkat).</p></div>`; }
const SEASON = {};
// sinkron Poin Peringkat & hadiah season dari server
async function syncMe() { try { const ss = await session(); if (!ss) return; const r = await fetch('/api/me', { headers: { Authorization: 'Bearer ' + ss } }); if (!r.ok) return; const j = await r.json(); me.rp = j.rp; SEASON.id = j.season; SEASON.endsAt = j.endsAt; save(); paintMe(); if (j.reward) giveReward(j.reward, ss); } catch (e) { } }
function giveReward(rw, ss) { me.coins += rw.coins; (me.badges ||= []).push({ season: rw.season, tier: rw.tier }); save(); paintMe(); pop('Season ' + rw.season + ' selesai!', `Rank akhir kamu ${RANKS[rw.tier][0]}. Hadiah 🪙 ${rw.coins} poin sudah masuk. Poin Peringkat dipotong setengah untuk season baru.`); fetch('/api/me', { method: 'POST', headers: { Authorization: 'Bearer ' + ss, 'Content-Type': 'application/json' }, body: JSON.stringify({ claim: true }) }).catch(() => { }); }
function paintMe() { $('meName').textContent = me.name || '-'; $('meCoin').textContent = me.coins; $('meRec').textContent = me.wins + ' M · ' + me.losses + ' K'; $('shopCoin').textContent = me.coins; const [rn, rc, rt, rs] = rankOf(rpOf()); $('meRank').textContent = rn; $('meRank').style.color = rc; $('meShield').innerHTML = badge(rt, 40, rt === 7 ? -1 : rs); }
function pop(t, m, act, fn) { $('popT').textContent = t; $('popM').textContent = m; $('popAct').hidden = !act; $('popAct').textContent = act || ''; $('popAct').onclick = () => { $('pop').hidden = true; fn?.(); }; $('popOk').textContent = act ? 'Batal' : 'OK'; $('pop').hidden = false; } $('popOk').onclick = () => $('pop').hidden = true;
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { snd(720, .05, 'triangle', .06); const x = b.dataset.x;
  if (x === 'feedback') return openFb();
  else if (x === 'admin') pop('Chat Admin', 'Kirim pesan ke admin lewat email: asepsaipullah386@gmail.com');
  else if (x === 'tokochar') { paintCharShop(); show('charShop'); }
  else if (x === 'iklan') pop('Iklan +10 Poin', 'Tonton iklan untuk dapat 10 poin. Fitur ini aktif di versi Play Store.'); });

// ---------- nama wajib ----------
const validName = v => { v = String(v || '').replace(/\s+/g, ' ').trim(); return v.length >= 3 && v.length <= 16 && /^[\p{L}\p{N} ._-]+$/u.test(v) ? v : ''; };
function askName() { $('nameIn').value = me.name || ''; $('nameEr').textContent = ''; const nc = me.nameCh || 0; $('nameNo').hidden = !me.name; $('nameInfo').textContent = !me.name ? '' : nc < 2 ? `Ganti nama gratis tersisa ${2 - nc} kali. Setelah itu setiap ganti nama dipotong 200 poin.` : `Ganti nama gratis sudah habis. Ganti nama sekarang dipotong 200 poin (poin kamu ${me.coins}).`; show('nameS', false); setTimeout(() => $('nameIn').focus(), 80); }
$('nameOk').onclick = () => { const v = validName($('nameIn').value); if (!v) { $('nameEr').textContent = 'Minimal 3 huruf. Pakai huruf, angka, spasi, titik atau strip.'; return; } if (me.name && v !== me.name) { const nc = me.nameCh || 0; if (nc >= 2) { if (me.coins < 200) { $('nameEr').textContent = 'Poin tidak cukup. Ganti nama butuh 200 poin.'; return; } me.coins -= 200; } me.nameCh = nc + 1; } me.name = v; save(); paintMe(); show('home'); };
$('nameNo').onclick = () => show('home');
$('nameIn').onkeydown = e => { if (e.key === 'Enter') $('nameOk').click(); };
$('meEdit').onclick = askName;

// ---------- menu utama ----------
const PRICE = { josh: 300, shadee: 500, kyra: 500, basalt: 800, krant: 800, darius: 800, zora: 800 };
if (!Array.isArray(me.chars)) me.chars = ['xinn', 'yush'];
const owns = i => !!me.admin || me.chars.includes(CHARS[i].id), ownedIdx = () => CHARS.map((_, i) => i).filter(owns);
if (!owns(me.char || 0)) me.char = CHARS.findIndex(c => c.id === 'yush');
function buyChar(i, after) { const c = CHARS[i], pr = PRICE[c.id] || 500;
  if (me.coins < pr) return pop('Gold kurang', `${c.name} harganya 🪙 ${pr}. Gold kamu 🪙 ${me.coins}. Menangkan pertandingan untuk dapat gold.`);
  pop('Beli ' + c.name + '?', `Harga 🪙 ${pr}. Gold kamu 🪙 ${me.coins}.`, 'Beli', () => { me.coins -= pr; me.chars.push(c.id); save(); snd(1200, .15, 'triangle', .1); after?.(); pop(c.name + ' terbuka!', 'Sekarang ' + c.name + ' bisa dimainkan.'); }); }
let mode = 'versus', diff = 'sedang', pick = me.char || 0, run = null, wStep = 0, wPick = [0, 1];
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
  snd(660, .06, 'triangle', .07); const g = b.dataset.go;
  if (!ready && ['adv', 'arcade', 'versus', 'train', 'tourn', 'room', 'watch'].includes(g)) { $('loadTx').textContent = 'Tunggu sebentar, petarung masih dimuat...'; return; }
  if (g === 'adv') { mode = 'adv'; if (!owns(pick)) pick = ownedIdx()[0]; return paintAdv(); }
  if (g === 'rank') return openRank();
  if (g === 'shop') { paintShop(); return show('shop'); }
  if (g === 'set') { paintSet(); return show('set'); }
  mode = g; openSelect();
});
function openSelect() {
  $('selTitle').textContent = { adv: 'Petualangan: pilih petarung', arcade: 'Arcade: pilih petarung', versus: 'Versus: pilih petarung', room: 'Lawan Teman: pilih petarung', train: 'Latihan: pilih petarung', tourn: 'Turnamen: pilih petarung', watch: 'Komputer vs Komputer: pilih petarung kiri' }[mode];
  $('diffSeg').hidden = mode !== 'versus' && mode !== 'watch';
  $('selNote').textContent = { adv: 'Petarung ini yang kamu pakai di semua tahap petualangan.', arcade: 'Kalahkan 3 lawan berturut-turut. Lawan makin kuat di tiap tahap.', versus: 'Satu pertandingan, menang 2 ronde.', room: 'Setelah memilih, buat room atau gabung ke room teman.', train: 'Belajar semua tombol bersama boneka latihan.', tourn: '8 petarung. Menang 3 kali untuk jadi juara.', watch: 'Pilih petarung untuk Komputer 1, lalu Komputer 2. Tidak mengubah koin & peringkat.' }[mode];
  if (!owns(pick)) pick = ownedIdx()[0];
  if (mode === 'watch') { const oi = ownedIdx(); wStep = 0; wPick = [pick, oi.find(i => i !== pick) ?? pick]; $('selTitle').textContent = 'Komputer 1 (kiri): pilih petarung'; $('selGo').textContent = 'Lanjut'; } else $('selGo').textContent = 'Mulai';
  paintChars(); selTab('c'); show('select');
}
const STATS = { josh: [7, 9, 7, 6], xinn: [8, 7, 9, 7], yush: [8, 8, 9, 7], shadee: [6, 8, 8, 6], kyra: [6, 8, 8, 7], basalt: [8, 6, 7, 9], krant: [9, 6, 6, 8], darius: [9, 7, 6, 7], zora: [7, 8, 9, 6] };
const stHtml = c => (STATS[c.id] || [7, 7, 7, 7]).map((v, k) => `<span>${['POWER', 'SPEED', 'TEKNIK', 'DEFENSE'][k]}</span><u>${Array.from({ length: 10 }, (_, n) => `<s class="${n < v ? 'f' : ''}"></s>`).join('')}</u>`).join('');
function paintChars() {
  const cur = mode === 'watch' ? wPick[wStep] : pick, two = mode === 'watch' && wStep === 1;
  $('chars').innerHTML = CHARS.map((c, i) => `<button class="ch${i === (two ? wPick[0] : cur) ? ' sel' : ''}${two && i === wPick[1] ? ' sel2' : ''}${owns(i) ? '' : ' lock'}" data-i="${i}"><img src="${c.img}" alt=""><b>${owns(i) ? esc(c.name) : '🪙 ' + (PRICE[c.id] || 500)}</b></button>`).join('') + '<button class="ch rnd" data-i="r">?<b>Acak</b></button>';
  $('chars').querySelectorAll('.ch').forEach(b => b.onclick = () => { const oi = ownedIdx(), v = b.dataset.i === 'r' ? oi[Math.floor(Math.random() * oi.length)] : +b.dataset.i; if (!owns(v)) return buyChar(v, () => { if (mode === 'watch') wPick[wStep] = v; else { pick = v; me.char = v; save(); } paintChars(); }); if (mode === 'watch') wPick[wStep] = v; else { pick = v; me.char = pick; save(); } snd(720, .05, 'triangle', .06); paintChars(); });
  const p1 = mode === 'watch' ? wPick[0] : pick, c1 = CHARS[p1];
  $('p1Name').textContent = c1.name; $('p1Sub').textContent = 'SUPER: ' + c1.ulti; $('p1St').innerHTML = stHtml(c1);
  const showP2 = two, c2 = CHARS[wPick[1]];
  $('p2Tag').textContent = mode === 'watch' ? 'CPU 2' : mode === 'room' ? 'P2' : 'CPU'; $('p2cv').hidden = !showP2; $('p2Q').hidden = showP2;
  $('p2Name').textContent = showP2 ? c2.name : '???'; $('p2Sub').textContent = showP2 ? 'SUPER: ' + c2.ulti : '\u00a0'; $('p2St').innerHTML = showP2 ? stHtml(c2) : stHtml({ id: '-' }).replace(/ class="f"/g, ' class=""');
  show3d.attach([[$('p1cv'), p1, .35], ...(showP2 ? [[$('p2cv'), wPick[1], -.35]] : [])], p1);
}
// ---------- arena: gambar, kunci, beli dengan poin ----------
const AR_PRICE = { atap: 200, pasar: 200, dojo: 200, gunung: 400, karang: 400, hutan: 400, padang: 400, gua: 400 };
if (!Array.isArray(me.arenas)) me.arenas = ['gang', 'pantai'];
const ownsAr = id => !!me.admin || me.arenas.includes(id);
if (me.arena && me.arena !== 'acak' && !ownsAr(me.arena)) me.arena = 'acak';
function buyArena(id, after) { const a = ARENAS.find(x => x.id === id), pr = AR_PRICE[id] || 300;
  if (me.coins < pr) return pop('Poin kurang', `Arena ${a.name} harganya 🪙 ${pr} poin. Poin kamu 🪙 ${me.coins}. Menangkan pertandingan untuk dapat poin.`);
  pop('Beli arena ' + a.name + '?', `Harga 🪙 ${pr} poin. Poin kamu 🪙 ${me.coins}.`, 'Beli', () => { me.coins -= pr; me.arenas.push(id); save(); paintMe(); snd(1200, .15, 'triangle', .1); after?.(); pop('Arena terbuka!', 'Sekarang ' + a.name + ' bisa dipakai bertanding.'); }); }
function paintArena() { const cur = me.arena || 'acak';
  $('arenas').innerHTML = ARENAS.map(a => `<button class="ar${a.id === cur ? ' sel' : ''}${ownsAr(a.id) ? '' : ' lock'}" data-a="${a.id}" style="background-image:url(ar/${a.id}.webp)"><b>${ownsAr(a.id) ? esc(a.name) : esc(a.name) + '<br>🪙 ' + AR_PRICE[a.id]}</b></button>`).join('') + `<button class="ar rnd${cur === 'acak' ? ' sel' : ''}" data-a="acak">?<b>Acak</b></button>`;
  $('arNow').textContent = '· ' + (cur === 'acak' ? 'Acak' : ARENAS.find(a => a.id === cur)?.name || '');
  $('arenas').querySelectorAll('.ar').forEach(b => b.onclick = () => { const id = b.dataset.a, pickIt = () => { me.arena = id; save(); paintArena(); if (id !== 'acak') arena.build(id); snd(720, .05, 'triangle', .06); }; if (id !== 'acak' && !ownsAr(id)) return buyArena(id, pickIt); pickIt(); }); }
function selTab(t) { $('selTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('chars').hidden = t !== 'c'; $('arenas').hidden = t !== 'a'; $('selBan').textContent = t === 'c' ? 'PILIH PETARUNGMU' : 'PILIH ARENA'; if (t === 'a') paintArena(); }
$('selTabs').querySelectorAll('button').forEach(b => b.onclick = () => { selTab(b.dataset.tab); snd(600, .05, 'triangle', .05); });
paintArena();
const pickArena = () => { if (me.arena && me.arena !== 'acak' && ownsAr(me.arena)) return me.arena; const L = ARENAS.filter(a => ownsAr(a.id)); return L[Math.floor(Math.random() * L.length)].id; };
$('diffSeg').querySelectorAll('button').forEach(b => b.onclick = () => { diff = b.dataset.d; $('diffSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
$('selGo').onclick = () => {
  snd(880, .08, 'triangle', .08);
  if (mode === 'adv') return paintAdv();
  if (mode === 'versus') return fight({ p2: Math.floor(Math.random() * CHARS.length), ai: diff });
  if (mode === 'train') return fight({ p2: (pick + 1) % CHARS.length, dummy: 'diam' });
  if (mode === 'watch') {
    if (wStep === 0) { wStep = 1; $('selTitle').textContent = 'Komputer 2 (kanan): pilih petarung'; $('selGo').textContent = 'Mulai'; paintChars(); return; }
    return fight({ p1: wPick[0], p2: wPick[1], ai: diff, watch: true, names: ['Komputer 1', 'Komputer 2'] }); }
  if (mode === 'arcade') { run = { kind: 'arcade', stage: 0, list: (() => { const o = CHARS.map((_, i) => i).filter(i => i !== pick).sort(() => Math.random() - .5); return [{ ci: o[0], d: 'mudah' }, { ci: o[1 % o.length], d: 'sedang' }, { ci: pick, d: 'sulit' }]; })() }; return paintPath(); }
  if (mode === 'tourn') return newTourn();
  if (mode === 'room') { $('roomMenu').hidden = false; $('roomHost').hidden = $('roomJoin').hidden = true; show('room'); }
};

// ---------- MODE PETUALANGAN ----------
// tiap tahap: arena berurutan, anak buah datang (beberapa sekaligus), lalu bos muncul setelah semua anak buah kalah
const ADV = [['josh', 'gang'], ['xinn', 'pantai'], ['yush', 'atap'], ['shadee', 'pasar'], ['kyra', 'dojo'], ['darius', 'gunung'], ['krant', 'karang'], ['basalt', 'hutan'], ['zora', 'padang']].map(([b, a], i) => ({ n: i + 1, boss: CHARS.findIndex(c => c.id === b), arena: a, total: 5, on: 2, atk: i < 3 ? 1 : 2, miDif: i < 3 ? 'mudah' : i < 6 ? 'sedang' : 'sulit', bossDif: i < 3 ? 'mudah' : i < 6 ? 'sedang' : 'sulit', reward: 50 + i * 25 }));
let advSel = null;
const advDone = () => (me.adv || {}).done || 0, advStars = i => ((me.adv || {}).stars || {})[i] || 0;
function paintAdv() {
  const done = advDone(), W = Math.min(440, innerWidth - 40), gap = 118, pos = i => [[.2, .5, .8, .5][i % 4] * W, 60 + i * gap];
  if (advSel == null || advSel > done) advSel = Math.min(done, ADV.length - 1);
  const c = CHARS[pick]; $('advMeI').src = c.img; $('advMeN').textContent = c.name;
  $('advStar').textContent = '⭐ ' + ADV.reduce((s, _, i) => s + advStars(i), 0) + '/' + ADV.length * 3;
  const pts = ADV.map((_, i) => pos(i)), H = 60 + (ADV.length - 1) * gap + 70;
  $('advMap').style.height = H + 'px'; $('advMap').style.width = W + 'px'; $('advMap').style.margin = '4px auto 10px';
  $('advMap').innerHTML = `<svg width="${W}" height="${H}"><path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#ffd21f" stroke-width="5" stroke-dasharray="10 10" opacity=".55"/></svg>` +
    ADV.map((s, i) => { const [x, y] = pts[i], lock = i > done, st = advStars(i), b = CHARS[s.boss], an = ARENAS.find(a => a.id === s.arena)?.name || '';
      return `<button class="nd${lock ? ' lock' : ''}${i === done && i < ADV.length ? ' now' : ''}${i === advSel ? ' sel' : ''}" data-s="${i}" style="left:${x}px;top:${y}px"><div class="c" style="background-image:url(ar/${s.arena}.webp)"><i>${i + 1}</i>${lock ? '' : `<img src="${b.img}" alt="">`}</div><small>${esc(an)}</small><u>${lock ? '' : '★'.repeat(st) + '☆'.repeat(3 - st)}</u></button>`; }).join('');
  $('advMap').querySelectorAll('.nd').forEach(b => b.onclick = () => { const i = +b.dataset.s; if (i > done) return pop('Tahap terkunci', 'Selesaikan tahap ' + i + ' dulu untuk membuka tahap ini.'); advSel = i; snd(720, .05, 'triangle', .06); paintAdv(); });
  const s = ADV[advSel], b = CHARS[s.boss], an = ARENAS.find(a => a.id === s.arena)?.name || '', st = advStars(advSel);
  $('advInfo').innerHTML = `<img src="${b.img}" alt=""><div class="tx"><b>Tahap ${s.n} · ${esc(an)}</b><span>Bos: <b style="display:inline;font-size:13px;color:var(--y)">${esc(b.name)}</b> · ${s.total} anak buah (${esc((MINI[b.id] || MINI._).name)})</span><span>Mulai umur 20 · tiap kalah bangkit lebih tua · ${st ? 'Bintang ' + '★'.repeat(st) + '☆'.repeat(3 - st) : 'Hadiah 🪙 ' + s.reward}</span></div><button class="btn" id="advGo">Mulai tahap ${s.n}</button>`;
  $('advGo').onclick = () => advStart(advSel);
  show('advS');
  const nd = $('advMap').querySelector('.nd.sel'); if (nd) setTimeout(() => nd.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
}
$('advCh').onclick = () => { mode = 'adv'; openSelect(); };
function advStart(i) { const s = ADV[i], b = CHARS[s.boss]; run = { kind: 'adv', stage: i };
  fight({ p2: s.boss, ai: s.bossDif, arena: s.arena, oppName: b.name, adv: { n: s.n, total: s.total, on: s.on, atk: s.atk, miDif: s.miDif, bossDif: s.bossDif, miName: 'Bayang ' + b.name } }); }
function advEnd(res, o) {
  music(false); const i = run?.stage ?? 0, s = ADV[i]; me.adv = me.adv || { done: 0, stars: {} }; me.adv.stars = me.adv.stars || {};
  let coin = 0, first = false, st = 0;
  if (res.win) { const ag = res.age || 20; st = ag <= 25 ? 3 : ag <= 40 ? 2 : 1; first = i >= advDone(); if (first) me.adv.done = i + 1; coin = first ? s.reward : 10; me.adv.stars[i] = Math.max(advStars(i), st); me.coins += coin; me.wins++; } else me.losses++;
  save();
  $('resT').textContent = res.win ? (i === ADV.length - 1 && first ? 'PETUALANGAN TAMAT!' : 'TAHAP ' + s.n + ' SELESAI!') : 'KALAH'; $('resT').style.color = res.win ? 'var(--y)' : '#ff8a8a';
  $('resSub').textContent = res.win ? `${'★'.repeat(st)}${'☆'.repeat(3 - st)} · umur akhir ${res.age || 20} tahun · ${res.killed} anak buah dikalahkan` + (first && i < ADV.length - 1 ? ' · Tahap ' + (s.n + 1) + ' terbuka!' : '') : `Umurmu sudah lewat 70 tahun. ${res.killed} anak buah sempat kamu kalahkan.`;
  $('resCoin').textContent = coin; $('resPt').textContent = '-';
  $('resNext').textContent = res.win ? 'Ke peta' : 'Coba lagi';
  $('resNext').onclick = () => { $('result').hidden = true; if (res.win) { closeFight(); advSel = Math.min(advDone(), ADV.length - 1); paintAdv(); } else fight(o); };
  $('result').hidden = false; snd(res.win ? 880 : 220, .4, 'triangle', .12);
}
// ---------- arcade & turnamen ----------
const CPU = ['Bang Jago', 'Si Kilat', 'Mas Tono', 'Kang Ujang', 'Bung Rio', 'Cak Dul', 'Om Bewok', 'Mbak Sri', 'Ucok Baba', 'Daeng Ali'];
function newTourn() {
  const names = CPU.slice().sort(() => Math.random() - .5).slice(0, 7);
  const ents = [{ name: me.name, ci: pick, me: true }, ...names.map(n => ({ name: n, ci: Math.floor(Math.random() * CHARS.length) }))].sort(() => Math.random() - .5);
  run = { kind: 'tourn', rounds: [ents], stage: 0 }; paintPath();
}
function paintPath() {
  const b = $('pathBody');
  if (run.kind === 'arcade') {
    $('pathTitle').textContent = 'Arcade';
    b.innerHTML = '<div class="ladder">' + run.list.map((s, i) => `<div class="step${i === run.stage ? ' now' : i < run.stage ? ' done' : ''}"><img src="${CHARS[s.ci].img}" alt=""><div><b>Tahap ${i + 1}: ${esc(CHARS[s.ci].name)}</b><div class="note">Tingkat ${s.d}${i === 2 ? ' · BOS' : ''}</div></div></div>`).join('') + '</div>';
    $('pathGo').textContent = 'Bertarung: tahap ' + (run.stage + 1);
  } else {
    $('pathTitle').textContent = 'Turnamen';
    const R = run.rounds, lbl = ['Perempat final', 'Semifinal', 'Final'];
    const col = (ents, r) => { let h = '<div class="col">'; for (let i = 0; i < ents.length; i += 2) { const a = ents[i], c = ents[i + 1], nx = R[r + 1]; const w = e => nx && nx.includes(e) ? ' w' : nx ? ' out' : ''; h += `<div class="m"><div class="${a.me ? 'me' : ''}${w(a)}">${esc(a.name)}</div><div class="${c?.me ? 'me' : ''}${c ? w(c) : ''}">${esc(c?.name || '')}</div></div>`; } return h + '</div>'; };
    b.innerHTML = `<p class="note">${lbl[Math.min(run.stage, 2)]}${run.champ ? ' · Juara: ' + esc(run.champ.name) : ''}</p><div class="br">${[0, 1, 2].map(r => R[r] ? col(R[r], r) : '<div class="col"></div>').join('')}</div>`;
    $('pathGo').textContent = run.out ? 'Main lagi' : 'Bertarung: ' + lbl[run.stage];
  }
  show('path');
}
$('pathGo').onclick = () => {
  if (run.kind === 'arcade') { const s = run.list[run.stage]; return fight({ p2: s.ci, ai: s.d, arena: ['gang', 'pasar', 'atap'][run.stage] }); }
  if (run.out || run.champ) return newTourn();
  const ents = run.rounds[run.stage], i = ents.findIndex(e => e.me), opp = ents[i ^ 1];
  fight({ p2: opp.ci, ai: ['mudah', 'sedang', 'sulit'][run.stage], oppName: opp.name });
};
function tournAfter(win) {
  const ents = run.rounds[run.stage], next = [];
  for (let i = 0; i < ents.length; i += 2) { const a = ents[i], b = ents[i + 1]; if (a.me || b.me) next.push(win ? (a.me ? a : b) : (a.me ? b : a)); else next.push(Math.random() < .5 ? a : b); }
  if (!win) { run.out = true; let r = next; while (r.length > 1) { const n = []; for (let i = 0; i < r.length; i += 2) n.push(Math.random() < .5 ? r[i] : r[i + 1]); run.rounds.push(r); r = n; } run.rounds.push(r); run.champ = r[0]; run.stage = 2; return; }
  run.rounds.push(next); run.stage++;
  if (next.length === 1) { run.champ = next[0]; run.stage = 2; }
}

// ---------- pertarungan ----------
// suara penyiar (ElevenLabs) untuk ronde, mulai, K.O., menang
const VO = {}, VAC = new (window.AudioContext || window.webkitAudioContext)();
for (const n of ['round1', 'round2', 'final', 'fight', 'ko', 'perfect', 'youwin', 'draw']) fetch('vo/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => VAC.decodeAudioData(b)).then(buf => VO[n] = buf).catch(() => { });
const vResume = () => { if (VAC.state !== 'running') VAC.resume().catch(() => { }); }; addEventListener('pointerdown', vResume); addEventListener('keydown', vResume);
function voice(t) { if (!t || !audio.sfx) return; const n = t === 'RONDE 1' ? 'round1' : t === 'RONDE 2' ? 'round2' : t === 'RONDE TERAKHIR' || /^RONDE \d/.test(t) ? 'final' : t === 'MULAI!' ? 'fight' : t === 'K.O.!' ? 'ko' : t === 'SEMPURNA!' ? 'perfect' : t === 'SERI' ? 'draw' : / MENANG!?$/.test(t) && !(match && match.cfg.watch) && t.startsWith(me.name + ' ') ? 'youwin' : null; const buf = n && VO[n]; if (!buf) return;
  try { vResume(); const src = VAC.createBufferSource(), g = VAC.createGain(); g.gain.value = .95; src.buffer = buf; src.connect(g).connect(VAC.destination); src.start(); } catch (e) { } }
const ui = {
  names(a, b) { $('n0').textContent = a; $('n1').textContent = b; },
  wins(a, b) { [a, b].forEach((n, k) => $('w' + k).querySelectorAll('i').forEach((i, j) => i.classList.toggle('on', j < n))); },
  say(t) { voice(t); const e = $('msg'); e.textContent = t; e.classList.remove('mpop'); if (t) { void e.offsetWidth; e.classList.add('mpop'); } },
  cap(k, n, c) { const e = $('cap'); if (k < 0) { e.className = ''; document.body.classList.remove('cine'); return; } document.body.classList.add('cine'); e.innerHTML = '<b>' + esc(n) + '</b><span>' + esc(c) + '</span>'; e.className = 'on ' + (k ? 'r' : 'l'); },
  superFx(k, c, col = '#ffd21f') { // sinematik super: ledakan warna + potret + nama super
    let e = $('sfx'); if (!e) { e = document.createElement('div'); e.id = 'sfx'; document.body.appendChild(e); }
    e.style.setProperty('--c', col); e.className = k ? 'r' : ''; e.innerHTML = `<div class="burst"></div><div class="lines"></div><img src="${c.img}" alt=""><b><small>${esc(c.name)}</small>${esc(c.ulti)}</b>`;
    void e.offsetWidth; e.classList.add('go'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('go'), 1050); },
  flash(v = .5) { let e = $('hfl'); if (!e) { e = document.createElement('div'); e.id = 'hfl'; document.body.appendChild(e); } e.style.setProperty('--v', v); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  banner(k, t) { const e = $('ctr' + k); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  combo(k, n) { const e = $('cmb' + k); e.innerHTML = '<b>' + n + '</b> HITS'; e.style.opacity = 1; clearTimeout(e._t); e._t = setTimeout(() => e.style.opacity = 0, 900); },
  hud(P, t, r) { // hanya ubah tampilan yang berubah (hemat untuk laptop/HP lemah)
    const set = (id, prop, v) => { const e = $(id), key = '_' + prop; if (e[key] === v) return; e[key] = v; if (prop === 'w') e.style.width = v; else if (prop === 't') e.textContent = v; else e.classList.toggle(prop, v); };
    for (let k = 0; k < 2; k++) { const hp = Math.max(0, P[k].hp); set('h' + k, 'w', Math.min(100, hp).toFixed(1) + '%'); set('g' + k, 'w', Math.min(100, Math.max(0, hp - 100)).toFixed(1) + '%'); set('x' + k, 'w', Math.min(100, Math.max(0, hp - 200)).toFixed(1) + '%'); set('u' + k, 'w', Math.round(P[k].ul) + '%'); set('j' + k, 'w', Math.round(P[k].jm || 0) + '%'); set('sa' + k, 'full', P[k].ul >= 100); }
    set('time', 't', t === Infinity ? '∞' : String(Math.ceil(t))); set('rnd', 't', typeof r === 'string' ? r : 'RONDE ' + r); const mine = P[net && net.role === 'guest' ? 1 : 0]; set('kSA', 'off', mine.ul < 100); set('kJ', 'off', (mine.jm || 0) < 100); },
};
let paused = false, ticket = null;
function fightUI(on) { $('hud').hidden = $('ctl').hidden = $('pauseB').hidden = !on; for (const s of SCR) if (on) $(s).hidden = true; $('msg').textContent = ''; }
function showVS(cfg) {
  for (let k = 0; k < 2; k++) { const c = CHARS[k ? cfg.p2 : cfg.p1]; $('vsI' + k).src = c.img; $('vsN' + k).textContent = cfg.names[k]; $('vsC' + k).textContent = c.name + ' · ' + c.ulti; }
  $('vsS').textContent = (ARENAS.find(a => a.id === cfg.arena)?.name || '').toUpperCase();
  const v = $('vs'); v.hidden = false; v.classList.remove('go'); void v.offsetWidth; v.classList.add('go'); snd(140, .6, 'sawtooth', .1); setTimeout(() => snd(90, .5, 'square', .12), 450);
}
async function fight(o) {
  if (match) { match.dispose(); match = null; }
  const names = [me.name, o.oppName || (o.ai ? 'Komputer' : CHARS[o.p2].name)];
  if (me.set.orient && curOrient() !== me.set.orient) setOrient(me.set.orient);
  const th = o.arena || pickArena(); arena.build(th);
  music(true, th);
  const cfg = { watch: !!o.watch, arena: th, p1: o.p1 ?? pick, p2: o.p2, names: o.names || names, ai: o.ai || null, dummy: o.dummy || null, adv: o.adv || null, net: o.net || null, aura: o.aura || [auraCol(), '#ff9f43'], onEnd: res => endFight(res, o), onEvent: ev => tutEvent(ev) };
  fightUI(true); ui.say('MEMUAT...'); stack = ['home'];
  if (!o.dummy && !o.watch) startTicket();
  document.body.classList.toggle('watching', !!o.watch);
  const intro = !o.dummy && !o.adv; // petualangan: tanpa layar VS, anak buah muncul lebih dulu
  if (intro) { cfg.hold = true; showVS(cfg); }
  match = new Match(arena, ui, cfg); match.input = input;
  await Promise.all([match.start(), intro ? new Promise(r => setTimeout(r, 1800)) : 0]);
  match?.warm();
  if (intro && match) { ui.say(''); $('vs').classList.add('out'); setTimeout(() => { $('vs').hidden = true; $('vs').classList.remove('out'); }, 450); match.cinema(); }
  if (o.dummy) startTut();
}
function endFight(res, o) {
  music(false); $('tut').hidden = true;
  if (o.watch) { // tontonan: tanpa koin & peringkat
    $('resT').textContent = (res.win ? 'Komputer 1' : 'Komputer 2') + ' MENANG'; $('resT').style.color = 'var(--y)';
    $('resSub').textContent = `Ronde ${res.myRounds}–${res.oppRounds}`; $('resCoin').textContent = '0'; $('resPt').textContent = '-';
    $('resNext').textContent = 'Tonton lagi'; $('resNext').onclick = () => { $('result').hidden = true; fight(Object.assign({}, o, { arena: null })); };
    $('result').hidden = false; return; }
  if (res.adv) return advEnd(res, o);
  const coin = (res.win ? (o.net ? 50 : 30) : 10) + (res.perfect ? 20 : 0);
  let extra = '', bonus = {};
  if (run?.kind === 'arcade' && mode === 'arcade') { if (res.win) { run.stage++; if (run.stage >= run.list.length) { extra = 'Kamu menamatkan Arcade!'; bonus.stageClear = true; me.coins += 100; } } }
  if (run?.kind === 'tourn' && mode === 'tourn') { tournAfter(res.win); if (res.win && run.champ?.me) { extra = 'Kamu JUARA turnamen!'; bonus.champion = true; me.coins += 200; } }
  me.coins += coin; res.win ? me.wins++ : me.losses++; const rp0 = rpOf(), drp = res.win ? 25 + (res.perfect ? 10 : 0) : -10; me.rp = Math.max(0, rp0 + drp); const up = tierOf(me.rp) > tierOf(rp0); save();
  $('resT').textContent = res.win ? 'MENANG!' : 'KALAH'; $('resT').style.color = res.win ? 'var(--y)' : '#ff8a8a';
  $('resSub').textContent = (up ? 'NAIK RANK ke ' + RANKS[tierOf(me.rp)][0] + '! ' : '') + (extra ? extra + ' ' : '') + `Poin Peringkat ${drp > 0 ? '+' : ''}${me.rp - rp0} (total ${me.rp}) · Ronde ${res.myRounds}–${res.oppRounds}` + (res.maxCombo > 1 ? ` · combo terbaik ${res.maxCombo} hit` : '');
  $('resCoin').textContent = coin + (bonus.stageClear ? 100 : 0) + (bonus.champion ? 200 : 0); $('resPt').textContent = '...';
  const md = o.net ? 'online' : mode === 'tourn' ? 'turnamen' : mode;
  submit({ mode: md, diff: o.ai || 'sedang', win: res.win, myRounds: res.myRounds, oppRounds: res.oppRounds, perfect: res.perfect, ...bonus }).then(r => { $('resPt').textContent = r ? '+' + r.gained + ' poin' + (r.why ? ' (' + r.why + ')' : '') : 'offline'; if (r && r.rp != null) { me.rp = r.rp; SEASON.id = r.season; SEASON.endsAt = r.endsAt; save(); paintMe(); if (r.reward) session().then(ss => ss && giveReward(r.reward, ss)); } });
  const cont = (run?.kind === 'arcade' && mode === 'arcade' && res.win && run.stage < run.list.length) || (run?.kind === 'tourn' && mode === 'tourn');
  $('resNext').textContent = o.net ? 'Main lagi' : cont ? 'Lanjut' : 'Main lagi';
  $('resNext').onclick = () => { $('result').hidden = true; if (o.net) { closeFight(); openRoomAgain(); } else if (cont) { closeFight(); paintPath(); } else if (mode === 'arcade') { closeFight(); if (run.stage >= run.list.length) run.stage = 0; paintPath(); } else fight(o); };
  $('result').hidden = false; snd(res.win ? 880 : 220, .4, 'triangle', .12);
}
function closeFight() { if (match) { match.dispose(); match = null; } document.body.classList.remove('watching'); fightUI(false); music(false); $('tut').hidden = true; }
$('resMenu').onclick = () => { $('result').hidden = true; closeFight(); leaveRoom(); show('home'); };
$('pauseB').textContent = '⚙';
$('pauseB').onclick = () => { if (!net) paused = true; $('pauseNote').textContent = net ? 'Main online tidak bisa dijeda.' : 'Game dijeda.'; paintOrient(); $('pause').hidden = false; };
// mode layar: kunci orientasi (perlu layar penuh di HP Android)
const curOrient = () => (screen.orientation?.type || '').startsWith('landscape') || innerWidth > innerHeight ? 'landscape' : 'portrait';
function paintOrient() { const o = curOrient(); $('orientSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.o === o)); }
async function setOrient(o) {
  $('orientNote').textContent = '';
  try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock(o); me.set.orient = o; save(); }
  catch (e) { $('orientNote').textContent = 'Tidak bisa diputar otomatis di perangkat ini. Putar HP secara manual (matikan kunci rotasi).'; }
  setTimeout(paintOrient, 400);
}
$('orientSeg').querySelectorAll('button').forEach(b => b.onclick = () => setOrient(b.dataset.o));
$('resume').onclick = () => { paused = false; $('pause').hidden = true; };
$('quit').onclick = () => { paused = false; $('pause').hidden = true; closeFight(); leaveRoom(); show('home'); };

// ---------- kontrol: joystick + 6 tombol + SUPER ----------
const input = { x: 0, y: 0, jx: 0, jy: 0, press: [], block: false };
const stick = $('stick'), knob = $('knob'); let sid = null, btnY = 0;
// tombol LOMPAT & JONGKOK di dekat TANGKIS
for (const [id, v] of [['kUp', 1], ['kDn', -1]]) { const b = $(id), on = e => { e.preventDefault(); btnY = v; input.y = v; b.classList.add('on'); }, off = () => { if (btnY === v) { btnY = 0; input.y = 0; } b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }
function stickMove(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R * .8) { dx *= R * .8 / d; dy *= R * .8 / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; const t = R * .3; input.x = dx > t ? 1 : dx < -t ? -1 : 0; input.y = btnY; input.jx = dx / (R * .8); input.jy = -dy / (R * .8); }
stick.addEventListener('pointerdown', e => { e.preventDefault(); sid = e.pointerId; stick.setPointerCapture(sid); stickMove(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === sid) stickMove(e); });
const stickEnd = e => { if (e.pointerId !== sid) return; sid = null; knob.style.transform = ''; input.x = 0; input.y = btnY; input.jx = 0; input.jy = 0; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
const kBlk = $('kBlk'); const blkOn = e => { e.preventDefault(); input.block = true; kBlk.classList.add('on'); }, blkOff = () => { input.block = false; kBlk.classList.remove('on'); };
kBlk.addEventListener('pointerdown', blkOn); kBlk.addEventListener('pointerup', blkOff); kBlk.addEventListener('pointerleave', blkOff); kBlk.addEventListener('pointercancel', blkOff);
document.querySelectorAll('.k[data-b]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); input.press.push(b.dataset.b); b.classList.add('on'); }); const off = () => b.classList.remove('on'); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
const KB = { KeyJ: 'P', KeyK: 'K', KeyL: 'J', KeyU: 'P', KeyI: 'K', KeyO: 'J', Space: 'SA' }; const held = {};
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (KB[e.code] && !e.repeat && match) { input.press.push(KB[e.code]); e.preventDefault(); } if (e.code === 'Escape' && match) $('pauseB').click(); held[e.code] = true; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') input.block = true; keyDir(); });
addEventListener('keyup', e => { held[e.code] = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') input.block = false; keyDir(); });
function keyDir() { if (sid !== null || btnY) return; input.x = (held.KeyD || held.ArrowRight ? 1 : 0) - (held.KeyA || held.ArrowLeft ? 1 : 0); input.y = (held.KeyW || held.ArrowUp ? 1 : 0) - (held.KeyS || held.ArrowDown ? 1 : 0); input.jx = input.x; input.jy = input.y; if (match?.cfg?.adv) input.y = 0; }

// ---------- latihan ----------
const TUT = [
  { t: 'Geser joystick ke <b>kanan</b> untuk maju mendekati boneka.', ok: () => input.x > 0 },
  { t: 'Tekan <b>PUKUL</b> untuk memukul cepat.', key: 'LP' },
  { t: 'Tekan <b>PUKUL</b> 3x cepat: pukulan makin kuat (ringan, sedang, berat).', key: 'HP' },
  { t: 'Tahan joystick <b>ke depan</b> lalu tekan <b>TENDANG</b>: tendangan berat.', key: 'HK' },
  { t: 'Tahan tombol <b>JONGKOK</b> sambil joystick <b>ke depan</b>, lalu tekan <b>TENDANG</b> untuk sapuan yang menjatuhkan lawan.', key: 'cHK' },
  { t: 'Tekan tombol <b>LOMPAT</b>, lalu tekan <b>TENDANG</b> di udara.', key: 'jK' },
  { t: 'Bar oranye <b>JURUS</b> sudah penuh, tombol <b>JURUS</b> muncul. Tekan sekarang!', keys: ['FB', 'UP', 'DP', 'DR', 'WK', 'SW', 'PA', 'CN', 'GP', 'GF', 'TG', 'TH', 'RB', 'TN', 'KB', 'BR', 'HJ', 'RK', 'RP', 'RT', 'SK'], fillJ: true },
  { t: 'Combo: tekan <b>PUKUL</b> beberapa kali dengan cepat. Dapatkan <b>2 HIT</b>!', combo: 2 },
  { t: 'Bar biru sudah penuh. Tekan <b>SUPER</b> untuk jurus pamungkas!', key: 'SA', fill: true },
  { t: 'Untuk <b>menangkis</b>, tahan tombol <b>TANGKIS</b> (atau joystick menjauhi lawan). <b>JURUS</b> dan <b>SUPER</b> lawan selalu kena, hanya bisa ditahan dengan tombol <b>TANGKIS</b>. Tahan ke bawah-belakang untuk menangkis serangan bawah. Latihan selesai, silakan coba bebas!', end: true },
];
let tutI = 0, dummyMode = 'diam';
function startTut() { tutI = 0; $('tut').hidden = false; paintTut(); }
function paintTut() { const s = TUT[tutI]; $('tutTx').innerHTML = `<b>Langkah ${tutI + 1}/${TUT.length}</b><br>${s.t}`; if (s.fill && match) match.P[0].ul = 100; if (s.fillJ && match) match.P[0].jm = 100; $('tutSkip').textContent = s.end ? 'Selesai' : 'Lewati'; }
function tutNext() { if (tutI < TUT.length - 1) { tutI++; snd(990, .1, 'triangle', .08); paintTut(); } else $('tut').hidden = true; }
function tutEvent(ev) { if (!match?.cfg.dummy || $('tut').hidden) return; const s = TUT[tutI]; if (ev.by !== 0) return; if ((s.key && ev.key === s.key) || (s.keys && s.keys.includes(ev.key))) tutNext(); else if (s.combo && ev.combo >= s.combo) tutNext(); }
setInterval(() => { if (match?.cfg.dummy && !$('tut').hidden && TUT[tutI].ok?.()) tutNext(); }, 200);
$('tutSkip').onclick = () => tutNext();
$('tutExit').onclick = () => { closeFight(); show('home'); };
$('tutDummy').onclick = () => { dummyMode = dummyMode === 'diam' ? 'jongkok' : 'diam'; if (match) match.cfg.dummy = dummyMode; $('tutDummy').textContent = 'Boneka: ' + dummyMode; };

// ---------- toko karakter ----------
function paintCharShop() { $('csCoin').textContent = me.coins;
  $('csItems').innerHTML = CHARS.map((c, i) => `<div class="it cs"><img src="${c.img}" alt=""><b>${esc(c.name)}</b><span class="note">${esc(c.desc)}</span>${owns(i) ? '<button disabled>Dimiliki</button>' : `<button data-c="${i}">🪙 ${PRICE[c.id] || 500}</button>`}</div>`).join('');
  $('csItems').querySelectorAll('button[data-c]').forEach(b => b.onclick = () => buyChar(+b.dataset.c, paintCharShop)); }
// ---------- toko ----------
function paintShop() {
  $('items').innerHTML = AURA.map(a => { const own = me.owned.includes(a.id), on = me.aura === a.id; return `<div class="it${on ? ' on' : ''}" style="--k:${a.col}"><div class="dot"></div><b>${esc(a.name)}</b><span class="note">${own ? 'Dimiliki' : '🪙 ' + a.price}</span><button data-a="${a.id}" ${on ? 'disabled' : ''}>${on ? 'Dipakai' : own ? 'Pakai' : 'Beli'}</button></div>`; }).join('');
  $('items').querySelectorAll('button[data-a]').forEach(b => b.onclick = () => { const a = AURA.find(x => x.id === b.dataset.a); if (!me.owned.includes(a.id)) { if (me.coins < a.price) { b.textContent = 'Koin kurang'; snd(200, .1); return; } me.coins -= a.price; me.owned.push(a.id); snd(1200, .15, 'triangle', .1); } me.aura = a.id; save(); paintShop(); });
  paintMe();
}

// ---------- pengaturan ----------
function paintAdm() { $('admOff').hidden = !!me.admin; $('admOn').hidden = !me.admin; $('admEr').textContent = ''; }
$('admGo').onclick = async () => { const k = $('admKey').value.trim(); if (!k) return; $('admEr').textContent = 'Memeriksa...';
  try { const r = await fetch('/api/feedback?key=' + encodeURIComponent(k)); if (r.ok) { me.admin = 1; save(); $('admKey').value = ''; paintAdm(); pop('Mode Admin aktif', 'Semua karakter dan arena sudah terbuka untuk dicek.'); } else $('admEr').textContent = 'Kode admin salah.'; } catch (e) { $('admEr').textContent = 'Tidak bisa memeriksa. Periksa internet.'; } };
$('admExit').onclick = () => { me.admin = 0; save(); paintAdm(); if (!owns(me.char)) { me.char = ownedIdx()[0]; save(); } };
function paintSet() { paintAdm(); document.querySelectorAll('#set .seg').forEach(sg => { const k = sg.dataset.k; sg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', String(me.set[k]) === b.dataset.v); b.onclick = () => { me.set[k] = k === 'gfx' ? b.dataset.v : +b.dataset.v; audio.music = !!me.set.music; audio.sfx = !!me.set.sfx; audio.voice = me.set.voice !== 0; if (k === 'gfx') arena.gfx(me.set.gfx); if (k === 'music') { if (audio.music) menuMusic(); else music(false); } save(); paintSet(); }; }); }); }

// ---------- peringkat online (Tamu) ----------
const SKEY = 'ab_sess';
async function session() { let s = localStorage.getItem(SKEY); if (s) return s; const r = await fetch('/api/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: me.name }) }); if (!r.ok) return null; s = (await r.json()).session; localStorage.setItem(SKEY, s); return s; }
async function startTicket() { ticket = null; try { const s = await session(); if (!s) return; const r = await fetch('/api/start', { method: 'POST', headers: { Authorization: 'Bearer ' + s } }); if (r.status === 401) localStorage.removeItem(SKEY); if (r.ok) ticket = (await r.json()).ticket; } catch (e) { } }
async function submit(body) { try { const s = await session(); if (!s) return null; const r = await fetch('/api/result', { method: 'POST', headers: { Authorization: 'Bearer ' + s, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, tk: ticket, name: me.name }) }); ticket = null; return r.ok ? r.json() : null; } catch (e) { return null; } }
let rkData = null, rkTab = 'season';
// ---------- Kritik & Saran ----------
let fbType = 'saran', fbLast = 0;
function openFb() { $('fbTx').value = ''; $('fbEr').textContent = ''; $('fbBox').hidden = false; setTimeout(() => $('fbTx').focus(), 80); }
$('fbBox').querySelectorAll('.fbT button').forEach(b => b.onclick = () => { fbType = b.dataset.t; $('fbBox').querySelectorAll('.fbT button').forEach(x => x.classList.toggle('on', x === b)); });
$('fbNo').onclick = () => $('fbBox').hidden = true;
$('fbSend').onclick = async () => {
  const text = $('fbTx').value.trim(); if (text.length < 3) { $('fbEr').textContent = 'Tulis minimal 3 huruf.'; return; }
  if (Date.now() - fbLast < 60e3) { $('fbEr').textContent = 'Tunggu sebentar sebelum kirim lagi.'; return; }
  $('fbEr').textContent = 'Mengirim...'; $('fbSend').disabled = true;
  try { const s = await session(); const r = await fetch('/api/feedback', { method: 'POST', headers: { Authorization: 'Bearer ' + s, 'Content-Type': 'application/json' }, body: JSON.stringify({ type: fbType, text, name: me.name }) }); const j = await r.json().catch(() => ({}));
    if (r.ok) { fbLast = Date.now(); $('fbBox').hidden = true; pop('Terima kasih!', 'Kritik & saran kamu sudah terkirim ke pembuat game.'); } else $('fbEr').textContent = j.error || 'Gagal mengirim. Coba lagi.';
  } catch (e) { $('fbEr').textContent = 'Gagal mengirim. Periksa internet.'; }
  $('fbSend').disabled = false;
};
// ---------- Panduan menu untuk pemain baru ----------
const TOUR = [
  [null, 'SELAMAT DATANG!', 'Ini Arena Bertanding. Yuk kenalan dulu sama menunya, dari tombol-tombol di layar ini sampai cara bertarung.'],
  ['.prof', 'PROFIL & RANK', 'Nama, rank, poin dan catatan menang-kalah kamu. Tekan pensil untuk ganti nama (2 kali gratis).'],
  ['[data-go=room]', 'ONLINE', 'Lawan pemain lain secara langsung. Menang online dapat poin paling besar.'],
  ['[data-go=arcade]', 'ARCADE', 'Kalahkan 3 lawan CPU berturut-turut untuk dapat bonus koin.'],
  ['[data-go=versus]', 'VERSUS CPU', 'Satu pertandingan melawan komputer. Pilih petarung, arena dan tingkat kesulitan.'],
  ['[data-go=tourn]', 'TURNAMEN', 'Ikuti turnamen sistem gugur sampai jadi juara.'],
  ['[data-go=watch]', 'CPU VS CPU', 'Tonton dua petarung komputer bertanding. Cocok untuk melihat jurus dan super tiap karakter.'],
  ['[data-go=train]', 'LATIHAN', 'Latihan bebas tanpa kalah. Coba semua tombol, jurus dan super.'],
  ['[data-go=rank]', 'PERINGKAT', 'Lihat rank kamu dari Bronze sampai Legend dan daftar pemain terbaik mingguan & global.'],
  ['[data-go=set]', 'ATUR', 'Atur suara, musik dan kualitas grafis.'],
  ['[data-x=feedback]', 'FEEDBACK', 'Kirim kritik, saran atau lapor bug langsung ke pembuat game.'],
  ['[data-x=admin]', 'CHAT ADMIN', 'Hubungi admin kalau ada masalah.'],
  ['[data-x=iklan]', 'IKLAN +10 POIN', 'Tonton iklan untuk dapat tambahan poin.'],
  ['[data-x=tokochar]', 'TOKO KARAKTER', 'Beli petarung baru pakai koin. Xinn dan Yush sudah gratis.'],
  ['[data-go=shop]', 'TOKO SKIN', 'Beli warna aura untuk jurus SUPER. Selamat bertarung!']];
let tourI = 0;
function startTour() { if (me.tourDone || $('home').hidden) return; tourI = 0; $('tour').hidden = false; paintTour(); }
function endTour() { $('tour').hidden = true; me.tourDone = 1; save(); }
function paintTour() {
  const [sel, t, m] = TOUR[tourI], el = sel && document.querySelector('#home ' + sel), hi = $('tourHi'), bx = $('tourBx');
  $('tourN').textContent = (tourI + 1) + ' / ' + TOUR.length; $('tourT').textContent = t; $('tourM').textContent = m; $('tourNext').textContent = tourI === TOUR.length - 1 ? 'SELESAI' : 'LANJUT';
  const W = innerWidth, H = innerHeight, bw = Math.min(300, W * .8);
  if (el) { const r = el.getBoundingClientRect(); Object.assign(hi.style, { left: r.left - 4 + 'px', top: r.top - 4 + 'px', width: r.width + 8 + 'px', height: r.height + 8 + 'px', opacity: 1 });
    const bh = bx.offsetHeight || 130; let x = r.left + r.width / 2 > W / 2 ? r.left - bw - 14 : r.right + 14; if (x < 6 || x + bw > W - 6) x = Math.max(6, Math.min(W - bw - 6, r.left + r.width / 2 - bw / 2));
    let y = r.top + r.height / 2 - bh / 2; if (x === Math.max(6, Math.min(W - bw - 6, r.left + r.width / 2 - bw / 2))) y = r.bottom + bh + 20 < H ? r.bottom + 12 : r.top - bh - 12; y = Math.max(6, Math.min(H - bh - 6, y)); Object.assign(bx.style, { left: x + 'px', top: y + 'px' }); }
  else { Object.assign(hi.style, { left: W / 2 + 'px', top: H / 2 + 'px', width: '0px', height: '0px' }); Object.assign(bx.style, { left: (W - bw) / 2 + 'px', top: Math.max(6, H / 2 - 70) + 'px' }); }
}
$('tourNext').onclick = () => { if (++tourI >= TOUR.length) endTour(); else paintTour(); };
$('tourSkip').onclick = endTour;
addEventListener('resize', () => { if (!$('tour').hidden) paintTour(); });
function menuMusic() { if (match) return; if (document.getElementById('intro')) { if (musicNow() !== 'intro') music(true, 'intro'); setTimeout(menuMusic, 800); return; } if (musicNow() !== 'menu') music(true, 'menu'); }
async function openRank() { show('rank'); paintRank(); $('rkList').innerHTML = '<p class="note">Memuat...</p>'; try { rkData = await (await fetch('/api/leaderboard')).json(); SEASON.id = rkData.seasonId; SEASON.endsAt = rkData.endsAt; me.legend = !!(rkData.season || []).find(x => x.legend && x.name === me.name); save(); paintMe(); } catch (e) { rkData = null; } paintRank(); }
function paintRank() {
  $('rkTiers').innerHTML = tierRow();
  $('rkSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === rkTab));
  if (!rkData) { $('rkList').innerHTML = '<p class="note">Peringkat belum bisa dimuat. Periksa internet.</p>'; return; }
  const rows = rkData[rkTab] || [];
  $('rkList').innerHTML = rows.length ? rows.map((r, i) => `<div class="rk${r.name === me.name ? ' me' : ''}"><div class="n">${i + 1}</div>${rkTab === 'season' ? '<div class="bd">' + badge(r.legend ? 7 : RANKS.slice(0, 7).reduce((t, x, k) => r.rp >= x[2] ? k : t, 0), 34) + '</div>' : ''}<div class="nm">${esc(r.name)}<div class="note">${r.wins} menang · ${r.losses} kalah</div></div><div class="pt">${rkTab === 'season' ? r.rp : rkTab === 'week' ? r.week : r.total}</div></div>`).join('') : '<p class="note">Belum ada pemain. Jadilah yang pertama: menangkan pertandingan!</p>';
}
$('rkSeg').querySelectorAll('button').forEach(b => b.onclick = () => { rkTab = b.dataset.t; paintRank(); });

// ---------- lawan teman (PeerJS) ----------
let peer = null, conn = null, net = null;
const PEER_SRC = window.AB_PEER_SRC || 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', PO = () => window.AB_PEER_OPTS;
function loadPeer() { return window.Peer ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = PEER_SRC; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
const code5 = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
function leaveRoom() { try { conn?.close(); peer?.destroy(); } catch (e) { } peer = conn = net = null; }
function openRoomAgain() { leaveRoom(); $('roomMenu').hidden = false; $('roomHost').hidden = $('roomJoin').hidden = true; show('room'); }
$('mkRoom').onclick = async () => {
  $('roomMenu').hidden = true; $('roomHost').hidden = false; $('hostSt').textContent = 'Menyiapkan room...';
  try { await loadPeer(); } catch (e) { $('hostSt').textContent = 'Gagal memuat fitur online. Periksa internet.'; return; }
  const code = code5(); peer = PO() ? new Peer('arenabt-' + code, PO()) : new Peer('arenabt-' + code);
  peer.on('open', () => { $('roomCode').textContent = code; $('hostSt').textContent = 'Menunggu teman bergabung...'; $('waShare').href = 'https://wa.me/?text=' + encodeURIComponent(`Ayo lawan aku di Arena Bertanding! Buka ${location.origin}/?room=${code} atau masukkan kode ${code} di menu Lawan Teman.`); });
  peer.on('error', e => $('hostSt').textContent = 'Gagal: ' + (e.type || 'koneksi') + '. Coba buat room lagi.');
  peer.on('connection', c => { conn = c; c.on('data', m => { if (m.ev === 'hello') { $('hostSt').textContent = m.name + ' bergabung! Memulai...'; net = { role: 'host', send: x => { try { c.open && c.send(x); } catch (e) { } } }; const ar = pickArena(); c.send({ ev: 'go', host: pick, name: me.name, arena: ar }); setTimeout(() => fight({ p2: m.ci, oppName: m.name, net, arena: ar }), 600); } else match?.netMsg(m); }); c.on('close', () => { if (match && net) { ui.say('TEMAN KELUAR'); setTimeout(() => { closeFight(); openRoomAgain(); }, 1500); } }); });
};
$('copyCode').onclick = () => { navigator.clipboard?.writeText($('roomCode').textContent).then(() => $('copyCode').textContent = 'Tersalin!').catch(() => { }); };
$('jnRoom').onclick = () => { $('roomMenu').hidden = true; $('roomJoin').hidden = false; $('joinSt').textContent = ''; setTimeout(() => $('joinIn').focus(), 50); };
$('joinGo').onclick = async () => {
  const code = $('joinIn').value.trim().toUpperCase(); if (code.length !== 5) { $('joinSt').textContent = 'Kode harus 5 huruf.'; return; }
  $('joinSt').textContent = 'Menyambung...';
  try { await loadPeer(); } catch (e) { $('joinSt').textContent = 'Gagal memuat fitur online.'; return; }
  peer = PO() ? new Peer(PO()) : new Peer(); peer.on('error', e => $('joinSt').textContent = e.type === 'peer-unavailable' ? 'Room tidak ditemukan. Cek kodenya.' : 'Gagal tersambung. Coba lagi.');
  peer.on('open', () => { conn = peer.connect('arenabt-' + code, { reliable: false }); conn.on('open', () => { $('joinSt').textContent = 'Tersambung! Menunggu tuan rumah...'; conn.send({ ev: 'hello', ci: pick, name: me.name }); }); conn.on('data', m => { if (m.ev === 'go') { net = { role: 'guest', send: x => { try { conn.open && conn.send(x); } catch (e) { } } }; fight({ p1: m.host, p2: pick, names: [m.name, me.name], net, arena: m.arena, aura: ['#ff9f43', auraCol()] }); } else match?.netMsg(m); }); conn.on('close', () => { if (match && net) { ui.say('TEMAN KELUAR'); setTimeout(() => { closeFight(); openRoomAgain(); }, 1500); } }); });
};

// ---------- mulai ----------
paintMe();
const qRoom = new URLSearchParams(location.search).get('room');
if (!validName(me.name)) askName(); else show('home');
if (qRoom) { const go = () => { if (!validName(me.name)) return setTimeout(go, 500); mode = 'room'; show('room'); $('roomMenu').hidden = true; $('roomJoin').hidden = false; $('joinIn').value = qRoom.toUpperCase().slice(0, 5); }; go(); }
if (localStorage.getItem(SKEY)) setTimeout(syncMe, 2500); // Poin Peringkat & hadiah season dari server
