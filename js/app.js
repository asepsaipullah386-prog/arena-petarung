// Arena Bertanding: menu, mode permainan, kontrol, koin, toko, peringkat online, lawan teman.
import { Arena, Match, CHARS, ARENAS, DIFF, preload, snd, music, audio, Showcase } from './game.js';
const show3d = new Showcase();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- profil (tersimpan di HP) ----------
const KEY = 'ab_v1';
const P0 = { name: '', coins: 50, wins: 0, losses: 0, owned: ['biru'], aura: 'biru', char: 0, set: { music: 1, sfx: 1, gfx: 'tinggi' } };
let me; try { me = Object.assign({}, P0, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { me = { ...P0 }; }
me.set = Object.assign({}, P0.set, me.set);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { } paintMe(); };
const AURA = [{ id: 'biru', name: 'Biru Petir', col: '#4df3ff', price: 0 }, { id: 'merah', name: 'Merah Api', col: '#ff4d4d', price: 150 }, { id: 'hijau', name: 'Hijau Racun', col: '#4dff88', price: 150 }, { id: 'ungu', name: 'Ungu Gaib', col: '#b46bff', price: 200 }, { id: 'emas', name: 'Emas Juara', col: '#ffd21f', price: 300 }, { id: 'putih', name: 'Putih Suci', col: '#ffffff', price: 250 }];
const auraCol = () => (AURA.find(a => a.id === me.aura) || AURA[0]).col;
audio.music = !!me.set.music; audio.sfx = !!me.set.sfx;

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
const SCR = ['nameS', 'home', 'select', 'path', 'room', 'rank', 'shop', 'charShop', 'set'];
let stack = [];
function show(id, push = true) { for (const s of SCR) $(s).hidden = s !== id; if (push && stack.at(-1) !== id) stack.push(id); if (id === 'home') stack = ['home']; }
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { snd(500, .05, 'triangle', .06); stack.pop(); if (stack.at(-1) === 'room' || stack.at(-1) === undefined) stack = ['home']; leaveRoom(); show(stack.at(-1) || 'home', false); });
const RANKS = [['BRONZE', '#cd8a4a', '🥉'], ['SILVER', '#c8d2dc', '🥈'], ['GOLD', '#ffd23a', '🥇'], ['PLATINUM', '#7fe8e0', '💠'], ['DIAMOND', '#8ab8ff', '💎'], ['LEGEND', '#ff6ad8', '👑']];
function rankOf(w) { const lv = Math.floor(w / 5), t = Math.min(RANKS.length - 1, Math.floor(lv / 3)), r = RANKS[t]; return t === RANKS.length - 1 ? [r[0], r[1], r[2]] : [r[0] + ' ' + ['III', 'II', 'I'][lv % 3], r[1], r[2]]; }
function paintMe() { $('meName').textContent = me.name || '-'; $('meCoin').textContent = me.coins; $('meRec').textContent = me.wins + ' M · ' + me.losses + ' K'; $('shopCoin').textContent = me.coins; const [rn, rc, ri] = rankOf(me.wins || 0); $('meRank').textContent = rn; $('meRank').style.color = rc; $('meShield').textContent = ri; }
function pop(t, m, act, fn) { $('popT').textContent = t; $('popM').textContent = m; $('popAct').hidden = !act; $('popAct').textContent = act || ''; $('popAct').onclick = () => { $('pop').hidden = true; fn?.(); }; $('popOk').textContent = act ? 'Batal' : 'OK'; $('pop').hidden = false; } $('popOk').onclick = () => $('pop').hidden = true;
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { snd(720, .05, 'triangle', .06); const x = b.dataset.x;
  if (x === 'feedback') location.href = 'mailto:asepsaipullah386@gmail.com?subject=' + encodeURIComponent('Feedback Arena Bertanding') + '&body=' + encodeURIComponent('Nama: ' + (me.name || '') + '\n\nMasukan:\n');
  else if (x === 'admin') pop('Chat Admin', 'Kirim pesan ke admin lewat email: asepsaipullah386@gmail.com');
  else if (x === 'tokochar') { paintCharShop(); show('charShop'); }
  else if (x === 'iklan') pop('Iklan +10 Poin', 'Tonton iklan untuk dapat 10 poin. Fitur ini aktif di versi Play Store.'); });

// ---------- nama wajib ----------
const validName = v => { v = String(v || '').replace(/\s+/g, ' ').trim(); return v.length >= 3 && v.length <= 16 && /^[\p{L}\p{N} ._-]+$/u.test(v) ? v : ''; };
function askName() { $('nameIn').value = me.name || ''; $('nameEr').textContent = ''; show('nameS', false); setTimeout(() => $('nameIn').focus(), 80); }
$('nameOk').onclick = () => { const v = validName($('nameIn').value); if (!v) { $('nameEr').textContent = 'Minimal 3 huruf. Pakai huruf, angka, spasi, titik atau strip.'; return; } me.name = v; save(); show('home'); };
$('nameIn').onkeydown = e => { if (e.key === 'Enter') $('nameOk').click(); };
$('meEdit').onclick = askName;

// ---------- menu utama ----------
const PRICE = { josh: 300, shadee: 500, kyra: 500, basalt: 800, krant: 800 };
if (!Array.isArray(me.chars)) me.chars = ['xinn', 'yush'];
const owns = i => me.chars.includes(CHARS[i].id), ownedIdx = () => CHARS.map((_, i) => i).filter(owns);
if (!owns(me.char || 0)) me.char = CHARS.findIndex(c => c.id === 'yush');
function buyChar(i, after) { const c = CHARS[i], pr = PRICE[c.id] || 500;
  if (me.coins < pr) return pop('Gold kurang', `${c.name} harganya 🪙 ${pr}. Gold kamu 🪙 ${me.coins}. Menangkan pertandingan untuk dapat gold.`);
  pop('Beli ' + c.name + '?', `Harga 🪙 ${pr}. Gold kamu 🪙 ${me.coins}.`, 'Beli', () => { me.coins -= pr; me.chars.push(c.id); save(); snd(1200, .15, 'triangle', .1); after?.(); pop(c.name + ' terbuka!', 'Sekarang ' + c.name + ' bisa dimainkan.'); }); }
let mode = 'versus', diff = 'sedang', pick = me.char || 0, run = null, wStep = 0, wPick = [0, 1];
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
  snd(660, .06, 'triangle', .07); const g = b.dataset.go;
  if (!ready && ['arcade', 'versus', 'train', 'tourn', 'room', 'watch'].includes(g)) { $('loadTx').textContent = 'Tunggu sebentar, petarung masih dimuat...'; return; }
  if (g === 'rank') return openRank();
  if (g === 'shop') { paintShop(); return show('shop'); }
  if (g === 'set') { paintSet(); return show('set'); }
  mode = g; openSelect();
});
function openSelect() {
  $('selTitle').textContent = { arcade: 'Arcade: pilih petarung', versus: 'Versus: pilih petarung', room: 'Lawan Teman: pilih petarung', train: 'Latihan: pilih petarung', tourn: 'Turnamen: pilih petarung', watch: 'Komputer vs Komputer: pilih petarung kiri' }[mode];
  $('diffSeg').hidden = mode !== 'versus' && mode !== 'watch';
  $('selNote').textContent = { arcade: 'Kalahkan 3 lawan berturut-turut. Lawan makin kuat di tiap tahap.', versus: 'Satu pertandingan, menang 2 ronde.', room: 'Setelah memilih, buat room atau gabung ke room teman.', train: 'Belajar semua tombol bersama boneka latihan.', tourn: '8 petarung. Menang 3 kali untuk jadi juara.', watch: 'Pilih petarung untuk Komputer 1, lalu Komputer 2. Tidak mengubah koin & peringkat.' }[mode];
  if (!owns(pick)) pick = ownedIdx()[0];
  if (mode === 'watch') { const oi = ownedIdx(); wStep = 0; wPick = [pick, oi.find(i => i !== pick) ?? pick]; $('selTitle').textContent = 'Komputer 1 (kiri): pilih petarung'; $('selGo').textContent = 'Lanjut'; } else $('selGo').textContent = 'Mulai';
  paintChars(); show('select');
}
const STATS = { josh: [7, 9, 7, 6], xinn: [8, 7, 9, 7], yush: [8, 8, 9, 7], shadee: [6, 8, 8, 6], kyra: [6, 8, 8, 7], basalt: [8, 6, 7, 9], krant: [9, 6, 6, 8] };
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
$('arenaSeg').innerHTML = '<button data-a="acak">Acak</button>' + ARENAS.map(a => `<button data-a="${a.id}">${esc(a.name)}</button>`).join('');
const paintArena = () => $('arenaSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.a === (me.arena || 'acak')));
$('arenaSeg').querySelectorAll('button').forEach(b => b.onclick = () => { me.arena = b.dataset.a; save(); paintArena(); arena.build(me.arena === 'acak' ? 'gang' : me.arena); snd(720, .05, 'triangle', .06); }); paintArena();
const pickArena = () => !me.arena || me.arena === 'acak' ? ARENAS[Math.floor(Math.random() * ARENAS.length)].id : me.arena;
$('diffSeg').querySelectorAll('button').forEach(b => b.onclick = () => { diff = b.dataset.d; $('diffSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
$('selGo').onclick = () => {
  snd(880, .08, 'triangle', .08);
  if (mode === 'versus') return fight({ p2: Math.floor(Math.random() * CHARS.length), ai: diff });
  if (mode === 'train') return fight({ p2: (pick + 1) % CHARS.length, dummy: 'diam' });
  if (mode === 'watch') {
    if (wStep === 0) { wStep = 1; $('selTitle').textContent = 'Komputer 2 (kanan): pilih petarung'; $('selGo').textContent = 'Mulai'; paintChars(); return; }
    return fight({ p1: wPick[0], p2: wPick[1], ai: diff, watch: true, names: ['Komputer 1', 'Komputer 2'] }); }
  if (mode === 'arcade') { run = { kind: 'arcade', stage: 0, list: (() => { const o = CHARS.map((_, i) => i).filter(i => i !== pick).sort(() => Math.random() - .5); return [{ ci: o[0], d: 'mudah' }, { ci: o[1 % o.length], d: 'sedang' }, { ci: pick, d: 'sulit' }]; })() }; return paintPath(); }
  if (mode === 'tourn') return newTourn();
  if (mode === 'room') { $('roomMenu').hidden = false; $('roomHost').hidden = $('roomJoin').hidden = true; show('room'); }
};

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
  banner(k, t) { const e = $('ctr' + k); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  combo(k, n) { const e = $('cmb' + k); e.innerHTML = '<b>' + n + '</b> HITS'; e.style.opacity = 1; clearTimeout(e._t); e._t = setTimeout(() => e.style.opacity = 0, 900); },
  hud(P, t, r) { // hanya ubah tampilan yang berubah (hemat untuk laptop/HP lemah)
    const set = (id, prop, v) => { const e = $(id), key = '_' + prop; if (e[key] === v) return; e[key] = v; if (prop === 'w') e.style.width = v; else if (prop === 't') e.textContent = v; else e.classList.toggle(prop, v); };
    for (let k = 0; k < 2; k++) { const hp = Math.max(0, P[k].hp); set('h' + k, 'w', Math.min(100, hp).toFixed(1) + '%'); set('g' + k, 'w', Math.max(0, hp - 100).toFixed(1) + '%'); set('u' + k, 'w', Math.round(P[k].ul) + '%'); set('j' + k, 'w', Math.round(P[k].jm || 0) + '%'); set('sa' + k, 'full', P[k].ul >= 100); }
    set('time', 't', t === Infinity ? '∞' : String(Math.ceil(t))); set('rnd', 't', 'RONDE ' + r); const mine = P[net && net.role === 'guest' ? 1 : 0]; set('kSA', 'off', mine.ul < 100); set('kJ', 'off', (mine.jm || 0) < 100); },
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
  const cfg = { watch: !!o.watch, arena: th, p1: o.p1 ?? pick, p2: o.p2, names: o.names || names, ai: o.ai || null, dummy: o.dummy || null, net: o.net || null, aura: o.aura || [auraCol(), '#ff9f43'], onEnd: res => endFight(res, o), onEvent: ev => tutEvent(ev) };
  fightUI(true); ui.say('MEMUAT...'); stack = ['home'];
  if (!o.dummy && !o.watch) startTicket();
  document.body.classList.toggle('watching', !!o.watch);
  const intro = !o.dummy;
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
  const coin = (res.win ? (o.net ? 50 : 30) : 10) + (res.perfect ? 20 : 0);
  let extra = '', bonus = {};
  if (run?.kind === 'arcade' && mode === 'arcade') { if (res.win) { run.stage++; if (run.stage >= run.list.length) { extra = 'Kamu menamatkan Arcade!'; bonus.stageClear = true; me.coins += 100; } } }
  if (run?.kind === 'tourn' && mode === 'tourn') { tournAfter(res.win); if (res.win && run.champ?.me) { extra = 'Kamu JUARA turnamen!'; bonus.champion = true; me.coins += 200; } }
  me.coins += coin; res.win ? me.wins++ : me.losses++; save();
  $('resT').textContent = res.win ? 'MENANG!' : 'KALAH'; $('resT').style.color = res.win ? 'var(--y)' : '#ff8a8a';
  $('resSub').textContent = (extra ? extra + ' ' : '') + `Ronde ${res.myRounds}–${res.oppRounds}` + (res.maxCombo > 1 ? ` · combo terbaik ${res.maxCombo} hit` : '');
  $('resCoin').textContent = coin + (bonus.stageClear ? 100 : 0) + (bonus.champion ? 200 : 0); $('resPt').textContent = '...';
  const md = o.net ? 'online' : mode === 'tourn' ? 'turnamen' : mode;
  submit({ mode: md, diff: o.ai || 'sedang', win: res.win, myRounds: res.myRounds, oppRounds: res.oppRounds, perfect: res.perfect, ...bonus }).then(r => $('resPt').textContent = r ? '+' + r.gained + ' poin' + (r.why ? ' (' + r.why + ')' : '') : 'offline');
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
const input = { x: 0, y: 0, press: [], block: false };
const stick = $('stick'), knob = $('knob'); let sid = null;
function stickMove(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R * .8) { dx *= R * .8 / d; dy *= R * .8 / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; const t = R * .3; input.x = dx > t ? 1 : dx < -t ? -1 : 0; input.y = dy < -t * 1.2 ? 1 : dy > t * 1.2 ? -1 : 0; }
stick.addEventListener('pointerdown', e => { e.preventDefault(); sid = e.pointerId; stick.setPointerCapture(sid); stickMove(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === sid) stickMove(e); });
const stickEnd = e => { if (e.pointerId !== sid) return; sid = null; knob.style.transform = ''; input.x = input.y = 0; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
const kBlk = $('kBlk'); const blkOn = e => { e.preventDefault(); input.block = true; kBlk.classList.add('on'); }, blkOff = () => { input.block = false; kBlk.classList.remove('on'); };
kBlk.addEventListener('pointerdown', blkOn); kBlk.addEventListener('pointerup', blkOff); kBlk.addEventListener('pointerleave', blkOff); kBlk.addEventListener('pointercancel', blkOff);
document.querySelectorAll('.k[data-b]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); input.press.push(b.dataset.b); b.classList.add('on'); }); const off = () => b.classList.remove('on'); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
const KB = { KeyJ: 'P', KeyK: 'K', KeyL: 'J', KeyU: 'P', KeyI: 'K', KeyO: 'J', Space: 'SA' }; const held = {};
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (KB[e.code] && !e.repeat && match) { input.press.push(KB[e.code]); e.preventDefault(); } if (e.code === 'Escape' && match) $('pauseB').click(); held[e.code] = true; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') input.block = true; keyDir(); });
addEventListener('keyup', e => { held[e.code] = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') input.block = false; keyDir(); });
function keyDir() { if (sid !== null) return; input.x = (held.KeyD || held.ArrowRight ? 1 : 0) - (held.KeyA || held.ArrowLeft ? 1 : 0); input.y = (held.KeyW || held.ArrowUp ? 1 : 0) - (held.KeyS || held.ArrowDown ? 1 : 0); }

// ---------- latihan ----------
const TUT = [
  { t: 'Geser joystick ke <b>kanan</b> untuk maju mendekati boneka.', ok: () => input.x > 0 },
  { t: 'Tekan <b>PUKUL</b> untuk memukul cepat.', key: 'LP' },
  { t: 'Tekan <b>PUKUL</b> 3x cepat: pukulan makin kuat (ringan, sedang, berat).', key: 'HP' },
  { t: 'Tahan joystick <b>ke depan</b> lalu tekan <b>TENDANG</b>: tendangan berat.', key: 'HK' },
  { t: 'Tahan joystick <b>ke bawah-depan</b> lalu tekan <b>TENDANG</b> untuk sapuan yang menjatuhkan lawan.', key: 'cHK' },
  { t: 'Geser joystick <b>ke atas</b> untuk lompat, lalu tekan <b>TENDANG</b> di udara.', key: 'jK' },
  { t: 'Bar oranye <b>JURUS</b> sudah penuh, tombol <b>JURUS</b> muncul. Tekan sekarang!', keys: ['FB', 'UP', 'DP', 'DR', 'WK', 'SW', 'PA', 'CN', 'GP', 'GF', 'TH', 'RP', 'RT', 'SK'], fillJ: true },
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
function paintSet() { document.querySelectorAll('#set .seg').forEach(sg => { const k = sg.dataset.k; sg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', String(me.set[k]) === b.dataset.v); b.onclick = () => { me.set[k] = k === 'gfx' ? b.dataset.v : +b.dataset.v; audio.music = !!me.set.music; audio.sfx = !!me.set.sfx; if (k === 'gfx') arena.gfx(me.set.gfx); save(); paintSet(); }; }); }); }

// ---------- peringkat online (Tamu) ----------
const SKEY = 'ab_sess';
async function session() { let s = localStorage.getItem(SKEY); if (s) return s; const r = await fetch('/api/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: me.name }) }); if (!r.ok) return null; s = (await r.json()).session; localStorage.setItem(SKEY, s); return s; }
async function startTicket() { ticket = null; try { const s = await session(); if (!s) return; const r = await fetch('/api/start', { method: 'POST', headers: { Authorization: 'Bearer ' + s } }); if (r.status === 401) localStorage.removeItem(SKEY); if (r.ok) ticket = (await r.json()).ticket; } catch (e) { } }
async function submit(body) { try { const s = await session(); if (!s) return null; const r = await fetch('/api/result', { method: 'POST', headers: { Authorization: 'Bearer ' + s, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, tk: ticket, name: me.name }) }); ticket = null; return r.ok ? r.json() : null; } catch (e) { return null; } }
let rkData = null, rkTab = 'week';
async function openRank() { show('rank'); $('rkList').innerHTML = '<p class="note">Memuat...</p>'; try { rkData = await (await fetch('/api/leaderboard')).json(); } catch (e) { rkData = null; } paintRank(); }
function paintRank() {
  $('rkSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === rkTab));
  if (!rkData) { $('rkList').innerHTML = '<p class="note">Peringkat belum bisa dimuat. Periksa internet.</p>'; return; }
  const rows = rkData[rkTab] || [];
  $('rkList').innerHTML = rows.length ? rows.map((r, i) => `<div class="rk${r.name === me.name ? ' me' : ''}"><div class="n">${i + 1}</div><div class="nm">${esc(r.name)}<div class="note">${r.wins} menang · ${r.losses} kalah</div></div><div class="pt">${rkTab === 'week' ? r.week : r.total}</div></div>`).join('') : '<p class="note">Belum ada pemain. Jadilah yang pertama: menangkan pertandingan!</p>';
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
