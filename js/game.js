// Mesin pertarungan Arena Bertanding: arena, ronde, serangan gaya Street Fighter, AI, latihan, online.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Fighter, loadAnims } from './fighter.js';

export const CHARS = [
  { id: 'josh', name: 'Josh', file: 'josh.glb', img: 'p/josh.webp', spd: 3.6, pow: 1, hp: 1, desc: 'Petarung jalanan. Cepat dan lincah.', ulti: 'Tinju Bayangan', style: 'box', atk: 'josh', shadow: true, jurus: 'TN' },
  { id: 'xinn', name: 'Xinn', file: 'xinn.glb', img: 'p/xinn.webp', spd: 3.1, pow: 1.15, hp: 1.05, desc: 'Pendekar kungfu. Pukulan lebih berat.', ulti: 'Naga Kembar', style: 'kf', dragon: true, jurus: 'WK' },
  { id: 'yush', name: 'Yush', file: 'yush.glb', img: 'p/yush.webp', spd: 3.4, pow: 1.08, hp: 1, desc: 'Pesilat Nusantara. Seimbang, kuat di udara.', ulti: 'Garuda Sakti', style: 'silat', garuda: true, jurus: 'TG' },
  { id: 'shadee', name: 'Shadee', file: 'shadee.glb', img: 'p/shadee.webp', spd: 3.7, pow: .95, hp: .95, desc: 'Pemanah goblin. Gesit, menyerang dari jauh.', ulti: 'Menara Panah', style: 'box', atk: 'archer', tower: true, jurus: 'RP' },
  { id: 'kyra', name: 'Kyra', file: 'kyra.glb', img: 'p/kyra.webp', spd: 3.8, pow: .97, hp: .95, desc: 'Ratu tendangan. Paling cepat.', ulti: 'Sakura Beku', style: 'kf', atk: 'kyra', freeze: true, jurus: 'SK' },
  { id: 'basalt', name: 'Basalt', file: 'basalt.glb', img: 'p/basalt.webp', spd: 2.7, pow: 1.22, hp: 1.15, desc: 'Raksasa batu. Lambat tapi sangat keras.', ulti: 'Batu Pengepung', style: 'box', atk: 'brute', bigrock: true, orbit: true, jurus: 'BR', noFix: true },
  { id: 'krant', name: 'Krant', file: 'krant.glb', img: 'p/krant.webp', spd: 2.9, pow: 1.15, hp: 1.1, desc: 'Robot baja. Menangkap, membanting, melempar.', ulti: 'Badai Bazoka', style: 'box', atk: 'brute', bazooka: true, bz: {n: 17411, c: [-0.276, 0.537, 0.076], ax: [-0.098, -0.868, 0.486]}, jurus: 'KB', noFix: true, clone: true },
  { id: 'darius', name: 'Darius', file: 'darius.glb', img: 'p/darius.webp', spd: 3.3, pow: 1.15, hp: 1.05, desc: 'Petinju juara. Pukulan keras dan combo cepat.', ulti: 'Panggil Anak Buah', style: 'box', jurus: 'HJ', noFix: true, crew: true },
  { id: 'zora', name: 'Zora', file: 'zora.glb', img: 'p/zora.webp', spd: 3.4, pow: 1.05, hp: 1, desc: 'Penyihir kegelapan. Mengikat dan menarik lawan dari jauh.', ulti: 'Badai Arwah', style: 'kf', jurus: 'RK', noFix: true, arwah: true, ht: 1.62 },
];

const FXC = { firefist: '#ff6a00', spirit: '#c77dff', godam: '#ff3a1a', bot: '#4df3ff', tornado: '#bff6ff', sakura: '#ff9ad5', arrow: '#7dff5a', cannon: '#ff8a1a', rock: '#9cff7a', rocket: '#ff7a1a', fire: '#ff6a1a' };
const BGS = {
  gunung: { split: .71, fog: '#cfe0ee', sky: '#ffffff', gnd: '#6a6a70', hI: 1.35, sun: '#fff6e8', sI: 2.2, bright: 1 },
  karang: { split: .74, fog: '#bfe6ff', sky: '#ffffff', gnd: '#c2a070', hI: 1.45, sun: '#fff4d6', sI: 2.5, bright: 1 },
  hutan: { split: .77, fog: '#6f8f6a', sky: '#e8ffd8', gnd: '#3a4a30', hI: 1.2, sun: '#fff2c8', sI: 1.8, bright: 1 },
  padang: { split: .79, fog: '#bfe6ff', sky: '#ffffff', gnd: '#6a8a3a', hI: 1.5, sun: '#fff8e0', sI: 2.6, bright: 1 },
  gua: { split: .72, fog: '#140e22', sky: '#b8a0ff', gnd: '#1a1020', hI: 1.0, sun: '#d8c0ff', sI: 1.2, bright: 1 },
};
// model anak buah khusus mode petualangan (per bos). Bos tanpa model memakai versi bayangan dirinya.
export const MINI = { josh: { file: 'm_josh.glb', name: 'Petinju Gimbal', ht: 1.78 }, xinn: { file: 'm_kungfu.glb', name: 'Murid Kungfu', ht: 1.72 } };
MINI._ = MINI.xinn; // bos yang belum punya model anak buah sendiri memakai anak buah umum dulu
export const AURA = { josh: '#ff4a3a', xinn: '#ff9a2a', yush: '#3ad8ff', shadee: '#7dff4a', kyra: '#ff6ad5', basalt: '#5aff9a', krant: '#ffb000', darius: '#ff5a1a', zora: '#b45cff' };
const AGILE = new Set(['josh', 'xinn', 'yush', 'kyra', 'shadee', 'zora']), HEAVY = new Set(['basalt', 'krant', 'darius']);
export const ARENAS = [{ id: 'gang', name: 'Gang Warung' }, { id: 'pantai', name: 'Pantai Senja' }, { id: 'atap', name: 'Atap Kota' }, { id: 'pasar', name: 'Pasar Pagi' }, { id: 'dojo', name: 'Dojo Kayu' }, { id: 'gunung', name: 'Puncak Gunung' }, { id: 'karang', name: 'Pantai Karang' }, { id: 'hutan', name: 'Hutan Reruntuhan' }, { id: 'padang', name: 'Padang Kincir' }, { id: 'gua', name: 'Gua Kristal' }];

// ---------- serangan (LP MP HP LK MK HK + versi jongkok & lompat) ----------
// h: tinggi serangan (high = bisa ditangkis berdiri/jongkok, mid = berdiri, low = harus jongkok, over = harus berdiri)
const A = {
  LP: { dur: .26, hit: .09, dmg: 4, reach: 1.0, h: 'high', p: [[0, 'jab', 26]], m: 5 },
  MP: { dur: .4, hit: .17, dmg: 7, reach: 1.08, h: 'high', p: [[0, 'idle', 20], [.06, 'cross', 22]], m: 7 },
  HP: { dur: .62, hit: .28, dmg: 11, reach: .98, h: 'high', p: [[0, 'crouch', 16], [.16, 'upper', 22]], m: 10, lift: true },
  LK: { dur: .3, hit: .12, dmg: 4, reach: 1.15, h: 'mid', p: [[0, 'lkick', 24]], m: 5 },
  MK: { dur: .48, hit: .22, dmg: 8, reach: 1.3, h: 'mid', p: [[0, 'kickPrep', 18], [.12, 'mkick', 22]], m: 8 },
  HK: { dur: .72, hit: .34, dmg: 12, reach: 1.42, h: 'high', p: [[0, 'kickPrep', 14], [.2, 'hkick', 20]], m: 11 },
  cLP: { dur: .26, hit: .1, dmg: 3, reach: .95, h: 'mid', p: [[0, 'cpunch', 26]], m: 4, crouch: true },
  cMP: { dur: .4, hit: .18, dmg: 6, reach: 1.02, h: 'mid', p: [[0, 'crouch', 20], [.06, 'cpunch', 22]], m: 6, crouch: true },
  cHP: { dur: .6, hit: .27, dmg: 10, reach: .95, h: 'high', p: [[0, 'crouch', 16], [.14, 'upper', 22]], m: 9, lift: true },
  cLK: { dur: .3, hit: .12, dmg: 3, reach: 1.1, h: 'low', p: [[0, 'clkick', 24]], m: 4, crouch: true },
  cMK: { dur: .45, hit: .2, dmg: 6, reach: 1.25, h: 'low', p: [[0, 'crouch', 18], [.08, 'clkick', 22]], m: 6, crouch: true },
  cHK: { dur: .75, hit: .3, dmg: 9, reach: 1.45, h: 'low', p: [[0, 'crouch', 16], [.14, 'sweep', 20]], m: 9, crouch: true, down: true },
  jP: { dur: .5, hit: .14, dmg: 7, reach: 1.05, h: 'over', p: [[0, 'jpunch', 24]], m: 6, air: true },
  jK: { dur: .5, hit: .16, dmg: 9, reach: 1.2, h: 'over', p: [[0, 'jkick', 22]], m: 7, air: true },
  FB: { dur: .62, hit: .2, dmg: 8, reach: 99, h: 'high', p: [[0, 'windR', 22], [.16, 'palm', 30], [.46, 'idle', 10]], m: 6, proj: true },
  UP: { dur: .78, hit: .14, dmg: 12, reach: 1.1, h: 'high', p: [[0, 'crouch', 34], [.06, 'upper', 32], [.6, 'idle', 8]], m: 8, rise: true, down: true },
  DP: { dur: .72, hit: .3, dmg: 14, reach: 1.25, h: 'high', p: [[0, 'windR', 26], [.2, 'cross', 34], [.5, 'idle', 10]], m: 0, dash: true, down: true, launch: true, sp: true },
  DR: { dur: .98, hit: .62, dmg: 13, reach: 99, h: 'high', p: [[0, 'windL', 24], [.12, 'palm', 30], [.82, 'idle', 10]], m: 0 },
  WK: { dur: 1.0, hit: 9, dmg: 5, reach: 1.45, h: 'mid', p: [[0, 'crouch', 30], [.1, 'flykick', 26], [.3, 'sidekick', 30], [.5, 'flykick', 30], [.62, 'sidekick', 34], [.85, 'idle', 10]], m: 0, multi: [.3, .5, .66], sp: true },
  RK: { dur: 1.15, hit: .95, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'windR', 24], [.15, 'palm', 30], [.5, 'windL', 20], [.62, 'cross', 28], [1.0, 'idle', 10]], m: 0, sp: true, down: true, chain: true },
  HJ: { dur: 1.0, hit: .78, dmg: 15, reach: 1.3, h: 'mid', p: [[0, 'windR', 26], [.18, 'cross', 34], [.36, 'windL', 26], [.46, 'hook', 34], [.85, 'idle', 10]], m: 0, sp: true, down: true, nofx: true, fire2: true }, // Darius: 2 tinju api
  TG: { dur: 1.1, hit: 9, dmg: 3, reach: 1.3, h: 'mid', p: [[0, 'jab', 34], [.1, 'hook', 40], [.2, 'jab', 40], [.3, 'hook', 40], [.4, 'jab', 40], [.5, 'hook', 40], [.6, 'jab', 40], [.7, 'hook', 40], [.85, 'upper', 30], [1, 'idle', 10]], m: 0, multi: [.15, .25, .35, .45, .55, .65, .78], sp: true, fists: true },
  GF: { dur: .8, hit: .45, dmg: 14, reach: 1.4, h: 'high', p: [[0, 'crouch', 30], [.12, 'flykick', 26], [.7, 'idle', 10]], m: 0, sp: true, down: true, launch: true, leap: true },
  TH: { dur: 1.25, hit: 1.0, dmg: 16, reach: 1.4, h: 'high', p: [[0, 'windR', 24], [.12, 'palm', 30], [.35, 'ultiCharge', 18], [.62, 'ultiHit', 30], [.92, 'cross', 30], [1.1, 'idle', 10]], m: 0, sp: true, down: true, launch: true, grab: true, fixDmg: 10 },
  RP: { dur: 1.2, hit: 1.0, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'windR', 26], [.12, 'palm', 30], [.4, 'idle', 14], [.62, 'windR', 24], [.9, 'cross', 32], [1.1, 'idle', 10]], m: 0, sp: true, down: true, launch: true, rope: true },
  RT: { dur: 1.0, hit: .85, dmg: 15, reach: 1.4, h: 'high', p: [[0, 'crouch', 22], [.28, 'windR', 26], [.36, 'cross', 30], [.48, 'windL', 26], [.56, 'cross', 30], [.68, 'windR', 26], [.76, 'cross', 30], [.92, 'idle', 10]], m: 0, sp: true, down: true, throwRocks: true },
  SK: { dur: .95, hit: .8, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'crouch', 24], [.25, 'palm', 30], [.42, 'windL', 26], [.52, 'palm', 30], [.85, 'idle', 10]], m: 0, sp: true, down: true, sakura: true },
  PA: { dur: .7, hit: .42, dmg: 12, reach: 1.2, h: 'high', p: [[0, 'windR', 24], [.18, 'palm', 30], [.55, 'idle', 10]], m: 0, sp: true, msl: 'arrow' },
  BR: { dur: 2.1, hit: 1.75, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'ultiCharge', 10], [.55, 'ultiHit', 24], [1.9, 'idle', 10]], m: 0, sp: true, down: true, bigrock: true },
  KB: { dur: 1.25, hit: 1.0, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'windR', 24], [.2, 'palm', 30], [.6, 'palm', 10], [1.1, 'idle', 10]], m: 0, sp: true, down: true, clone: true },
  RB: { dur: 1.05, hit: .9, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'windR', 24], [.18, 'palm', 30], [.45, 'windL', 26], [.55, 'palm', 30], [.92, 'idle', 10]], m: 0, sp: true, down: true, bots: true },
  TN: { dur: 1.0, hit: .82, dmg: 15, reach: 1.3, h: 'high', p: [[0, 'windR', 26], [.18, 'cross', 36], [.6, 'cross', 10], [.85, 'idle', 10]], m: 0, sp: true, down: true, launch: true, tornado: true },
  CN: { dur: .8, hit: .45, dmg: 14, reach: 1.2, h: 'high', p: [[0, 'windR', 22], [.2, 'cross', 30], [.6, 'idle', 10]], m: 0, sp: true, msl: 'cannon', down: true },
  GP: { dur: .9, hit: .5, dmg: 15, reach: 1.4, h: 'low', p: [[0, 'crouch', 24], [.25, 'ultiHit', 26], [.65, 'idle', 10]], m: 0, sp: true, down: true, dash: true, quake: true },
  SW: { dur: .7, hit: .24, dmg: 13, reach: 1.7, h: 'low', p: [[0, 'crouch', 32], [.1, 'sweep', 30], [.5, 'crouch', 12]], m: 0, crouch: true, down: true, sp: true, dash: true },
  SA: { dur: 2.2, hit: 1.75, dmg: 28, reach: 1.9, h: 'high', p: [[0, 'ultiCharge', 10], [.74, 'ultiHit', 24]], m: 0, super: true, down: true },
};
// gerakan per gaya: tiap tombol punya beberapa variasi yang dipakai bergantian (ancang-ancang -> pukul -> kembali)
const MOVES = {
  box: {
    LP: [[[0, 'jab', 30], [.16, 'idle', 16]], [[0, 'windL', 30], [.05, 'jab', 30], [.17, 'idle', 16]]],
    MP: [[[0, 'windR', 22], [.1, 'cross', 26], [.28, 'idle', 12]], [[0, 'windR', 22], [.1, 'hook', 24], [.28, 'idle', 12]]],
    HP: [[[0, 'crouch', 18], [.16, 'upper', 24], [.45, 'idle', 10]], [[0, 'windR', 18], [.16, 'body', 22], [.2, 'hook', 20], [.45, 'idle', 10]]],
    LK: [[[0, 'lkick', 28], [.2, 'idle', 14]], [[0, 'lowkickL', 28], [.2, 'idle', 14]]],
    MK: [[[0, 'kickPrep', 20], [.12, 'mkick', 24], [.36, 'idle', 12]]],
    HK: [[[0, 'kickPrep', 16], [.2, 'hkick', 22], [.5, 'idle', 10]], [[0, 'windL', 16], [.18, 'sidekick', 22], [.5, 'idle', 10]]],
    jK: [[[0, 'flykick', 22]]],
    SA: [[[0, 'ultiCharge', 12], [.9, 'taunt', 10], [1.9, 'idle', 8]]],
  },
  kf: {
    LP: [[[0, 'jab', 30], [.16, 'idle', 16]], [[0, 'windR', 30], [.05, 'palm', 30], [.18, 'idle', 16]]],
    MP: [[[0, 'windL', 22], [.1, 'palm', 26], [.28, 'idle', 12]], [[0, 'windR', 22], [.1, 'elbow', 26], [.28, 'idle', 12]]],
    HP: [[[0, 'windR', 18], [.14, 'elbow', 24], [.22, 'upper', 22], [.45, 'idle', 10]], [[0, 'crouch', 18], [.14, 'palm', 24], [.45, 'idle', 10]]],
    LK: [[[0, 'lowkickL', 28], [.2, 'idle', 14]], [[0, 'lkick', 28], [.2, 'idle', 14]]],
    MK: [[[0, 'kickPrep', 20], [.12, 'sidekick', 24], [.36, 'idle', 12]]],
    HK: [[[0, 'kickPrep', 16], [.2, 'hkick', 22], [.5, 'idle', 10]], [[0, 'windL', 16], [.18, 'sidekick', 22], [.5, 'idle', 10]]],
    jK: [[[0, 'flykick', 22]]],
    SA: [[[0, 'ultiCharge', 12], [.14, 'palm', 24], [1.95, 'idle', 8]]],
  },
  silat: { SA: [[[0, 'ultiCharge', 12], [.5, 'palm', 22], [1.95, 'idle', 8]]] },
};
// gaya bertarung komputer tiap karakter: jarak favorit, agresif, menangkis, lompat, combo, terjang, jarak pakai jurus
const AIP = { _: { pref: 1.1, aggr: 1, block: 1, jump: .12, combo: .15, dash: 1, jr: [0, 3] },
  josh: { pref: 1.0, aggr: 1.25, block: .7, jump: .08, combo: .5, dash: 1.4, jr: [0, 3.5] },
  xinn: { pref: 1.3, aggr: .8, block: 1.45, jump: .1, combo: .25, dash: .8, jr: [0, 3], counter: 1 },
  yush: { pref: 1.0, aggr: 1.05, block: 1, jump: .1, combo: .85, dash: 1.1, jr: [0, 2.6] },
  shadee: { pref: 3.0, aggr: .9, block: .9, jump: .14, combo: .2, dash: 1, jr: [1.8, 9] },
  kyra: { pref: 1.2, aggr: 1, block: .8, jump: .3, combo: .3, dash: 1.3, jr: [1.5, 6], hitrun: 1 },
  basalt: { pref: .9, aggr: 1.1, block: .4, jump: .02, combo: .2, dash: .5, jr: [0, 2.6] },
  darius: { pref: 1.0, aggr: 1.2, block: 1.1, jump: .05, combo: .6, dash: 1.2, jr: [0, 3], counter: 1 },
  zora: { pref: 2.4, aggr: .85, block: 1.05, jump: .08, combo: .25, dash: .9, jr: [1.6, 8], hitrun: 1 },
  krant: { pref: 2.2, aggr: .9, block: 1, jump: .04, combo: .3, dash: .7, jr: [1.5, 9] } };
export const DIFF = {
  mudah: { think: [.9, 1.6], block: .15, react: .45, aggr: .45, mult: 1 },
  sedang: { think: [.5, 1.0], block: .45, react: .28, aggr: .65, mult: 1.5 },
  sulit: { think: [.25, .6], block: .75, react: .14, aggr: .85, mult: 2 },
};

// ---------- loader ----------
const loader = new GLTFLoader(); const cache = {};
let towTex = null; const towP = () => towTex ? Promise.resolve(towTex) : new THREE.TextureLoader().loadAsync('menara.webp').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return towTex = t; }).catch(() => null);
let garTex = null; const garP = () => garTex ? Promise.resolve(garTex) : new THREE.TextureLoader().loadAsync('garuda.webp').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return garTex = t; }).catch(() => null);
let nagaGeo = null, nagaNM = null, nagaMap = null; const nagaP = () => nagaGeo ? Promise.resolve(nagaGeo) : loader.loadAsync('naga.glb').then(g => { g.scene.traverse(o => { if (o.isMesh && !nagaGeo) { nagaGeo = o.geometry; nagaNM = o.material.normalMap; nagaMap = o.material.map; } }); return nagaGeo; }).catch(() => null);
export function preload(onProg) {
  nagaP(); garP(); towP(); const ap = loadAnims('anims.json').catch(() => null);
  const prog = CHARS.map(() => 0);
  return Promise.all([ap, ...CHARS.map((c, i) => new Promise((res, rej) => loader.load(c.file, g => { cache[c.file] = true; res(); }, e => { if (e.total) { prog[i] = e.loaded / e.total; onProg && onProg(prog.reduce((a, b) => a + b, 0) / prog.length); } }, rej)))]);
}
const loadFresh = ci => loader.loadAsync(CHARS[ci].file);

// ---------- arena ----------
export class Arena {
  constructor(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    R.shadowMap.enabled = false; // bayangan bulat murah dipakai di bawah petarung
    const S = this.S = new THREE.Scene(); S.background = new THREE.Color('#0e1830'); S.fog = new THREE.Fog('#0e1830', 12, 30);
    this.cam = new THREE.PerspectiveCamera(38, 1, .1, 80); this.cam.position.set(0, 1.6, 6.5); this.cam.lookAt(0, 1, 0);
    const hemi = this.hemi = new THREE.HemisphereLight('#a9c4ff', '#2a1e14', 1.15); S.add(hemi);
    const moon = this.moon = new THREE.DirectionalLight('#cfe0ff', 1.6); moon.position.set(4, 8, 6); moon.castShadow = false; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2 }); S.add(moon);
    const tex = (draw, w = 512, h = 512, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; };
    this.tex = tex;
    const crowd = this.crowd = new THREE.Group(); for (let i = 0; i < 26; i++) { const h = 1.4 + Math.random() * .4, c = new THREE.Mesh(new THREE.CapsuleGeometry(.2, h - .5, 4, 8), new THREE.MeshStandardMaterial({ color: '#2b2f45', roughness: .85 })); c.position.set(-12 + i * .95 + Math.random() * .3, h / 2 + .18, -3.4 + Math.random() * .3); c.userData.ph = Math.random() * 6; c.userData.h = h; crowd.add(c); } S.add(crowd);
    this.sparkTex = tex((g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(.3, '#ffffffcc'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }, 128, 128);
    this.blobTex = tex((g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }, 64, 64);
    this.build('gang');
    this.sparks = []; this.ultiLight = new THREE.PointLight('#4df3ff', 0, 6, 2); S.add(this.ultiLight); this.hitLight = this.ultiLight; // satu lampu efek saja supaya ringan
    this.gfx('tinggi');
  }
  // ---------- arena tanding ----------
  build(theme) {
    if (this.theme === theme) return; this.theme = theme;
    const S = this.S, tex = this.tex; if (this.set) { S.remove(this.set); this.set.traverse(o => { o.geometry?.dispose(); }); }
    const G = this.set = new THREE.Group(); S.add(G); this.spinner = null; this.fall = null; this.crowd.visible = !['gunung', 'karang', 'hutan', 'padang', 'gua'].includes(theme);
    const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85 }, o));
    const box = (w, h, d, m, x, y, z, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = sh; b.receiveShadow = true; G.add(b); return b; };
    const lamp = (x, y, z, col) => { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7 })); gl.scale.setScalar(2.2); gl.position.set(x, y + .15, z); G.add(gl); const h = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), M('#fff', { emissive: col, emissiveIntensity: 2.5 })); h.position.set(x, y + .15, z - .1); G.add(h); };
    const floorOf = (t, rep = [4, 2]) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), M('#fff', { map: t })); t.repeat.set(...rep); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; G.add(f); };
    const sign = (txt, bg, fg, x, y, z, w = 3) => { const t = tex((g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = 'bold 70px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); }, 600, 110); const m = new THREE.Mesh(new THREE.BoxGeometry(w, w * .183, .08), [M(bg), M(bg), M(bg), M(bg), M('#fff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .6 }), M(bg)]); m.position.set(x, y, z); G.add(m); };
    const noise = (base, n, a) => tex((g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); g.fillStyle = `rgba(0,0,0,${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const env = (bg, fogN, fogF, sky, gnd, hI, sun, sI, crowdCols) => { S.background = new THREE.Color(bg); S.fog = new THREE.Fog(bg, fogN, fogF); this.hemi.color.set(sky); this.hemi.groundColor.set(gnd); this.hemi.intensity = hI * 1.5; this.moon.color.set(sun); this.moon.intensity = sI * 1.2; this.crowd.children.forEach((c, i) => c.material.color.set(crowdCols[i % crowdCols.length])); };
    const skyGrad = (stops, y = 7, w = 60, h = 22) => { const t = tex((g, W, H) => { const r = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, W, H); }, 4, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, y, -14); G.add(m); };
    if (theme === 'gang') {
      env('#0e1830', 12, 30, '#a9c4ff', '#2a1e14', 1.15, '#cfe0ff', 1.6, ['#2b2f45', '#3b2b45', '#45302b', '#2b4538']);
      const asphalt = tex((g, w, h) => { g.fillStyle = '#34363d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.fillStyle = '#e8e2c8'; for (let x = 0; x < w; x += 128) g.fillRect(x, h / 2 - 6, 70, 12); });
      floorOf(asphalt); box(30, .18, 1.4, M('#7c7a74'), 0, .09, -3.4, false);
      const wallT = tex((g, w, h) => { g.fillStyle = '#c9b48e'; g.fillRect(0, 0, w, h); g.fillStyle = '#b39c74'; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32; x < w; x += 64) g.fillRect(x, y, 62, 30); }, 256, 256, [10, 2]);
      box(30, 3.2, .3, M('#fff', { map: wallT }), 0, 1.6, -4.2, false);
      const glow = M('#ffcf7a', { emissive: '#ffb347', emissiveIntensity: 1.4 });
      for (const [x, w] of [[-7, 1.6], [-2.6, 1.1], [2.4, 1.6], [7.2, 1.1]]) { box(w + .16, 1.16, .06, M('#4a3a28'), x, 1.7, -4.05, false); box(w, 1, .05, glow, x, 1.7, -4.03, false); }
      sign('WARUNG ARENA', '#c21d1d', '#ffe9a8', -4.8, 2.75, -4);
      const roof = box(30, .2, 1.6, M('#6b3b2a'), 0, 3.25, -3.6, false); roof.rotation.x = .25;
      for (const x0 of [-7.6, 7.8]) { const g = new THREE.Group(); const blk = M('#1b1b1b', { roughness: .5 }); for (const z of [-.55, .55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.26, .08, 10, 22), blk); w.position.set(z, .3, 0); g.add(w); } const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, .35, .32), M('#1f5fbf', { roughness: .4, metalness: .3 })); body.position.y = .62; g.add(body); g.position.set(x0, 0, -2.9); g.rotation.y = .2; G.add(g); }
      for (const x of [-6, 6]) { box(.12, 4.2, .12, M('#555c66', { metalness: .5, roughness: .4 }), x, 2.1, -3.2); lamp(x, 4, -2.7, '#ffd590'); }
    } else if (theme === 'pantai') {
      env('#f7a26b', 14, 40, '#ffd2a8', '#8a5a3a', 1.3, '#ffb36b', 2.2, ['#e8495f', '#2fa4c9', '#f2c94c', '#6fcf97']);
      skyGrad([[0, '#3a2a6b'], [.45, '#e8637a'], [.75, '#ffb36b'], [1, '#ffe0a3']], 6, 70, 16);
      const sun = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: '#fff1b8', fog: false })); sun.position.set(3, 2.4, -13.8); G.add(sun);
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 10), M('#2b6fa8', { roughness: .2, metalness: .3, emissive: '#3a2a5a', emissiveIntensity: .4 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .02, -9.5); G.add(sea);
      floorOf(tex((g, w, h) => { g.fillStyle = '#e9cf9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '120,80,40'},${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }), [5, 2]);
      const palm = (x, z, lean) => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(.13 - i * .008, .15 - i * .008, .6, 8), M('#7a5634')); seg.position.set(i * lean * .09, .3 + i * .55, 0); seg.rotation.z = -lean * .12; g.add(seg); } for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.2, 4), M('#2f8a3e')); lf.position.set(8 * lean * .09, 4.5, 0); lf.rotation.set(Math.cos(k) * .4, k * .9, Math.PI / 2 + .5); lf.geometry.translate(0, 1.1, 0); g.add(lf); } g.position.set(x, 0, z); g.traverse(o => o.castShadow = true); G.add(g); };
      palm(-7, -4.5, 1); palm(-4.6, -6, -.6); palm(6.5, -4.2, -1); palm(9, -6.5, .5);
      box(3, .2, 2.2, M('#a0703c'), 4, 2.6, -5.5); for (const x of [2.7, 5.3]) box(.15, 2.6, .15, M('#6b4a26'), x, 1.3, -4.6);
      sign('ARENA PANTAI', '#1f7aa8', '#fff6cc', 4, 2.1, -4.5, 2.6);
      box(.9, .55, .5, M('#d94f4f'), -2.6, .28, -3.8); box(.8, .5, .5, M('#3a8fd9'), 1.6, .25, -4);
      lamp(-3, 3, -3.5, '#ffb36b', 10);
    } else if (theme === 'atap') {
      env('#120a26', 16, 45, '#8a7dff', '#1a1230', .9, '#b6a8ff', 1.2, ['#1f1d3a', '#2a1d3a', '#1d2f3a']);
      skyGrad([[0, '#05030f'], [.6, '#1d1446'], [1, '#5a2a6b']], 7, 80, 20);
      floorOf(noise('#5a5d66', 6000, .08), [6, 2]);
      const parT = tex((g, w, h) => { g.fillStyle = '#7a7d86'; g.fillRect(0, 0, w, h); g.fillStyle = '#5f626b'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h); }, 256, 64, [12, 1]);
      box(34, 1, .35, M('#fff', { map: parT }), 0, .5, -3.6, false);
      const winT = tex((g, w, h) => { g.fillStyle = '#0c0b1a'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 14) for (let x = 6; x < w; x += 12) if (Math.random() < .45) { g.fillStyle = ['#ffd98a', '#9fd8ff', '#ff9fd8'][Math.floor(Math.random() * 3)]; g.fillRect(x, y, 6, 8); } }, 128, 256);
      for (let i = 0; i < 26; i++) { const w = 1.2 + Math.random() * 2, h = 3 + Math.random() * 9, b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.5), new THREE.MeshBasicMaterial({ map: winT, color: '#ffffff' })); b.position.set(-26 + i * 2.1 + Math.random(), h / 2 - 2, -12 - Math.random() * 4); G.add(b); }
      const tw = new THREE.Group(); const tank = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.4, 18), M('#6b4a3a')); tank.position.y = 3; tw.add(tank); const cap = new THREE.Mesh(new THREE.ConeGeometry(1, .6, 18), M('#4a3226')); cap.position.y = 4; tw.add(cap); for (const [a, b] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 6), M('#333')); l.position.set(a, 1.2, b); tw.add(l); } tw.position.set(-6.5, 0, -5.5); tw.traverse(o => o.castShadow = true); G.add(tw);
      box(1.6, 1.1, 1, M('#9aa0a8', { metalness: .4, roughness: .5 }), 6, .55, -4.6); box(1.2, .9, .9, M('#9aa0a8', { metalness: .4, roughness: .5 }), 7.6, .45, -4.8);
      const neon = (txt, col, x, y, z) => { const t = tex((g, W, H) => { g.clearRect(0, 0, W, H); g.font = 'bold 80px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 24; g.fillStyle = '#fff'; g.fillText(txt, W / 2, H / 2); g.fillStyle = col; g.fillText(txt, W / 2, H / 2); }, 700, 140); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .72), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.position.set(x, y, z); G.add(m); };
      neon('ARENA ATAP', '#ff4fd8', 2.5, 2.6, -5); lamp(-3, 2.6, -3.2, '#c06bff', 14); lamp(4, 2.6, -3.2, '#4fd0ff', 14);
    } else if (theme === 'pasar') {
      env('#9fd6ff', 18, 45, '#ffffff', '#8a6a4a', 1.5, '#fff2d6', 2.6, ['#d9534f', '#5bc0de', '#f0ad4e', '#5cb85c', '#9b59b6']);
      skyGrad([[0, '#4aa3ff'], [1, '#cdeaff']], 7, 80, 20);
      floorOf(tex((g, w, h) => { g.fillStyle = '#b9a58a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9c8a70'; g.lineWidth = 3; for (let y = 0; y < h; y += 64) for (let x = (y / 64 % 2) * 32; x < w; x += 64) g.strokeRect(x, y, 64, 64); }), [10, 4]);
      const awn = c => tex((g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffffff' : c; g.fillRect(x, 0, 32, h); } }, 256, 32);
      const fruit = ['#e74c3c', '#f39c12', '#f1c40f', '#27ae60', '#8e44ad'];
      [[-7.5, '#e74c3c'], [-3.8, '#2e86de'], [0, '#27ae60'], [3.8, '#f39c12'], [7.5, '#8e44ad']].forEach(([x, c], i) => {
        box(3.2, .9, 1.2, M('#8a5a34'), x, .45, -4.4); const a = box(3.6, .08, 1.8, M('#fff', { map: awn(c) }), x, 2.6, -4.1); a.rotation.x = .3;
        for (const dx of [-1.6, 1.6]) box(.1, 2.6, .1, M('#5a3a20'), x + dx, 1.3, -4.9);
        for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), M(fruit[(k + i) % 5], { roughness: .5 })); f.position.set(x - 1.3 + (k % 7) * .42, .98, -4.6 + Math.floor(k / 7) * .4); G.add(f); }
      });
      box(40, 5, .3, M('#e8d9b8'), 0, 2.5, -6.5, false);
      sign('PASAR ARENA', '#2d7d46', '#fff7c2', 0, 3.6, -6.3, 3.4);

    } else if (BGS[theme]) {
      // latar lukisan 2D: bagian atas gambar jadi dinding latar, bagian bawah (lantai) jadi lantai arena
      const b = BGS[theme]; env(b.fog, 30, 80, b.sky, b.gnd, b.hI, b.sun, b.sI, ['#333']); S.fog = null;
      const t = new THREE.TextureLoader().load('bg/' + theme + '.webp'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 4;
      const IW = 25, sp = b.split, Hv = sp * IW * 9 / 16, Z = -6, mat = new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, color: new THREE.Color(b.bright, b.bright, b.bright) });
      const wall = new THREE.PlaneGeometry(100, Hv), wu = wall.attributes.uv; for (let k = 0; k < wu.count; k++) wu.setXY(k, .5 + (wu.getX(k) - .5) * 100 / IW, (1 - sp) + wu.getY(k) * sp);
      const wm = new THREE.Mesh(wall, mat); wm.position.set(0, Hv / 2 - .02, Z); G.add(wm);
      const gd = 12, ground = new THREE.PlaneGeometry(100, gd), gu = ground.attributes.uv; for (let k = 0; k < gu.count; k++) gu.setXY(k, .5 + (gu.getX(k) - .5) * 100 / IW, Math.max(0, (1 - sp) * (gu.getY(k) * 1.15 - .15)));
      const gm = new THREE.Mesh(ground, mat); gm.rotation.x = -Math.PI / 2; gm.position.set(0, 0, Z + gd / 2); G.add(gm);
      S.background = new THREE.Color(b.fog);
    } else if (theme === 'dojo') {
      env('#2a1a10', 14, 30, '#ffe2b8', '#3a2414', 1.1, '#ffd9a0', 1.4, ['#3a2a20', '#4a3020', '#2a2a2a']);
      floorOf(tex((g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = ['#a8743f', '#b07c45', '#9c6a38'][y / 32 % 3]; g.fillRect(0, y, w, 32); g.fillStyle = '#7a5028'; g.fillRect(0, y, w, 2); g.fillRect((y * 7) % w, y, 2, 32); } }, 256, 256), [8, 3]);
      const shoji = tex((g, w, h) => { g.fillStyle = '#f3e7c9'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3a20'; for (let x = 0; x <= w; x += w / 4) g.fillRect(x - 3, 0, 6, h); for (let y = 0; y <= h; y += h / 6) g.fillRect(0, y - 3, w, 6); }, 256, 256, [8, 1]);
      box(34, 3.6, .2, M('#fff', { map: shoji, emissive: '#ffcf8a', emissiveIntensity: .35, emissiveMap: shoji }), 0, 1.8, -4.4, false);
      for (const x of [-8, -4, 0, 4, 8]) box(.35, 4, .35, M('#8a1f1f'), x, 2, -4.1);
      box(34, .4, .5, M('#5a3a20'), 0, 3.8, -4.1, false);
      sign('SEMANGAT', '#1a1a1a', '#f3e7c9', 0, 3.05, -4.2, 2.6);
      for (const x of [-6, -2, 2, 6]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .5, 12), M('#ff5a3a', { emissive: '#ff6a2a', emissiveIntensity: 1.6 })); l.position.set(x, 3.2, -3.6); G.add(l); }
      lamp(-3, 3, -2.8, '#ffb070', 10); lamp(3, 3, -2.8, '#ffb070', 10);
    }
  }
  // naga cahaya: badan bersisik yang meliuk, surai, sirip punggung, kepala bermoncong dengan rahang terbuka
  dragon(col = '#ffb020', n = 24, geo = null, nm = null, map = null, tint = null) {
    if (geo) return this.dragonGLB(col, geo, nm, map, tint);
    const g = new THREE.Group(), segs = [], c = new THREE.Color(col);
    const skin = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(.85), emissive: c, emissiveIntensity: .38, roughness: .35, metalness: .45 });
    const dark = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(.35), emissive: c, emissiveIntensity: .15, roughness: .5, metalness: .3 });
    const belly = new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffd27a', emissiveIntensity: .35, roughness: .5 });
    const glowM = new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col, opacity: .28 });
    for (let i = 0; i < n; i++) { const r = .19 * (1 - Math.pow(i / n, 1.4) * .8); const sg = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), i % 2 ? skin : dark); b.scale.set(1.5, 1, 1); sg.add(b);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(r * .8, 10, 8), belly); bl.scale.set(1.4, .7, .9); bl.position.y = -r * .4; sg.add(bl);
      if (i % 2 === 0 && i < n - 3) { const fin = new THREE.Mesh(new THREE.ConeGeometry(r * .35, r * 1.4, 4), dark); fin.position.set(-r * .2, r * 1.05, 0); fin.rotation.z = .7; sg.add(fin); }
      if (i === 5 || i === 15) for (const z of [-1, 1]) { const leg = new THREE.Mesh(new THREE.ConeGeometry(r * .3, r * 2.2, 5), skin); leg.position.set(0, -r * 1.2, z * r * .7); leg.rotation.set(z * .5, 0, -2.4); sg.add(leg); }
      if (i % 3 === 0) { const gl = new THREE.Sprite(glowM); gl.scale.setScalar(r * 5); sg.add(gl); }
      g.add(sg); segs.push(sg); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 4), belly); tail.rotation.z = Math.PI / 2; segs[n - 1].add(tail); tail.position.x = -.25;
    const head = new THREE.Group();
    const skull = new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 14), skin); skull.scale.set(1.3, .9, .95); head.add(skull);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(.2, .06, .34), dark); brow.position.set(.12, .17, 0); brow.rotation.z = -.3; head.add(brow);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(.1, .15, .48, 12), skin); snout.rotation.z = -Math.PI / 2; snout.position.set(.38, .0, 0); head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.11, 12, 10), dark); nose.position.set(.6, .02, 0); nose.scale.set(.8, .9, 1.4); head.add(nose);
    const jaw = new THREE.Group(); const jm = new THREE.Mesh(new THREE.BoxGeometry(.46, .06, .2), belly); jm.position.x = .23; jaw.add(jm);
    for (let k = 0; k < 4; k++) for (const z of [-.08, .08]) { const tooth = new THREE.Mesh(new THREE.ConeGeometry(.018, .07, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); tooth.position.set(.12 + k * .1, .05, z); jaw.add(tooth); }
    jaw.position.set(.14, -.13, 0); head.add(jaw); head.userData.jaw = jaw;
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .06), new THREE.MeshBasicMaterial({ color: '#ff3355' })); tongue.position.set(.35, -.11, 0); head.add(tongue);
    for (const z of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(.045, .5, 8), belly); horn.position.set(-.2, .26, z * .11); horn.rotation.set(z * -.25, 0, 1.15); head.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2a0' })); eye.position.set(.13, .1, z * .16); head.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#c00000' })); pupil.position.set(.165, .1, z * .19); head.add(pupil);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(.012, .003, .75, 4), belly); wh.position.set(.55, -.08, z * .16); wh.rotation.set(z * .9, 0, 2.2); head.add(wh);
      for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.05, .3, 4), dark); m.position.set(-.26 - k * .03, .05 - k * .07, z * .14); m.rotation.set(z * -.6, 0, 1.9 + k * .15); head.add(m); }
    }
    const hg = new THREE.Sprite(glowM); hg.scale.setScalar(1.1); head.add(hg);
    g.add(head); g.userData = { segs, head, t: 0 };
    // naga roh: tembus pandang & bersinar
    const mats = new Set(); g.traverse(o => { if (o.material) mats.add(o.material); });
    for (const m of mats) { m.transparent = true; m.depthWrite = false; if (m.emissive) m.emissiveIntensity *= 2.4; m.userData.base = m.opacity ?? 1; }
    g.userData.mats = [...mats]; g.visible = false; this.S.add(g); return g;
  }
  fadeDragon(d, op) { d.visible = op > .02; for (const m of d.userData.mats) m.opacity = m.userData.base * op; const m0 = d.userData.mats[0]; if (d.userData.glb) { const solid = m0.opacity > .97; m0.transparent = !solid; m0.depthWrite = solid; } }
  // semburan api dari mulut naga ke arah dir
  fire(x, y, dir) { for (let i = 0; i < 2; i++) { const k = Math.random(); this.spark(x + dir * (.25 + k * 1.1), y - k * .25 + (Math.random() - .5) * .25 * (1 + k), ['#ff4a00', '#ff9a00', '#ffd23a', '#fff3b0'][Math.floor(Math.random() * 4)]); } }
  // naga dari model Tripo: badan dibengkokkan mengikuti jalur meliuk (deformasi di CPU)
  // pisahkan bazoka dari model Krant: badan pakai segitiga 0..n, bazoka sisanya jadi benda terpisah
  bazookaFrom(root, bz) {
    let sk = null; root.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; }); if (!sk) return null;
    const geo = sk.geometry.clone(); geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight'); geo.setDrawRange(bz.n * 3, Infinity);
    sk.geometry.setDrawRange(0, bz.n * 3);
    const mat = sk.material.clone(); const m = new THREE.Mesh(geo, mat); m.position.set(-bz.c[0], -bz.c[1], -bz.c[2]); m.frustumCulled = false;
    const piv = new THREE.Group(); piv.add(m); piv.quaternion.setFromUnitVectors(new THREE.Vector3(...bz.ax).normalize(), new THREE.Vector3(1, 0, 0));
    const g = new THREE.Group(); g.add(piv); g.scale.setScalar(2.6); return g;
  }
  bigRock() {
    const geo = new THREE.IcosahedronGeometry(1, 2), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i); const n = 1 + (Math.sin(v.x * 5.1) * Math.cos(v.y * 4.3) * Math.sin(v.z * 3.7)) * .22; pos.setXYZ(i, v.x * n * 1.05, v.y * n * 1.35, v.z * n); }
    geo.computeVertexNormals(); const g = new THREE.Group();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#5b5850', roughness: .95, flatShading: true, emissive: '#123a16', emissiveIntensity: .45 })); m.position.y = .85; g.add(m);
    const cm = new THREE.MeshStandardMaterial({ color: '#4dff6a', emissive: '#2bd94a', emissiveIntensity: 1.2, roughness: .3 });
    [[.3, 2.0, .2, .2], [-.4, 1.85, .1, -.35], [.1, 2.1, -.3, .1], [-.1, 1.7, .5, .4], [.55, 1.6, -.2, -.5]].forEach(([x, y, z, r]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .55, 5), cm); c.position.set(x, y, z); c.rotation.z = r; g.add(c); });
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#4dff6a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 })); gl.scale.setScalar(2.4); gl.position.y = 1.2; g.add(gl);
    g.visible = false; this.S.add(g); return g;
  }
  chainMesh() { const g = new THREE.Group(), geo = new THREE.TorusGeometry(.07, .022, 6, 12), m = new THREE.MeshBasicMaterial({ color: '#c77dff', toneMapped: false }); g.userData.l = []; for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(geo, m); g.add(l); g.userData.l.push(l); } const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#a64dff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); gl.scale.setScalar(.6); g.add(gl); g.userData.gl = gl; g.renderOrder = 6; g.visible = false; this.S.add(g); return g; }
  placeChain(g, s) { g.visible = !!s; if (!s) return; const [x0, y0, x1, y1] = s, L = g.userData.l, dx = x1 - x0, dy = y1 - y0, n = Math.max(2, Math.min(L.length, Math.ceil(Math.hypot(dx, dy) / .12))), an = Math.atan2(dy, dx); L.forEach((l, i) => { l.visible = i < n; if (i >= n) return; const k = i / (n - 1); l.position.set(x0 + dx * k, y0 + dy * k + Math.sin(k * Math.PI) * .05, .25); l.rotation.set(i % 2 ? Math.PI / 2 : 0, 0, an); }); g.userData.gl.position.set(x1, y1, .3); }
  runeMesh() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); x.strokeStyle = '#e4c4ff'; x.shadowColor = '#a64dff'; x.shadowBlur = 12; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 118, 0, 6.3); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 96, 0, 6.3); x.stroke(); x.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 4 * Math.PI / 5 - Math.PI / 2; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 94, Math.sin(a) * 94); } x.stroke(); x.font = 'bold 20px serif'; x.fillStyle = '#f0dcff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const R = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ'; for (let i = 0; i < 16; i++) { x.save(); x.rotate(i * Math.PI / 8); x.fillText(R[i], 0, -107); x.restore(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: '#d9a8ff' })); m.rotation.x = -Math.PI / 2; m.position.y = .03; g.add(m); g.userData.m = m;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#9b3dff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .45 })); gl.scale.set(2.4, 3.2, 1); gl.position.y = 1.2; g.add(gl); g.userData.gl = gl; g.renderOrder = 5; g.visible = false; this.S.add(g); return g; }
  iceMesh() {
    const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#bff0ff', transparent: true, opacity: .42, roughness: .05, metalness: .1, emissive: '#5fd0ff', emissiveIntensity: .35, flatShading: true, depthWrite: false }));
    m.scale.set(.62, 1.05, .55); m.position.y = .95; m.renderOrder = 6; g.add(m);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#9fe8ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .45 })); gl.scale.set(2, 2.6, 1); gl.position.y = 1; g.add(gl);
    g.visible = false; this.S.add(g); return g;
  }
  petalTex() { if (this._pt) return this._pt; this._pt = this.tex((g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * .7, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff0f6'); gr.addColorStop(1, '#ff8cc6'); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, h - 4); g.bezierCurveTo(-w * .1, h * .55, w * .15, 4, w * .42, h * .12); g.lineTo(w / 2, h * .26); g.lineTo(w * .58, h * .12); g.bezierCurveTo(w * .85, 4, w * 1.1, h * .55, w / 2, h - 4); g.fill(); }, 64, 64); return this._pt; }
  ropeMesh() {
    const M = new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: .9 });
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 6), M); line.visible = false; this.S.add(line);
    const rings = new THREE.Group(); [.75, 1.05, 1.35].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(.36, .035, 6, 20), M); r.rotation.x = Math.PI / 2; r.position.y = y; rings.add(r); });
    rings.visible = false; this.S.add(rings); return { line, rings };
  }
  towerMesh() {
    const H = 2.7, W = H * 591 / 1000, g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: towTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color(1.1, 1.08, 1.05) }));
    m.position.y = H / 2; m.renderOrder = 4; g.add(m);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#7dff5a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35 })); gl.scale.set(W * 1.2, .9, 1); gl.position.y = H * .86; g.add(gl);
    g.visible = false; this.S.add(g); return g;
  }
  fxMesh(kind) { this._fxT = this._fxT || {}; const T = this._fxT[kind] || (this._fxT[kind] = this.fxMake(kind)); const g = T.clone(); g.userData = { ...T.userData }; if (T.userData.tw) g.userData.tw = [g.children[0], g.children[1]]; if (T.userData.fl) g.userData.fl = g.children[T.children.indexOf(T.userData.fl)]; if (T.userData.gs) g.userData.gs = g.children[T.children.indexOf(T.userData.gs)]; if (T.userData.petal) g.userData.petal = g.children[T.children.indexOf(T.userData.petal)]; return g; }
  fxMake(kind) {
    const G = this._fxg || (this._fxg = { cyl: new THREE.CylinderGeometry(1, 1, 1, 8), cone: new THREE.ConeGeometry(1, 1, 8), ico: new THREE.IcosahedronGeometry(1, 0) });
    const B = (c) => new THREE.MeshBasicMaterial({ color: c }), S = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: .2 });
    const part = (geo, mat, sx, sy, sz, y) => { const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.y = y; return m; };
    const glow = (g, c, s, y) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); sp.position.y = y; g.add(sp); g.userData.fl = sp; g.userData.fs = s; };
    const g = new THREE.Group();
    if (kind === 'arrow') { g.add(part(G.cyl, B('#8a5a2b'), .03, 1.1, .03, 0), part(G.cone, B('#6dff4a'), .08, .24, .08, .66), part(G.cone, B('#f0e8d0'), .09, .24, .03, -.5)); glow(g, '#4dff3a', .6, .62); }
    else if (kind === 'rocket') { g.add(part(G.cyl, S('#f0a020'), .07, .5, .07, 0), part(G.cone, S('#d0301a'), .07, .18, .07, .34), part(G.cone, S('#555'), .12, .12, .02, -.22)); glow(g, '#ff8a1a', .5, -.36); }
    else if (kind === 'rock') { const m = new THREE.Mesh(G.ico, new THREE.MeshStandardMaterial({ color: '#59564f', roughness: .95, flatShading: true, emissive: '#1d5a22', emissiveIntensity: .5 })); m.scale.setScalar(.24); g.add(m); }
    else if (kind === 'sakura') { const pm = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: this.petalTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); g.add(pm); g.userData.petal = pm; }
    else if (kind === 'firefist') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.shadowColor = '#ff7a00'; x.shadowBlur = 46; x.font = '170px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.translate(128, 128); x.rotate(-Math.PI / 2); x.fillText('👊', 0, 12); x.fillText('👊', 0, 12); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, color: '#ffd0a0' })); sp.scale.setScalar(1.15); g.add(sp); g.userData.gs = sp; glow(g, '#ff5a00', 1.05, 0); }
    else if (kind === 'godam') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.shadowColor = '#ff2a1a'; x.shadowBlur = 40; x.font = '190px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.translate(128, 128); x.rotate(-Math.PI / 2); x.fillText('👊', 0, 12); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.setScalar(1.7); g.add(sp); g.userData.gs = sp; glow(g, '#ff3a1a', 2.6, 0); }
    else if (kind === 'spirit') { if (!this._spT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 60, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(210,150,255,.9)'); gr.addColorStop(1, 'rgba(120,40,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); x.fillStyle = '#efe0ff'; x.shadowColor = '#b04dff'; x.shadowBlur = 14; x.beginPath(); x.moveTo(36, 96); x.lineTo(36, 54); x.arc(64, 54, 28, Math.PI, 0); x.lineTo(92, 96); for (let i = 0; i < 4; i++) { x.quadraticCurveTo(85 - i * 14, 84, 78 - i * 14, 96); } x.closePath(); x.fill(); x.shadowBlur = 0; x.fillStyle = '#2a0a44'; x.beginPath(); x.ellipse(53, 56, 6, 9, 0, 0, 6.3); x.ellipse(75, 56, 6, 9, 0, 0, 6.3); x.fill(); x.beginPath(); x.ellipse(64, 76, 5, 7, 0, 0, 6.3); x.fill(); this._spT = new THREE.CanvasTexture(c); this._spT.colorSpace = THREE.SRGBColorSpace; }
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._spT, transparent: true, depthWrite: false })); sp.scale.setScalar(.75); g.add(sp); glow(g, '#a64dff', .9, 0); }
    else if (kind === 'bot') { const M = S('#9aa4b0'), O = S('#ff8a1a'); g.add(part(G.cyl, M, .1, .16, .08, 0), part(G.cyl, O, .07, .1, .07, .14), part(G.cyl, M, .015, .08, .015, .23)); const e = B('#4df3ff'); for (const x of [-.03, .03]) { const m = part(G.ico, e, .018, .018, .018, .15); m.position.set(x, .15, .07); g.add(m); } for (const x of [-.05, .05]) { const l = part(G.cyl, M, .02, .08, .02, -.11); l.position.x = x; g.add(l); } glow(g, '#4df3ff', .25, .23); g.scale.setScalar(1.5); g.userData.bot = 1; }
    else if (kind === 'tornado') { if (!this._twTex) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(${200 + i * 6},235,255,${.35 + (i % 3) * .2})`; x.lineWidth = 2 + (i % 3) * 2; x.beginPath(); x.moveTo(i * 16 - 30, 64); x.bezierCurveTo(i * 16, 40, i * 16 + 20, 20, i * 16 + 40, 0); x.stroke(); } this._twTex = new THREE.CanvasTexture(c); this._twTex.wrapS = THREE.RepeatWrapping; }
      const mk = (r1, r2, h, y, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18, 1, true), new THREE.MeshBasicMaterial({ map: this._twTex, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.position.y = y; return m; };
      const a = mk(.75, .18, 1.6, 1.0, .9), b = mk(.6, .1, 1.5, .95, .6); b.scale.x = -1; g.add(a, b, mk(.95, .7, .5, 2.0, .5)); g.userData.tw = [a, b]; glow(g, '#bff6ff', 1.1, .25); }
    else if (kind === 'cannon') { g.add(part(G.ico, S('#2a2a2a'), .2, .2, .2, 0)); glow(g, '#ff7a1a', .8, 0); }
    else { glow(g, '#ff5a10', .9, 0); const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, color: '#fff0a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); c.scale.setScalar(.35); g.add(c); }
    g.renderOrder = 6; return g;
  }
  featherTex() { if (this._fth) return this._fth; this._fth = this.tex((g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = '#ff9a1a'; g.shadowBlur = 10; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(.45, '#ffb020'); gr.addColorStop(1, '#c2280c');
      g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 4); g.bezierCurveTo(w * .95, h * .3, w * .8, h * .75, w / 2, h - 6); g.bezierCurveTo(w * .2, h * .75, w * .05, h * .3, w / 2, 4); g.fill();
      g.shadowBlur = 0; g.strokeStyle = '#fff8d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 4); g.stroke(); }, 32, 96); return this._fth; }
  // Garuda: gambar 2D dibagi 3 (sayap kiri, badan, sayap kanan) supaya sayap bisa mengepak
  garuda(map) {
    const g = new THREE.Group(), H = 3.6, W = H * 714 / 900, cut = [0, .34, .66, 1], parts = [], mats = [];
    for (let i = 0; i < 3; i++) { const u0 = cut[i], u1 = cut[i + 1], w = W * (u1 - u0), geo = new THREE.PlaneGeometry(w, H), uv = geo.attributes.uv;
      for (let j = 0; j < uv.count; j++) uv.setX(j, u0 + uv.getX(j) * (u1 - u0));
      const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, opacity: 0, color: new THREE.Color(1.25, 1.2, 1.15) }); mats.push(m);
      const mesh = new THREE.Mesh(geo, m), piv = new THREE.Group(); piv.add(mesh); mesh.renderOrder = 6;
      if (i === 0) { mesh.position.x = -w / 2; piv.position.x = W * (u1 - .5); } else if (i === 2) { mesh.position.x = w / 2; piv.position.x = W * (u0 - .5); } else piv.position.x = W * ((u0 + u1) / 2 - .5);
      g.add(piv); parts.push(piv); }
    const glowM = new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ff9a20', opacity: 0 }); mats.push(glowM);
    const glow = new THREE.Sprite(glowM); glow.scale.set(W * 1.5, H * 1.15, 1); glow.position.z = -.3; glow.renderOrder = 5; g.add(glow);
    g.userData = { parts, mats, H }; g.visible = false; this.S.add(g); return g;
  }
  dragonGLB(col, geo, nm, map, tint) {
    const c = new THREE.Color(col), g = new THREE.Group(), geom = geo.clone(); geom.deleteAttribute('tangent');
    const base = geo.attributes.position.array, N = base.length / 3, sIdx = new Float32Array(N);
    for (let i = 0; i < N; i++) sIdx[i] = base[i * 3] + .5; // 0 = kepala, 1 = ekor
    // warna per bagian: perut krem terang, punggung warna utama, sirip & surai lebih gelap/merah
    const cols = new Float32Array(N * 3), belly = new THREE.Color('#fff1b8'), back = c.clone(), spine = c.clone().lerp(new THREE.Color('#b3120a'), .55), tmp = new THREE.Color();
    for (let i = 0; i < N; i++) { const y = base[i * 3 + 1], z = Math.abs(base[i * 3 + 2]); let k;
      if (y < .12 && z < .07) tmp.copy(belly).lerp(back, Math.max(0, (y - .04) / .08)); else if (y > .21) tmp.copy(back).lerp(spine, Math.min(1, (y - .21) / .08)); else tmp.copy(back);
      cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b; }
    geom.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const mat = new THREE.MeshStandardMaterial({ color: map ? (tint || '#ffffff') : '#ffffff', map: map || null, vertexColors: !map, emissive: c, emissiveIntensity: map ? .3 : .32, roughness: .3, metalness: .5, normalMap: nm || null, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geom, mat); mesh.frustumCulled = false; g.add(mesh);
    const glowM = new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col, opacity: .35 });
    const glows = []; for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(glowM); sp.scale.setScalar(1.3 - i * .1); g.add(sp); glows.push(sp); }
    mat.userData.base = map ? 1 : .9; glowM.userData.base = .35;
    const head = new THREE.Object3D(); g.add(head);
    g.userData = { glb: true, base, sIdx, mesh, glows, head, mats: [mat, glowM], S: 2.6, K: 64 }; g.visible = false; this.S.add(g); return g;
  }
  // naga melingkari titik (cx,cy): kepala di sudut th, badan mengikuti lingkaran ke belakang
  coilDragon(d, cx, cy, R, th, spin, t) {
    const U = d.userData; if (!U.glb) { this.moveDragon(d, cx + Math.cos(th) * R, cy + Math.sin(th) * R * .8, Math.sign(-Math.sin(th) * spin) || 1, t); return; }
    const S = U.S, K = U.K, pos = U.mesh.geometry.attributes.position, A = pos.array, B = U.base, yc = .15 * S;
    if (!U.px) { U.px = new Float32Array(K + 1); U.py = new Float32Array(K + 1); U.pz = new Float32Array(K + 1); U.nx = new Float32Array(K + 1); U.ny = new Float32Array(K + 1); }
    for (let j = 0; j <= K; j++) { const sl = j / K * S, a = th - spin * sl / R, r = R * (1 + j / K * .35);
      U.px[j] = cx + Math.cos(a) * r; U.py[j] = cy + Math.sin(a) * r * .8 - yc; U.pz[j] = Math.sin(a * 2 + t * 3) * .35 + .25;
      const nx = Math.cos(a), ny = Math.sin(a) * .8, nl = Math.hypot(nx, ny) || 1; U.nx[j] = nx / nl; U.ny[j] = ny / nl; }
    const fz = spin > 0 ? 1 : -1;
    for (let i = 0; i < A.length / 3; i++) { const f = U.sIdx[i] * K, j = Math.min(K - 1, f | 0), r = f - j, i3 = i * 3;
      const px = U.px[j] + (U.px[j + 1] - U.px[j]) * r, py = U.py[j] + (U.py[j + 1] - U.py[j]) * r, pz = U.pz[j] + (U.pz[j + 1] - U.pz[j]) * r, oy = B[i3 + 1] * S;
      A[i3] = px + U.nx[j] * oy; A[i3 + 1] = py + U.ny[j] * oy; A[i3 + 2] = pz + B[i3 + 2] * S * fz; }
    pos.needsUpdate = true;
    U.glows.forEach((g, i) => { const j = Math.round(i / 6 * K * .9); g.position.set(U.px[j], U.py[j] + yc, U.pz[j]); });
    U.head.position.set(U.px[0], U.py[0] + yc, U.pz[0]);
  }
  moveDragonGLB(d, x, y, dir, t, amp) {
    const U = d.userData, S = U.S, K = U.K, pos = U.mesh.geometry.attributes.position, A = pos.array, B = U.base;
    if (!U.px) { U.px = new Float32Array(K + 1); U.py = new Float32Array(K + 1); U.pz = new Float32Array(K + 1); U.nx = new Float32Array(K + 1); U.ny = new Float32Array(K + 1); }
    const yc = .15 * S, w1 = 7, w2 = 5.5, k1 = 2.2, k2 = 1.7, a1 = amp * 1.6, a2 = amp * 1.2;
    for (let j = 0; j <= K; j++) { const sl = j / K * S; U.px[j] = x - dir * sl; U.py[j] = y - yc + Math.sin(t * w1 - sl * k1) * a1 * (.35 + j / K); U.pz[j] = Math.cos(t * w2 - sl * k2) * a2 * (j / K);
      const dy = -a1 * (.35 + j / K) * k1 * Math.cos(t * w1 - sl * k1), nl = Math.hypot(dy, 1); U.nx[j] = dy * dir / nl; U.ny[j] = 1 / nl; }
    const fz = dir > 0 ? -1 : 1;
    for (let i = 0; i < A.length / 3; i++) { const f = U.sIdx[i] * K, j = Math.min(K - 1, f | 0), r = f - j, i3 = i * 3;
      const px = U.px[j] + (U.px[j + 1] - U.px[j]) * r, py = U.py[j] + (U.py[j + 1] - U.py[j]) * r, pz = U.pz[j] + (U.pz[j + 1] - U.pz[j]) * r, nx = U.nx[j], ny = U.ny[j], oy = B[i3 + 1] * S;
      A[i3] = px + nx * oy; A[i3 + 1] = py + ny * oy; A[i3 + 2] = pz + B[i3 + 2] * S * fz; }
    pos.needsUpdate = true;
    U.glows.forEach((g, i) => { const j = Math.round(i / 6 * K * .9); g.position.set(U.px[j], U.py[j] + yc, U.pz[j]); });
    U.head.position.set(U.px[0] + dir * .15, U.py[0] + yc * .8, U.pz[0]);
  }
  // naga mengikuti jejak kepala (untuk sambaran ke segala arah)
  trailDragon(d, x, y, t, id) {
    const U = d.userData; let tr = U.tr;
    if (!tr || U.sid !== id) { U.sid = id; tr = U.tr = [[x, y]]; U.dir = 1; return this.moveDragon(d, x, y, 1, t); }
    const L = tr[0]; if (Math.hypot(x - L[0], y - L[1]) > .02) { tr.unshift([x, y]); if (tr.length > 400) tr.pop(); }
    const h1 = tr[Math.min(3, tr.length - 1)], hx0 = x - h1[0], hy0 = y - h1[1], hl0 = Math.hypot(hx0, hy0) || 1; U.dir = Math.sign(hx0) || U.dir || 1;
    if (!U.glb) return this.moveDragon(d, x, y, U.dir, t, .12);
    const S = U.S, K = U.K, pos = U.mesh.geometry.attributes.position, A = pos.array, B = U.base, yc = .15 * S;
    if (!U.px) { U.px = new Float32Array(K + 1); U.py = new Float32Array(K + 1); U.pz = new Float32Array(K + 1); U.nx = new Float32Array(K + 1); U.ny = new Float32Array(K + 1); }
    let k = 0, acc = 0; const tx0 = hx0 / hl0, ty0 = hy0 / hl0;
    for (let j = 0; j <= K; j++) { const sl = j / K * S; while (k < tr.length - 1) { const sg = Math.hypot(tr[k + 1][0] - tr[k][0], tr[k + 1][1] - tr[k][1]); if (acc + sg >= sl) break; acc += sg; k++; }
      let px, py, tx, ty; if (k < tr.length - 1) { const a = tr[k], b = tr[k + 1], sg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = (sl - acc) / sg; px = a[0] + (b[0] - a[0]) * r; py = a[1] + (b[1] - a[1]) * r; tx = (a[0] - b[0]) / sg; ty = (a[1] - b[1]) / sg; }
      else { const a = tr[tr.length - 1], ex = sl - acc; px = a[0] - tx0 * ex; py = a[1] - ty0 * ex; tx = tx0; ty = ty0; }
      const w = Math.sin(t * 7 - sl * 2.2) * .12 * (j / K); let nx = -ty, ny = tx; if (ny < 0 || (Math.abs(ny) < 1e-3 && U.dir < 0)) { nx = -nx; ny = -ny; }
      U.px[j] = px + nx * w; U.py[j] = py - yc + ny * w; U.pz[j] = Math.cos(t * 5.5 - sl * 1.7) * .25 * (j / K) + .2; U.nx[j] = nx; U.ny[j] = ny; }
    const fz = U.dir > 0 ? -1 : 1;
    for (let i = 0; i < A.length / 3; i++) { const f = U.sIdx[i] * K, j = Math.min(K - 1, f | 0), r = f - j, i3 = i * 3;
      const px = U.px[j] + (U.px[j + 1] - U.px[j]) * r, py = U.py[j] + (U.py[j + 1] - U.py[j]) * r, pz = U.pz[j] + (U.pz[j + 1] - U.pz[j]) * r, oy = B[i3 + 1] * S;
      A[i3] = px + U.nx[j] * oy; A[i3 + 1] = py + U.ny[j] * oy; A[i3 + 2] = pz + B[i3 + 2] * S * fz; }
    pos.needsUpdate = true;
    U.glows.forEach((g, i) => { const j = Math.round(i / 6 * K * .9); g.position.set(U.px[j], U.py[j] + yc, U.pz[j]); });
    U.head.position.set(U.px[0] + tx0 * .15, U.py[0] + yc * .8, U.pz[0]);
  }
  // gerakkan naga: kepala di (x,y) menghadap dir, badan mengikuti gelombang
  moveDragon(d, x, y, dir, t, amp = .28) {
    if (d.userData.glb) return this.moveDragonGLB(d, x, y, dir, t, amp);
    const { segs, head } = d.userData; const sp = .2;
    head.position.set(x, y + Math.sin(t * 9) * amp * .5, 0); head.rotation.y = dir > 0 ? 0 : Math.PI; head.rotation.z = Math.cos(t * 9) * .2; head.userData.jaw.rotation.z = -.25 - Math.abs(Math.sin(t * 6)) * .3;
    let px = x - dir * .12, py = head.position.y, pz = 0; segs.forEach((sg, i) => { const k = i + 1; const nx = x - dir * (.12 + k * sp), ny = y + Math.sin(t * 9 - k * .38) * amp * (1 + k * .025), nz = Math.cos(t * 7 - k * .32) * amp * .7; sg.position.set(nx, ny, nz); sg.rotation.set(0, Math.atan2(-(pz - nz), dir * (px - nx)) * dir + (dir > 0 ? 0 : Math.PI), Math.atan2(py - ny, Math.abs(px - nx))); px = nx; py = ny; pz = nz; });
  }
  blob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .7), new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .015; this.S.add(m); return m; }
  // turunkan kualitas otomatis bila laptop/HP berat: 1) resolusi, 2) bayangan
  autoDown() { this.lvl = (this.lvl || 0) + 1; if (this.lvl === 1) this.R.setPixelRatio(1); else if (this.lvl === 2) this.R.setPixelRatio(.8); else if (this.lvl === 3) { this.R.setPixelRatio(.65); this.crowd.visible = false; } this._w = 0; return this.lvl <= 3; }
  gfx(level) { const lo = level === 'rendah'; this.R.setPixelRatio(this.slow ? .6 : lo ? .75 : Math.min(devicePixelRatio, 1)); this.crowd.visible = !['gunung', 'karang', 'hutan', 'padang', 'gua'].includes(this.theme); this._w = 0; }
  fist(x, y, dir) { if (!this.fistTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.shadowColor = '#ffb020'; g.shadowBlur = 18; g.font = '92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(64, 64); g.rotate(-Math.PI / 2); g.fillText('👊', 0, 6); this.fistTex = new THREE.CanvasTexture(c); this.fistTex.colorSpace = THREE.SRGBColorSpace; }
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.fistTex, transparent: true, depthWrite: false })); m.material.rotation = dir > 0 ? 0 : Math.PI; m.position.set(x, y, .45); m.scale.setScalar(.3); this.S.add(m); this.sparks.push({ m, t: 0, fist: dir }); }
  puff(x, y, col, size = .22, life = .4, vy = .6, z = .35) { // partikel ringan (aura & jejak) — sprite dipakai ulang supaya tidak berat
    const P = this.pf || (this.pf = []); let q = P.find(q => !q.on); if (!q) { if (P.length > 90) return; const m = new THREE.Sprite(); m.renderOrder = 4; this.S.add(m); q = { m }; P.push(q); }
    const mc = this._pm || (this._pm = {}); q.m.material = mc[col] || (mc[col] = new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col }));
    Object.assign(q, { on: true, t: 0, life, size, vy }); q.m.visible = true; q.m.position.set(x, y, z); q.m.scale.setScalar(size); }
  spark(x, y, col = '#ffe066', big = false) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col })); m.position.set(x, y, .4); m.scale.setScalar(.2); this.S.add(m); this.sparks.push({ m, t: 0, big }); if (big) { this.hitLight.color.set(col); this.hitLight.position.set(x, y, .8); this.hitLight.intensity = 7; } }
  // bola energi: inti bercahaya + pendar
  ball(col) { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' })); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col })); glow.scale.setScalar(1.1); g.add(core, glow); g.userData.glow = glow; this.S.add(g); return g; }
  frame(dt, now, hype) {
    if (this.spinner) this.spinner.rotation.z += dt * .9; if (this.fall) this.fall.offset.y -= dt * 1.5;
    const c = this.R.domElement, w = c.clientWidth, h = c.clientHeight;
    if (w !== this._w || h !== this._h) { this._w = w; this._h = h; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    this.crowd.children.forEach(o => o.position.y = o.userData.h / 2 + .18 + Math.max(0, Math.sin(now / 180 + o.userData.ph)) * (hype ? .12 : .03));
    for (let i = this.sparks.length - 1; i >= 0; i--) { const s = this.sparks[i], life = s.fist ? .16 : s.big ? .5 : .28; s.t += dt; if (s.fist) { s.m.position.x += s.fist * dt * 3; s.m.scale.setScalar(.3 + s.t * 2.2); } else s.m.scale.setScalar((s.big ? 1.6 : .7) * Math.min(1, s.t * 8)); s.m.material.opacity = 1 - s.t / life; if (s.t > life) { this.S.remove(s.m); this.sparks.splice(i, 1); } }
    if (this.pf) for (const q of this.pf) { if (!q.on) continue; q.t += dt; if (q.t > q.life) { q.on = false; q.m.visible = false; continue; } const k = q.t / q.life; q.m.position.y += q.vy * dt; q.m.scale.setScalar(q.size * (1 - k * .6)); q.m.material.opacity = 1; q.m.material.opacity = 1 - k; }
    this.hitLight.intensity *= Math.pow(.002, dt);
    this.R.render(this.S, this.cam);
  }
}

// ---------- suara ----------
let AC; export const audio = { sfx: true, music: true, voice: true };
// ---------- suara karakter (teriakan nama jurus/super, KO, menang) ----------
const VOX = { josh: { p: 1.35, r: 1.15, j: 'Tinju Tornado!', w: 'Ayo lagi!' }, xinn: { p: .85, r: 1.1, j: 'Tendangan Kilat!', w: 'Latihan lagi sana.' }, yush: { p: 1.05, r: 1.2, j: 'Pukulan Seribu Tangan!', w: 'Kemenangan untukku!' },
  shadee: { p: 1.7, r: 1.25, j: 'Tali Pengikat!', w: 'Hihihi, kena kau!' }, kyra: { p: 1.6, r: 1.1, j: 'Lempar Sakura!', w: 'Terlalu mudah.', f: 1 }, basalt: { p: .2, r: .8, j: 'Batu Raksasa!', w: 'Aku tak tergoyahkan!' }, krant: { p: .45, r: .95, j: 'Klon Bazoka!', w: 'Target dihancurkan.' } };
let vIdV = null, vFem = null;
function pickVoices() { const L = speechSynthesis.getVoices().filter(v => /^id|in[-_]ID/i.test(v.lang)); vIdV = L[0] || null; vFem = L.find(v => /female|wanita|perempuan|-idc-|-idd-/i.test(v.name)) || vIdV; }
try { speechSynthesis.onvoiceschanged = pickVoices; pickVoices(); } catch (e) { }
// rekaman suara asli (ElevenLabs) dipakai kalau ada, selain itu suara bawaan HP
const VOXF = new Set(['josh_jurus']), vAud = {};
export function voice(id, kind, ulti) { return; // suara karakter dimatikan sementara
  if (!audio.voice || !audio.sfx) return; const key = id + '_' + kind;
  if (VOXF.has(key)) { try { const A = vAud[key] || (vAud[key] = new Audio('vox/' + key + '.mp3')); A.currentTime = 0; A.volume = 1; A.play().catch(() => { }); } catch (e) { } return; }
  if (!window.speechSynthesis) return; const V = VOX[id]; if (!V) return;
  const t = kind === 'jurus' ? V.j : kind === 'super' ? ulti + '!' : kind === 'ko' ? 'Aaaargh!' : kind === 'win' ? V.w : ''; if (!t) return;
  try { if (kind !== 'ko') speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; const vv = V.f ? vFem : vIdV; if (vv) u.voice = vv; u.pitch = V.p; u.rate = V.r; u.volume = 1; speechSynthesis.speak(u); } catch (e) { } }
export function snd(f, d = .08, type = 'square', v = .15) { if (!audio.sfx) return; try { AC = AC || new AudioContext(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, AC.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(40, f * .4), AC.currentTime + d); g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
// ---------- musik pertandingan (dibuat langsung di HP lewat WebAudio, bebas hak cipta) ----------
let musT = null, musBus = null, musStep = 0, musNext = 0, musTheme = null, noiseBuf = null;
const THEMES = {
  gang: { bpm: 134, root: 40, sc: [0, 3, 5, 7, 10], prog: [0, 5, 3, 4], lead: 'square', mel: [0, 2, 3, 2, 4, -1, 3, 2, 0, -1, 2, 3, 4, 3, 2, -1] },
  pantai: { bpm: 116, root: 45, sc: [0, 2, 4, 7, 9], prog: [0, 3, 4, 3], lead: 'triangle', mel: [2, -1, 3, 4, -1, 3, 2, -1, 0, 2, -1, 3, 4, -1, 2, 1] },
  atap: { bpm: 122, root: 38, sc: [0, 3, 5, 7, 8, 10], prog: [0, 4, 5, 3], lead: 'sawtooth', mel: [0, -1, 4, -1, 3, -1, 5, 4, 3, -1, 2, -1, 3, 2, 0, -1] },
  pasar: { bpm: 140, root: 43, sc: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], lead: 'square', mel: [4, 4, 5, 4, 2, -1, 0, 2, 4, -1, 5, 6, 5, 4, 2, -1] },
  dojo: { bpm: 108, root: 42, sc: [0, 2, 5, 7, 9], prog: [0, 3, 2, 4], lead: 'pluck', mel: [4, -1, 3, 2, -1, 0, 2, -1, 3, -1, 4, 3, 2, -1, 0, -1] },
  gunung: { bpm: 96, root: 38, sc: [0, 2, 3, 7, 8], prog: [0, 3, 1, 4], lead: 'pluck', mel: [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 1, 0, -1, 2, -1, -1] },
  karang: { bpm: 128, root: 47, sc: [0, 2, 4, 7, 9], prog: [0, 4, 5, 3], lead: 'triangle', mel: [4, 3, 2, -1, 0, 2, 4, 5, -1, 4, 2, -1, 3, 2, 1, -1] },
  hutan: { bpm: 112, root: 41, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4], lead: 'sawtooth', mel: [0, 2, 4, -1, 4, 5, 4, 2, -1, 1, 2, -1, 0, -1, 6, 4] },
  padang: { bpm: 146, root: 44, sc: [0, 2, 4, 5, 7, 9, 10], prog: [0, 6, 3, 4], lead: 'square', mel: [0, 2, 4, 2, 5, 4, 2, -1, 6, 5, 4, -1, 2, 4, 0, -1] },
  gua: { bpm: 90, root: 36, sc: [0, 1, 5, 7, 8], prog: [0, 1, 3, 2], lead: 'pluck', mel: [4, -1, -1, 3, -1, 1, 0, -1, 3, -1, 4, -1, 6, 5, -1, -1] },
  menu: { bpm: 100, root: 43, sc: [0, 3, 5, 7, 10], prog: [0, 4, 3, 5], lead: 'triangle', soft: 1, mel: [4, -1, 5, 4, 3, -1, 2, -1, 3, 4, -1, 2, 0, -1, -1, -1] },
  intro: { bpm: 84, root: 45, sc: [0, 2, 4, 7, 9], prog: [0, 3, 4, 0], lead: 'triangle', soft: 2, mel: [0, -1, 2, -1, 4, -1, 7, -1, 6, -1, 4, -1, 5, -1, -1, -1] },
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function mvoice(t, f, d, type, v, cut) { const o = AC.createOscillator(), g = AC.createGain(); let out = g;
  if (type === 'pluck') { o.type = 'triangle'; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d * 1.6); }
  else { o.type = type; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); }
  if (cut) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl).connect(g); } else o.connect(g);
  o.frequency.setValueAtTime(f, t); out.connect(musBus); o.start(t); o.stop(t + d * 1.7 + .05); }
function mdrum(t, kind) {
  if (kind === 'k') { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(musBus); o.start(t); o.stop(t + .25); return; }
  const n = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); n.buffer = noiseBuf;
  if (kind === 's') { f.type = 'bandpass'; f.frequency.value = 1800; g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); }
  else { f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(kind === 'H' ? .22 : .12, t); g.gain.exponentialRampToValueAtTime(.001, t + (kind === 'H' ? .12 : .04)); }
  n.connect(f).connect(g).connect(musBus); n.start(t); n.stop(t + .2); }
function mtick() {
  if (!AC || !musTheme) return; const T = THEMES[musTheme], sp = 60 / T.bpm / 4;
  while (musNext < AC.currentTime + .25) {
    const t = musNext, st = musStep % 16, bar = Math.floor(musStep / 16) % 4, deg = T.prog[bar], sc = T.sc, nt = d => T.root + sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length);
    if (!T.soft) { if (st === 0 || st === 8 || (st === 10 && bar % 2) || (st === 14 && bar === 3)) mdrum(t, 'k');
      if (st === 4 || st === 12 || (bar === 3 && st >= 13)) mdrum(t, 's');
      mdrum(t, st % 4 === 2 ? 'H' : 'h'); }
    else if (T.soft === 1) { if (st === 0 || st === 8) mdrum(t, 'k'); if (st === 12) mdrum(t, 's'); if (st % 4 === 2) mdrum(t, 'H'); }
    else if (st === 0 && bar !== 3) mdrum(t, 'k');
    if ([0, 3, 6, 8, 11, 14].includes(st)) mvoice(t, mtof(nt(deg) - 12), sp * 2, 'sawtooth', .16, 420);
    if (st % 8 === 0) for (const k of [0, 2, 4]) mvoice(t, mtof(nt(deg + k) + 12), sp * 7, 'triangle', .035, 1800);
    const m = T.mel[st]; if (m >= 0 && (T.soft || musStep % 64 >= 16)) mvoice(t, mtof(nt(m + deg + (bar === 3 ? 1 : 0)) + 24), sp * 1.6, T.lead, T.lead === 'pluck' ? .12 : .06, T.lead === 'sawtooth' ? 2600 : 0);
    musStep++; musNext += sp;
  }
}
export const musicNow = () => musBus ? musTheme : null;
export function music(on, theme) {
  if (!on) musTheme = null;
  if (musT) { clearInterval(musT); musT = null; } if (musBus) { const b = musBus; try { b.gain.setTargetAtTime(0, AC.currentTime, .15); } catch (e) { } setTimeout(() => b.disconnect(), 800); musBus = null; }
  if (!on || !audio.music) return;
  try { AC = AC || new AudioContext(); if (AC.state !== 'running') AC.resume();
    if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * .3, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const comp = AC.createDynamicsCompressor(); musBus = AC.createGain(); musBus.gain.value = .32; musBus.connect(comp).connect(AC.destination);
    musTheme = THEMES[theme] ? theme : ARENAS[Math.floor(Math.random() * ARENAS.length)].id; musStep = 0; musNext = AC.currentTime + .1; mtick(); musT = setInterval(mtick, 60);
  } catch (e) { }
}

// ---------- pertandingan ----------
// cfg: { p1, p2, names:[a,b], ai:'mudah'|'sedang'|'sulit'|null, dummy, rounds:2, timer:60, net:{role:'host'|'guest', send}, onEnd(res), onEvent(ev), aura:'#4df3ff' }
export class Match {
  constructor(arena, ui, cfg) { this.ar = arena; this.ui = ui; this.cfg = Object.assign({ rounds: 2, timer: 60 }, cfg); this.P = []; this.state = 'load'; this.input = { x: 0, y: 0, press: [] }; this.remote = { x: 0, y: 0, press: [] }; this.shake = 0; this.t0 = performance.now(); }
  async start() {
    this._stat = new Set(this.ar.S.children);
    const c = this.cfg, [ga, gb] = await Promise.all([loadFresh(c.p1), loadFresh(c.p2)]);
    this.P = [ga, gb].map((g, k) => {
      const f = new Fighter(g, { fix: !CHARS[k ? c.p2 : c.p1].noFix, height: CHARS[k ? c.p2 : c.p1].ht || 1.8 }); const bzc = CHARS[k ? c.p2 : c.p1].bz; if (bzc) f.bzT = this.ar.bazookaFrom(f.root, bzc); f.style = CHARS[k ? c.p2 : c.p1].style; this.ar.S.add(f.root); f.blob = this.ar.blob();
      return { k, ci: k ? c.p2 : c.p1, name: c.names?.[k] || CHARS[k ? c.p2 : c.p1].name, f, x: k ? 1.6 : -1.6, y: 0, vy: 0, vx: 0, face: k ? -1 : 1, hp: 200, ul: 0, jm: 0, act: null, t: 0, stun: 0, block: false, crouch: false, ko: false, down: 0, walk: 0, wins: 0, combo: 0, ai: { next: 1 }, stats: { hits: 0, maxCombo: 0 } };
    });
    if (c.adv) { this.P[1].f.root.visible = false; if (this.P[1].f.blob) this.P[1].f.blob.visible = false; } // bos disembunyikan sampai anak buah habis
    // pertandingan karakter sama: petarung kanan memakai warna alternatif (merah -> biru) supaya mudah dibedakan
    if (c.p1 === c.p2) this.P[1].f.root.traverse(o => { if (o.isMesh && o.material) { const m = o.material = o.material.clone(); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 cc = diffuseColor.rgb; if (cc.r > .12 && cc.g < cc.r * .22 && cc.b < cc.r * .3) diffuseColor.rgb = vec3(cc.b * .8, cc.g + cc.r * .25, cc.r * 1.1); else if (max(cc.r, max(cc.g, cc.b)) < .16) diffuseColor.rgb = cc * vec3(.7, .85, 1.5); }'); }; m.customProgramCacheKey = () => 'alt'; m.needsUpdate = true; } });
    // bayangan untuk jurus super (Josh)
    await Promise.all(this.P.map(async p => { if (!CHARS[p.ci].shadow) return; const g = await loadFresh(p.ci); const f = new Fighter(g); f.style = CHARS[p.ci].style; const col = new THREE.Color(this.cfg.aura?.[p.k] || '#8a4dff');
      f.root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set('#140a26'); o.material.emissive = col.clone(); o.material.emissiveIntensity = .22; o.material.transparent = true; o.material.opacity = 0; o.material.depthWrite = false; o.castShadow = false; } });
      f.root.visible = false; this.ar.S.add(f.root); p.shadow = { f, op: 0 }; }));
    // Krant: kembaran yang muncul di belakang lawan membawa bazoka
    await Promise.all(this.P.map(async p => { if (!CHARS[p.ci].crew) return; const M = MINI.darius || MINI.josh, gs = await Promise.all([0, 1, 2].map(() => loader.loadAsync(M.file)));
      p.crew = { op: 0, f: gs.map(g => { const f = new Fighter(g, { fix: false, height: M.ht || 1.75 }); f.style = 'box'; f.root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; o.castShadow = false; } }); f.root.visible = false; this.ar.S.add(f.root); return f; }) }; }));
    await Promise.all(this.P.map(async p => { const C = CHARS[p.ci]; if (!C.clone) return; const g = await loadFresh(p.ci); if (C.bz) g.scene.traverse(o => { if (o.isSkinnedMesh) o.geometry.setDrawRange(0, C.bz.n * 3); }); const f = new Fighter(g, { fix: !C.noFix }); f.style = C.style;
      f.root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ff7a1a'); o.material.emissiveIntensity = .25; o.material.transparent = true; o.material.opacity = 0; o.castShadow = false; } });
      f.root.visible = false; this.ar.S.add(f.root); const gun = p.f.bzT ? p.f.bzT.clone() : null; if (gun) { gun.traverse(m => { if (m.isMesh) m.material = m.material.clone(); }); gun.visible = false; this.ar.S.add(gun); } p.kl = { f, op: 0, gun }; }));
    if (this.P.some(p => CHARS[p.ci].dragon)) await nagaP();
    if (this.P.some(p => CHARS[p.ci].tower)) await towP();
    if (this.P.some(p => CHARS[p.ci].garuda)) { const t = await garP(); for (const p of this.P) if (CHARS[p.ci].garuda && t) p.gar = { g: this.ar.garuda(t), st: 0 }; }
    for (const p of this.P) if (CHARS[p.ci].dragon) p.drg = { d: [this.ar.dragon('#ffb020', 24, nagaGeo, nagaNM, nagaMap), this.ar.dragon('#ff3b2a', 24, nagaGeo, nagaNM, nagaMap, '#ff5a4a')], op: [0, 0], st: [null, null] };
    if (c.adv) { this.bossObj = this.P[1]; await this.advSetup(); }
    this.round = 1; this.ui.names(this.P[0].name, this.P[1].name); this.ui.wins(0, 0);
    if (!this.cfg.hold) this.beginRound(); return this;
  }
  dispose() { this._tdm?.remove(); this._tdm = null; this.adv3Off(); ['sa1', 'jb1'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = ''; }); this._mb = undefined; this._row?.remove(); this._row = null; this.P.forEach(p => p.crew?.f.forEach(f => this.ar.S.remove(f.root))); (this.E || []).filter(e => e.mini).forEach(e => { this.ar.S.remove(e.f.root); this.ar.S.remove(e.f.blob); }); this.E = []; if (this.bossObj && !this.P.includes(this.bossObj)) this.P[1] = this.bossObj; this.clearBalls(); (this.fx || []).forEach(f => this.ar.S.remove(f.o)); this.fx = []; for (const p of this.P) { this.ar.S.remove(p.f.root); if (p.f.blob) this.ar.S.remove(p.f.blob); if (p.shadow) this.ar.S.remove(p.shadow.f.root); if (p.orb) p.orb.g.forEach(g => this.ar.S.remove(g)); if (p.kl) { this.ar.S.remove(p.kl.f.root); if (p.kl.gun) this.ar.S.remove(p.kl.gun); } if (p.drg) p.drg.d.forEach(d => this.ar.S.remove(d)); if (p.bzk) p.bzk.g.forEach(g => this.ar.S.remove(g)); if (p.tw) this.ar.S.remove(p.tw.g); if (p.brk) this.ar.S.remove(p.brk.g); if (p.frz) this.ar.S.remove(p.frz.g); if (p.rope) { this.ar.S.remove(p.rope.line); this.ar.S.remove(p.rope.rings); } if (p.gar) { this.ar.S.remove(p.gar.g); (p.gar.f || []).forEach(f => this.ar.S.remove(f.sp)); } } this.P = []; this.ar.ultiLight.intensity = 0; this.state = 'done'; }
  // sinematik pembuka: kamera dekat ke tiap petarung, lalu ronde dimulai
  cinema() { if (this.cfg.adv) return this.beginRound();
    this.state = 'intro'; this.cine = { t: 0, who: -1 };
    for (const p of this.P) { p.f.pose('idle', 30); }
  }
  stepCine(dt) {
    const c = this.cine; if (!c) return; c.t += dt; const who = c.t < .9 ? 0 : 1;
    if (who !== c.who) { c.who = who; const p = this.P[who]; if (this.cfg.net?.role !== 'guest') p.f.pose(CHARS[p.ci].style === 'kf' ? 'win' : 'taunt', 7); this.ui.cap?.(who, p.name, CHARS[p.ci].name); snd(who ? 520 : 400, .18, 'sawtooth', .05); }
    if (c.t > 1.8) { this.cine = null; this.ui.cap?.(-1); if (this.cfg.net?.role !== 'guest') this.beginRound(); }
  }
  beginRound() {
    this.clearBalls();
    if (this.cfg.adv) { const pl = this.P[0]; pl.w = { x: -2.5, z: .6 }; pl.kbw = null; pl.age = 20; pl.deaths = 0; pl.powA = 1; pl.inv = 0; Object.assign(pl, { x: -2.5, y: 0, vy: 0, hp: 300, hpMax: 300, act: null, stun: 0, ko: false, down: 0, combo: 0, spin: 0, dash: 0, kb: 0, seq: null }); pl.f.pose('idle', 30);
      const b = this.bossObj; b.out = true; b.f.root.visible = false; if (b.f.blob) b.f.blob.visible = false; this.E = this.E.filter(e => e.mini); this.E.forEach(e => { e.out = true; e.f.root.visible = false; e.f.blob.visible = false; }); this.adv = { left: this.cfg.adv.total, killed: 0, bossIn: false };
      this.E.forEach(e => this.advSpawn(e)); this.P[1] = this.E[0]; this.timer = Infinity; this.state = 'intro';
      this.say('TAHAP ' + this.cfg.adv.n, 1.1, () => this.say('MULAI!', .7, () => this.state = 'fight')); return; }
    for (const p of this.P) { p.x = p.k ? 1.6 : -1.6; p.y = 0; p.vy = 0; p.hp = 200; p.act = null; p.stun = 0; p.ko = false; p.down = 0; p.combo = 0; p.spin = 0; p.dash = 0; p.kb = 0; p.seq = null; p.f.body.rotation.x = 0; p.f.grounded = true; p.f.pose('idle', 30); }
    this.timer = this.cfg.dummy ? Infinity : this.cfg.timer; this.state = 'intro';
    if (this.cfg.dummy) { this.state = 'fight'; this.ui.say(''); return; }
    this.say(this.round === 3 ? 'RONDE TERAKHIR' : 'RONDE ' + this.round, 1.1, () => this.say('MULAI!', .7, () => this.state = 'fight'));
  }
  say(t, d, cb) { this.ui.say(t); this.emit({ ev: 'say', t }); clearTimeout(this._say); this._say = setTimeout(() => { this.ui.say(''); this.emit({ ev: 'say', t: '' }); cb && cb(); }, d * 1000); }
  emit(m) { if (this.cfg.net?.role === 'host') this.cfg.net.send(m); }
  // tombol: LP MP HP LK MK HK SA
  press(p, btn) {
    if (this.G3 && p === this.P[0] && (btn === 'J' || btn === CHARS[p.ci].jurus)) { const t = this.tdTarget(); if (t && p.stun <= 0 && p.down <= 0 && !p.ko) return this.takedown(p, t); }
    if (p.ko || p.down > 0 || p.stun > 0 || this.state !== 'fight') return;
    // tombol sederhana: PUKUL / TENDANG / JURUS -> kekuatan dipilih otomatis
    if (btn === 'P' || btn === 'K' || btn === 'J') {
      const now = performance.now();
      if (p.act && !(p.hitDone && p.landed && p.act.m <= 7)) { p.buf = { b: btn, t: now }; return; } // simpan tekanan, jalankan begitu serangan selesai
      const o = this.P[1 - p.k], fwd = this.dirOf(p) * p.face > .5;
      if (btn === 'J') btn = CHARS[p.ci].jurus || (Math.abs(o.x - p.x) < 1.6 ? 'UP' : 'FB');
      else { const chain = p.lastB === btn && now - p.lastBT < 800 ? Math.min(2, p.chainN + 1) : 0;
        const lvl = fwd ? 2 : chain; btn = ['L', 'M', 'H'][lvl] + btn;
        const ok = this.press(p, btn); if (ok) { p.lastB = btn[1]; p.lastBT = now; p.chainN = lvl; } return ok; }
    }
    if (p.act) { // batalkan serangan ringan ke serangan berikutnya (combo) setelah kena
      if (!(p.hitDone && p.landed && p.act.m <= 7 && btn !== 'SA')) return;
    }
    let key = btn;
    if (btn === 'SA') { if (p.ul < 100) return; p.ul = 0; this.sCine = { p, t: 0 }; this.ui.superFx?.(p.k, CHARS[p.ci], AURA[CHARS[p.ci].id]); this.emit({ ev: 'sfx', k: p.k }); snd(70, .9, 'sawtooth', .16); }
    else if (btn === 'FB' || btn === 'UP' || btn === 'DP' || btn === 'DR' || btn === 'WK' || btn === 'SW' || btn === 'PA' || btn === 'CN' || btn === 'GP' || btn === 'GF' || btn === 'TG' || btn === 'TH' || btn === 'RB' || btn === 'TN' || btn === 'KB' || btn === 'BR' || btn === 'HJ' || btn === 'RK' || btn === 'RP' || btn === 'RT' || btn === 'SK') { if (p.y > 0 || (p.jm || 0) < 100) return; if (btn === 'FB' && p.fb) return; p.jm = 0; }
    else if (p.y > 0) key = btn.endsWith('P') ? 'jP' : 'jK';
    else if (p.crouch) key = 'c' + btn;
    const a = A[key]; if (!a) return;
    const mv = MOVES[CHARS[p.ci].style]?.[key]; p.vi = (p.vi || 0) + 1; p.seq = mv ? mv[p.vi % mv.length] : a.p;
    if (p.mini) p.cool = .7 + Math.random() * .9; // anak buah jeda sebentar setelah menyerang
    p.act = a; p.actKey = key; p.t = 0; if (this.cfg.dummy) this.cfg.onEvent?.({ type: 'act', key, by: p.k }); p.hitDone = false; p.landed = false; p.msd = 0; p.rn = 0; p.rhits = 0; p.gst = 0; p.slam = 0; p.thrown = 0; p.rst = 0; p.rk = 0; p.bt = 0; p.tnd = 0;
    if (a.multi && a.fists) { p.mh = 0; snd(520, .2, 'square', .06); }
    else if (a.multi) { p.vy = 4.6; p.y = .001; p.vx = p.face * 3.4; p.f.grounded = false; p.mh = 0; snd(300, .3, 'sawtooth', .06); }
    if (a.leap) { const o = this.P[1 - p.k]; p.vy = 5.2; p.y = .001; p.vx = Math.max(-8, Math.min(8, (o.x - p.face * .75 - p.x) / .69)); p.f.grounded = false; snd(330, .3, 'sawtooth', .07); }
    if (a.rise) { p.vy = 7; p.y = .001; p.vx = p.face * 1.3; p.f.grounded = false; snd(240, .25, 'sawtooth', .08); }
    if (a.super) { snd(180, .7, 'sawtooth', .12); this.say(CHARS[p.ci].ulti.toUpperCase() + '!', .9); }
    if (a.sp && !this.cfg.dummy) { const kd = a.super ? 'super' : 'jurus'; voice(CHARS[p.ci].id, kd, CHARS[p.ci].ulti); this.emit({ ev: 'vox', c: CHARS[p.ci].id, k: kd, u: CHARS[p.ci].ulti }); }
    else snd(700 - a.dmg * 25, .05, 'triangle', .05);
    return true;
  }
  hurt(att, def, a, proj) {
    if (def.inv > 0) return;
    if (this.G3 && def === this.P[0] && !a.super && def.pAt && performance.now() - def.pAt < 220 && !def.ko && def.down <= 0) { // PARRY: tangkis tepat waktu
      def.pAt = 0; att.act = null; att.stun = .9; att.f.pose('hitMid', 22); def.ul = Math.min(100, (def.ul || 0) + 15); this.slow = .35; this.ui.flash?.(.6); this.ui.banner(0, 'PARRY!'); this.ar.spark(def.x + def.face * .4, 1.3, '#7fe8ff', true); snd(1200, .15, 'triangle', .1); if (att.w && def.w) { const dx = att.w.x - def.w.x, dz = att.w.z - def.w.z, l = Math.hypot(dx, dz) || 1; att.kbw = { x: dx / l * 4, z: dz / l * 4 }; } return; }
    if (this.cfg.adv && att === this.P[0] && !proj && !this._spr && this.E) { this._spr = 1; try { for (const e of this.E) if (e !== def && !e.out && !e.ko) this.hurt(att, e, a.sp || a.super ? a : Object.assign({}, a, { reach: (a.reach || 1) + .45 })); } finally { this._spr = 0; } } // pemain bisa memukul anak buah mana saja dalam jangkauan
    const dx = def.x - att.x; if (def.ko || def.down > 0) return false;
    const sp = a.sp || a.super; // jurus & super: selalu kena di mana pun, hanya bisa ditahan dengan tombol TANGKIS
    if (!sp) {
      if (!proj && !a.far && (Math.abs(dx) > a.reach || Math.sign(dx) !== att.face)) return false;
      if (def.act?.rise && def.t < .3) return false; // pukulan naik kebal di awal
      if (a.air && Math.abs(att.y - def.y) > 1.2) return;
      if (!a.air && def.y > .8 && a.h === 'low') return;
    }
    att.landed = true;
    const back = (this.dirOf(def) * -att.face) > 0 || this.blkOf(def); // def menahan arah menjauhi penyerang
    let blocked = sp ? (this.blkOf(def) && (a.super || def.stun <= 0) && !(def.act && !def.act.sp)) : (def.blockHold && back && !def.act && def.stun <= 0 && def.y <= 0);
    if (blocked && !sp && a.h === 'low' && !def.crouch) blocked = false;
    if (blocked && !sp && a.h === 'over' && def.crouch) blocked = false;
    let dmg = a.dmg * CHARS[att.ci].pow / CHARS[def.ci].hp * (att.powA || 1) * (att.mini ? .55 + (this.cfg.adv?.n || 1) * .03 : def.mini ? 1.4 - (this.cfg.adv?.n || 1) * .05 : 1); // anak buah makin kuat & tahan pukul di tahap lanjut
    if (sp) dmg = a.fixDmg ?? (a.super ? 30 : a.multi ? 15 / a.multi.length : 15); // jurus & super: damage sama untuk semua karakter
    const col = this.cfg.aura?.[att.k] || '#ffe066';
    if (blocked) { dmg = this.blkOf(def) ? 0 : dmg * .12; def.x += att.face * .18; def.stun = .12; snd(330, .06, 'triangle', .12); this.ar.spark(def.x - att.face * .35, def.crouch ? .8 : 1.25, '#9fd3ff'); this.emit({ ev: 'spark', x: def.x - att.face * .35, y: 1.2, c: '#9fd3ff' }); def.ul = Math.min(100, def.ul + 3); def.jm = Math.min(100, (def.jm || 0) + 3); }
    else {
      const ctr = def.act ? (def.hitDone ? 'PUNISH COUNTER' : 'COUNTER HIT') : null;
      const rev = !ctr && att.hurtAt && performance.now() - att.hurtAt < 700 && !this._spr; if (rev) { this.ui.banner(att.k, 'REVERSAL'); }
      if (ctr) { if (!sp) dmg *= def.hitDone ? 1.3 : 1.2; this.ui.banner(att.k, ctr); this.emit({ ev: 'ctr', k: att.k, t: ctr }); snd(990, .12, 'square', .07); }
      att.jm = Math.min(100, (att.jm || 0) + 7); def.jm = Math.min(100, (def.jm || 0) + 4);
      att.combo = (att.lastHit && performance.now() - att.lastHit < 900) ? att.combo + 1 : 1; att.lastHit = performance.now(); att.stats.hits++; att.stats.maxCombo = Math.max(att.stats.maxCombo, att.combo);
      if (att.combo > 1) { if (!sp) dmg *= Math.max(.5, 1 - (att.combo - 1) * .1); this.ui.combo(att.k, att.combo); this.emit({ ev: 'combo', k: att.k, n: att.combo }); }
      def.hurtAt = performance.now(); if (a.super || sp || a.dmg > 9) { this.ui.flash?.(a.super ? .9 : .45); this.shake = Math.max(this.shake || 0, a.super ? .45 : .2); }
      def.spin = 0; def.act = null; def.stun = a.super ? .9 : a.dmg > 9 ? .45 : .32; if (ctr) def.stun += .15; def.kb = att.face * (a.super ? 6 : a.dmg > 9 ? 3.2 : 1.8); this.hitstop = a.dmg > 9 ? .06 : .035;
      if (this.G3 && att.w && def.w) { const dx = def.w.x - att.w.x, dz = def.w.z - att.w.z, l = Math.hypot(dx, dz) || 1, m = Math.abs(def.kb || 0); def.kbw = { x: dx / l * m, z: dz / l * m }; def.kb = 0; }
      if (a.down || (a.lift && def.y <= 0 && false) || def.y > 0) { def.down = a.launch ? 1.5 : 1.1; def.vy = a.launch ? 5 : a.super ? 4 : 2.2; if (a.launch) { def.kb = att.face * 8; this.shake = .4; this.hitstop = .1; } def.y = Math.max(def.y, .01); def.f.grounded = false; def.f.pose('down', 10); }
      else { const hn = def.crouch ? 'crouchBlock' : a.h === 'low' ? 'hitLow' : a.h === 'mid' ? 'hitMid' : (att.combo % 2 ? 'hit' : 'hitMid'); if (def.f.hasClip(hn)) def.f.setClip(hn, 1); def.f.pose(hn, 30); }
      this.shake = a.super ? .5 : a.dmg > 9 ? .22 : .12;
      snd(a.h === 'low' ? 140 : 200 + a.dmg * 6, .12, 'square', .2);
      const y = a.h === 'low' ? .35 : a.h === 'mid' ? .95 : 1.35;
      this.ar.spark(def.x - att.face * .3, y, a.super ? (this.cfg.aura?.[att.k] || '#4df3ff') : '#ffe066', a.super || a.dmg > 9); this.emit({ ev: 'spark', x: def.x - att.face * .3, y, c: a.super ? col : '#ffe066', big: a.super || a.dmg > 9 });
      def.ul = Math.min(100, def.ul + 4); att.ul = Math.min(100, att.ul + a.m);
    }
    if (this.cfg.dummy) { def.hp = Math.max(1, def.hp - dmg); this.cfg.onEvent?.({ type: 'hit', key: proj ? 'FB' : att.actKey, blocked, combo: att.combo, by: att.k }); return; }
    def.hp = Math.max(0, def.hp - dmg);
    this.cfg.onEvent?.({ type: 'hit', key: proj ? 'FB' : att.actKey, blocked, combo: att.combo, by: att.k });
    if (def.hp <= 0) this.ko(def, att);
  }
  blkOf(p) { return !!this.inpOf(p)?.block; }
  inpOf(p) { return p.k === 0 && !this.cfg.watch ? this.input : (this.cfg.ai || this.cfg.dummy ? p.aiIn : this.remote); }
  dirOf(p) { return this.inpOf(p)?.x || 0; }
  ko(def, win) { if (def.mini) { this.koCam = null; this.hitstop = Math.max(this.hitstop || 0, .08); } else { this.slow = 1.1; this.koCam = { t: 0, x: def.x, w: def.w ? { ...def.w } : null }; this.ui.flash?.(1); } if (this.cfg.adv) return this.advKO(def, win);
    def.ko = true; def.act = null; def.down = 99; def.vy = 3; def.y = .01; def.f.grounded = false; def.f.pose('ko', 8); def.x += win.face * .6; this.state = 'roundEnd'; snd(110, .5, 'sawtooth', .2);
    win.wins++; this.ui.wins(this.P[0].wins, this.P[1].wins); this.emit({ ev: 'wins', a: this.P[0].wins, b: this.P[1].wins });
    const perfect = win.hp >= 200;
    { const lo = this.P.find(q => q !== win); if (lo) { voice(CHARS[lo.ci].id, 'ko'); this.emit({ ev: 'vox', c: CHARS[lo.ci].id, k: 'ko' }); } }
    setTimeout(() => {
      win.f.pose(Math.random() < .5 ? 'win' : 'win2', 8);
      this.say(perfect ? 'SEMPURNA!' : 'K.O.!', 1.4, () => {
        if (win.wins >= this.cfg.rounds) { this.state = 'over'; voice(CHARS[win.ci].id, 'win'); this.emit({ ev: 'vox', c: CHARS[win.ci].id, k: 'win' }); this.say(win.name + ' MENANG!', 2, () => this.finish(win)); }
        else { this.round++; this.beginRound(); }
      });
    }, 600);
  }
  timeUp() { const [a, b] = this.P; if (Math.abs(a.hp - b.hp) < .01) { this.say('SERI', 1.2, () => { this.round++; this.beginRound(); }); this.state = 'roundEnd'; return; } this.ko(a.hp < b.hp ? a : b, a.hp < b.hp ? b : a); }
  finish(win) { const me = this.P[0], op = this.P[1];
    if (this.cfg.net?.role === 'host') this.cfg.net.send({ ev: 'end', res: { win: win === op, myRounds: op.wins, oppRounds: me.wins, perfect: op.wins >= this.cfg.rounds && me.wins === 0, secs: (performance.now() - this.t0) / 1000, maxCombo: op.stats.maxCombo } });
    this.cfg.onEnd?.({ win: win === me, myRounds: me.wins, oppRounds: op.wins, perfect: me.wins >= this.cfg.rounds && op.wins === 0, secs: (performance.now() - this.t0) / 1000, maxCombo: me.stats.maxCombo }); }
  // ---------- AI ----------
  think(p, o, dt) {
    const d = DIFF[p.dif || this.cfg.ai] || DIFF.sedang, A = AIP[CHARS[p.ci].id] || AIP._, inp = p.aiIn || (p.aiIn = { x: 0, y: 0 }); p.ai.next -= dt;
    const dist = Math.abs(o.x - p.x), toward = Math.sign(o.x - p.x) || 1;
    if (this.cfg.dummy) { inp.x = 0; inp.y = this.cfg.dummy === 'jongkok' ? -1 : 0; return; }
    // jurus/super lawan hanya bisa ditahan dengan TANGKIS: komputer kadang berhasil menangkis
    if (o.act && (o.act.sp || o.act.super)) { if (p.ai.spb === undefined) p.ai.spb = Math.random() < Math.min(.95, d.block * .8 * A.block); inp.block = p.ai.spb && !p.act; if (inp.block) { inp.x = 0; inp.y = 0; return; } } else { p.ai.spb = undefined; inp.block = false; }
    // menangkis saat lawan menyerang dekat
    if (o.act && dist < 1.7 && !p.act) { if (p.ai.blk === undefined) p.ai.blk = Math.random() < Math.min(.95, d.block * A.block); if (p.ai.blk) { p.ai.wb = 1; inp.x = -toward; inp.y = o.act.h === 'low' ? -1 : 0; return; } } else p.ai.blk = undefined;
    if (p.ai.wb && !o.act) { p.ai.wb = 0; if (A.counter && dist < 1.6) p.ai.next = 0; } // Xinn: balas setelah menangkis
    inp.y = 0;
    if (p.act || p.stun > 0) { inp.x = 0; return; }
    if (p.mini) { p.cool = Math.max(0, (p.cool || 0) - dt); if (p.cool > 0) { const w = 1.2; inp.x = dist > w + .4 ? toward : dist < w - .3 ? -toward : 0; return; } }
    if (p.wait) { const w = 2.4 + (p.ai.wd ?? (p.ai.wd = Math.random() * .9)); inp.x = dist > w + .4 ? toward : dist < w - .4 ? -toward : 0; return; } // anak buah menunggu giliran
    // jarak favorit tiap karakter (penyerang jarak jauh sesekali menerjang maju)
    p.ai.rt = (p.ai.rt ?? 3 + Math.random() * 3) - dt; if (p.ai.rt <= 0) { p.ai.rt = 3 + Math.random() * 3; p.ai.rush = A.pref > 1.6 ? 1.4 : 0; } p.ai.rush = Math.max(0, (p.ai.rush || 0) - dt);
    const pref = p.ai.rush > 0 ? 1.0 : A.pref; p.ai.back = Math.max(0, (p.ai.back || 0) - dt);
    if (p.ai.back > 0) { inp.x = -toward; return; } // Kyra: pukul lalu kabur
    if (this.state === 'fight' && p.y <= 0 && !(p.dash > 0) && Math.random() < dt * A.dash * (dist > pref + 1.2 ? 1.2 : .35)) { p.dash = .22; p.dashDir = dist > pref + .3 ? toward : dist < pref - .3 ? -toward : Math.random() < .5 ? toward : -toward; inp.x = 0; return; }
    p.ai.sway = (p.ai.sway || 0) - dt; if (p.ai.sway <= 0) { p.ai.sway = .25 + Math.random() * .5; p.ai.sd = Math.random() < .35 ? -1 : Math.random() < .5 ? 1 : 0; }
    if (dist > pref + .4) inp.x = toward; else if (dist < Math.min(.65, pref - .4) || (pref > 1.6 && dist < pref - .4)) inp.x = -toward * .8; else inp.x = toward * p.ai.sd * .8;
    if (A.jump > .15 && p.y <= 0 && !p.act && Math.random() < dt * A.jump * 1.5) { p.vy = 5.6; p.y = .001; p.vx = (Math.random() < .5 ? toward : -toward) * 2; }
    p.ai.sp = (p.ai.sp ?? 1.5) - dt;
    if (p.ai.sp <= 0 && this.state === 'fight' && p.y <= 0) { p.ai.sp = .8 + Math.random() * 1.6;
      if (p.mini) { /* anak buah: tanpa jurus & super */ }
      else if ((p.jm || 0) >= 100 && CHARS[p.ci].jurus) { if (dist >= A.jr[0] && dist <= A.jr[1] && Math.random() < d.aggr) return this.press(p, CHARS[p.ci].jurus); }
      else if (dist > 2.3 && !p.fb && (p.jm || 0) >= 100 && Math.random() < d.aggr) { inp.x = 0; return this.press(p, 'FB'); }
      if (!CHARS[p.ci].jurus && (p.jm || 0) >= 100 && dist < 1.4 && (o.y > .3 || o.act) && Math.random() < d.aggr * .7) return this.press(p, 'UP'); }
    if (p.ai.next <= 0 && dist < 1.55) {
      p.ai.next = d.think[0] + Math.random() * (d.think[1] - d.think[0]);
      if (Math.random() > Math.min(.98, d.aggr * A.aggr)) return;
      const r = Math.random();
      if (p.ul >= 100 && r < .45 && !p.mini) return this.press(p, 'SA');
      if (r < A.jump && p.y <= 0) { p.vy = 5.6; p.y = .001; p.vx = toward * 2; setTimeout(() => this.press(p, Math.random() < .5 ? 'HK' : 'HP'), 220); return; }
      const opts = dist > 1.25 ? ['HK', 'MK', 'cHK'] : ['LP', 'MP', 'HP', 'LK', 'MK', 'cLK', 'cMK', 'cHK'];
      let b = opts[Math.floor(Math.random() * opts.length)];
      if (b.startsWith('c')) { inp.y = -1; p.crouch = true; b = b.slice(1); }
      this.press(p, b); if (A.hitrun && Math.random() < .6) p.ai.back = .45;
      if (Math.random() < A.combo) setTimeout(() => this.press(p, ['LP', 'MP', 'MK', 'HP'][Math.floor(Math.random() * 4)]), 150 + Math.random() * 60);
      if (A.combo > .6 && Math.random() < A.combo - .3) setTimeout(() => this.press(p, ['MP', 'HK'][Math.floor(Math.random() * 2)]), 330);
      if (this.cfg.ai === 'sulit' && Math.random() < .5) setTimeout(() => this.press(p, ['MP', 'MK', 'HP'][Math.floor(Math.random() * 3)]), 160);
    }
  }
  // ---------- langkah ----------
  step(dt, now) {
    const P = this.P; if (P.length < 2) return;
    const guest = this.cfg.net?.role === 'guest';
    if (guest) return this.stepGuest(dt, now);
    if (this.cfg.adv) return this.stepAdv(dt, now);
    if (this.sCine) { this.sCine.t += dt; if (this.sCine.t > .95) this.sCine = null; else dt *= .04; }
    if (this.slow > 0) { this.slow -= dt; dt *= .3; }
    if (this.hitstop > 0) { this.hitstop -= dt; dt *= .15; }
    if (this.state === 'fight') { this.timer -= dt; if (this.timer <= 0) { this.timer = 0; this.timeUp(); } }
    for (let k = 0; k < 2; k++) this.stepOne(k, dt, now);
    for (let k = 0; k < 2; k++) { this.stepGrab(P[k], P[1 - k], dt); this.stepRope(P[k], P[1 - k], dt); this.holdOnRock(P[k], P[1 - k], dt); this.holdFrozen(P[k], P[1 - k], dt); }
    this.stepBalls(dt); this.stepFx(dt); this.stepCine(dt);
    this.camera(dt);
    this.ui.hud(P, this.timer, this.round);
    if (!P.some(p => p.act?.super)) this.ar.ultiLight.intensity *= .9;
    if (this.cfg.net?.role === 'host' && now - (this._snd || 0) > 50) { this._snd = now; this.cfg.net.send({ ev: 'st', t: Math.ceil(this.timer), r: this.round, p: P.map(p => [+p.x.toFixed(3), +p.y.toFixed(3), p.face, p.f.targetName || 'idle', Math.round(p.hp), Math.round(p.ul), p.ko ? 1 : 0, p.down > 0 ? 1 : 0, Math.round(p.jm || 0), +(p.spin || 0).toFixed(2), p.f.cl ? p.f.cl.k : 0, p.f.cl ? +p.f.cl.t.toFixed(2) : 0]), b: (this.fbs || []).map(f => [+f.x.toFixed(2), +f.y.toFixed(2), f.k]), dg: P.map(p => p.drg ? p.drg.st.map(s => s ? s.map(v => +(+v).toFixed(2)) : 0) : 0), bz: P.map(p => p.bzk && p.bzk.st ? p.bzk.st : 0), br: P.map(p => p.brk && p.brk.st ? p.brk.st.map(v => +(+v).toFixed(2)) : 0), tw: P.map(p => p.tw && p.tw.st ? p.tw.st.map(v => +(+v).toFixed(2)) : 0), fz: P.map(p => p.frz && p.frz.st ? p.frz.st : 0), zr: P.map(p => p.zr ? p.zr.st : 0), rp: P.map(p => p.ropeSt ? p.ropeSt.map(v => +(+v).toFixed(2)) : 0), gr: P.map(p => p.gar && p.gar.st ? p.gar.st.map(v => +(+v).toFixed(2)) : 0), sh: P.map(p => p.shadow && p.shadow.op > .02 ? [+(p.shadow.x ?? p.x).toFixed(2), p.shadow.f.targetName || 'jab', +p.shadow.op.toFixed(2), +(p.shadow.y || 0).toFixed(2), p.shadow.side || p.face] : 0) }); }
  }
  stepOne(k, dt, now) { const P = this.P;
      const p = P[k], o = P[1 - k];
      let inp = k === 0 && !this.cfg.watch ? this.input : (this.cfg.ai || this.cfg.dummy ? null : this.remote);
      if (!inp) { this.think(p, o, dt); inp = p.aiIn; }
      if (inp && inp.press && inp.press.length) { for (const b of inp.press) this.press(p, b); inp.press.length = 0; }
      const live = this.state === 'fight' && !p.ko;
      let mx = live ? inp.x : 0, my = live ? inp.y : 0;
      if (!p.ko && p.down <= 0) p.face = Math.sign(o.x - p.x) || p.face;
      // dash: ketuk arah dua kali cepat
      const dirNow = Math.abs(mx) > .5 ? Math.sign(mx) : 0;
      if (live && dirNow && !p.lastDir && p.y <= 0 && !p.act && p.stun <= 0 && p.down <= 0) { if (p.tapDir === dirNow && now - p.tapT < 260) { p.dash = .22; p.dashDir = dirNow; p.tapDir = 0; snd(260, .05, 'triangle', .05); } else { p.tapDir = dirNow; p.tapT = now; } }
      p.lastDir = dirNow;
      if (p.kb) { p.x += p.kb * dt; p.kb *= Math.pow(.002, dt); if (Math.abs(p.kb) < .05) p.kb = 0; }
      if (p.dash > 0) { p.dash -= dt; const fw = p.dashDir * p.face > 0; p.x += p.dashDir * (fw ? 8 : 6.5) * dt * Math.min(1, p.dash * 8); mx = 0; const g2 = .55; if (Math.abs(o.x - p.x) < g2) p.x = o.x - Math.sign(o.x - p.x || -p.face) * g2; p.x = Math.max(-5, Math.min(5, p.x)); p.f.layer(0, 0, 0); p.f.pose(fw ? 'body' : 'block', 26); this.place(p, dt, now); return; }
      const btnBlk = live && this.blkOf(p); if (btnBlk) mx = 0;
      p.blockHold = live && (mx * p.face < 0 || btnBlk);
      p.crouch = live && my < -.5 && p.y <= 0 && p.down <= 0;
      if (p.stun > 0) { p.stun -= dt; mx = 0; }
      if (p.down > 0 && !p.ko) { p.down -= dt; mx = 0; if (p.f.hasClip('getup') ? p.down <= .6 : p.down <= .35) { if (p.y <= 0) { p.f.grounded = true; p.f.pose(p.f.hasClip('getup') ? 'getup' : 'crouch', 10); } } }
      if (p.act) {
        mx = 0; p.t += dt; const a = p.act; if (!p.f.attackClip(CHARS[p.ci].atk || CHARS[p.ci].style, p.actKey, p.t, a.hit, a.dur)) { const sq = p.seq || a.p; let pose = sq[0]; for (const q of sq) if (p.t >= q[0]) pose = q; p.f.pose(pose[1], pose[2]); }
        if (a.super) { const L = this.ar.ultiLight; L.color.set(this.cfg.aura?.[k] || '#4df3ff'); L.position.set(p.x + p.face * .4, 1.3, .6); L.intensity = 9 * Math.sin(Math.min(1, p.t / a.dur) * Math.PI); }
        if (a.super && p.t > .05 && p.t < Math.min(a.dur - .2, 1.4)) { const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; p.x -= sd * 7.5 * dt; } // super: mundur sampai ujung arena
        if (a.dash && p.t > .08 && p.t < a.hit) { const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; p.x += (o.x - sd * .75 - p.x) * Math.min(1, dt * 16); if ((p._fx = (p._fx || 0) - dt) <= 0) { p._fx = .04; this.ar.spark(p.x + p.face * .5, 1.35, '#ffcf4a'); } }
        if (a.multi) { const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; if (p.t < .7) { p.x += (o.x - sd * .85 - p.x) * Math.min(1, dt * 9); p.vx = 0; } p.spin = a.fists || p.f.cl ? 0 : p.t < .72 ? (p.t / .72) * Math.PI * 4 : 0;
          if (a.fists && !a.nofx && p.t > .08 && p.t < .85 && (p._fs = (p._fs || 0) - dt) <= 0) { p._fs = .025; const fx = p.x + sd * (.45 + Math.random() * .45), fy = p.y + .95 + Math.random() * .75; this.ar.fist(fx, fy, sd); this.emit({ ev: 'fist', x: fx, y: fy, d: sd }); }
          if (!a.fists && (p._fx = (p._fx || 0) - dt) <= 0) { p._fx = .03; for (let i = 0; i < 2; i++) { const an = Math.random() * 6.28, wx = p.x + Math.cos(an) * .7, wy = p.y + .7 + Math.random() * 1.1; this.ar.spark(wx, wy, i ? '#bff6ff' : '#ffffff'); } }
          while (p.mh < a.multi.length && p.t >= a.multi[p.mh]) { const last = p.mh === a.multi.length - 1; p.mh++; const hx = p.x + p.face * .9; this.ar.spark(hx, p.y + 1.2, '#9ff3ff', true); this.emit({ ev: 'spark', x: hx, y: p.y + 1.2, c: '#9ff3ff', big: true }); snd(500 + p.mh * 120, .08, 'triangle', .08);
            this.hurt(p, o, Object.assign({}, a, { air: false, down: last, launch: last })); if (!last) o.kb = p.face * 1.2; } }
        if (a.rise && p.t < .5 && (p._fx = (p._fx || 0) - dt) <= 0) { p._fx = .035; const fx = p.x + p.face * .35, fy = p.y + 1.9; this.ar.spark(fx, fy, '#ff8a1a'); this.emit({ ev: 'spark', x: fx, y: fy, c: '#ff8a1a' }); }
        if (a.leap && p.t < a.hit + .1 && (p._fx = (p._fx || 0) - dt) <= 0) { p._fx = .03; const fx = p.x - p.face * .3, fy = p.y + .9 + Math.random() * .6; this.ar.spark(fx, fy, '#ffc23a'); this.emit({ ev: 'spark', x: fx, y: fy, c: '#ffc23a' }); }
        if (a.throwRocks) { if (p.t < .3) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 5 * dt)); p.face = sd; }
          for (const tt of [.32, .44, .56, .68]) if (p.t >= tt && !(p.rk & (1 << (tt * 100 | 0) % 31))) { p.rk = (p.rk || 0) | (1 << (tt * 100 | 0) % 31); this.fxAdd({ kind: 'rock', k: p.k, m: 'line', x0: p.x + p.face * .5, y0: p.y + 1.6, ox: (Math.random() - .5) * .3, oy: .6 + Math.random() * .7, T: Math.max(.12, .86 - tt), arc: 1.2, cnt: 1, s: 1.3 + Math.random() * .5 }); snd(120, .12, 'square', .08); } }
        if (a.sakura) { if (p.t < .3) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 5 * dt)); p.face = sd; }
          if (p.t > .25 && p.t < .72 && (p.skc = (p.skc || 0) - dt) <= 0) { p.skc = .035; this.fxAdd({ kind: 'sakura', k: p.k, m: 'line', x0: p.x + p.face * .5, y0: p.y + 1.3 + (Math.random() - .5) * .3, ox: (Math.random() - .5) * .5, oy: .5 + Math.random() * 1.1, T: .22 + Math.random() * .12, arc: (Math.random() - .5) * .8, cnt: 1 }); } }
        if (a.bots && p.t > .2 && p.t < .7 && (p.bt = (p.bt || 0) - dt) <= 0) { p.bt = .06; const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; this.fxAdd({ kind: 'bot', k: p.k, m: 'line', x0: p.x + sd * .55, y0: p.y + 1.25, ox: (Math.random() - .5) * .5, oy: .15 + Math.random() * 1.1, T: Math.max(.15, a.hit - p.t + (Math.random() - .5) * .1), arc: .4 + Math.random() * .6, cnt: 1 }); }
        if (a.tornado && !p.tnd && p.t >= .22) { p.tnd = 1; const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; this.fxAdd({ kind: 'tornado', k: p.k, m: 'line', x0: p.x + sd * .6, y0: 0, ox: -sd * .15, oy: -o.y, T: a.hit - .22, cnt: 1 }); this.fxAdd({ kind: 'tornado', k: p.k, m: 'line', x0: Math.max(-5.8, Math.min(5.8, o.x + sd * 2.2)), y0: 0, ox: sd * .15, oy: -o.y, T: a.hit - .22, cnt: 1 }); snd(160, .6, 'sawtooth', .07); }
        if (a.msl && !p.msd) { p.msd = 1; this.fxShot(a.msl, p, o, a.hit - p.t); }
        if (a.super && CHARS[p.ci].rain && p.t > .35 && p.t < 1.55 && (p.rn = (p.rn || 0) - dt) <= 0) { p.rn = .085; this.fxRain(CHARS[p.ci].rain, p, o); }
        if (a.quake && !p.hitDone && p.t >= a.hit) this.fxQuake(p, o);
        if (!p.hitDone && p.t >= a.hit) { p.hitDone = true;
          if (a.proj) this.shoot(p);
          else { if (!a.super) p.x += p.face * .1; if (a.dmg > 9 && !a.super) { const gx = p.x + p.face * a.reach * .75, gy = a.crouch ? .5 : 1.35; this.ar.spark(gx, gy, '#ffb347'); this.emit({ ev: 'spark', x: gx, y: gy, c: '#ffb347' }); } this.hurt(p, o, a.super && (p.shadow || p.drg) ? Object.assign({}, a, { reach: 99, far: true }) : a); } }
        if (p.t >= a.dur) { p.act = null; p.spin = 0; if (p.buf && now - p.buf.t < 350) { const b = p.buf.b; p.buf = null; this.press(p, b); } else p.buf = null; }
      }
      if (this.state === 'fight' && !this.cfg.dummy) p.jm = Math.min(100, (p.jm || 0) + dt * 5);
      if (p.shadow) this.stepShadow(p, o, dt);
      if (p.kl) this.stepClone(p, o, dt);
      if (p.drg) this.stepDragon(p, o, dt);
      if (p.gar) this.stepGaruda(p, o, dt);
      if (p.f.bzT) this.stepBazooka(p, o, dt);
      if (CHARS[p.ci].tower) this.stepTower(p, o, dt);
      if (CHARS[p.ci].freeze) this.stepFreeze(p, o, dt);
      if (CHARS[p.ci].bigrock) this.stepBigRock(p, o, dt);
      if (CHARS[p.ci].orbit) this.stepOrbit(p, o, dt);
      if (CHARS[p.ci].godam) this.stepGodam(p, o, dt);
      if (CHARS[p.ci].crew) this.stepDarius(p, o, dt);
      if (CHARS[p.ci].arwah) this.stepZora(p, o, dt);
      // lompat (joystick ke atas)
      if (live && my > .5 && p.y <= 0 && !p.act && p.stun <= 0 && p.down <= 0) { p.vy = 5.6; p.y = .001; p.vx = mx * 2.4; snd(500, .08, 'triangle', .06); if (AGILE.has(CHARS[p.ci].id) && Math.abs(mx) > .3) p.flip = { t: 0, d: Math.sign(mx) * p.face }; }
      const onGround = p.y <= 0;
      const spd = CHARS[p.ci].spd * (mx * p.face < 0 ? .65 : 1);
      if (onGround && !p.crouch && p.down <= 0) p.x += mx * spd * dt; else if (!onGround) p.x += p.vx * dt;
      const gap = .55; if (Math.abs(o.x - p.x) < gap && !o.ko && !p.ko && p.y < 1 && o.y < 1) { const c = (p.x + o.x) / 2, s = Math.sign(p.x - o.x) || (k ? 1 : -1); p.x = c + s * gap / 2; }
      p.x = Math.max(-5, Math.min(5, p.x)); if (Math.abs(o.x - p.x) > 5) p.x = o.x + Math.sign(p.x - o.x) * 5; // batas layar: tidak bisa keluar dari kamera
      if (p.y > 0 || p.vy > 0) { p.vy -= 15 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.vx = 0; p.f.grounded = true; if (p.act?.air) p.act = null; } }
      if (!p.act && p.stun <= 0 && p.down <= 0 && !p.ko && !this.cine && this.state !== 'over' && !(this.state === 'roundEnd')) {
        if (p.y > 0) p.f.pose('jump', 14);
        else if (p.crouch) p.f.pose(p.blockHold ? 'crouchBlock' : 'crouch', 18);
        else if (p.blockHold && Math.abs(o.x - p.x) < 2.2 && o.act) p.f.pose('block', 22);
        else if (mx) { p.walk += dt * spd * 3.6 * Math.sign(mx * p.face); p.f.walk(Math.sign(mx * p.face)); }
        else p.f.pose('idle', 8);
      }
      const st = CHARS[p.ci].style, calm = !p.act && p.stun <= 0 && p.down <= 0 && !p.ko && p.y <= 0 && !p.crouch && !p.blockHold;
      const walking = calm || (p.blockHold && !p.act && p.stun <= 0 && p.down <= 0 && !p.ko && p.y <= 0 && !p.crouch && !(o.act && Math.abs(o.x - p.x) < 2.2));
      p.f.layer(calm && !mx ? (st === 'box' ? 1.3 : .7) : 0, walking && mx ? 1 : 0, p.walk);
      this.place(p, dt, now);
    
  }
  // ---------- MODE PETUALANGAN: anak buah (bisa beberapa sekaligus) lalu bos ----------
  async advSetup() { const A = this.cfg.adv, boss = this.P[1]; this.E = [];
    boss.out = true; boss.f.root.visible = false; if (boss.f.blob) boss.f.blob.visible = false; boss.dif = A.bossDif; boss.boss = true;
    const mi = this.cfg.p2, M = MINI[CHARS[mi].id] || MINI._, gs = await Promise.all(Array.from({ length: A.on }, () => M ? loader.loadAsync(M.file) : loadFresh(mi)));
    gs.forEach((g, i) => { const f = new Fighter(g, { fix: M ? !M.noFix && false : !CHARS[mi].noFix, height: M ? M.ht || 1.75 : (CHARS[mi].ht || 1.8) * .94 }); f.style = CHARS[mi].style;
      if (!M) { const col = new THREE.Color('#7a3dff'); f.root.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.color.multiplyScalar(.42); o.material.emissive = col; o.material.emissiveIntensity = .05; } }); }
      f.root.visible = false; this.ar.S.add(f.root); f.blob = this.ar.blob(); f.blob.visible = false;
      this.E.push({ k: 1, ci: mi, mini: true, out: true, name: M ? M.name : A.miName || 'Anak Buah', f, x: 4, y: 0, vy: 0, vx: 0, face: -1, hp: 100, hpMax: 100, ul: 0, jm: 0, act: null, t: 0, stun: 0, ko: false, down: 0, walk: 0, wins: 0, combo: 0, dif: A.miDif, ai: { next: 1 + i * .5 }, stats: { hits: 0, maxCombo: 0 } }); });
    this.adv = { left: A.total, killed: 0, bossIn: false }; this.adv3Init(); }
  advSpawn(e) { const pl = this.P[0], A = this.adv; if (A.left <= 0) return false; A.left--; A.side = -(A.side || -1); const sd = this.E.filter(q => !q.out && !q.ko).length ? A.side : 1, nth = this.E.filter(q => !q.out && !q.ko && Math.sign(q.x - pl.x) === sd).length;
    Object.assign(e, { sl: (A.sn = (A.sn || 0) + 1) - 1, out: false, ko: false, hp: e.hpMax, down: 0, act: null, stun: 0, vy: 0, y: 0, kb: 0, dash: 0, spin: 0, seq: null, ul: 0, jm: 0, goneT: 0, x: Math.max(-5.4, Math.min(5.4, pl.x + sd * (2.4 + nth * .9))), face: -sd, w: { x: Math.max(-5.5, Math.min(5.5, (pl.w?.x || 0) + sd * (2.6 + nth * .9))), z: Math.max(-1.6, Math.min(2.8, (pl.w?.z || 0) + (Math.random() - .5) * 3)) }, kbw: null, ai: { next: .8 + Math.random() } });
    e.f.root.visible = true; e.f.blob.visible = true; e.f.body.rotation.x = 0; e.f.grounded = true; e.f.pose('idle', 30); this.ar.spark(e.x, 1, '#a64dff'); return true; }
  advBoss() { const b = this.P.boss || this.bossObj, pl = this.P[0]; this.adv.bossIn = true; b.out = false; b.hp = b.hpMax = 200; b.ko = false; b.down = 0; b.act = null; b.ul = 0; b.jm = 50;
    const sd = pl.x > 0 ? -1 : 1; b.x = Math.max(-5, Math.min(5, pl.x + sd * 3.2)); b.face = -sd; b.w = { x: Math.max(-5.5, Math.min(5.5, (pl.w?.x || 0) + sd * 3.2)), z: pl.w?.z || 0 }; b.kbw = null; b.f.root.visible = true; if (b.f.blob) b.f.blob.visible = true; b.f.pose('taunt', 10); this.E.push(b);
    this.shake = .5; snd(90, .8, 'sawtooth', .14); for (let i = 0; i < 3; i++) this.ar.spark(b.x + (Math.random() - .5), .5 + Math.random() * 1.5, '#ff3a5a');
    this.say('BOS: ' + b.name.toUpperCase() + '!', 1.6); }
  stepAdv(dt, now) { const P = this.P, pl = P[0], A = this.adv; if (!A || !this.E) return;
    if (this.sCine) { this.sCine.t += dt; if (this.sCine.t > .95) this.sCine = null; else dt *= .04; }
    if (this.slow > 0) { this.slow -= dt; dt *= .3; }

    if (this.hitstop > 0) { this.hitstop -= dt; dt *= .15; }
    const act = this.E.filter(e => !e.out), live = act.filter(e => !e.ko);
    const tg = this.step3(dt, now, act, live);
    this.stepBalls(dt); this.stepFx(dt); this.stepCine(dt); this.camera3(dt); this.advRow(); const mb = !!tg?.mini; if (this._mb !== mb) { this._mb = mb; ['sa1', 'jb1'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = mb ? 'none' : ''; }); }
    this.ui.hud(P, Infinity, 'MUSUH ' + (A.left + this.E.filter(e => e.mini && !e.out && !e.ko).length + (A.bossIn ? (this.E.some(e => e.boss && !e.ko) ? 1 : 0) : 1)));
    if (!this.E.some(p => p.act?.super) && !pl.act?.super) this.ar.ultiLight.intensity *= .9; }
  // ===== PETUALANGAN 3D (gaya Sifu): bergerak bebas di lantai arena, kamera miring mengikuti pemain =====
  adv3Init() { const S = this.ar.S, G = this.G3 = new THREE.Group(); THREE.Object3D.prototype.add.call(S, G);
    [...S.children].forEach(c => { if (c !== G && !this._stat.has(c)) G.add(c); });
    S.add = (...o) => { o.forEach(x => G.add(x)); return S; }; S.remove = (...o) => { o.forEach(x => x?.parent && THREE.Object3D.prototype.remove.call(x.parent, x)); return S; };
    for (const e of [this.P[0], this.bossObj, ...this.E]) { e.w = { x: 0, z: 0 }; e.kbw = null; }
    this.P[0].age = 20; this.P[0].deaths = 0; this.ar.pf = null; this.fr = { ox: 0, oz: 0, ux: 1, uz: 0, d: 2 };
    // properti tambahan di tepi lantai (peti & tong) sebagai batas area bertarung
    const PG = this.props3 = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: .9 }), drum = new THREE.MeshStandardMaterial({ color: '#3d6b8a', roughness: .6, metalness: .3 });
    [[-6.3, -1.9], [-6.5, -.6], [-4.4, -2.6], [6.3, -1.7], [6.5, -.4], [4.6, -2.6]].forEach(([x, z], i) => { const m = i % 2 ? new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .9, 14), drum) : new THREE.Mesh(new THREE.BoxGeometry(.85, .85, .85), wood); m.position.set(x, .45, z); m.rotation.y = i * .7; m.castShadow = m.receiveShadow = true; PG.add(m); });
    THREE.Object3D.prototype.add.call(S, PG); }
  adv3Off() { const S = this.ar.S; if (!this.G3) return; delete S.add; delete S.remove; S.remove(this.G3); if (this.props3) S.remove(this.props3); this.G3 = null; this.props3 = null; this.ar.pf = null; this.ar.sparks = []; }
  d3(a, b) { return Math.hypot(b.w.x - a.w.x, b.w.z - a.w.z); }
  frame3(pl, tg) { const dx = tg.w.x - pl.w.x, dz = tg.w.z - pl.w.z, d = Math.hypot(dx, dz); const f = this.fr; f.ox = pl.w.x; f.oz = pl.w.z; if (d > 1e-3 && tg !== pl) { f.ux = dx / d; f.uz = dz / d; } f.d = d; return f; }
  loc3(e) { const f = this.fr, X = e.w.x - f.ox, Z = e.w.z - f.oz; return [X * f.ux + Z * f.uz, -X * f.uz + Z * f.ux]; }
  clamp3(e) { e.w.x = Math.max(-5.7, Math.min(5.7, e.w.x)); e.w.z = Math.max(-1.9, Math.min(3, e.w.z)); }
  takedown(p, t) { // TAKEDOWN: penghabisan anak buah yang darahnya tinggal sedikit
    p.act = null; p.f.pose('upper', 30); this.slow = .3; this.ui.flash?.(.85); this.ui.banner(0, 'TAKEDOWN!'); this.shake = .5; snd(80, .5, 'sawtooth', .18);
    for (let i = 0; i < 5; i++) this.ar.spark(t.x + (Math.random() - .5) * .6, .8 + Math.random(), i % 2 ? '#ffd23a' : '#ffffff', true);
    t.hp = 0; const dx = t.w.x - p.w.x, dz = t.w.z - p.w.z, l = Math.hypot(dx, dz) || 1; t.kbw = { x: dx / l * 7, z: dz / l * 7 }; this.ko(t, p); p.ul = Math.min(100, (p.ul || 0) + 10); }
  step3(dt, now, act, live) { const P = this.P, pl = P[0], A = this.adv, inp = this.input;
    // sasaran: anak buah terdekat (berpindah kalau yang lain jauh lebih dekat)
    let tg = this._tg && !this._tg.out && !this._tg.ko ? this._tg : null; const near = live.length ? live.reduce((a, e) => this.d3(pl, e) < this.d3(pl, a) ? e : a) : null;
    if (!tg || (near && near !== tg && this.d3(pl, near) < this.d3(pl, tg) - .6 && !pl.act)) tg = near; if (!tg) tg = act.find(e => !e.out) || P[1] || pl;
    const lab = pl.name + ' · ' + pl.age + ' th'; if (tg !== this._tg || lab !== this._lab) { this._tg = tg; this._lab = lab; this.ui.names(lab, tg.name); }
    if (inp.block && !this._pb) pl.pAt = performance.now(); this._pb = inp.block; if (pl.inv > 0) pl.inv -= dt;
    // gerak bebas pemain (joystick 2 arah: kiri-kanan & maju-mundur)
    const jx = inp.jx ?? inp.x, jy = inp.jy ?? 0, mag = Math.min(1, Math.hypot(jx, jy)), canMove = this.state === 'fight' && !pl.act && pl.stun <= 0 && pl.down <= 0 && !pl.ko && !inp.block, moving = canMove && mag > .25;
    if (moving) { const sp = 3.6 * CHARS[pl.ci].spd / 3.3 * Math.min(1, mag * 1.4); pl.w.x += jx / mag * sp * dt; pl.w.z -= jy / mag * sp * dt; pl.mv = { x: jx, z: -jy }; } else pl.mv = null;
    // langkah pemain dalam bingkai pemain -> sasaran
    this.frame3(pl, tg); const u = { x: this.fr.ux, z: this.fr.uz }; pl.x = 0; if (tg !== pl) tg.x = this.fr.d; P[1] = tg; const ix = inp.x, iy = inp.y; inp.x = moving ? 1 : 0;
    this.stepOne(0, dt, now); if (tg !== pl) { this.stepGrab(pl, tg, dt); this.stepRope(pl, tg, dt); this.holdOnRock(pl, tg, dt); this.holdFrozen(pl, tg, dt); } inp.x = ix; inp.y = iy;
    if (!(moving && !pl.act)) { pl.w.x += u.x * pl.x; pl.w.z += u.z * pl.x; }
    // anak buah & bos: masing-masing dalam bingkai musuh -> pemain
    for (const e of act) { const dx = e.w.x - pl.w.x, dz = e.w.z - pl.w.z, d = Math.hypot(dx, dz) || .01, ux = dx / d, uz = dz / d; pl.x = 0; e.x = d; P[1] = e; const x0 = e.x;
      this.stepOne(1, dt, now); this.stepGrab(e, pl, dt); this.stepRope(e, pl, dt); this.holdOnRock(e, pl, dt); this.holdFrozen(e, pl, dt); e.w.x += ux * (e.x - x0); e.w.z += uz * (e.x - x0);
      if (e.ko && e.mini) { e.goneT = (e.goneT || 0) + dt; if (e.goneT > 1.4) { e.out = true; e.f.root.visible = false; e.f.blob.visible = false; if (!this.advSpawn(e) && !A.bossIn && !this.E.some(q => q.mini && !q.out)) this.advBoss(); } } }
    // dorongan pukulan (dunia), jarak antar petarung, batas lantai
    const all = [pl, ...act.filter(e => !e.out)];
    for (const e of all) { if (e.kbw) { e.w.x += e.kbw.x * dt; e.w.z += e.kbw.z * dt; const k = Math.exp(-7 * dt); e.kbw.x *= k; e.kbw.z *= k; if (Math.abs(e.kbw.x) + Math.abs(e.kbw.z) < .05) e.kbw = null; } }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.ko || b.ko || a.y > 1 || b.y > 1) continue; const dx = b.w.x - a.w.x, dz = b.w.z - a.w.z, d = Math.hypot(dx, dz), m = .72; if (d < m && d > 1e-4) { const p = (m - d) / 2; a.w.x -= dx / d * p; a.w.z -= dz / d * p; b.w.x += dx / d * p; b.w.z += dz / d * p; } }
    all.forEach(e => this.clamp3(e));
    // tampilkan di ruang 3D: grup tempur mengikuti bingkai pemain -> sasaran
    const f = this.frame3(pl, tg), G = this.G3; G.position.set(f.ox, 0, f.oz); G.rotation.y = Math.atan2(-f.uz, f.ux); G.updateMatrix(); G.matrixWorld.copy(G.matrix);
    for (const e of all) { const [lx, lz] = this.loc3(e); e.x = lx; e.lz = lz; e.f.root.position.set(lx, Math.max(0, e.y), lz);
      let fx, fz; if (e === pl) { if (pl.mv && (!tg || tg === pl || this.d3(pl, tg) > 2.3)) { fx = pl.mv.x; fz = pl.mv.z; } else { fx = tg.w.x - pl.w.x; fz = tg.w.z - pl.w.z; } } else { fx = pl.w.x - e.w.x; fz = pl.w.z - e.w.z; }
      const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; e.fw = { x: fx, z: fz }; const a = fx * f.ux + fz * f.uz, b = -fx * f.uz + fz * f.ux; e.f.root.rotation.y = Math.atan2(a, b) + (e.spin || 0) * (e.face || 1);
      if (e.f.blob) { e.f.blob.position.set(lx, .015, lz); } }
    P[1] = tg; if (tg !== pl) tg.x = this.loc3(tg)[0];
    this.tdMark();
    return tg; }
  tdTarget() { const pl = this.P[0]; let best = null, bd = 2.1; for (const e of this.E || []) if (e.mini && !e.ko && !e.out && e.hp / e.hpMax <= .3) { const d = this.d3(pl, e); if (d < bd) { bd = d; best = e; } } return best; }
  tdMark() { const pl = this.P[0], tg = this.tdTarget(), on = !!tg;
    let el = this._tdm; if (!el) { el = this._tdm = Object.assign(document.createElement('div'), { className: 'tdm', innerHTML: '⚡ JURUS = TAKEDOWN' }); document.body.appendChild(el); }
    if (el._on !== on) { el._on = on; el.style.display = on ? '' : 'none'; } if (!on) return; const v = new THREE.Vector3(tg.w.x, tg.y + 2.15, tg.w.z).project(this.ar.cam); el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(0)}px,${((1 - v.y) / 2 * innerHeight).toFixed(0)}px)`; }
  camera3(dt) { const P = this.P, pl = P[0], tg = P[1] && P[1].w ? P[1] : pl, cam = this.ar.cam, port = cam.aspect < 1;
    if (this.sCine) { const p = this.sCine.p, w = p.w || pl.w, fw = p.fw || { x: 1, z: 0 }, k = Math.min(1, this.sCine.t / .35), d = port ? 2.4 : 1.8; cam.position.set(w.x + fw.x * d * (1.1 - k * .3), 1.62 + (1 - k) * .3, w.z + fw.z * d + .25); cam.lookAt(w.x, 1.45, w.z); return; }
    const mx = pl.w.x * .65 + tg.w.x * .35, mz = pl.w.z * .65 + tg.w.z * .35, span = Math.hypot(tg.w.x - pl.w.x, tg.w.z - pl.w.z);
    const sup = P.some(p => p?.act?.super), back = (port ? 8.2 : 5.6) + span * .35, h = port ? 4.6 : 3.3, z0 = mz + back * (sup ? .8 : 1);
    const c3 = this.c3 || (this.c3 = { x: mx, z: z0 }), k = Math.min(1, dt * 5); c3.x += (mx - c3.x) * k; c3.z += (z0 - c3.z) * k;
    cam.position.set(c3.x + (this.shake > 0 ? (Math.random() - .5) * this.shake * .3 : 0), h * (sup ? .85 : 1), c3.z); cam.lookAt(c3.x, .9, c3.z - back);
    if (this.koCam && this.koCam.w) { const c = this.koCam; c.t += dt; if (c.t > 2.4) this.koCam = null; else { const a = Math.min(1, c.t / 1.2) * .7; cam.position.set(c.w.x + Math.sin(a) * 4, 2.2, c.w.z + Math.cos(a) * 4); cam.lookAt(c.w.x, 1, c.w.z); } }
    this.shake = Math.max(0, this.shake - dt); }
  advRow() { // 5 bar darah kecil: tiap anak buah punya darah sendiri (yang sudah kalah kosong, yang belum datang penuh)
    let box = this._row; if (!box) { box = this._row = Object.assign(document.createElement('div'), { className: 'advRow' }); box.innerHTML = Array.from({ length: this.cfg.adv.total }, (_, i) => `<div><b>${i + 1}</b><span><i></i></span></div>`).join(''); }
    if (!box.isConnected) (document.getElementById('h1')?.closest('.pl') || document.body).appendChild(box); const A = this.adv, sn = A.sn || 0;
    [...box.children].forEach((el, i) => { const e = this.E.find(q => q.mini && q.sl === i && !q.out), hp = i >= sn ? 100 : e && !e.ko ? e.hp / e.hpMax * 100 : 0;
      const w = Math.max(0, Math.round(hp)), cl = hp <= 0 ? 'dead' : e && e === this.P[1] ? 'on' : ''; if (el._w !== w) { el._w = w; el.firstElementChild.nextElementSibling.firstChild.style.width = w + '%'; } if (el._c !== cl) { el._c = cl; el.className = cl; } }); }
  advKO(def, win) { const pl = this.P[0];
    if (def.mini) { def.ko = true; def.act = null; def.down = 99; def.vy = 3; def.y = .01; def.f.grounded = false; def.f.pose('ko', 8); def.x += win.face * .6; def.goneT = 0; this.adv.killed++; snd(150, .3, 'sawtooth', .12); return; }
    if (def === pl && this.G3) { pl.deaths++; const na = pl.age + pl.deaths; // SISTEM MENUA: bangkit lagi, tapi umur bertambah
      if (na <= 70) { pl.ko = true; pl.act = null; pl.down = 99; pl.vy = 3; pl.y = .01; pl.f.grounded = false; pl.f.pose('ko', 8); snd(110, .5, 'sawtooth', .2);
        setTimeout(() => { pl.age = na; pl.hp = pl.hpMax = Math.max(150, 300 - (na - 20) * 3); pl.powA = 1 + (na - 20) * .012; pl.ko = false; pl.down = 0; pl.y = 0; pl.vy = 0; pl.inv = 1.6; pl.f.grounded = true; pl.f.body.rotation.x = 0; pl.f.pose('taunt', 10); this.ui.flash?.(.5); this.say('BANGKIT! UMUR ' + na + ' TAHUN', 1.4); for (let i = 0; i < 8; i++) this.ar.puff(pl.x + (Math.random() - .5), Math.random() * 2, '#ffe7a0', .4, .7, 1.2); }, 1300); return; } pl.age = Math.min(na, 99); }
    def.ko = true; def.act = null; def.down = 99; def.vy = 3; def.y = .01; def.f.grounded = false; def.f.pose('ko', 8); def.x += win.face * .6; this.state = 'over'; snd(110, .5, 'sawtooth', .2);
    const won = def !== pl, lay = Math.ceil(Math.max(0, pl.hp) / 100), age = pl.age || 20;
    setTimeout(() => { if (won) pl.f.pose('win', 8); this.say(won ? 'K.O.!' : 'KALAH', 1.4, () => this.say(won ? 'TAHAP SELESAI!' : 'COBA LAGI', 1.8, () => this.cfg.onEnd?.({ win: won, adv: true, lay, age, killed: this.adv.killed, secs: (performance.now() - this.t0) / 1000, maxCombo: pl.stats.maxCombo, myRounds: won ? 1 : 0, oppRounds: won ? 0 : 1 }))); }, 600); }
  // ---------- bayangan Josh: keluar dari badan, menerjang, memukul bertubi-tubi ----------
  stepShadow(p, o, dt) {
    const sh = p.shadow, f = sh.f, t = p.t, on = p.act?.super, side = Math.sign(o.x - p.x) || p.face;
    if (!on) { sh.op = Math.max(0, sh.op - dt * 4); } else {
      if (t < .12) { sh.op = 0; sh.x = p.x; sh.y = 0; sh.last = -1; sh.n = 0; }
      else if (t < .38) { const k = (t - .12) / .26; sh.op = Math.min(.8, k * 2); sh.x = p.x + (o.x - side * .8 - p.x) * k * k; sh.y = o.y * k; sh.side = side; f.pose('body', 30); }
      else if (t < 1.95) { sh.op = .8; sh.x += (o.x - side * .8 - sh.x) * Math.min(1, dt * 14); sh.y = o.y; sh.side = side; // selalu mengejar lawan di mana pun
        const cyc = ['jab', 'hook', 'jab', 'body', 'hook', 'upper'], ph = Math.floor((t - .38) / .13); f.pose(t > 1.62 ? 'upper' : cyc[ph % cyc.length], 34);
        if (ph > sh.last && t < 1.75) { sh.last = ph; sh.n++; const hx = o.x - side * .3, hy = o.y + 1.1 + Math.random() * .5; this.ar.spark(hx, hy, '#c08bff', sh.n % 4 === 0); this.emit({ ev: 'spark', x: hx, y: hy, c: '#c08bff' }); this.shake = .12; snd(240 + (sh.n % 5) * 60, .05, 'square', .07); this.ui.combo(p.k, sh.n); } }
      else sh.op = Math.max(0, sh.op - dt * 3);
    }
    this.placeShadow(p, dt);
  }
  // ---------- Shadee: tali pengikat lalu pukulan ----------
  stepRope(p, o, dt) {
    const a = p.act, R = p.rope || (p.rope = this.ar.ropeMesh()); let st = 0;
    if (a && a.rope) { const t = p.t, hx = p.x + p.face * .45, hy = p.y + 1.3;
      if (t >= .3 && !p.rst) { p.rst = (this.blkOf(o) && o.stun <= 0 && !(o.act && !o.act.sp)) ? 'fail' : 'tied'; if (p.rst === 'tied') { o.act = null; o.seq = null; o.dash = 0; snd(520, .12, 'triangle', .08); } else { this.ar.spark(o.x, 1.2, '#9fd3ff'); } }
      if (p.rst === 'tied' && t < a.hit) { o.stun = Math.max(o.stun, .3); o.kb = 0; o.f.pose('hitMid', 20);
        if (t > .55) { const sd = Math.sign(o.x - p.x) || p.face; p.face = sd; p.x += (o.x - sd * .8 - p.x) * Math.min(1, dt * 10); } }
      if (p.rst === 'tied' && t >= a.hit && p.hitDone && !p.thrown) { p.thrown = 1; o.kb = p.face * 10; o.vy = 4.5; o.y = Math.max(o.y, .01); }
      const k = Math.min(1, t / .3);
      if (t < .3) st = [1, hx, hy, hx + (o.x - hx) * k, hy + (o.y + 1.1 - hy) * k, 0];
      else if (p.rst === 'tied' && t < a.hit) st = [t < .62 ? 1 : 0, hx, hy, o.x, o.y + 1.1, 1, o.x, o.y];
    }
    p.ropeSt = st; this.placeRope(p);
  }
  placeRope(p) {
    const R = p.rope || (p.rope = this.ar.ropeMesh()), s = p.ropeSt; R.line.visible = !!(s && s[0]); R.rings.visible = !!(s && s[5]);
    if (R.line.visible) { const dx = s[3] - s[1], dy = s[4] - s[2], L = Math.hypot(dx, dy) || .01; R.line.position.set((s[1] + s[3]) / 2, (s[2] + s[4]) / 2, .2); R.line.scale.set(1, L, 1); R.line.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; }
    if (R.rings.visible) R.rings.position.set(s[6], s[7], 0);
  }
  // ---------- Basalt: batu raksasa dari bawah tanah ----------
  stepBigRock(p, o, dt) {
    const B = p.brk || (p.brk = { g: this.ar.bigRock(), st: 0 }); const t = p.t, on = p.act?.bigrock;
    if (!on) { if (B.st) B.st = B.st[2] > .02 ? [B.st[0], B.st[1] - dt * 3, Math.max(0, B.st[2] - dt * 3)] : 0; this.placeBigRock(p, dt); return; }
    if (t < .08) { B.n = 0; B.x = null; B.held = 0; }
    if (t > .05 && t < .6) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 4.2 * dt)); p.face = sd; }
    if (t < .62 && (B.cd = (B.cd || 0) - dt) <= 0 && t > .3) { B.cd = .05; const dx = o.x + (Math.random() - .5) * 1.4; this.ar.spark(dx, .05, '#8a7a5a'); this.shake = Math.max(this.shake || 0, .12); }
    if (t >= .6 && B.x == null) { B.x = o.x; this.shake = .55; snd(60, .5, 'sawtooth', .16); for (let i = 0; i < 8; i++) this.fxAdd({ kind: 'rock', k: p.k, m: 'ball', x0: B.x + (Math.random() - .5) * 1.6, y0: .2, vx: (Math.random() - .5) * 5, vy: 5 + Math.random() * 4, T: 1.4, cnt: 0, s: .6 + Math.random() * .6 }); }
    const rise = B.x == null ? 0 : Math.min(1, (t - .6) / .14), e = 1 - Math.pow(1 - rise, 3);
    const y = B.x == null ? -2 : -1.6 + e * 1.6 + (t > 1.75 ? -(t - 1.75) * 5 : 0) + (t > .75 && t < 1.7 ? Math.sin(t * 60) * .03 : 0);
    B.st = [B.x ?? o.x, y, t > 2 ? Math.max(0, 1 - (t - 2) * 6) : (B.x == null ? 0 : 1)];
    if (B.x != null && t > .8 && t < 1.7 && (B.hc = (B.hc || 0) - dt) <= 0) { B.hc = .14; B.n++; const hx = B.x + (Math.random() - .5) * .8, hy = 1.0 + Math.random() * .9; this.ar.spark(hx, hy, '#9cff7a', B.n % 3 === 0); this.emit({ ev: 'spark', x: hx, y: hy, c: '#9cff7a' }); this.ui.combo(p.k, B.n); snd(140 + (B.n % 4) * 40, .06, 'square', .08); this.shake = Math.max(this.shake || 0, .12); }
    this.placeBigRock(p, dt);
  }
  // Darius super: mengisi tenaga lalu melepaskan kepalan raksasa yang menghantam lawan
  stepGodam(p, o, dt) { const a = p.act; if (!a?.super) { p.gd = 0; return; } const t = p.t, sd = Math.sign(o.x - p.x) || p.face;
    if (t > .1 && t < 1.15 && (p.gdc = (p.gdc || 0) - dt) <= 0) { p.gdc = .07; this.ar.spark(p.x + sd * (.35 + Math.random() * .3), 1.1 + Math.random() * .5, t > .8 ? '#ff2a2a' : '#ff8a3a', t > .9); }
    if (t >= 1.2 && !p.gd) { p.gd = 1; this.fxAdd({ kind: 'godam', k: p.k, m: 'line', x0: p.x + sd * .6, y0: 1.3, ox: 0, oy: 1.0, T: a.hit - 1.2, cnt: 1 }); this.shake = Math.max(this.shake || 0, .3); snd(90, .5, 'sawtooth', .16); } }
  // ---------- Darius: jurus 2 tinju api, ulti memanggil anak buah ----------
  stepDarius(p, o, dt) { const a = p.act, t = p.t, sd = Math.sign(o.x - p.x) || p.face;
    if (a?.fire2) { if (t < .1) p.ff = 0; const sh = [[.24, .38], [.46, .3]]; sh.forEach(([t0, T], i) => { if (t >= t0 && p.ff <= i) { p.ff = i + 1; this.fxAdd({ kind: 'firefist', k: p.k, m: 'line', x0: p.x + sd * .55, y0: 1.35 - i * .2, ox: 0, oy: 1.15 - i * .3, T, arc: i ? -.35 : .35, cnt: 1 }); snd(160 - i * 30, .25, 'sawtooth', .1); } }); }
    const C = p.crew; if (!C) return; const on = a?.super;
    if (on) { if (t < .08) { C.n = 0; C.cd = 0; C.side = [1, -1, 1].map(s => s * sd); }
      C.op = t < .3 ? 0 : t < .45 ? (t - .3) / .15 : t > a.hit + .15 ? Math.max(0, 1 - (t - a.hit - .15) * 4) : 1;
      C.f.forEach((f, i) => { const s = C.side[i], dist = i === 2 ? 1.45 : .85, x0 = Math.max(-5.6, Math.min(5.6, o.x + s * 3.4)), x1 = o.x + s * dist, k = Math.max(0, Math.min(1, (t - .35) / .5)), x = x0 + (x1 - x0) * k;
        f.root.position.set(x, 0, i === 2 ? -.35 : .12); f.root.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        if (k < 1) f.walk(-1); else f.pose(t > a.hit - .1 ? 'upper' : ['jab', 'cross', 'hook'][(Math.floor(t / .13) + i) % 3], 34); });
      if (t > .9 && t < a.hit && (C.cd -= dt) <= 0) { C.cd = .13; C.n++; const blk = this.blkOf(o) && !(o.act && !o.act.sp); this.ar.spark(o.x + (Math.random() - .5) * .5, 1 + Math.random() * .7, blk ? '#7fd8ff' : '#ff9a3a'); snd(blk ? 520 : 200 + (C.n % 3) * 40, .07, 'square', .06); if (!blk && !o.act) { o.f.pose('hitMid', 24); o.stun = Math.max(o.stun, .2); } }
      if (t < .12) this.say(p.name.toUpperCase() + ' MEMANGGIL ANAK BUAH!', 1.2); }
    else C.op = Math.max(0, C.op - dt * 4);
    C.f.forEach(f => { f.root.visible = C.op > .02; if (!f.root.visible) return; f.root.traverse(m => { if (m.isMesh) m.material.opacity = C.op; }); f.update(dt); }); }
  // ---------- Zora: rantai kutukan (jurus) & badai arwah (super) ----------
  stepZora(p, o, dt) { const Z = p.zr || (p.zr = { c: [this.ar.chainMesh(), this.ar.chainMesh()], r: this.ar.runeMesh(), st: 0, op: 0 }); const a = p.act, t = p.t, sd = Math.sign(o.x - p.x) || p.face; let ch = 0;
    if (a?.chain) { if (t < .08) { Z.caught = 0; Z.tried = 0; }
      if (t >= .3 && !Z.tried) { Z.tried = 1; Z.caught = !(this.blkOf(o) && !(o.act && !o.act.sp)); snd(300, .3, 'sawtooth', .07); }
      if (t > .15 && t < a.hit + .08) { const k = Math.min(1, (t - .15) / .18), hx = p.x + sd * .45, hy = p.y + 1.3, tx = o.x, ty = o.y + 1.05; ch = [+hx.toFixed(2), +hy.toFixed(2), +(hx + (tx - hx) * k).toFixed(2), +(hy + (ty - hy) * k).toFixed(2), +(o.x + sd * .45).toFixed(2), 0, +tx.toFixed(2), +(o.y + .9).toFixed(2)];
        if (Z.caught && t > .45 && t < a.hit) { o.x += (p.x + sd * 1.0 - o.x) * Math.min(1, dt * 5); o.stun = Math.max(o.stun, .3); o.kb = 0; o.act = null; o.f.pose('hitMid', 20); if ((Z.cd = (Z.cd || 0) - dt) <= 0) { Z.cd = .05; this.ar.spark(o.x + (Math.random() - .5) * .6, .2 + Math.random() * 1.6, '#c77dff'); } } } }
    if (a?.super) { if (t < .08) { Z.n = 0; Z.cd2 = 0; } Z.op = t < .3 ? 0 : t < .5 ? (t - .3) / .2 : t > a.hit + .15 ? Math.max(0, 1 - (t - a.hit - .15) * 5) : 1; Z.rx = o.x; Z.th = (Z.th || 0) + dt * 1.6;
      if (t > .5 && t < 1.7 && (Z.cd2 -= dt) <= 0) { Z.cd2 = .05; Z.n++; const an = Math.random() * 6.283, sx = o.x + Math.cos(an) * 3.4, sy = Math.max(.25, 1.1 + Math.sin(an) * 2.3); this.fxAdd({ kind: 'spirit', k: p.k, m: 'line', x0: sx, y0: sy, ox: (Math.random() - .5) * .35, oy: .7 + Math.random() * .7, T: .26 + Math.random() * .1, arc: (Math.random() - .5) * .8, cnt: 1 }); if (Z.n % 3 === 0) snd(180 + (Z.n % 5) * 40, .12, 'sine', .05); }
      if (t > .4 && t < a.hit && Math.random() < .15) this.ar.spark(o.x + (Math.random() - .5) * 2.2, .1 + Math.random() * .6, '#b064ff'); }
    else Z.op = Math.max(0, Z.op - dt * 4);
    Z.st = [ch, Z.op > .02 ? [+(Z.rx ?? o.x).toFixed(2), +Z.op.toFixed(2), +(Z.th || 0).toFixed(2)] : 0]; this.placeZora(p); }
  placeZora(p) { const Z = p.zr; if (!Z) return; const [ch, r] = Z.st || [0, 0]; this.ar.placeChain(Z.c[0], ch ? ch.slice(0, 4) : 0); this.ar.placeChain(Z.c[1], ch ? ch.slice(4) : 0);
    Z.r.visible = !!r; if (r) { Z.r.position.set(r[0], 0, .1); Z.r.userData.m.rotation.z = r[2]; Z.r.userData.m.material.opacity = r[1]; Z.r.userData.gl.material.opacity = .45 * r[1]; Z.r.scale.setScalar(.6 + .4 * r[1]); } }
  // Basalt super: dua batu besar mengelilingi lawan sambil melempar banyak batu kecil
  stepOrbit(p, o, dt) {
    const R = p.orb || (p.orb = { g: [0, 1].map(() => { const g = this.ar.bigRock(); g.visible = false; return g; }), op: 0 }); const t = p.t, on = p.act?.super;
    if (on) { if (t < .08) { R.n = 0; R.cd = 0; } R.op = t < .25 ? 0 : t < .45 ? (t - .25) / .2 : t > 1.9 ? Math.max(0, 1 - (t - 1.9) * 6) : 1; R.th = (R.th || 0) + dt * 4.2; R.cx = o.x; R.cy = o.y + 1.1;
      if (t > .45 && t < 1.8 && (R.cd -= dt) <= 0) { R.cd = .055; const i = R.n++ % 2, g = R.g[i]; this.fxAdd({ kind: 'rock', k: p.k, m: 'line', x0: g.position.x, y0: g.position.y, ox: (Math.random() - .5) * .3, oy: .6 + Math.random() * .8, T: .16, cnt: 1, s: .35 + Math.random() * .25 }); if (R.n % 3 === 0) snd(120 + (R.n % 4) * 30, .06, 'square', .06); } }
    else R.op = Math.max(0, R.op - dt * 4);
    R.g.forEach((g, i) => { g.visible = R.op > .02; if (!g.visible) return; const a = R.th + i * Math.PI; g.position.set((R.cx ?? o.x) + Math.cos(a) * 1.35, Math.max(.3, (R.cy ?? 1.1) + Math.sin(a) * .95), .15 + Math.sin(a) * .3); g.rotation.x += dt * 3; g.rotation.y += dt * 2; g.scale.setScalar(.34 * (.5 + .5 * R.op)); });
  }
  holdOnRock(p, o, dt) { const B = p.brk; if (!B || !p.act?.bigrock || B.x == null || p.t >= p.act.hit) return; if (this.blkOf(o) && !(o.act && !o.act.sp) && !B.held) return; B.held = 1;
    const top = Math.max(0, B.st[1] + 1.3); o.stun = Math.max(o.stun, .3); o.kb = 0; o.vy = 0; o.act = null; o.x += (B.x - o.x) * Math.min(1, dt * 12); o.y = top; o.f.grounded = false; o.f.pose('hitMid', 20); }
  placeBigRock(p, dt = 0) { const B = p.brk; if (!B) return; const s = B.st; B.g.visible = !!s && s[2] > .02; if (!B.g.visible) return; B.g.position.set(s[0], s[1], -.45); B.g.rotation.y += dt * .4; B.g.scale.setScalar(.58 * (.7 + .3 * s[2])); }
  // ---------- Kyra: bekukan lawan lalu hujan sakura ----------
  stepFreeze(p, o, dt) {
    const F = p.frz || (p.frz = { g: this.ar.iceMesh(), st: 0 }); const t = p.t, on = p.act?.super;
    if (!on) { if (F.st && F.st[2]) { this.ar.spark(F.st[0], F.st[1] + 1, '#bff6ff', true); this.emit({ ev: 'spark', x: F.st[0], y: F.st[1] + 1, c: '#bff6ff', big: true }); } F.st = 0; F.on = 0; this.placeFreeze(p); return; }
    if (t < .08) { F.on = 0; F.tried = 0; }
    if (t > .05 && t < .6) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 4.2 * dt)); p.face = sd; }
    if (t >= .35 && !F.tried) { F.tried = 1; F.on = !(this.blkOf(o) && !(o.act && !o.act.sp)); if (F.on) { snd(1200, .25, 'triangle', .08); this.ar.spark(o.x, 1, '#bff6ff', true); } }
    if (t > .5 && t < 1.65 && (F.cd = (F.cd || 0) - dt) <= 0) { F.cd = .04; const rx = (Math.random() - .5) * 2.2; this.fxAdd({ kind: 'sakura', k: p.k, m: 'line', x0: o.x + rx, y0: 5 + Math.random(), ox: rx * .2, oy: .3 + Math.random() * 1.4, T: .35 + Math.random() * .15, arc: (Math.random() - .5) * .6, cnt: 1 }); }
    const shatter = t >= p.act.hit; F.st = F.on && !shatter ? [+o.x.toFixed(2), +o.y.toFixed(2), 1] : 0;
    if (shatter && F.on && !F.done) { F.done = 1; } if (t < .1) F.done = 0;
    this.placeFreeze(p);
  }
  holdFrozen(p, o, dt) { const F = p.frz; if (!F || !F.on || !p.act?.super || p.t >= p.act.hit) return; o.stun = Math.max(o.stun, .3); o.kb = 0; o.vy = 0; o.act = null; o.dash = 0; }
  placeFreeze(p) { const F = p.frz; if (!F) return; const s = F.st; F.g.visible = !!s; if (s) F.g.position.set(s[0], s[1], 0); }
  // ---------- Shadee: menara panah ----------
  stepTower(p, o, dt) {
    const T = p.tw || (p.tw = { g: this.ar.towerMesh(), st: 0 }); const t = p.t, on = p.act?.super;
    if (!on) { if (T.st) T.st = T.st[2] > .02 ? [T.st[0], T.st[1] - dt * 4, Math.max(0, T.st[2] - dt * 3)] : 0; this.placeTower(p); return; }
    if (t > .05 && t < .6) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 4.2 * dt)); p.face = sd; }
    if (t < .62 || T.x == null) T.x = Math.max(-5.6, Math.min(5.6, p.x - p.face * 1.1));
    const k = Math.min(1, Math.max(0, (t - .2) / .35)), e = 1 - Math.pow(1 - k, 3), tx = T.x ?? p.x;
    T.st = [tx, -3.2 * (1 - e), t > 1.9 ? Math.max(0, 1 - (t - 1.9) * 5) : (k > 0 ? 1 : 0)];
    if (t > .6 && t < 1.68 && (T.cd = (T.cd || 0) - dt) <= 0) { T.cd = .045; const sy = 2.1 + Math.random() * .25, sx = tx + (Math.random() - .5) * 1.2;
      this.fxAdd({ kind: 'arrow', k: p.k, m: 'line', x0: sx, y0: sy, ox: (Math.random() - .5) * .3, oy: .5 + Math.random() * 1.0, T: .22 + Math.random() * .08, cnt: 1 }); if (Math.random() < .3) snd(700, .03, 'triangle', .04); }
    this.placeTower(p);
  }
  placeTower(p) { const T = p.tw; if (!T) return; const s = T.st; T.g.visible = !!s && s[2] > .02; if (T.g.visible) { T.g.position.set(s[0], s[1], -.7); } }
  // ---------- Krant: tangkap, banting, lempar ----------
  stepGrab(p, o, dt) {
    const a = p.act; if (!a || !a.grab) return; const t = p.t;
    if (t >= .12 && !p.gst) { p.gst = (this.blkOf(o) && o.stun <= 0 && !(o.act && !o.act.sp)) ? 'fail' : 'hold'; if (p.gst === 'hold') { o.act = null; o.seq = null; o.dash = 0; snd(160, .15, 'square', .08); } }
    if (p.gst === 'hold' && t >= a.hit && p.hitDone && !p.thrown) { p.thrown = 1; o.kb = p.face * 9; o.vy = 5; o.y = Math.max(o.y, .01); }
    if (p.gst !== 'hold' || t >= a.hit) return;
    o.stun = Math.max(o.stun, .3); o.kb = 0; o.vy = 0; o.face = -p.face; o.f.grounded = false; o.f.pose('hitMid', 24);
    const fx = p.x + p.face * .8;
    if (t < .35) { o.x += (fx - o.x) * Math.min(1, dt * 14); o.y += (0 - o.y) * Math.min(1, dt * 10); }
    else if (t < .62) { o.x += (p.x + p.face * .55 - o.x) * Math.min(1, dt * 12); o.y = (t - .35) / .27 * 1.4; }
    else if (t < .72) { o.y = Math.max(0, 1.4 - (t - .62) / .1 * 1.4); if (!p.slam && t >= .68) { p.slam = 1; this.shake = .45; this.ar.spark(o.x, .2, '#ffb347', true); this.emit({ ev: 'spark', x: o.x, y: .2, c: '#ffb347', big: true }); snd(70, .35, 'sawtooth', .14); this.hurt(p, o, Object.assign({}, a, { dmg: 6, fixDmg: 5, down: false, launch: false })); o.act = null; } }
    else { o.y = .15; o.x += (p.x + p.face * .7 - o.x) * Math.min(1, dt * 10); }
  }
  stepBazooka(p, o, dt) {
    const B = p.bzk || (p.bzk = { g: [0, 1].map(() => { const g = p.f.bzT.clone(); g.visible = false; this.ar.S.add(g); return g; }), st: 0 });
    const t = p.t, on = p.act?.super;
    if (!on) { if (B.st) { B.st = B.st[4] > .02 ? [...B.st.slice(0, 4), Math.max(0, B.st[4] - dt * 4)] : 0; } this.placeBazooka(p); return; }
    if (t < .08) B.n = 0;
    if (t > .05 && t < .6) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 4.2 * dt)); p.face = sd; }
    const k = Math.min(1, Math.max(0, (t - .25) / .3)), e = 1 - Math.pow(1 - k, 3), op = t > 1.9 ? Math.max(0, 1 - (t - 1.9) * 5) : Math.min(1, k * 1.5);
    const ty = o.y + 1.0, y = 1.75 + (1 - e) * 2.5;
    B.st = [o.x - 1.9, y, o.x + 1.9, y, op, +o.x.toFixed(2), +ty.toFixed(2)];
    if (t > .55 && t < 1.65 && (B.cd = (B.cd || 0) - dt) <= 0) { B.cd = .09; B.side = 1 - (B.side || 0); const sx = B.st[B.side * 2], sy = B.st[B.side * 2 + 1], ang = Math.atan2(ty - sy, o.x - sx);
      B.kick = B.kick || [0, 0]; B.kick[B.side] = .25; snd(180, .1, 'sawtooth', .07);
      this.fxAdd({ kind: 'rocket', k: p.k, m: 'line', x0: sx + Math.cos(ang) * .9, y0: sy + Math.sin(ang) * .9, ox: (Math.random() - .5) * .3, oy: .6 + Math.random() * .8, T: .26, cnt: 1 }); }
    this.placeBazooka(p, dt);
  }
  stepClone(p, o, dt) {
    const K = p.kl, a = p.act, on = a?.clone, t = p.t, f = K.f;
    if (on) { const sd = Math.sign(o.x - p.x) || p.face; if (t < .1) { K.side = sd; K.n = 0; K.nx = 0; } const side = K.side || sd;
      K.x = Math.max(-5.6, Math.min(5.6, o.x + side * 1.4)); K.op = t < .25 ? t / .25 : t > 1.05 ? Math.max(0, 1 - (t - 1.05) * 6) : 1;
      if (t > .1 && t < .2 && !K.puff) { K.puff = 1; for (let i = 0; i < 6; i++) this.ar.spark(K.x + (Math.random() - .5), Math.random() * 1.8, '#ff9a3a', i % 2 === 0); }
      if (t > .3 && t < .92 && (K.nx -= dt) <= 0) { K.nx = .07; K.n++; const gx = K.x - side * .55, gy = 1.6; K.kick = .25; this.fxAdd({ kind: 'rocket', k: p.k, m: 'line', x0: gx, y0: gy, ox: (Math.random() - .5) * .4, oy: .5 + Math.random() * .9, T: .18 + Math.random() * .08, cnt: 1 }); this.ar.spark(gx, gy, '#ffb04a'); snd(140 + (K.n % 4) * 30, .08, 'sawtooth', .06); }
      f.pose(t < .3 ? 'idle' : 'palm', 20); }
    else { K.op = Math.max(0, K.op - dt * 4); K.puff = 0; }
    f.root.visible = K.op > .02; if (K.gun) K.gun.visible = f.root.visible; if (!f.root.visible) return;
    const side = K.side || p.face; f.root.position.set(K.x ?? o.x, 0, -.1); f.root.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; f.root.traverse(m => { if (m.isMesh) m.material.opacity = K.op; }); f.update(dt);
    if (K.gun) { K.kick = Math.max(0, (K.kick || 0) - dt * 2); const ang = side > 0 ? Math.PI : 0; K.gun.position.set((K.x ?? o.x) - side * (.35 - K.kick * .3), 1.6, .15); K.gun.rotation.set(0, 0, ang); K.gun.scale.setScalar(2.4); K.gun.traverse(m => { if (m.isMesh) { m.material.transparent = true; m.material.opacity = K.op; } }); }
  }
  placeBazooka(p, dt = 0) {
    const B = p.bzk; if (!B) return; const s = B.st; B.kick = B.kick || [0, 0];
    B.g.forEach((g, i) => { g.visible = !!s && s[4] > .02; if (!g.visible) return; B.kick[i] = Math.max(0, B.kick[i] - dt * 2);
      const x = s[i * 2], y = s[i * 2 + 1], ang = Math.atan2(s[6] - y, s[5] - x); g.position.set(x - Math.cos(ang) * B.kick[i], y - Math.sin(ang) * B.kick[i], -.2); g.rotation.set(0, 0, ang);
      g.scale.setScalar(2.6 * (.4 + .6 * s[4])); });
  }
  // ---------- Garuda Sakti (Yush): muncul di belakang, mengepak, menukik ke lawan di mana pun ----------
  stepGaruda(p, o, dt) {
    const G = p.gar, t = p.t, on = p.act?.super;
    if (!on) { G.st = G.st && G.st[2] > .02 ? [G.st[0], G.st[1] + dt * 2.5, Math.max(0, G.st[2] - dt * 4), G.st[3], G.st[4], 6, 0, 0, 0] : 0; this.placeGaruda(p, dt); return; }
    if (t < .08) G.n = 0;
    if (t > .05 && t < .6) { const sd = Math.sign(o.x - p.x) || p.face; p.x = Math.max(-5, Math.min(5, p.x - sd * 4.2 * dt)); p.face = sd; }
    // terbang di atas Yush, ikut ke mana pun Yush berada
    const k = Math.min(1, Math.max(0, (t - .05) / .45)), e = 1 - Math.pow(1 - k, 3), x = p.x - p.face * .15, y = .45 + e * .6 + Math.sin(t * 5) * .06;
    const op = t > 1.95 ? Math.max(0, 1 - (t - 1.95) * 5) : Math.min(1, k * 2), sc = (.3 + .2 * e), shoot = t > .5 && t < 1.72 ? 1 : 0;
    G.st = [x, y, op, sc, -.6, shoot ? 9 : 6, shoot, +o.x.toFixed(2), +(o.y + 1.1).toFixed(2)]; this.placeGaruda(p, dt);
  }
  placeGaruda(p, dt) {
    const G = p.gar, g = G.g, s = G.st, u = g.userData; G.f = G.f || [];
    // bulu-bulu sayap yang melesat mengejar lawan
    for (let i = G.f.length - 1; i >= 0; i--) { const f = G.f[i]; f.life -= dt; const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1;
      if (s && s[6]) { f.tx = s[7] + (f.ox || 0); f.ty = s[8] + (f.oy || 0); }
      f.vx += (dx / d * 13 - f.vx) * Math.min(1, dt * 7); f.vy += (dy / d * 13 - f.vy) * Math.min(1, dt * 7); f.x += f.vx * dt; f.y += f.vy * dt;
      f.sp.position.set(f.x, f.y, .35); f.sp.material.rotation = Math.atan2(f.vy, f.vx) - Math.PI / 2;
      if (d < .3 || f.life <= 0) { this.ar.S.remove(f.sp); f.sp.material.dispose(); G.f.splice(i, 1);
        if (d < .3) { this.ar.spark(f.x, f.y, '#ffb020', G.n % 4 === 3); if (this.cfg.net?.role !== 'guest') { G.n = (G.n || 0) + 1; this.ui.combo(p.k, G.n); this.shake = .1; snd(420 + (G.n % 5) * 70, .05, 'triangle', .07); } } } }
    g.visible = !!s && s[2] > .02; if (!g.visible) return;
    G.tt = (G.tt || 0) + dt * (s[5] || 6); const fl = Math.sin(G.tt);
    g.position.set(s[0], s[1] + u.H * s[3] / 2, s[4] ?? -.6); g.scale.setScalar(s[3]); u.parts[0].rotation.y = -.15 + fl * .55; u.parts[2].rotation.y = .15 - fl * .55; u.parts[1].position.y = Math.abs(fl) * .04;
    u.mats.forEach((m, i) => m.opacity = s[2] * (i === 3 ? .3 + fl * .08 : 1));
    const L = this.ar.ultiLight; L.color.set('#ffa21a'); L.position.set(s[0], s[1] + 1.2, .9); L.intensity = Math.max(L.intensity, 5 * s[2]);
    if (s[6] && (G.cd = (G.cd || 0) - dt) <= 0) { G.cd = .028; const side = G.side = -(G.side || 1), W = u.H * .79 * s[3];
      const fx = s[0] + side * W * (.25 + Math.random() * .2), fy = s[1] + u.H * s[3] * (.55 + Math.random() * .2);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ar.featherTex(), transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(.16, .5, 1); sp.renderOrder = 7; this.ar.S.add(sp);
      G.f.push({ sp, x: fx, y: fy, vx: side * 4, vy: 3 + Math.random() * 2, tx: s[7], ty: s[8], ox: (Math.random() - .5) * .5, oy: (Math.random() - .5) * .9, life: 1.4 }); }
  }
  // ---------- naga roh Xinn ----------
  stepDragon(p, o, dt) {
    const D = p.drg, t = p.t, key = p.act ? p.actKey : null; D.tt = (D.tt || 0) + dt;
    const st = [null, null], f = p.face, ex = o.x - f * .75;
    if (key === 'DR') { D.side = f;
      if (t > .1 && t < .98) { const k = Math.min(1, (t - .1) / .4), e = 1 - Math.pow(1 - k, 2);
        const x = t < .78 ? p.x + f * .5 + (ex - p.x - f * .5) * e : ex + f * (t - .78) * 3, y = t < .78 ? 1.2 + e * .35 : 1.55 + (t - .78) * 4;
        st[0] = [x, y, Math.min(.75, (t - .1) * 4) * (t > .8 ? Math.max(0, 1 - (t - .8) * 6) : 1), t > .42 && t < .78 ? 1 : 0]; } }
    else if (p.act?.super) { // dua naga menyambar lawan bergantian dari segala arah
      const sd = Math.sign(o.x - p.x) || f; D.side = sd; const cx = o.x, cy = o.y + 1.1, PER = .5;
      for (let i = 0; i < 2; i++) { const u = t - .25 - i * .25; if (u < 0 || t > 2.05) continue; const n = Math.floor(u / PER), q = (u % PER) / PER, id = n * 2 + i;
        const a = id * 2.4 + (sd > 0 ? 3.3 : 0), R = 3.4; let sx = cx + Math.cos(a) * R, sy = cy + Math.sin(a) * R * .75; sy = Math.max(.35, Math.min(4.2, sy)); const ex = 2 * cx - sx, ey = Math.max(.35, Math.min(4.2, 2 * cy - sy));
        const e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, x = sx + (ex - sx) * e, y = sy + (ey - sy) * e;
        const op = Math.min(1, q / .15, (1 - q) / .15) * (t > 1.9 ? Math.max(0, 1 - (t - 1.9) * 7) : 1);
        st[i] = [x, y, op, q > .3 && q < .7 ? 1 : 0, 0, 0, 2, id];
        if (q >= .5 && D.hitId !== id && D.hitId2 !== id) { D.hitId2 = D.hitId; D.hitId = id; this.ar.spark(cx, cy, '#ff7a1a', true); this.emit({ ev: 'spark', x: cx, y: cy, c: '#ff7a1a', big: true }); this.shake = Math.max(this.shake || 0, .18); snd(180 + (id % 4) * 50, .12, 'sawtooth', .08); if (this.cfg.net?.role !== 'guest') { p.rhits = (p.rhits || 0) + 1; this.ui.combo(p.k, p.rhits); } } } }
    D.st = st; this.placeDragon(p, dt);
  }
  placeDragon(p, dt) {
    const D = p.drg; D.tt = (D.tt || 0) + (this.cfg.net?.role === 'guest' ? dt : 0);
    for (let i = 0; i < 2; i++) { const s = D.st[i], d = D.d[i];
      if (s) { D.op[i] = s[2]; if (s[6] === 2) this.ar.trailDragon(d, s[0], s[1], D.tt + i, s[7]); else if (s[6]) this.ar.coilDragon(d, s[0], s[1], s[4], s[5], D.side || p.face, D.tt + i); else this.ar.moveDragon(d, s[0], s[1], D.side || p.face, D.tt * (i ? 1.1 : 1) + i); D.last = D.last || [];  D.last[i] = s;
        if (s[3] && ((D.fx = (D.fx || 0) - dt) <= 0 || i)) { D.fx = .03; const h = d.userData.head.position; const fd = s[6] === 2 ? (d.userData.dir || 1) : s[6] ? (Math.sign(s[0] - h.x) || 1) : (D.side || p.face); this.ar.fire(h.x + fd * .25, h.y - .05, fd); if (!i) { this.ar.hitLight.color.set('#ff7a1a'); this.ar.hitLight.position.set(h.x + fd, h.y, .8); this.ar.hitLight.intensity = Math.max(this.ar.hitLight.intensity, 4); } } }
      else D.op[i] = Math.max(0, D.op[i] - dt * 4);
      this.ar.fadeDragon(d, D.op[i]); }
  }
  placeShadow(p, dt) {
    const sh = p.shadow, f = sh.f; f.root.visible = sh.op > .02; if (!f.root.visible) return;
    const sd = sh.side || p.face; f.root.position.set(sh.x ?? p.x, sh.y || 0, -.05); f.root.rotation.y = sd > 0 ? Math.PI / 2 - .45 : -Math.PI / 2 + .45;
    f.root.traverse(m => { if (m.isMesh) m.material.opacity = sh.op; }); f.update(dt);
  }
  // kompilasi shader di awal supaya tidak patah-patah saat jurus/super pertama kali keluar
  warm() { const sh = this.P.filter(p => p.shadow); sh.forEach(p => p.shadow.f.root.visible = true); this.P.forEach(p => { p.drg?.d.forEach(d => d.visible = true); if (p.gar) p.gar.g.visible = true; }); const b = this.ar.ball('#ffffff'); this.ar.spark(0, -5, '#fff', true); this.ar.fist(0, -5, 1); const wf = ['arrow', 'rocket', 'rock', 'sakura', 'cannon', 'bot', 'tornado', 'fire', 'godam', 'spirit', 'firefist'].map(k => { const m = this.ar.fxMesh(k); m.position.set(0, 1, 0); this.ar.S.add(m); return m; }); this.P.forEach(p => { if (p.kl) { p.kl.f.root.visible = true; if (p.kl.gun) p.kl.gun.visible = true; } }); try { this.ar.R.compile(this.ar.S, this.ar.cam); const done = new Set(); this.ar.S.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'normalMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap']) { const t = m[k]; if (t && !done.has(t)) { done.add(t); this.ar.R.initTexture(t); } } }); } catch (e) { } this.ar.S.remove(b); wf.forEach(m => this.ar.S.remove(m)); this.P.forEach(p => { if (p.kl) { p.kl.f.root.visible = false; if (p.kl.gun) p.kl.gun.visible = false; } }); this.ar.hitLight.intensity = 0; sh.forEach(p => p.shadow.f.root.visible = false); this.P.forEach(p => { if (p.gar) p.gar.g.visible = false; }); this.P.forEach(p => p.drg?.d.forEach(d => d.visible = false)); }
  // ---------- efek jurus & super lempar/hujan (panah, meriam, batu, roket, api) ----------
  fxShot(kind, p, o, T) { this.fxAdd({ kind, k: p.k, m: 'line', x0: p.x + p.face * .5, y0: p.y + 1.35, ox: 0, oy: 1.2, T: Math.max(.12, T), cnt: 0 }); }
  fxRain(kind, p, o) { const rx = (Math.random() - .5) * 1.6; this.fxAdd({ kind, k: p.k, m: 'line', x0: o.x + rx - p.face * 1.2, y0: 6.5 + Math.random(), ox: rx * .25, oy: .5 + Math.random() * 1.1, T: .32 + Math.random() * .1, cnt: 1 }); }
  fxQuake(p, o) { this.shake = .35; for (let i = 0; i < 7; i++) this.fxAdd({ kind: 'rock', k: p.k, m: 'ball', x0: o.x + (Math.random() - .5) * 1.2, y0: .1, vx: (Math.random() - .5) * 3, vy: 4 + Math.random() * 3, T: 1.1, cnt: 0, s: .5 + Math.random() * .4 }); }
  fxAdd(e) { if (this.cfg.net?.role === 'host') this.emit(Object.assign({ ev: 'fx' }, e)); const m = this.ar.fxMesh(e.kind); if (e.s) m.scale.multiplyScalar(e.s); this.ar.S.add(m); this.fx = this.fx || []; this.fx.push(Object.assign({}, e, { o: m, t: 0, x: e.x0, y: e.y0, sp: Math.random() * 6 })); }
  stepFx(dt) {
    const L = this.fx || []; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const d = this.P[1 - f.k]; let done = false, vx, vy;
      if (f.m === 'line') { const tx = (d ? d.x : f.x0) + f.ox, ty = (d ? d.y : 0) + f.oy, k = Math.min(1, f.t / f.T), nx = f.x0 + (tx - f.x0) * k, ny = f.y0 + (ty - f.y0) * k + (f.arc ? Math.sin(k * Math.PI) * f.arc : 0); vx = nx - f.x; vy = ny - f.y; f.x = nx; f.y = ny; done = k >= 1; }
      else { f.vy -= 14 * dt; f.x += f.vx * dt; f.y += f.vy * dt; vx = f.vx; vy = f.vy; done = f.y < 0 && f.vy < 0 || f.t > f.T; }
      f.o.position.set(f.x, f.y, .25); if (f.kind === 'firefist') { f.o.userData.gs.material.rotation = vx >= 0 ? 0 : Math.PI; if (Math.random() < .6) this.ar.spark(f.x - Math.sign(vx || 1) * .3, f.y + (Math.random() - .5) * .3, Math.random() < .5 ? '#ff6a00' : '#ffd23a'); } else if (f.kind === 'godam') { f.o.userData.gs.material.rotation = vx >= 0 ? 0 : Math.PI; f.o.scale.setScalar(1 + Math.sin(f.t * 30) * .05); } else if (f.kind === 'tornado') { f.o.userData.tw.forEach((m, j) => m.rotation.y += dt * (j ? -14 : 18)); f.o.rotation.z = Math.sin(f.t * 9) * .08; if (Math.random() < .15) this.ar.spark(f.x + (Math.random() - .5) * .8, Math.random() * 1.6, '#e8fbff'); } else if (f.kind === 'bot') { f.o.rotation.z = Math.sin(f.t * 30) * .3; f.o.rotation.y = vx > 0 ? .4 : Math.PI - .4; } else if (f.kind === 'rock') { f.o.rotation.x += dt * 7; f.o.rotation.y += dt * 5; } else if (vx || vy) f.o.rotation.z = Math.atan2(vy, vx) - Math.PI / 2;
      if (f.o.userData.petal) f.o.userData.petal.rotation.x += dt * 9;
      if (f.o.userData.fl) f.o.userData.fl.scale.setScalar(f.o.userData.fs * (1 + Math.sin(f.t * 40) * .2));
      if (done || f.t > 3) { this.ar.S.remove(f.o); L.splice(i, 1);
        if (f.m === 'line') { const c = FXC[f.kind]; this.ar.spark(f.x, f.y, c, f.kind === 'cannon' || f.kind === 'rocket'); if (f.kind === 'rocket' || f.kind === 'cannon') this.shake = Math.max(this.shake || 0, .15);
          if (f.cnt && this.cfg.net?.role !== 'guest') { const p = this.P[f.k]; p.rhits = (p.rhits || 0) + 1; this.ui.combo(p.k, p.rhits); snd(260 + (p.rhits % 5) * 60, .05, f.kind === 'rocket' ? 'sawtooth' : 'triangle', .07); } } } }
  }
  // ---------- bola energi ----------
  shoot(p) {
    const col = this.cfg.aura?.[p.k] || (p.k ? '#ff9f43' : '#4df3ff');
    const f = { k: p.k, x: p.x + p.face * .7, y: 1.3, v: p.face * 6.2, m: this.ar.ball(col), col, t: 0 };
    this.fbs = this.fbs || []; this.fbs.push(f); p.fb = f; snd(420, .2, 'sawtooth', .07);
  }
  killBall(f, boom) { this.ar.S.remove(f.m); this.fbs.splice(this.fbs.indexOf(f), 1); const o = this.P[f.k]; if (o && o.fb === f) o.fb = null; if (boom) { this.ar.spark(f.x, f.y, f.col, true); this.emit({ ev: 'spark', x: f.x, y: f.y, c: f.col, big: true }); } }
  stepBalls(dt) {
    const L = this.fbs || []; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; if (!L.includes(f)) continue;
      f.t += dt; f.x += f.v * dt; f.m.position.set(f.x, f.y, 0); f.m.rotation.z += dt * 9; f.m.userData.glow.scale.setScalar(1 + Math.sin(f.t * 30) * .15);
      const e = L.find(g => g !== f && g.k !== f.k && Math.abs(g.x - f.x) < .4); if (e) { this.killBall(e, true); this.killBall(f, true); continue; }
      const d = this.P[1 - f.k], a = this.P[f.k];
      if (d && Math.abs(d.x - f.x) < .45 && d.y < 1.7 && !d.ko && d.down <= 0) { if (this.hurt(a, d, A.FB, true) !== false) { this.killBall(f, true); continue; } }
      if (Math.abs(f.x) > 8 || this.state !== 'fight') this.killBall(f, false);
    }
  }
  clearBalls() { for (const f of [...(this.fbs || [])]) this.killBall(f, false); }
  place(p, dt, now) {
    if (p.f.blob) { p.f.blob.position.x = p.x; const sc = Math.max(.4, 1 - p.y * .35); p.f.blob.scale.set(sc, sc, 1); }
    p.f.root.position.set(p.x, Math.max(0, p.y), 0); p.f.root.rotation.y = (p.face > 0 ? Math.PI / 2 - .45 : -Math.PI / 2 + .45) + (p.spin || 0) * p.face;
    const lying = p.ko || (p.down > .35), cLie = p.f.clipLies();
    if (cLie) { p.f.grounded = false; p.f.body.rotation.x *= Math.max(0, 1 - dt * 10); }
    else if (lying) { p.f.grounded = false; p.f.body.rotation.x += (-Math.PI / 2 * .92 - p.f.body.rotation.x) * Math.min(1, dt * 7); p.f.body.position.y += (.12 - p.f.body.position.y) * Math.min(1, dt * 7); }
    else { p.f.body.rotation.x *= Math.max(0, 1 - dt * 10); p.f.body.position.y *= Math.max(0, 1 - dt * 10); if (p.y <= 0) p.f.grounded = true; else p.f.grounded = false; }
    p.f.update(dt);
    if (p.flip && !lying) { if (p.y <= 0 || p.act) p.flip = null; else { p.flip.t += dt; const th = Math.min(1, p.flip.t / .6) * Math.PI * 2 * p.flip.d, b = p.f.body; b.rotation.x = th; b.position.y = .9 - .9 * Math.cos(th); b.position.z = -.9 * Math.sin(th); if (Math.random() < .5) this.ar.puff(p.x, p.y + .9, AURA[CHARS[p.ci].id] || '#fff', .3, .3, 0); } }
    else if (p.f.body.position.z) p.f.body.position.z *= Math.max(0, 1 - dt * 12);
    if (p.air && p.y <= 0 && HEAVY.has(CHARS[p.ci].id)) { this.shake = Math.max(this.shake || 0, .3); for (let i = 0; i < 6; i++) this.ar.puff(p.x + (i - 2.5) * .25, .1, '#c9b79a', .45, .5, .5); snd(60, .3, 'sine', .14); }
    p.air = p.y > .05;
    // aura saat super penuh / jurus
    if ((p.ul >= 100 || p.act?.sp) && !p.ko && !p.out && Math.random() < dt * 9) this.ar.puff(p.x + (Math.random() - .5) * .8, .2 + Math.random() * 1.6, AURA[CHARS[p.ci].id] || '#fff', .15 + Math.random() * .1, .5, 1.1);
    // jejak cahaya tangan/kaki saat memukul
    const a0 = p.act; if (a0 && !a0.sp && !a0.super && p.t > a0.hit - .14 && p.t < a0.hit + .08 && p.f.limb) { const kick = /K$/.test(p.actKey || ''), L = p.f.limb, c1 = L[kick ? 'RightFoot' : 'RightHand'], c2 = L[kick ? 'LeftFoot' : 'LeftHand']; if (c1 && c2) { const v1 = c1.getWorldPosition(this._v1 || (this._v1 = new THREE.Vector3())), v2 = c2.getWorldPosition(this._v2 || (this._v2 = new THREE.Vector3())), v = (v1.x - p.x) * p.face > (v2.x - p.x) * p.face ? v1 : v2; if (this.G3) this.G3.worldToLocal(v); this.ar.puff(v.x, v.y, a0.dmg > 9 ? '#ffd23a' : '#ffffff', a0.dmg > 9 ? .34 : .24, .2, 0, v.z + .05); } }
    if (cLie) p.f.liftAboveFloor(true); else if (lying || p.down > 0) p.f.liftAboveFloor();
  }
  camera(dt) { if (this.G3) return this.camera3(dt);
    const P = this.P, cam = this.ar.cam, c = cam.aspect, port = c < 1;
    if (this.cine) { const ci = this.cine, p = P[ci.who < 0 ? 0 : ci.who], ph = ci.who ? (ci.t - .9) / .9 : ci.t / .9, d = (port ? 3.2 : 2.3) - Math.min(1, ph) * .7;
      cam.position.set(p.x + p.face * d * .8, 1.5 + (1 - ph) * .35, d * .75 + .3); cam.lookAt(p.x, 1.35, 0); return; }
    if (this.sCine) { const p = this.sCine.p, k = Math.min(1, this.sCine.t / .35), d = port ? 2.4 : 1.7; cam.position.set(p.x + p.face * d * (1.1 - k * .35), 1.62 + (1 - k) * .3, d * (1 - k * .25) + .25); cam.lookAt(p.x, 1.48, 0); return; }
    const mid = (P[0].x + P[1].x) / 2, span = Math.abs(P[0].x - P[1].x);
    const sup = P.some(p => p.act?.super), cmb = P.some(p => (p.combo || 0) >= 4); this.zoom = (this.zoom || 1) + ((sup ? .78 : cmb ? .86 : 1) - (this.zoom || 1)) * Math.min(1, dt * 4);
    const dist = ((port ? 7.4 : 4.7) + span * (port ? 1.1 : .55)) * this.zoom;
    cam.position.set(mid + (this.shake > 0 ? (Math.random() - .5) * this.shake * .3 : 0), 1.55 + (port ? .6 : 0), dist); cam.lookAt(mid, 1.05 + (port ? .1 : 0), 0);
    if (this.koCam) { const c = this.koCam; c.t += dt; if (c.t > 2.4) this.koCam = null; else { const a = Math.min(1, c.t / 1.2) * .55; cam.position.x = c.x + Math.sin(a) * dist * .9; cam.position.z = Math.cos(a) * dist * .85; cam.lookAt(c.x, 1, 0); } }
    this.shake = Math.max(0, this.shake - dt);
  }
  // ---------- online: tamu menerima keadaan dari tuan rumah ----------
  netMsg(m) {
    if (this.cfg.net?.role === 'host') { if (m.ev === 'in') { this.remote.x = m.x; this.remote.y = m.y; this.remote.block = !!m.k; if (m.b) this.remote.press.push(...m.b); } return; }
    if (m.ev === 'st') this.snap = m;
    else if (m.ev === 'say') this.ui.say(m.t);
    else if (m.ev === 'vox') voice(m.c, m.k, m.u);
    else if (m.ev === 'spark') this.ar.spark(m.x, m.y, m.c, m.big);
    else if (m.ev === 'fist') this.ar.fist(m.x, m.y, m.d);
    else if (m.ev === 'fx') this.fxAdd(m);
    else if (m.ev === 'combo') this.ui.combo(m.k, m.n);
    else if (m.ev === 'ctr') this.ui.banner(m.k, m.t);
    else if (m.ev === 'sfx') { const p = this.P[m.k]; if (p) { this.ui.superFx?.(m.k, CHARS[p.ci], AURA[CHARS[p.ci].id]); this.sCine = { p, t: 0 }; } }
    else if (m.ev === 'wins') this.ui.wins(m.a, m.b);
    else if (m.ev === 'end') this.cfg.onEnd?.(m.res);
  }
  stepGuest(dt, now) { if (this.sCine) { this.sCine.t += dt; if (this.sCine.t > .95) this.sCine = null; }
    const s = this.snap; const P = this.P;
    if (s) for (let k = 0; k < 2; k++) { const p = P[k], q = s.p[k]; p.x += (q[0] - p.x) * Math.min(1, dt * 15); p.y = q[1]; p.face = q[2]; if (p.f.targetName !== q[3]) p.f.pose(q[3], 18); p.f.layer(q[3] === 'idle' ? (CHARS[p.ci].style === 'box' ? 1.3 : .7) : 0, 0, 0); p.hp = q[4]; p.ul = q[5]; p.ko = !!q[6]; p.down = q[7] ? 1 : 0; p.jm = q[8] || 0; p.spin = q[9] || 0; if (q[10]) p.f.syncClip(q[10], q[11]); else if (p.f.cl) p.f.cl = null; this.place(p, dt, now); }
    if (s) for (let k = 0; k < 2; k++) { const p = P[k], q = s.sh?.[k]; if (!p.shadow) continue; if (q) { p.shadow.x = q[0]; p.shadow.op = q[2]; p.shadow.y = q[3] || 0; p.shadow.side = q[4]; if (p.shadow.f.targetName !== q[1]) p.shadow.f.pose(q[1], 30); } else p.shadow.op = 0; this.placeShadow(p, dt); }
    if (s) for (let k = 0; k < 2; k++) { const p = P[k]; p.ropeSt = s.rp?.[k] || 0; this.placeRope(p); if (CHARS[p.ci].arwah) { p.zr = p.zr || { c: [this.ar.chainMesh(), this.ar.chainMesh()], r: this.ar.runeMesh(), st: 0, op: 0 }; p.zr.st = s.zr?.[k] || 0; this.placeZora(p); } if (CHARS[p.ci].freeze) { p.frz = p.frz || { g: this.ar.iceMesh(), st: 0 }; p.frz.st = s.fz?.[k] || 0; this.placeFreeze(p); } if (CHARS[p.ci].bigrock) { p.brk = p.brk || { g: this.ar.bigRock(), st: 0 }; p.brk.st = s.br?.[k] || 0; this.placeBigRock(p, dt); } if (CHARS[p.ci].tower) { p.tw = p.tw || { g: this.ar.towerMesh(), st: 0 }; p.tw.st = s.tw?.[k] || 0; this.placeTower(p); } }
    if (s) for (let k = 0; k < 2; k++) { const p = P[k]; if (!p.f.bzT) continue; if (!p.bzk) this.stepBazooka(p, P[1 - k], 0); p.bzk.st = s.bz?.[k] || 0; this.placeBazooka(p, dt); }
    if (s) for (let k = 0; k < 2; k++) { const p = P[k]; if (!p.gar) continue; p.gar.st = s.gr?.[k] || 0; this.placeGaruda(p, dt); }
    if (s) for (let k = 0; k < 2; k++) { const p = P[k]; if (!p.drg) continue; const q = s.dg?.[k]; p.drg.st = q ? q.map(v => v || null) : [null, null]; this.placeDragon(p, dt); }
    if (s) { this.gb = this.gb || []; const B = s.b || []; while (this.gb.length > B.length) this.ar.S.remove(this.gb.pop()); while (this.gb.length < B.length) this.gb.push(this.ar.ball(B[this.gb.length][2] ? '#ff9f43' : '#4df3ff')); B.forEach((q, i) => { this.gb[i].position.set(q[0], q[1], 0); this.gb[i].rotation.z += dt * 9; }); }
    if (now - (this._snd || 0) > 50) { this._snd = now; const b = this.input.press.splice(0); this.cfg.net.send({ ev: 'in', x: this.input.x, y: this.input.y, k: this.input.block ? 1 : 0, b: b.length ? b : undefined }); }
    this.stepFx(dt); this.stepCine(dt); this.camera(dt); this.ui.hud(P, s ? s.t : 60, s ? s.r : 1);
  }
}

// ---------- etalase karakter 3D bergerak di layar pilih petarung ----------
export class Showcase {
  constructor() { this.R = null; this.F = []; this.cv = []; this.on = false; this.sel = -1; }
  async init() {
    if (this.R) return; const R = this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(300, 360); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.setClearColor(0, 0);
    const S = this.S = new THREE.Scene(); S.add(new THREE.HemisphereLight('#fff', '#556', 1.5)); const d = new THREE.DirectionalLight('#fff', 2.6); d.position.set(2, 3, 4); S.add(d); const d2 = new THREE.DirectionalLight('#9cf', 1.2); d2.position.set(-3, 2, -2); S.add(d2);
    this.cam = new THREE.PerspectiveCamera(28, 300 / 360, .1, 50); this.cam.position.set(0, 1.05, 5.2); this.cam.lookAt(0, 1.0, 0);
    await loadAnims('anims.json');
    await Promise.all(CHARS.map(async (c, i) => { try { const g = await loadFresh(i); if (c.bz) g.scene.traverse(o => { if (o.isSkinnedMesh) o.geometry.setDrawRange(0, c.bz.n * 3); }); const f = new Fighter(g, { fix: !c.noFix, height: c.ht || 1.8 }); f.style = c.style; f.root.rotation.y = .3; f.root.visible = false; if (c.id === 'basalt' || c.id === 'krant') f.root.scale.multiplyScalar(.8); S.add(f.root); f.pose('idle'); this.F[i] = f; } catch (e) { } }));
  }
  attach(pairs, sel) { this.cv = pairs; if (sel !== this.sel) { this.sel = sel; this.F.forEach((g, i) => { if (g && i !== sel) g.pose('idle'); }); const f = this.F[sel]; if (f && f.hasClip('win')) f.setClip('win', 1); } if (!this.on) { this.on = true; this.last = performance.now(); setTimeout(() => this.loop(), 60); } this.init().then(() => { const f = this.F[this.sel]; if (f && !f._shown && f.hasClip('win')) { f._shown = 1; f.setClip('win', 1); } }); }
  loop() {
    if (!this.cv.length || !this.cv.some(([c]) => c.isConnected && c.offsetParent)) { this.on = false; return; }
    requestAnimationFrame(() => this.loop()); const now = performance.now(); if (now - this.last < 33) return; const dt = Math.min(.1, (now - this.last) / 1000); this.last = now; if (!this.R) return;
    const used = new Set(this.cv.map(p => p[1])); this.F.forEach((f, i) => { if (!f || !used.has(i)) return; if (i === this.sel && f.cl && f.cl.k === 'win' && f.cl.t >= 2.85) f.setClip('win', 1); f.update(dt); });
    for (const [cv, i, ry] of this.cv) { const f = this.F[i]; if (!f || !cv.offsetParent) continue; f.root.rotation.y = ry; f.root.visible = true; this.R.render(this.S, this.cam); f.root.visible = false; const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(this.R.domElement, 0, 0, cv.width, cv.height); }
  }
}
