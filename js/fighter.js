// Gerakan bertarung untuk karakter bertulang Mixamo (Tripo, Mixamo, dll).
// Setiap pose memberi rotasi tiap tulang dalam derajat [x,y,z], diukur dari posisi
// awal tulang itu di ruang model (model menghadap +Z, sisi kiri karakter = +X).
// Contoh: lengan atas x:-90 = lengan lurus ke depan; paha x:-90 = kaki menendang ke depan.
import * as THREE from 'three';

const D = Math.PI / 180;
export const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
  'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'];
// ---------- animasi motion-capture (Mixamo) ----------
const ORDER = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
const CHILD = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase' };
let ANIM = null;
export async function loadAnims(url) {
  const d = await (await fetch(url)).json();
  const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
  for (const k in d.clips) { const c = d.clips[k]; c.Q = dec(c.q); c.H = dec(c.h); delete c.q; delete c.h; }
  d.bi = {}; d.bones.forEach((n, i) => d.bi[n] = i); ANIM = d; return d;
}
// klip keadaan (berulang / ditahan di akhir)
const CS = {
  idle: { c: 'Bouncing_Fight_Idle', loop: 1 },
  walk: { c: 'Standing_Walk_Forward', loop: 1, speed: 1.2 },
  block: { c: 'Blocking', loop: 1, from: .25, to: 1.0, speed: .6 },
  down: { c: 'Knocked_Out', from: 1.4, to: 2.6, speed: 2.2, lies: 1 },
  getup: { c: 'Getting_Up', from: 4.3, to: 6.0, speed: 2.9, lies: 1 },
  ko: { c: 'Dying', from: .6, to: 2.7, speed: 1.3, lies: 1 },
  jump: { c: 'Jumping', from: 1.25, to: 2.3, speed: 1.4, noHip: 1 },
  crouch: { c: 'Crouching_Idle', loop: 1, speed: .8 },
  hit: { c: 'Head_Hit', from: .05, to: .95, speed: 1.7, re: 1 },
  hitMid: { c: 'Stomach_Hit', from: .05, to: .9, speed: 1.6, re: 1 },
  hitLow: { c: 'Big_Stomach_Hit', from: .1, to: 1.05, speed: 1.7, re: 1 },
  win: { c: 'Victory', from: .3, to: 2.9 },
};
// klip serangan: [klip, detik saat kena, ancang-ancang, sisa setelah kena]
const AIR = { jP: ['Jump_Attack', 1.89, .5, .35, 1], cHK: ['Leg_Sweep_1', 1.4, .5, .6], GP: ['Jump_Attack', 1.89, 1.0, .5, 1], PA: ['Cross_Punch', 1.1, .45, .4], CN: ['Cross_Punch', 1.1, .5, .5] };
const ATK = {
  box: { LP: ['Uppercut_Jab', .8, .3, .35], MP: ['Cross_Punch', 1.1, .4, .5], HP: ['Hook_Punch', 1.15, .45, .5], LK: ['Kicking', .9, .4, .45], MK: ['Side_Kick', .8, .45, .5], HK: ['Roundhouse_Kick_1', 1.1, .5, .55], DP: ['Cross_Punch', 1.1, .4, .5] },
  silat: { SW: ['Leg_Sweep_1', 1.4, .6, .6], LP: ['Uppercut_Jab', .8, .3, .35], MP: ['Hook_Punch', 1.15, .4, .5], HP: ['Uppercut_Jab', 2.55, .45, .6], LK: ['Kicking', .9, .4, .45], MK: ['Roundhouse_Kick_1', 1.1, .45, .5], HK: ['Side_Kick', .8, .5, .55] },
  kf: { LP: ['Uppercut_Jab', .8, .3, .35], MP: ['Cross_Punch', 1.1, .4, .5], HP: ['Uppercut_Jab', 2.55, .45, .6], LK: ['Kicking', .9, .4, .45], MK: ['Side_Kick', .8, .45, .5], HK: ['Roundhouse_Kick', .95, .5, .6], WK: { c: 'Hurricane_Kick', full: 1, noHip: 1 } },
};ATK.archer = { ...ATK.box, PA: ['Standing_Draw_Arrow', 1.0, .85, .15, 1] };
ATK.josh = { ...ATK.box, MK: ['Mma_Kick', .6, .4, .5] }; // Side_Kick membuat tangan Josh tampak bengkok
ATK.kyra = { ...ATK.kf, HK: ['Mma_Kick', .6, .45, .6], MK: ['Mma_Kick', .6, .4, .5] };
ATK.brute = { ...ATK.box, HP: ['Mutant_Punch', .5, .4, .5], MP: ['Mutant_Swiping', 1.3, .5, .55], DP: ['Mutant_Punch', .5, .4, .5] };


// ---------- pose ----------
const guardArms = { LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-20, 0, -22], RightForeArm: [-140, 0, 8] };
const stanceLegs = { LeftUpLeg: [-22, 0, 6], LeftLeg: [18, 0, 0], LeftFoot: [0, 0, 0], RightUpLeg: [14, 0, -6], RightLeg: [22, 0, 0], RightFoot: [-10, 0, 0] };
export const POSES = {
  idle: { Spine: [6, 10, 0], Head: [-4, -10, 0], ...guardArms, ...stanceLegs, _y: -0.03 },
  walkA: { Spine: [6, 10, 0], ...guardArms, LeftUpLeg: [-30, 0, 4], LeftLeg: [10, 0, 0], RightUpLeg: [22, 0, -4], RightLeg: [35, 0, 0], _y: -0.02 },
  walkB: { Spine: [6, 10, 0], ...guardArms, LeftUpLeg: [18, 0, 4], LeftLeg: [35, 0, 0], RightUpLeg: [-28, 0, -4], RightLeg: [10, 0, 0], _y: -0.02 },
  jab: { Spine: [6, -18, 0], Head: [-4, 10, 0], LeftArm: [-90, 0, 4], LeftForeArm: [-90, 0, 2], RightArm: [-20, 0, -22], RightForeArm: [-140, 0, 8], ...stanceLegs, _y: -0.03, _z: 0.03 },
  punch: { Spine: [10, 28, 0], Head: [-6, -22, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-88, 0, -2], RightForeArm: [-90, 0, -2], ...stanceLegs, RightFoot: [0, 25, 0], _y: -0.04, _z: 0.06 },
  kick: { Spine: [-14, 15, 0], Head: [10, -10, 0], ...guardArms, LeftUpLeg: [6, 0, 4], LeftLeg: [10, 0, 0], RightUpLeg: [-92, 0, -4], RightLeg: [-88, 0, 0], RightFoot: [-40, 0, 0], _y: 0 },
  kickPrep: { Spine: [-6, 12, 0], ...guardArms, LeftUpLeg: [-6, 0, 4], LeftLeg: [12, 0, 0], RightUpLeg: [-70, 0, -4], RightLeg: [60, 0, 0], _y: 0 },
  hit: { Spine: [-22, -8, 6], Neck: [-10, 0, 0], Head: [-18, 0, 8], LeftArm: [-10, 0, 40], LeftForeArm: [-60, 0, 30], RightArm: [-5, 0, -40], RightForeArm: [-55, 0, -30], LeftUpLeg: [-10, 0, 8], LeftLeg: [12, 0, 0], RightUpLeg: [18, 0, -8], RightLeg: [12, 0, 0], _y: -0.02, _z: -0.05 },
  block: { Spine: [14, 0, 0], Head: [12, 0, 0], LeftArm: [-70, 0, 12], LeftForeArm: [-165, 0, -25], RightArm: [-70, 0, -12], RightForeArm: [-165, 0, 25], ...stanceLegs, LeftLeg: [30, 0, 0], RightLeg: [32, 0, 0], _y: -0.07 },
  jump: { Spine: [10, 0, 0], ...guardArms, LeftUpLeg: [-70, 0, 8], LeftLeg: [100, 0, 0], RightUpLeg: [-50, 0, -8], RightLeg: [90, 0, 0], _y: 0 },
  ko: { Spine: [-10, 0, 0], Head: [-20, 30, 0], LeftArm: [0, 0, 80], LeftForeArm: [0, 0, 95], RightArm: [0, 0, -80], RightForeArm: [0, 0, -100], LeftUpLeg: [-8, 0, 14], RightUpLeg: [6, 0, -10], RightLeg: [25, 0, 0], _y: 0 },
  win: { Spine: [-6, 0, 0], Head: [-14, 0, 0], LeftArm: [-30, 0, 18], LeftForeArm: [-150, 0, -10], RightArm: [0, 0, -165], RightForeArm: [0, 0, -172], LeftUpLeg: [-4, 0, 7], RightUpLeg: [4, 0, -7], _y: 0 },
  // --- tambahan gaya Street Fighter ---
  cross: { Spine: [8, 22, 0], Head: [-6, -16, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-80, 0, -6], RightForeArm: [-95, 0, -4], ...stanceLegs, _y: -0.04, _z: 0.04 },
  upper: { Spine: [-12, 26, 0], Head: [-16, -10, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-150, 0, -10], RightForeArm: [-172, 0, -5], LeftUpLeg: [-20, 0, 6], LeftLeg: [10, 0, 0], RightUpLeg: [10, 0, -6], RightLeg: [8, 0, 0], _y: 0.02, _z: 0.05 },
  lkick: { Spine: [-4, 8, 0], ...guardArms, LeftUpLeg: [4, 0, 5], LeftLeg: [12, 0, 0], RightUpLeg: [-50, 0, -4], RightLeg: [-38, 0, 0], RightFoot: [-20, 0, 0], _y: -0.02 },
  mkick: { Spine: [-10, 14, 0], ...guardArms, LeftUpLeg: [6, 0, 4], LeftLeg: [12, 0, 0], RightUpLeg: [-80, 0, -6], RightLeg: [-70, 0, 0], RightFoot: [-35, 0, 0], _y: 0 },
  hkick: { Spine: [-26, 22, 8], Head: [16, -16, 0], LeftArm: [-25, 0, 45], LeftForeArm: [-120, 0, 20], RightArm: [-15, 0, -45], RightForeArm: [-110, 0, -20], LeftUpLeg: [8, 0, 6], LeftLeg: [14, 0, 0], RightUpLeg: [-125, 0, -14], RightLeg: [-118, 0, 0], RightFoot: [-40, 0, 0], _y: 0.02 },
  crouch: { Spine: [22, 10, 0], Head: [-14, -10, 0], ...guardArms, LeftUpLeg: [-80, 0, 12], LeftLeg: [55, 0, 0], LeftFoot: [-20, 0, 0], RightUpLeg: [-35, 0, -10], RightLeg: [95, 0, 0], RightFoot: [-10, 0, 0], _y: -0.36 },
  crouchBlock: { Spine: [30, 0, 0], Head: [-4, 0, 0], LeftArm: [-70, 0, 12], LeftForeArm: [-165, 0, -25], RightArm: [-70, 0, -12], RightForeArm: [-165, 0, 25], LeftUpLeg: [-80, 0, 12], LeftLeg: [55, 0, 0], RightUpLeg: [-35, 0, -10], RightLeg: [95, 0, 0], _y: -0.38 },
  cpunch: { Spine: [22, 26, 0], Head: [-16, -20, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-70, 0, -4], RightForeArm: [-80, 0, -2], LeftUpLeg: [-80, 0, 12], LeftLeg: [55, 0, 0], RightUpLeg: [-35, 0, -10], RightLeg: [95, 0, 0], _y: -0.36, _z: 0.05 },
  clkick: { Spine: [16, 10, 0], ...guardArms, LeftUpLeg: [-85, 0, 12], LeftLeg: [60, 0, 0], RightUpLeg: [-55, 0, -8], RightLeg: [-35, 0, 0], RightFoot: [-30, 0, 0], _y: -0.36 },
  sweep: { Spine: [28, 30, -10], Head: [-20, -26, 0], LeftArm: [-30, 0, 60], LeftForeArm: [-60, 0, 70], RightArm: [-50, 0, -30], RightForeArm: [-90, 0, -20], LeftUpLeg: [-95, 0, 20], LeftLeg: [100, 0, 0], RightUpLeg: [-82, 0, -24], RightLeg: [-84, 0, 0], RightFoot: [-20, 0, 0], _y: -0.5 },
  jpunch: { Spine: [14, 20, 0], ...guardArms, RightArm: [-110, 0, -6], RightForeArm: [-115, 0, -4], LeftUpLeg: [-70, 0, 8], LeftLeg: [100, 0, 0], RightUpLeg: [-50, 0, -8], RightLeg: [90, 0, 0], _y: 0 },
  jkick: { Spine: [-10, 14, 0], ...guardArms, LeftUpLeg: [-75, 0, 8], LeftLeg: [105, 0, 0], RightUpLeg: [-60, 0, -6], RightLeg: [-40, 0, 0], RightFoot: [-30, 0, 0], _y: 0 },
  down: { Spine: [-10, 0, 0], Head: [-20, 30, 0], LeftArm: [0, 0, 80], LeftForeArm: [0, 0, 95], RightArm: [0, 0, -80], RightForeArm: [0, 0, -100], LeftUpLeg: [-8, 0, 14], RightUpLeg: [6, 0, -10], RightLeg: [25, 0, 0], _y: 0 },
  // --- variasi & ancang-ancang ---
  windR: { Spine: [4, -28, 0], Head: [-4, 18, 0], LeftArm: [-40, 0, 25], LeftForeArm: [-150, 0, -8], RightArm: [25, 0, -25], RightForeArm: [-130, 0, 20], ...stanceLegs, _y: -0.06, _z: -0.04 },
  windL: { Spine: [4, 22, 0], Head: [-4, -14, 0], LeftArm: [20, 0, 28], LeftForeArm: [-130, 0, -20], RightArm: [-20, 0, -22], RightForeArm: [-140, 0, 8], ...stanceLegs, _y: -0.05, _z: -0.03 },
  hook: { Spine: [8, 40, 0], Head: [-6, -30, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-90, -45, 0], RightForeArm: [-90, 55, 0], ...stanceLegs, RightFoot: [0, 30, 0], _y: -0.05, _z: 0.05 },
  body: { Spine: [26, 20, 0], Head: [-18, -14, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-55, 0, -6], RightForeArm: [-75, 0, -4], LeftUpLeg: [-40, 0, 8], LeftLeg: [45, 0, 0], RightUpLeg: [10, 0, -8], RightLeg: [40, 0, 0], _y: -0.16, _z: 0.06 },
  palm: { Spine: [6, 0, 0], Head: [-4, 0, 0], LeftArm: [-88, 0, 10], LeftForeArm: [-92, 0, 8], RightArm: [-88, 0, -10], RightForeArm: [-92, 0, -8], LeftUpLeg: [-38, 0, 8], LeftLeg: [30, 0, 0], RightUpLeg: [22, 0, -8], RightLeg: [12, 0, 0], _y: -0.1, _z: 0.08 },
  elbow: { Spine: [10, 48, 0], Head: [-6, -38, 0], LeftArm: [-35, 0, 22], LeftForeArm: [-150, 0, -8], RightArm: [-90, -60, 0], RightForeArm: [-90, 100, 0], LeftUpLeg: [-36, 0, 6], LeftLeg: [30, 0, 0], RightUpLeg: [16, 0, -6], RightLeg: [12, 0, 0], _y: -0.08, _z: 0.06 },
  sidekick: { Spine: [-28, 70, 22], Head: [20, -60, 0], LeftArm: [-30, 0, 55], LeftForeArm: [-110, 0, 30], RightArm: [-20, 0, -40], RightForeArm: [-120, 0, -10], LeftUpLeg: [10, 0, 10], LeftLeg: [12, 0, 0], RightUpLeg: [-95, 0, -10], RightLeg: [-95, 0, 0], RightFoot: [-10, 0, 0], _y: 0 },
  lowkickL: { Spine: [-4, -12, 0], ...guardArms, RightUpLeg: [8, 0, -6], RightLeg: [14, 0, 0], LeftUpLeg: [-48, 0, 4], LeftLeg: [-30, 0, 0], LeftFoot: [-25, 0, 0], _y: -0.02 },
  flykick: { Spine: [-18, 20, 0], Head: [12, -12, 0], LeftArm: [-40, 0, 60], LeftForeArm: [-90, 0, 40], RightArm: [-30, 0, -50], RightForeArm: [-100, 0, -20], LeftUpLeg: [-90, 0, 8], LeftLeg: [120, 0, 0], RightUpLeg: [-88, 0, -6], RightLeg: [-86, 0, 0], RightFoot: [-30, 0, 0], _y: 0 },
  hitMid: { Spine: [38, 0, 0], Neck: [10, 0, 0], Head: [10, 0, 0], LeftArm: [-40, 0, 10], LeftForeArm: [-100, 0, -30], RightArm: [-40, 0, -10], RightForeArm: [-100, 0, 30], LeftUpLeg: [-28, 0, 8], LeftLeg: [36, 0, 0], RightUpLeg: [-10, 0, -8], RightLeg: [36, 0, 0], _y: -0.1, _z: -0.06 },
  hitLow: { Spine: [-10, 0, 14], Head: [-10, 0, 10], LeftArm: [-20, 0, 55], LeftForeArm: [-60, 0, 40], RightArm: [-10, 0, -55], RightForeArm: [-60, 0, -40], LeftUpLeg: [-40, 0, 10], LeftLeg: [60, 0, 0], RightUpLeg: [10, 0, -10], RightLeg: [10, 0, 0], _y: -0.04 },
  win2: { Spine: [-4, 0, 0], Head: [-6, 0, 0], LeftArm: [-75, 20, 10], LeftForeArm: [-100, 60, 0], RightArm: [-75, -20, -10], RightForeArm: [-100, -60, 0], LeftUpLeg: [-4, 0, 4], RightUpLeg: [4, 0, -4], _y: 0 },
  taunt: { Spine: [-8, 0, 0], Head: [-10, 0, 8], LeftArm: [-30, 0, 18], LeftForeArm: [-150, 0, -10], RightArm: [-90, 0, -20], RightForeArm: [-120, -40, 0], LeftUpLeg: [-4, 0, 6], RightUpLeg: [6, 0, -6], _y: 0 },
  // gaya kungfu (Xinn): kuda-kuda rendah, telapak terbuka di depan
  kf_idle: { Spine: [4, 30, 0], Head: [-2, -26, 0], LeftArm: [-70, 0, 6], LeftForeArm: [-115, 0, 0], RightArm: [-25, 0, -14], RightForeArm: [-135, 0, 10], LeftUpLeg: [-38, 0, 16], LeftLeg: [36, 0, 0], RightUpLeg: [24, 0, -16], RightLeg: [30, 0, 0], RightFoot: [-10, 20, 0], _y: -0.12 },
  kf_walkA: { Spine: [4, 30, 0], LeftArm: [-70, 0, 6], LeftForeArm: [-115, 0, 0], RightArm: [-25, 0, -14], RightForeArm: [-135, 0, 10], LeftUpLeg: [-44, 0, 12], LeftLeg: [30, 0, 0], RightUpLeg: [26, 0, -12], RightLeg: [40, 0, 0], _y: -0.1 },
  kf_walkB: { Spine: [4, 30, 0], LeftArm: [-70, 0, 6], LeftForeArm: [-115, 0, 0], RightArm: [-25, 0, -14], RightForeArm: [-135, 0, 10], LeftUpLeg: [-20, 0, 12], LeftLeg: [44, 0, 0], RightUpLeg: [6, 0, -12], RightLeg: [26, 0, 0], _y: -0.1 },
  kf_win: { Spine: [22, 0, 0], Head: [10, 0, 0], LeftArm: [-75, 25, 8], LeftForeArm: [-95, 70, 0], RightArm: [-75, -25, -8], RightForeArm: [-95, -70, 0], LeftUpLeg: [-2, 0, 3], RightUpLeg: [2, 0, -3], _y: 0 },
  // gaya petinju jalanan (Josh): pegangan tinggi, badan miring
  box_idle: { Spine: [10, 24, 0], Head: [-8, -20, 0], LeftArm: [-55, 0, 20], LeftForeArm: [-155, 0, -6], RightArm: [-30, 0, -24], RightForeArm: [-150, 0, 10], LeftUpLeg: [-26, 0, 8], LeftLeg: [22, 0, 0], RightUpLeg: [16, 0, -8], RightLeg: [26, 0, 0], RightFoot: [-10, 0, 0], _y: -0.05 },
  ultiCharge: { Spine: [-8, 0, 0], Head: [-12, 0, 0], LeftArm: [-20, 0, 70], LeftForeArm: [-40, 0, 110], RightArm: [-20, 0, -70], RightForeArm: [-40, 0, -110], LeftUpLeg: [-12, 0, 16], LeftLeg: [30, 0, 0], RightUpLeg: [-12, 0, -16], RightLeg: [30, 0, 0], _y: -0.1 },
  ultiHit: { Spine: [14, 0, 0], Head: [-10, 0, 0], LeftArm: [-90, 0, 12], LeftForeArm: [-92, 0, 8], RightArm: [-90, 0, -12], RightForeArm: [-92, 0, -8], LeftUpLeg: [-35, 0, 6], LeftLeg: [35, 0, 0], RightUpLeg: [30, 0, -6], RightLeg: [10, 0, 0], _y: -0.08, _z: 0.08 },
};

// Model AI sering "menempelkan" kain/baju di pinggang ke tulang lengan (karena tangan
// menggantung dekat badan). Akibatnya baju ikut tertarik saat memukul. Titik yang jauh
// dari lengan dipindahkan ke tulang pinggang/badan.
// Serpihan pakaian (daun rok Yush, saku celana Josh) yang salah terikat ke tangan -> ikut paha.
const ARMK = { 11580: .78, 11663: .8 };
const HIDE = { 11370: [39,40,41,42,44,45,450,452,453,586,587,588,589,590,591,917,920,1082,1236,1237,1238,1239,1383,1384,1385,1386,1576,1577,1578,1579,1580,1581,1737,1739,1745,1746,1927,1928,1929,2063,2064,2171,2172,2173,2174,2175,2340,2341,2342,2343,2344,2345,2472,2474,2475,2476,2477,2478,2633,2760,2761,2762,2763,2764,2765,2766,2767,2768,2769,2770,2771,2772,2773,2869,2870,2997,2998,2999,3000,3107,3108,3109,3110,3111,3244,3245,3357,3358,3359,3360,3361,3362,3460,3461,3462,3463,3581,3582,3583,3714,3715,3716,3862,3863,3864,3865,3866,4053,4054,4055,4056,4057,4205,4206,4207,4208,4209,4393,4394,5943,6094,6099,6214,6215,6216,6217,6378,6379,6380,6537,6668,6774,6777,6778,6782,6783,6942,7024,7025,7026,7027,7028,7123,7124,7125,7126,7127,7128,7130,7235,7236,7239,7394,7397,7401,7523,7524,7528,7632,7633,7634,7640,7642,7723,7733,7822,7823,7824,7825,7826,7827,7828,7831,7832,7940,7941,7953,7954,7955,8048,8049,8058,8068,8071,8076,8077,8081,8085,8187,8188,8189,8190,8191,8222,8227,8228,8335,8338,8340,8350,8361,8453,8456,8571,8572,8573,8574,8575,8577,8579,8593,8594,8604,8689,8690,8708,8794,8808,8816,8820,8822,8894,8896,8897,8921,8924,8927,8932,8934,9022,9023,9045,9050,9053,9054,9197,9207,9210,9215,9289,9290,9291,9299,9304,9316,9319,9445,9447,9549,9550,9551,9561,9562,9563,9701,9702,9703] };
const DETACH = { 11580: [258,1101,1104,1109,2083,2219,2225,3261,3265,3268,3270,3452,3931,4103,4251,4258,4547,4715,4844,4849,4996,5307,5497,5499,5501,5503,5511,5935], 11370: [146,338,339,340,342,525,526,692,694,1009,1010,1011,1012,1013,1014,1164,1165,1669,1670,1671,1674,1859,1860,1864,1866,1868,2009,2012,2014,6614,6615,6616,6617,6618,6622,6629,7332,7333,7334,7472,7473,7605,7699,7920,7921,8014,8015,8016,8017,8422,8542] };
function fixArmWeights(scene) {
  scene.updateMatrixWorld(true);
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const bones = mesh.skeleton.bones, idx = n => bones.findIndex(b => b.name.replace(/^mixamorig:?/, '') === n);
    const wp = n => { const b = bones[idx(n)]; return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
    const hips = idx('Hips'), spine = idx('Spine'), spine2 = idx('Spine2');
    const yHip = wp('Hips').y, ySp = wp('Spine1')?.y ?? yHip + .1, head = wp('Head').y;
    const unit = head - Math.min(wp('LeftFoot').y, wp('RightFoot').y);
    const chains = ['Left', 'Right'].map(sd => {
      const set = new Set(); bones.forEach((b, i) => { const n = b.name.replace(/^mixamorig:?/, ''); if (n.startsWith(sd + 'Arm') || n.startsWith(sd + 'ForeArm') || n.startsWith(sd + 'Hand')) set.add(i); });
      const pts = [wp(sd + 'Arm'), wp(sd + 'ForeArm'), wp(sd + 'Hand'), wp(sd + 'HandMiddle4') || wp(sd + 'Hand')];
      return { set, pts };
    });
    const segD = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-9))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
    const g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
    // Tebal lengan diukur dari sisi LUAR lengan (pasti milik lengan). Titik di sisi DALAM
    // (menghadap badan) yang lebih jauh dari tebal itu dianggap baju/badan.
    const vs = [];
    for (let i = 0; i < P.count; i++) vs.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld));
    // warna tekstur per titik: di daerah tangan/lengan bawah, titik gelap (celana/baju) bukan bagian tangan
    let texLum = null; try { const img = mesh.material?.map?.image; if (img) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, 256, 256); const px = cx.getImageData(0, 0, 256, 256).data, UV = g.attributes.uv;
      texLum = i => { const u = UV.getX(i), v = UV.getY(i), x = Math.min(255, Math.max(0, Math.floor((u - Math.floor(u)) * 256))), y = Math.min(255, Math.max(0, Math.floor((mesh.material.map.flipY ? 1 - (v - Math.floor(v)) : v - Math.floor(v)) * 256))), o = (y * 256 + x) * 4; const r = px[o] / 255, gg = px[o + 1] / 255, b = px[o + 2] / 255; return (r * .3 + gg * .59 + b * .11) < .14 && !(r > b * 1.25 && r > .05) ? 0 : 1; }; } } catch (e) { texLum = null; }
    const upLegL = idx('LeftUpLeg'), upLegR = idx('RightUpLeg');
    const near = (c, p) => { let best = { d: 1e9, s: 0, cp: null }; for (let s = 0; s < 3; s++) { const a = c.pts[s], b = c.pts[s + 1], ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-9))), cp = a.clone().addScaledVector(ab, t), d = p.distanceTo(cp); if (d < best.d) best = { d, s, cp }; } return best; };
    const armW = (c, i) => { let w = 0; for (let k = 0; k < 4; k++) if (c.set.has(SI.getComponent(i, k))) w += SW.getComponent(i, k); return w; };
    chains.forEach((c, ci) => {
      c.sgn = ci === 0 ? 1 : -1; c.r = [];
      const ds = [[], [], []];
      for (let i = 0; i < P.count; i++) { if (armW(c, i) < .5) continue; const n = near(c, vs[i]); if ((vs[i].x - n.cp.x) * c.sgn > 0) ds[n.s].push(n.d); }
      for (let s = 0; s < 3; s++) { const a = ds[s].sort((x, y) => x - y); c.r[s] = a.length ? a[Math.floor(a.length * .9)] : unit * .05; }
    });
    // tetangga tiap titik (2 cincin) untuk membedakan tangan asli dari celana/baju yang kebetulan dekat tangan
    const adj = Array.from({ length: P.count }, () => []);
    if (g.index) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], d = I[t + 2]; adj[a].push(b, d); adj[b].push(a, d); adj[d].push(a, b); } }
    const origW = chains.map(c => { const a = new Float32Array(P.count); for (let i = 0; i < P.count; i++) a[i] = armW(c, i); return a; });
    // potongan mesh terpisah (rumbai sabuk, ujung baju) yang sebagian besar bukan lengan tidak boleh ikut tangan
    const comp = new Int32Array(P.count).fill(-1), compArm = chains.map(() => []); let nc = 0;
    for (let i = 0; i < P.count; i++) { if (comp[i] >= 0) continue; const st = [i]; comp[i] = nc; const cnt = chains.map(() => 0); let tot = 0;
      while (st.length) { const v = st.pop(); tot++; chains.forEach((c, ci) => { if (origW[ci][v] > .5) cnt[ci]++; }); for (const u of adj[v]) if (comp[u] < 0) { comp[u] = nc; st.push(u); } }
      chains.forEach((c, ci) => compArm[ci][nc] = cnt[ci] / tot); nc++; }
    const ringAvg = (ci, i) => { const seen = new Set([i]); let fr = [i], sum = 0, n = 0; for (let r = 0; r < 3; r++) { const nx = []; for (const v of fr) for (const u of adj[v]) if (!seen.has(u)) { seen.add(u); nx.push(u); sum += origW[ci][u]; n++; } fr = nx; } return n ? sum / n : 1; };
    const legs = ['Left', 'Right'].map(sd => [wp(sd + 'UpLeg'), wp(sd + 'Leg'), wp(sd + 'Foot')]).filter(a => a[0] && a[1]);
    const legD = v => { let d = 1e9; for (const L of legs) { d = Math.min(d, segD(v, L[0], L[1])); if (L[2]) d = Math.min(d, segD(v, L[1], L[2])); } return d; };
    let moved = 0;
    for (let i = 0; i < P.count; i++) {
      const v = vs[i];
      for (const [ci, c] of chains.entries()) {
        const w = armW(c, i); if (w <= 0) continue;
        const n = near(c, v), inner = (v.x - n.cp.x) * c.sgn < 0;
        const dark = n.s >= 2 && texLum && texLum(i) === 0; // hanya dekat tangan: lengan baju gelap (Xinn) tetap ikut lengan // gelap & tidak hangat (celana/baju), bukan kulit/sarung tangan
        const island = n.s >= 1 && (dark || ringAvg(ci, i) < .45 || compArm[ci][comp[i]] < .35); // celana/baju yang dekat tangan, bukan tangan
        if (!island && w >= .5 && n.d < c.r[n.s] * (inner ? 1.15 : 1.4)) {   // titik milik lengan
          // di lengan bawah/tangan: jadikan 100% lengan supaya tidak ada titik setengah-setengah yang melar
          if (w < .999 && (n.s >= 1 || v.distanceTo(c.pts[0]) > c.pts[0].distanceTo(c.pts[1]) * .55)) {
            let best = -1, bw = -1; for (let k = 0; k < 4; k++) { const bi = SI.getComponent(i, k), ww = SW.getComponent(i, k); if (c.set.has(bi) && ww > bw) { bw = ww; best = k; } }
            for (let k = 0; k < 4; k++) if (!c.set.has(SI.getComponent(i, k))) SW.setComponent(i, k, 0);
            if (best >= 0) SW.setComponent(i, best, SW.getComponent(i, best) + (1 - w));
          }
          continue;
        }
        // lengan baju (di luar bahu, sepanjang lengan atas) tetap ikut lengan supaya tidak sobek saat lengan diangkat
        if (n.s === 0 && (v.x - c.pts[0].x) * c.sgn > unit * .01 && v.y > ySp) continue;
        const to = island && v.y < yHip ? ((v.x > 0) === (wp('LeftUpLeg').x > 0) ? upLegL : upLegR) : v.y < yHip + unit * .06 ? hips : v.y < ySp ? spine : spine2;
        // baju di ketiak/bahu (di atas dada): pindahkan separuh saja supaya baju melar, bukan sobek saat lengan diangkat
        const keep = !window.__noPit && n.s === 0 && v.y > ySp && !island ? .5 : 0;
        let slot = -1;
        for (let k = 0; k < 4; k++) { const bi = SI.getComponent(i, k); if (c.set.has(bi)) SW.setComponent(i, k, SW.getComponent(i, k) * keep); if (bi === to) slot = k; }
        if (slot < 0) for (let k = 0; k < 4; k++) if (SW.getComponent(i, k) === 0) { slot = k; SI.setComponent(i, k, to); break; }
        if (slot >= 0) SW.setComponent(i, slot, SW.getComponent(i, slot) + w * (1 - keep));
        moved++;
      }
    }
    // Potongan kecil (rumbai/tali di paha) yang seluruhnya terikat ke lengan tapi letaknya lebih dekat ke kaki: pindahkan ke paha
    { const cen = Array.from({ length: nc }, () => [new THREE.Vector3(), 0]);
      for (let i = 0; i < P.count; i++) { const c = cen[comp[i]]; c[0].add(vs[i]); c[1]++; }
      const armPts = sd => [wp(sd + 'Arm'), wp(sd + 'ForeArm'), wp(sd + 'Hand'), wp(sd + 'HandMiddle4') || wp(sd + 'Hand')];
      const AP = ['Left', 'Right'].map(armPts);
      const dArm = p => { let d = 1e9; for (const A of AP) for (let s2 = 0; s2 < 3; s2++) if (A[s2] && A[s2 + 1]) d = Math.min(d, segD(p, A[s2], A[s2 + 1])); return d; };
      const allArm = new Set(); chains.forEach(c => c.set.forEach(b => allArm.add(b)));
      for (let k = 0; k < nc; k++) { const [sum, n] = cen[k]; if (n < 6 || n > 400) continue; const p = sum.clone().multiplyScalar(1 / n); if (p.y > ySp) continue;
        if (Math.max(compArm[0][k], compArm[1][k]) < .3) continue;
        // lewat pergelangan padahal terikat ke lengan bawah/atas (bukan tangan/jari) -> bukan bagian lengan
        let past = false; for (const sd of ['Left', 'Right']) { const F = wp(sd + 'ForeArm'), Hd = wp(sd + 'Hand'); if (!F || !Hd) continue; const ab = Hd.clone().sub(F), tt = p.clone().sub(F).dot(ab) / ab.lengthSq(); if (tt > 1.08 && segD(p, F, Hd) < ab.length() * 1.8) { let hw = 0, fw = 0; const hi = idx(sd + 'Hand'); for (let i = 0; i < P.count; i++) if (comp[i] === k) for (let q = 0; q < 4; q++) { const bi = SI.getComponent(i, q), n2 = bones[bi]?.name.replace(/^mixamorig:?/, '') || ''; if (n2.startsWith(sd + 'Hand')) hw += SW.getComponent(i, q); else if (n2 === sd + 'ForeArm' || n2 === sd + 'Arm') fw += SW.getComponent(i, q); } if (fw > hw) past = true; } }
        if (!past && !(legD(p) < dArm(p) * .9)) continue;
        const to = p.y < yHip ? ((p.x > 0) === (wp('LeftUpLeg').x > 0) ? upLegL : upLegR) : hips;
        for (let i = 0; i < P.count; i++) { if (comp[i] !== k) continue; let w = 0, slot = -1; for (let q = 0; q < 4; q++) { const bi = SI.getComponent(i, q); if (allArm.has(bi)) { w += SW.getComponent(i, q); SW.setComponent(i, q, 0); } if (bi === to) slot = q; }
          if (w <= 0) continue; if (slot < 0) for (let q = 0; q < 4; q++) if (SW.getComponent(i, q) === 0) { slot = q; SI.setComponent(i, q, to); break; } if (slot >= 0) SW.setComponent(i, slot, SW.getComponent(i, slot) + w); } } }
    const hid = !window.__noHide && HIDE[P.count]; if (hid) { const k = hid[0], hx = P.getX(k), hy = P.getY(k) + .06, hz = P.getZ(k), hd = idx('Head'); for (const i of hid) { P.setXYZ(i, hx, hy, hz); SI.setXYZW(i, hd, 0, 0, 0); SW.setXYZW(i, 1, 0, 0, 0); } P.needsUpdate = true; }
    const det = !window.__noDet && DETACH[P.count]; if (det) { const uL = idx('LeftUpLeg'), uR = idx('RightUpLeg'), v = new THREE.Vector3(), lx = wp('LeftUpLeg').x;
      for (const i of det) { v.fromBufferAttribute(P, i); SI.setXYZW(i, (v.x > 0) === (lx > 0) ? uL : uR, 0, 0, 0); SW.setXYZW(i, 1, 0, 0, 0); } }
    // Titik yang sudah melewati pergelangan tapi masih dominan lengan bawah (dan sebagian tangan) -> ikut tangan sepenuhnya.
    for (const sd of window.__noWr ? [] : ['Left', 'Right']) { const F = wp(sd + 'ForeArm'), Hd = wp(sd + 'Hand'), hand = idx(sd + 'Hand'); if (!F || !Hd || hand < 0) continue; const ab = Hd.clone().sub(F), L2 = ab.lengthSq(), v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) { let hw = 0, aw = 0; for (let q = 0; q < 4; q++) { const n2 = bones[SI.getComponent(i, q)]?.name.replace(/^mixamorig:?/, '') || '', w = SW.getComponent(i, q); if (n2.startsWith(sd + 'Hand')) hw += w; else if (n2 === sd + 'ForeArm' || n2 === sd + 'Arm') aw += w; } if (hw < .12 || aw <= 0) continue;
        v.fromBufferAttribute(P, i); const tt = v.clone().sub(F).dot(ab) / L2; if (tt < 1.02 || segD(v, F, Hd) > Math.sqrt(L2) * .6) continue; let slot = -1;
        for (let q = 0; q < 4; q++) { const n2 = bones[SI.getComponent(i, q)]?.name.replace(/^mixamorig:?/, '') || ''; if (n2 === sd + 'ForeArm' || n2 === sd + 'Arm') SW.setComponent(i, q, 0); if (SI.getComponent(i, q) === hand && slot < 0) slot = q; }
        if (slot < 0) for (let q = 0; q < 4; q++) if (SW.getComponent(i, q) === 0) { slot = q; SI.setComponent(i, q, hand); break; } if (slot >= 0) SW.setComponent(i, slot, SW.getComponent(i, slot) + aw); } }
    // Titik lengan bawah/manset yang ikut terikat ke ujung jari (kesalahan rig otomatis) membuat serpihan saat tangan mengepal:
    // bobot jari di titik yang dominan lengan dipindah ke tulang tangan.
    for (const sd of ['Left', 'Right']) {
      const hand = idx(sd + 'Hand'), fa = idx(sd + 'ForeArm'), ua = idx(sd + 'Arm'); if (hand < 0) continue;
      const isFinger = bi => { const n = bones[bi]?.name.replace(/^mixamorig:?/, '') || ''; return n.startsWith(sd + 'Hand') && n !== sd + 'Hand'; };
      for (let i = 0; i < P.count; i++) { let armSum = 0, fing = 0; for (let k = 0; k < 4; k++) { const bi = SI.getComponent(i, k), w = SW.getComponent(i, k); if (bi === fa || bi === ua) armSum += w; else if (isFinger(bi)) fing += w; }
        if (fing <= 0 || armSum < .3) continue;
        let hs = -1; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === hand) hs = k;
        for (let k = 0; k < 4; k++) if (isFinger(SI.getComponent(i, k))) { SW.setComponent(i, k, 0); if (hs < 0) { hs = k; SI.setComponent(i, k, hand); } }
        SW.setComponent(i, hs, SW.getComponent(i, hs) + fing); }
    }
    // Segitiga "jembatan" antara lengan dan badan (model AI kadang menyatukan keduanya)
    // akan melar saat lengan bergerak; segitiga yang satu titiknya milik lengan dan titik
    // lainnya milik badan dibuang.
    if (g.index) {
      const aw = chains.map(c => { const a = new Float32Array(P.count); for (let i = 0; i < P.count; i++) a[i] = armW(c, i); return a; });
      const I = g.index.array, keep = [];
      for (let t = 0; t < I.length; t += 3) {
        let bridge = false;
        for (const a of aw) { const x = a[I[t]], y = a[I[t + 1]], z = a[I[t + 2]]; if (Math.max(x, y, z) - Math.min(x, y, z) > .7) bridge = true; }
        if (!bridge) keep.push(I[t], I[t + 1], I[t + 2]);
      }
      mesh.userData.removedTris = (I.length - keep.length) / 3;
      g.setIndex(keep);
    }
    SI.needsUpdate = SW.needsUpdate = true; mesh.userData.fixedVerts = moved;
  });
}

// ---------- rig ----------
export class Fighter {
  constructor(gltf, { height = 1.8, fix = true } = {}) {
    this.root = new THREE.Group();            // posisi & arah hadap di dunia
    this.body = new THREE.Group();            // untuk jatuh/lompat
    this.root.add(this.body);
    const s = gltf.scene;
    this.limb = {}; s.traverse(o => { if (o.isBone) { const nm = o.name.replace(/^mixamorig:?/, ''); if (/^(Left|Right)(Hand|Foot)$/.test(nm)) this.limb[nm] = o; } }); // untuk jejak cahaya pukulan
    if (fix && !window.__nofix) fixArmWeights(s);
    // Xinn & Yush: lengan model terlalu panjang -> pendekkan lengan atas & bawah
    { let n = 0; s.traverse(o => { if (o.isSkinnedMesh) n = o.geometry.attributes.position.count; }); const k = window.__armk ?? ARMK[n]; if (k) s.traverse(o => { const nm = o.name.replace(/^mixamorig:?/, ''); if (/^(Left|Right)(ForeArm|Hand)$/.test(nm)) o.position.multiplyScalar(k); }); }
    // ukuran dihitung dari tulang (kotak SkinnedMesh sering tidak akurat)
    s.updateMatrixWorld(true);
    let top = -1e9, bot = 1e9; const v = new THREE.Vector3();
    s.traverse(o => { if (o.isBone) { o.getWorldPosition(v); top = Math.max(top, v.y); bot = Math.min(bot, v.y); } });
    const hb = top - bot;                      // kaki sampai ujung kepala
    this.scale = height / (hb * 1.04);
    s.scale.setScalar(this.scale); s.position.y = -bot * this.scale + 0.02;
    this.body.add(s);
    s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; if (o.material) { o.material.roughness = Math.max(o.material.roughness ?? .7, .55); o.material.metalness = 0; o.material.side = THREE.DoubleSide; if (!window.__noBf) { o.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif'); }; o.material.customProgramCacheKey = () => 'bf'; } } } });
    this.model = s;
    this.b = {};
    s.traverse(o => { if (o.isBone) this.b[o.name.replace(/^mixamorig:?/, '')] = o; });
    s.updateMatrixWorld(true);
    // simpan rotasi awal tiap tulang di ruang model
    const inv = new THREE.Quaternion().copy(s.getWorldQuaternion(new THREE.Quaternion())).invert();
    this.rest = {}; this.restModel = {};
    for (const [n, bone] of Object.entries(this.b)) {
      this.rest[n] = bone.quaternion.clone();
      this.restModel[n] = inv.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    }
    this.hipsY = this.b.Hips.position.y;
    this.cur = {}; this.target = POSES.idle; this.speed = 14;
    for (const n of BONES) this.cur[n] = [0, 0, 0];
    this.cur._y = 0; this.cur._z = 0;
    this.fist(0); // model Tripo sudah mengepal; menekuk jari lagi membuat tangan rusak
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Quaternion(); this._q0 = new THREE.Quaternion(); this._q1 = new THREE.Quaternion(); this._w = new THREE.Quaternion(); this._t2 = new THREE.Quaternion(); this.lq = {}; this.hy = null;
    for (const n of ORDER) if (this.b[n] && !this.rest[n]) { this.rest[n] = this.b[n].quaternion.clone(); }
  }
  // tangan mengepal (0 = terbuka, 1 = mengepal)
  fist(k) {
    for (const side of ['Left', 'Right']) for (const f of FINGERS) for (let i = 1; i <= 3; i++) {
      const bone = this.b[side + 'Hand' + f + i]; if (!bone) continue;
      bone.quaternion.copy(this.rest[side + 'Hand' + f + i]);
      const sgn = side === 'Left' ? 1 : -1;
      bone.rotateZ(sgn * k * (i === 1 ? 1.25 : 1.45));
    }
    for (const side of ['Left', 'Right']) { const t = this.b[side + 'HandThumb2']; if (t) { t.quaternion.copy(this.rest[side + 'HandThumb2']); t.rotateZ((side === 'Left' ? 1 : -1) * k * .6); } }
  }
  pose(name, speed = 14) { if (typeof name === 'string' && ANIM && CS[name] && ANIM.clips[CS[name].c]) { this.setClip(name); this.targetName = name; return; } if (this.cl) this.cl = null; if (typeof name === 'string') { const st = this.style && POSES[this.style + '_' + name] ? this.style + '_' + name : name; if (!POSES[st]) return; this.targetName = name; this.target = POSES[st]; } else this.target = name; this.speed = speed; }
  setClip(k, force) { if (this.cl && this.cl.k === k && !force) return; const s = CS[k]; this.cl = { k, s, t: s.from || 0, dir: 1 }; }
  walk(dir) { if (ANIM && ANIM.clips[CS.walk.c]) { this.setClip('walk'); this.cl.dir = dir < 0 ? -1 : 1; this.targetName = 'idle'; return true; } this.pose('idle', 10); return false; }
  clipLies() { return !!(this.cl && this.cl.s.lies); }
  hasClip(k) { return !!(ANIM && CS[k] && ANIM.clips[CS[k].c]); }
  // serangan memakai klip: waktu klip dipetakan supaya detik "kena" klip jatuh tepat di detik kena serangan
  attackClip(style, key, t, hit, dur) {
    const a = ANIM && (ATK[style]?.[key] || AIR[key]); if (!a) return false; const k = style + ':' + key;
    if (a.full) { const c = ANIM.clips[a.c]; if (!c) return false; this.cl = { k, s: { c: a.c, noHip: a.noHip }, t: Math.min(1, t / dur) * c.dur * .98, manual: 1 }; this.targetName = 'atk'; return true; }
    const c = ANIM.clips[a[0]]; if (!c) return false; const [cn, hc, pre, post] = a;
    const ct = t < hit ? hc - pre + pre * (t / hit) : hc + Math.min(post, c.dur - hc - .01) * Math.min(1, (t - hit) / Math.max(.05, dur - hit));
    this.cl = { k, s: { c: cn, noHip: a[4] }, t: Math.max(0, ct), manual: 1 }; this.targetName = 'atk'; return true;
  }
  syncClip(k, t) { if (!ANIM || !k) return; if (CS[k]) { this.setClip(k); this.cl.t = t; this.cl.manual = 1; return; } const [st, key] = k.split(':'), a = ATK[st]?.[key] || AIR[key]; if (!a) return; this.cl = { k, s: a.full ? { c: a.c, noHip: a.noHip } : { c: a[0], noHip: a[4] }, t, manual: 1 }; }
  clipTarget(n, out, sInv) {
    const c = ANIM.clips[this.cl.s.c], bi = ANIM.bi[n]; if (bi === undefined || !this.align[n]) return false;
    const f = Math.max(0, Math.min(c.n - 1.001, this.cl.t * 20)), i0 = f | 0, fr = f - i0, NB = ANIM.bones.length, Q = c.Q;
    const o0 = (i0 * NB + bi) * 4, o1 = ((i0 + 1) * NB + bi) * 4;
    this._q0.set(Q[o0] / 32767, Q[o0 + 1] / 32767, Q[o0 + 2] / 32767, Q[o0 + 3] / 32767).normalize();
    this._q1.set(Q[o1] / 32767, Q[o1 + 1] / 32767, Q[o1 + 2] / 32767, Q[o1 + 3] / 32767).normalize(); this._q0.slerp(this._q1, fr);
    const want = this._q0.multiply(this.align[n]).multiply(this.restModel[n]);
    const bone = this.b[n]; bone.parent.updateWorldMatrix(true, false);
    this._p.copy(sInv).multiply(bone.parent.getWorldQuaternion(this._w)).invert(); out.copy(this._p).multiply(want); return true;
  }
  clipHip() { const c = ANIM.clips[this.cl.s.c], f = Math.max(0, Math.min(c.n - 1.001, this.cl.t * 20)), i0 = f | 0, fr = f - i0; return (c.H[i0 * 3] * (1 - fr) + c.H[(i0 + 1) * 3] * fr) / 10000; }
  makeAlign() {
    this.align = {}; if (!ANIM) return; this.model.updateMatrixWorld(true); const v = new THREE.Vector3(), w = new THREE.Vector3();
    const mp = (b, o) => this.model.worldToLocal(b.getWorldPosition(o));
    for (const n of ORDER) { const b = this.b[n]; if (!b) continue; this.align[n] = new THREE.Quaternion(); const ch = CHILD[n], sd = ANIM.dir[n];
      if (ch && this.b[ch] && sd) { const td = mp(this.b[ch], v).sub(mp(b, w)).normalize(); this.align[n].setFromUnitVectors(td, new THREE.Vector3(...sd)); } }
  }
  // lapisan gerak tambahan: goyang kuda-kuda saat diam, ayunan kaki & tangan saat jalan
  layer(bob, walk, phase) { this.bobK = bob; this.walkK = walk; this.walkPh = phase; }
  update(dt) {
    this._dt = dt;
    if (this.cl && !this.cl.manual) { const s = this.cl.s, c = ANIM.clips[s.c], a = s.from || 0, b = s.to || c.dur; this.cl.t += dt * (s.speed || 1) * (this.cl.dir || 1); if (s.loop) { const L = b - a; this.cl.t = a + ((((this.cl.t - a) % L) + L) % L); } else this.cl.t = Math.min(b, Math.max(a, this.cl.t)); }
    const k = 1 - Math.exp(-this.speed * dt);
    for (const n of BONES) { const t = this.target[n] || [0, 0, 0], c = this.cur[n]; for (let i = 0; i < 3; i++) c[i] += (t[i] - c[i]) * k; }
    this.cur._y += ((this.target._y || 0) - this.cur._y) * k;
    this.cur._z += ((this.target._z || 0) - this.cur._z) * k;
    // tambahkan goyangan sementara, lalu kembalikan setelah diterapkan
    this._t = (this._t || 0) + dt; const add = {}, B = this.bobK || 0, W = this.walkK || 0;
    if (B) { const s = Math.sin(this._t * 7.5), c = Math.sin(this._t * 7.5 + 1.2); add.LeftLeg = [s * 9 * B, 0, 0]; add.RightLeg = [s * 9 * B, 0, 0]; add.LeftUpLeg = [-s * 5 * B, 0, 0]; add.RightUpLeg = [-s * 5 * B, 0, 0]; add.Spine = [c * 3 * B, s * 3 * B, 0]; add.LeftArm = [c * 6 * B, 0, 0]; add.RightArm = [-c * 6 * B, 0, 0]; add.Head = [-c * 2 * B, 0, 0]; }
    let yAdd = 0;
    if (W) { const ph = this.walkPh || 0, sn = Math.sin(ph), cs = Math.cos(ph), a = add, put = (n, x, y = 0, z = 0) => { const o = a[n] || [0, 0, 0]; a[n] = [o[0] + x, o[1] + y, o[2] + z]; };
      // langkah kaki: paha mengayun, lutut terangkat saat kaki maju, pinggul naik-turun, badan & tangan berlawanan
      put('LeftUpLeg', -sn * 32 * W); put('RightUpLeg', sn * 32 * W);
      put('LeftLeg', Math.max(0, cs) * 58 * W); put('RightLeg', Math.max(0, -cs) * 58 * W);
      put('LeftFoot', Math.max(0, cs) * -18 * W); put('RightFoot', Math.max(0, -cs) * -18 * W);
      put('Spine', 4 * W, sn * 10 * W, sn * 3 * W); put('Head', 0, -sn * 6 * W);
      put('LeftArm', sn * 14 * W); put('RightArm', -sn * 14 * W); put('LeftForeArm', -Math.abs(sn) * 8 * W); put('RightForeArm', -Math.abs(sn) * 8 * W);
      yAdd = -Math.abs(cs) * .05 * W + .02 * W; }
    this.cur._y += yAdd;
    for (const n in add) { const c = this.cur[n]; for (let i = 0; i < 3; i++) c[i] += add[n][i]; }
    this.apply();
    for (const n in add) { const c = this.cur[n]; for (let i = 0; i < 3; i++) c[i] -= add[n][i]; }
    this.cur._y -= yAdd;
    this.liftAboveFloor(); // tidak ada bagian badan yang menembus lantai (lutut, tangan, kepala)
  }
  // saat terbaring: angkat badan supaya tidak ada bagian (kaki, tangan, kepala) yang menembus lantai
  liftAboveFloor(exact) {
    this.root.updateMatrixWorld(true); const v = this._lv || (this._lv = new THREE.Vector3()); let low = 1e9;
    for (const n of ['Hips', 'Spine2', 'Head', 'HeadTop_End', 'LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftToe_End', 'RightToe_End']) { const b = this.b[n]; if (!b) continue; b.getWorldPosition(v); low = Math.min(low, v.y); }
    const need = .04 - low; if (need > 0 || exact) this.body.position.y += need;
  }
  apply() {
    const s = this.model, root = s.parent; s.updateMatrixWorld(true);
    const sInv = s.getWorldQuaternion(new THREE.Quaternion()).invert();
    const clipOn = !!(this.cl && ANIM && ANIM.clips[this.cl.s.c]); if (clipOn && !this.align) this.makeAlign();
    const k = 1 - Math.exp(-(this._dt || .016) * (clipOn ? (this.cl.manual ? 38 : 16) : 22));
    for (const n of ORDER) {
      const bone = this.b[n]; if (!bone) continue; const T = this._t2;
      if (!(clipOn && this.clipTarget(n, T, sInv))) {
        const r = this.cur[n]; T.copy(this.rest[n]);
        if (r && (r[0] || r[1] || r[2])) {
          this._e.set(r[0] * D, r[1] * D, r[2] * D, 'YXZ'); this._q.setFromEuler(this._e);
          bone.parent.updateWorldMatrix(true, false);
          this._p.copy(sInv).multiply(bone.parent.getWorldQuaternion(this._w)).invert();
          T.copy(this._p.multiply(this._q).multiply(this.restModel[n]));
        }
      }
      if (!this.lq[n]) this.lq[n] = T.clone(); else this.lq[n].slerp(T, k);
      bone.quaternion.copy(this.lq[n]); bone.updateMatrixWorld(true);
    }
    const hyT = clipOn && !this.cl.s.noHip ? this.hipsY * this.clipHip() : this.hipsY + this.cur._y / this.scale; this.hy = this.hy == null ? hyT : this.hy + (hyT - this.hy) * k;
    this.b.Hips.position.y = this.hy;
    this.b.Hips.position.z = (this.cur._z || 0) / this.scale;
    // kaki selalu menapak tanah (kecuali saat melompat / jatuh)
    if (this.grounded !== false) {
      this.model.updateMatrixWorld(true);
      const v = new THREE.Vector3(); let low = 1e9;
      for (const n of ['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot']) { const b = this.b[n]; if (b) { b.getWorldPosition(v); low = Math.min(low, v.y); } }
      const rootY = this.body.getWorldPosition(v).y;
      this.model.position.y += (rootY + 0.02 - low) * 0.9;
    }
  }
}
