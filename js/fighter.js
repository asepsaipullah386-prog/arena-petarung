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
  ultiCharge: { Spine: [-8, 0, 0], Head: [-12, 0, 0], LeftArm: [-20, 0, 70], LeftForeArm: [-40, 0, 110], RightArm: [-20, 0, -70], RightForeArm: [-40, 0, -110], LeftUpLeg: [-12, 0, 16], LeftLeg: [30, 0, 0], RightUpLeg: [-12, 0, -16], RightLeg: [30, 0, 0], _y: -0.1 },
  ultiHit: { Spine: [14, 0, 0], Head: [-10, 0, 0], LeftArm: [-90, 0, 12], LeftForeArm: [-92, 0, 8], RightArm: [-90, 0, -12], RightForeArm: [-92, 0, -8], LeftUpLeg: [-35, 0, 6], LeftLeg: [35, 0, 0], RightUpLeg: [30, 0, -6], RightLeg: [10, 0, 0], _y: -0.08, _z: 0.08 },
};

// Model AI sering "menempelkan" kain/baju di pinggang ke tulang lengan (karena tangan
// menggantung dekat badan). Akibatnya baju ikut tertarik saat memukul. Titik yang jauh
// dari lengan dipindahkan ke tulang pinggang/badan.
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
    const near = (c, p) => { let best = { d: 1e9, s: 0, cp: null }; for (let s = 0; s < 3; s++) { const a = c.pts[s], b = c.pts[s + 1], ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-9))), cp = a.clone().addScaledVector(ab, t), d = p.distanceTo(cp); if (d < best.d) best = { d, s, cp }; } return best; };
    const armW = (c, i) => { let w = 0; for (let k = 0; k < 4; k++) if (c.set.has(SI.getComponent(i, k))) w += SW.getComponent(i, k); return w; };
    chains.forEach((c, ci) => {
      c.sgn = ci === 0 ? 1 : -1; c.r = [];
      const ds = [[], [], []];
      for (let i = 0; i < P.count; i++) { if (armW(c, i) < .5) continue; const n = near(c, vs[i]); if ((vs[i].x - n.cp.x) * c.sgn > 0) ds[n.s].push(n.d); }
      for (let s = 0; s < 3; s++) { const a = ds[s].sort((x, y) => x - y); c.r[s] = a.length ? a[Math.floor(a.length * .9)] : unit * .05; }
    });
    let moved = 0;
    for (let i = 0; i < P.count; i++) {
      const v = vs[i];
      for (const c of chains) {
        const w = armW(c, i); if (w <= 0) continue;
        const n = near(c, v), inner = (v.x - n.cp.x) * c.sgn < 0;
        if (w >= .5 && n.d < c.r[n.s] * (inner ? 1.15 : 1.4)) {   // titik milik lengan
          // di lengan bawah/tangan: jadikan 100% lengan supaya tidak ada titik setengah-setengah yang melar
          if (w < .999 && (n.s >= 1 || v.distanceTo(c.pts[0]) > c.pts[0].distanceTo(c.pts[1]) * .55)) {
            let best = -1, bw = -1; for (let k = 0; k < 4; k++) { const bi = SI.getComponent(i, k), ww = SW.getComponent(i, k); if (c.set.has(bi) && ww > bw) { bw = ww; best = k; } }
            for (let k = 0; k < 4; k++) if (!c.set.has(SI.getComponent(i, k))) SW.setComponent(i, k, 0);
            if (best >= 0) SW.setComponent(i, best, SW.getComponent(i, best) + (1 - w));
          }
          continue;
        }
        const to = v.y < yHip + unit * .06 ? hips : v.y < ySp ? spine : spine2;
        let slot = -1;
        for (let k = 0; k < 4; k++) { const bi = SI.getComponent(i, k); if (c.set.has(bi)) SW.setComponent(i, k, 0); if (bi === to) slot = k; }
        if (slot < 0) for (let k = 0; k < 4; k++) if (SW.getComponent(i, k) === 0) { slot = k; SI.setComponent(i, k, to); break; }
        if (slot >= 0) SW.setComponent(i, slot, SW.getComponent(i, slot) + w);
        moved++;
      }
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
  constructor(gltf, { height = 1.8 } = {}) {
    this.root = new THREE.Group();            // posisi & arah hadap di dunia
    this.body = new THREE.Group();            // untuk jatuh/lompat
    this.root.add(this.body);
    const s = gltf.scene;
    fixArmWeights(s);
    // ukuran dihitung dari tulang (kotak SkinnedMesh sering tidak akurat)
    s.updateMatrixWorld(true);
    let top = -1e9, bot = 1e9; const v = new THREE.Vector3();
    s.traverse(o => { if (o.isBone) { o.getWorldPosition(v); top = Math.max(top, v.y); bot = Math.min(bot, v.y); } });
    const hb = top - bot;                      // kaki sampai ujung kepala
    this.scale = height / (hb * 1.04);
    s.scale.setScalar(this.scale); s.position.y = -bot * this.scale + 0.02;
    this.body.add(s);
    s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; if (o.material) { o.material.roughness = Math.max(o.material.roughness ?? .7, .55); o.material.metalness = 0; } } });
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
    this.fist(1);
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Quaternion();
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
  pose(name, speed = 14) { if (typeof name === 'string') { if (!POSES[name]) return; this.targetName = name; this.target = POSES[name]; } else this.target = name; this.speed = speed; }
  update(dt) {
    const k = 1 - Math.exp(-this.speed * dt);
    for (const n of BONES) { const t = this.target[n] || [0, 0, 0], c = this.cur[n]; for (let i = 0; i < 3; i++) c[i] += (t[i] - c[i]) * k; }
    this.cur._y += ((this.target._y || 0) - this.cur._y) * k;
    this.cur._z += ((this.target._z || 0) - this.cur._z) * k;
    this.apply();
  }
  apply() {
    const s = this.model, root = s.parent; s.updateMatrixWorld(true);
    const sInv = s.getWorldQuaternion(new THREE.Quaternion()).invert();
    for (const n of BONES) {
      const bone = this.b[n]; if (!bone) continue;
      const r = this.cur[n];
      bone.quaternion.copy(this.rest[n]);
      if (r[0] || r[1] || r[2]) {
        this._e.set(r[0] * D, r[1] * D, r[2] * D, 'YXZ'); this._q.setFromEuler(this._e);
        // orientasi yang diinginkan di ruang model = R * restModel; ubah ke ruang lokal tulang
        bone.parent.updateWorldMatrix(true, false);
        this._p.copy(sInv).multiply(bone.parent.getWorldQuaternion(new THREE.Quaternion())).invert();
        bone.quaternion.copy(this._p.multiply(this._q).multiply(this.restModel[n]));
      }
      bone.updateMatrixWorld(true);
    }
    this.b.Hips.position.y = this.hipsY + this.cur._y / this.scale;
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
