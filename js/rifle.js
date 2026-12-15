// Sharp Innova multi-pump air rifle - fully procedural three.js model.
// Units: 1 = 10 cm. Muzzle +X, up +Y, left side +Z. Length ~9.6, centred on origin.
// Exports buildRifle(opts) per CONTRACT.md plus GROUP_COLORS / GROUP_LABELS / auditExplode.
import * as THREE from 'three';

export const GROUP_COLORS = { luar: '#c9a14a', pompa: '#e8742a', katup: '#d9b25c', pemicu: '#9fb4c8', laras: '#cfd3d8' };
export const GROUP_LABELS = {
  luar: 'Bagian luar', pompa: 'Sistem pompa', katup: 'Katup & ruang udara',
  pemicu: 'Pemicu & bolt', laras: 'Laras & pejera',
};

const PI = Math.PI;
const TY = 0.40;                                   // compression tube axis height (design coordinates)
const BY = 0.55;                                   // barrel (bore) axis height
const K = 0.5;                                     // radial scale of valve / pump internals (tube is slim, r = 0.1)
const PIVOT = new THREE.Vector3(3.55, 0.15, 0);    // pump arm hinge (design coordinates)
const OPEN_ANGLE = 0.43;                           // ~25 deg (long arm: rear end drops ~2 units)

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const MAT = {
  blued: () => new THREE.MeshPhysicalMaterial({ color: 0x1b1d20, metalness: 0.85, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  bluedPlate: () => new THREE.MeshPhysicalMaterial({ color: 0x2a2e34, metalness: 0.8, roughness: 0.42, clearcoat: 0.2 }),
  brass: () => new THREE.MeshStandardMaterial({ color: 0xc9a14a, metalness: 1, roughness: 0.28 }),
  brassDull: () => new THREE.MeshStandardMaterial({ color: 0xb08a3a, metalness: 1, roughness: 0.42 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 0.95, roughness: 0.28 }),
  steelDark: () => new THREE.MeshStandardMaterial({ color: 0x7d838a, metalness: 0.9, roughness: 0.4 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x121212, metalness: 0, roughness: 0.9 }),
  delrin: () => new THREE.MeshStandardMaterial({ color: 0xe9e4d6, metalness: 0, roughness: 0.5 }),
  orange: () => new THREE.MeshPhysicalMaterial({ color: 0xe8742a, metalness: 0, roughness: 0.55, clearcoat: 0.15 }),
  white: () => new THREE.MeshStandardMaterial({ color: 0xf2f2ee, metalness: 0, roughness: 0.6 }),
  slot: () => new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0, roughness: 0.85 }),
};

// Walnut: grain runs along the canvas X axis == model X (stock / forend length).
function makeWoodTexture() {
  if (typeof document === 'undefined') return null;
  const W = 2048, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  if (!g) return null;
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#6a3520'); grad.addColorStop(0.3, '#86472a');
  grad.addColorStop(0.6, '#7b3f25'); grad.addColorStop(1, '#6e3621');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // broad darker/lighter growth bands, long and nearly straight
  for (let i = 0; i < 22; i++) {
    const y0 = rnd() * H, h = 5 + rnd() * 30, amp = 2 + rnd() * 8, f = 0.0012 + rnd() * 0.003, ph = rnd() * 6.28;
    g.fillStyle = rnd() > 0.4 ? `rgba(34,13,7,${0.06 + rnd() * 0.14})` : `rgba(176,104,60,${0.05 + rnd() * 0.1})`;
    g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp);
    for (let x = W; x >= 0; x -= 16) g.lineTo(x, y0 + h + Math.sin(x * f + ph) * amp);
    g.closePath(); g.fill();
  }
  // fine grain lines
  for (let i = 0; i < 900; i++) {
    const y0 = rnd() * H, amp = 1 + rnd() * 6, f = 0.0015 + rnd() * 0.004, ph = rnd() * 6.28, a = 0.05 + rnd() * 0.3;
    g.strokeStyle = `rgba(${28 + rnd() * 24},${10 + rnd() * 10},5,${a})`;
    g.lineWidth = 0.5 + rnd() * 1.5;
    g.beginPath();
    for (let x = 0; x <= W; x += 10) {
      const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.9 + ph * 1.7) * amp * 0.3;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  // stretched cathedral figures
  for (let k = 0; k < 4; k++) {
    const cx = rnd() * W, cy = rnd() * H;
    for (let r = 1; r < 10; r++) {
      g.strokeStyle = `rgba(42,16,8,${0.15 - r * 0.012})`; g.lineWidth = 1 + rnd();
      g.beginPath(); g.ellipse(cx, cy, r * 110, r * 8, 0, 0, PI * 2); g.stroke();
    }
  }
  // pores (short dashes along the grain)
  for (let i = 0; i < 3500; i++) {
    g.fillStyle = `rgba(26,10,5,${0.08 + rnd() * 0.2})`;
    g.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 14, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  tex.repeat.set(0.28, 1.2);         // u = model X (along the grain), v = model Y; long grain, no mirror seam over the stock
  tex.offset.set(1.4, 0);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCtx(high) {
  const wood = makeWoodTexture();
  const ctx = {
    high,
    seg: high ? 48 : 16,
    seg2: high ? 24 : 10,
    curveSeg: high ? 24 : 8,
    bevSeg: high ? 4 : 3,
    wood,
    textures: wood ? [wood] : [],
    mat(key) {
      if (key === 'walnut' || key === 'walnutB') {
        let map = wood;
        if (wood && key === 'walnutB') {                      // forend: own offset so its u range stays inside one tile
          if (!ctx.woodB) { ctx.woodB = wood.clone(); ctx.woodB.offset.set(0.95, 0.3); ctx.woodB.needsUpdate = true; ctx.textures.push(ctx.woodB); }
          map = ctx.woodB;
        }
        return new THREE.MeshPhysicalMaterial({
          color: wood ? 0xffffff : 0x7a3d22, map, bumpMap: map, bumpScale: 0.3,
          metalness: 0, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.28,
        });
      }
      return MAT[key]();
    },
  };
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
// Lathe around the X axis. pts = [[x, r], ...] (listed clockwise for closed loops: outer wall left->right)
function latheX(pts, seg) {
  const v = pts.map(([x, r]) => new THREE.Vector2(Math.max(r, 0.0001), x));
  return new THREE.LatheGeometry(v, seg).rotateZ(-PI / 2);
}
const latheY = (pts, seg) => latheX(pts, seg).rotateZ(PI / 2);   // +u -> +Y
const latheZ = (pts, seg) => latheX(pts, seg).rotateY(-PI / 2);  // +u -> +Z
const latheNZ = (pts, seg) => latheX(pts, seg).rotateY(PI / 2);  // +u -> -Z
const cylX = (r, len, seg) => new THREE.CylinderGeometry(r, r, len, seg).rotateZ(-PI / 2);
const cylZ = (r, len, seg) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(PI / 2);
const ringX = (R, r, seg) => new THREE.TorusGeometry(R, r, 10, seg).rotateY(PI / 2);
const ringY = (R, r, seg) => new THREE.TorusGeometry(R, r, 10, seg).rotateX(PI / 2);

function tubeLoop(x0, x1, ro, ri, ch = 0) {
  if (ch > 0) return [[x0, ri], [x0, ro - ch], [x0 + ch, ro], [x1 - ch, ro], [x1, ro - ch], [x1, ri], [x0, ri]];
  return [[x0, ri], [x0, ro], [x1, ro], [x1, ri], [x0, ri]];
}

function threadPts(u0, u1, r, depth, pitch, high) {
  if (!high) return [[u0, 0], [u0, r], [u1, r], [u1, 0]];
  const n = Math.max(1, Math.floor((u1 - u0) / pitch));
  const pts = [[u0, 0], [u0, r - depth]];
  for (let k = 0; k < n; k++) {
    const a = u0 + k * pitch;
    pts.push([a + pitch * 0.25, r], [a + pitch * 0.5, r], [a + pitch * 0.75, r - depth]);
  }
  pts.push([u1, r - depth], [u1, 0]);
  return pts;
}

function helixX(x0, x1, R, wire, coils, high) {
  const n = coils * (high ? 14 : 7);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * coils * PI * 2;
    pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, Math.cos(a) * R, Math.sin(a) * R));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * (high ? 2 : 1), wire, high ? 8 : 5, false);
}

function rrect(x0, y0, x1, y1, r) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

function holeCircle(shape, x, y, r) {
  const h = new THREE.Path();
  h.absarc(x, y, r, 0, PI * 2, true);
  shape.holes.push(h);
}

// Extrude (z-centred, total thickness == depth) with a rounded bevel that does not grow the outline.
function bevExtrude(shape, depth, bev, c) {
  const d = Math.max(depth - 2 * bev, 0.001);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: d, curveSegments: c.curveSeg,
    bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: c.bevSeg,
  });
  g.translate(0, 0, -d / 2);
  return g;
}

// Smooth the (flat-shaded, non-indexed) extrude normals; keeps creases sharper than `deg` degrees.
function smoothNormals(g, deg = 50) {
  const pos = g.attributes.position;
  const n = pos.count;
  const fn = new Float32Array(n * 3);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  const key = (i) => `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
  const map = new Map();
  for (let f = 0; f < n; f += 3) {
    A.fromBufferAttribute(pos, f); B.fromBufferAttribute(pos, f + 1); C.fromBufferAttribute(pos, f + 2);
    N.subVectors(C, B).cross(A.clone().sub(B));     // area weighted
    for (let k = 0; k < 3; k++) { fn[(f + k) * 3] = N.x; fn[(f + k) * 3 + 1] = N.y; fn[(f + k) * 3 + 2] = N.z; }
    for (let k = 0; k < 3; k++) {
      const kk = key(f + k);
      if (!map.has(kk)) map.set(kk, []);
      map.get(kk).push(f);
    }
  }
  const thr = Math.cos((deg * PI) / 180);
  const out = new Float32Array(n * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const f = i - (i % 3);
    a.set(fn[f * 3], fn[f * 3 + 1], fn[f * 3 + 2]);
    const al = a.length();
    if (al < 1e-12) { out[i * 3 + 2] = 1; continue; }
    a.multiplyScalar(1 / al);
    s.set(0, 0, 0);
    for (const g2 of map.get(key(i))) {
      b.set(fn[g2 * 3], fn[g2 * 3 + 1], fn[g2 * 3 + 2]);
      const bl = b.length();
      if (bl < 1e-12) continue;
      if (a.dot(b) / bl >= thr) s.add(b);
    }
    if (s.lengthSq() < 1e-14) s.copy(a);
    s.normalize();
    out[i * 3] = s.x; out[i * 3 + 1] = s.y; out[i * 3 + 2] = s.z;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return g;
}

// Knurled cylinder along X (flat-shaded teeth).
function knurlX(r, rv, len, teeth) {
  const rs = teeth * 2;
  let g = new THREE.CylinderGeometry(r, r, len, rs, 1, true);
  const pos = g.attributes.position;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i <= rs; i++) {
      if (i % 2 === 1) {
        const idx = row * (rs + 1) + i;
        pos.setX(idx, pos.getX(idx) * rv / r);
        pos.setZ(idx, pos.getZ(idx) * rv / r);
      }
    }
  }
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return g.rotateZ(-PI / 2);
}

/* ------------------------------------------------------------------ */
/* Part builder helper                                                 */
/* ------------------------------------------------------------------ */
class PartBuilder {
  constructor(id, ctx) { this.id = id; this.ctx = ctx; this.group = new THREE.Group(); }
  add(geo, key, pos = [0, 0, 0]) {
    const m = new THREE.Mesh(geo, this.ctx.mat(key));
    m.position.set(pos[0], pos[1], pos[2]);
    m.castShadow = m.receiveShadow = true;
    m.userData.partId = this.id;
    this.group.add(m);
    return m;
  }
  // geometry with absolute X, built at the old (fat) radius; squashed radially by k, centred on the tube axis
  axial(geo, key, k = K) { geo.scale(1, k, k); return this.add(geo, key, [0, TY, 0]); }
  // same, but on the bore axis (bolt group)
  axialB(geo, key, k = 0.7) { geo.scale(1, k, k); return this.add(geo, key, [0, BY, 0]); }
}

/* ------------------------------------------------------------------ */
/* Part builders (design coordinates; pump arm in pivot-local coords)  */
/* ------------------------------------------------------------------ */
function buildReceiver(P, c) {
  // short, low black block just ahead of the wrist
  P.add(bevExtrude(rrect(-2.85, 0.29, -1.5, 0.63, 0.04), 0.30, 0.04, c), 'blued');
  for (const s of [1, -1]) {
    P.add(bevExtrude(rrect(-2.65, 0.35, -1.75, 0.57, 0.03), 0.02, 0.006, c), 'bluedPlate', [0, 0, s * 0.15]);
    P.add(bevExtrude(rrect(-2.58, 0.385, -1.82, 0.535, 0.025), 0.012, 0.003, c), 'blued', [0, 0, s * 0.158]);
    if (c.high) {
      for (const x of [-2.74, -1.66]) {
        P.add(cylZ(0.022, 0.012, 20), 'steel', [x, 0.46, s * 0.154]);
        P.add(new THREE.BoxGeometry(0.04, 0.006, 0.004), 'slot', [x, 0.46, s * 0.161]);
      }
    }
  }
  // bolt slot on the right side
  P.add(new THREE.BoxGeometry(0.5, 0.035, 0.012), 'slot', [-2.15, BY, -0.152]);
  // front collars where barrel and tube enter
  P.add(latheX(tubeLoop(-1.52, -1.44, 0.088, 0.058, 0.01), c.seg), 'blued', [0, BY, 0]);
  P.add(latheX(tubeLoop(-1.52, -1.44, 0.128, 0.098, 0.012), c.seg), 'blued', [0, TY, 0]);
}

function buildBarrel(P, c) {
  const S = c.seg;
  // thin barrel: from inside the receiver to the muzzle
  P.add(latheX([[-2.0, 0], [-2.0, 0.062], [-1.5, 0.062], [-1.42, 0.057], [4.74, 0.055], [4.76, 0.066], [4.8, 0.066], [4.8, 0]], S), 'blued', [0, BY, 0]);
  // bore at the muzzle
  P.add(new THREE.CircleGeometry(0.026, c.seg2).rotateY(PI / 2), 'slot', [4.801, BY, 0]);
  // knurled muzzle ring + flanges
  P.add(knurlX(0.088, 0.078, 0.22, c.high ? 28 : 12), 'blued', [4.63, BY, 0]);
  P.add(latheX(tubeLoop(4.47, 4.505, 0.092, 0.05, 0.004), S), 'bluedPlate', [0, BY, 0]);
  P.add(latheX(tubeLoop(4.735, 4.77, 0.092, 0.05, 0.004), S), 'bluedPlate', [0, BY, 0]);
  // hooded post front sight
  P.add(new THREE.BoxGeometry(0.2, 0.05, 0.07), 'blued', [4.62, 0.63, 0]);
  P.add(new THREE.BoxGeometry(0.03, 0.07, 0.03), 'blued', [4.66, 0.69, 0]);
  P.add(latheX(tubeLoop(4.57, 4.79, 0.062, 0.05, 0.004), c.seg2), 'blued', [0, 0.76, 0]);
  P.add(new THREE.BoxGeometry(0.014, 0.08, 0.012), 'steel', [4.71, 0.745, 0]);
  // rear sight: low ramp on the receiver + small notched leaf
  const ramp = new THREE.Shape();
  ramp.moveTo(-2.05, 0.63); ramp.lineTo(-1.5, 0.63); ramp.lineTo(-1.5, 0.655);
  ramp.lineTo(-1.78, 0.70); ramp.lineTo(-2.05, 0.70); ramp.closePath();
  P.add(bevExtrude(ramp, 0.10, 0.01, c), 'blued');
  const leaf = new THREE.Shape();
  leaf.moveTo(-0.08, 0); leaf.lineTo(0.08, 0); leaf.lineTo(0.08, 0.1); leaf.lineTo(0.025, 0.1);
  leaf.lineTo(0.025, 0.06); leaf.lineTo(-0.025, 0.06); leaf.lineTo(-0.025, 0.1); leaf.lineTo(-0.08, 0.1); leaf.closePath();
  P.add(bevExtrude(leaf, 0.03, 0.005, c).rotateY(PI / 2), 'blued', [-1.95, 0.70, 0]);
  if (c.high) P.add(cylZ(0.016, 0.13, 16), 'steelDark', [-1.95, 0.71, 0]);   // elevation screw
}

function buildTube(P, c) {
  P.axial(latheX(tubeLoop(-1.9, 4.15, 0.2, 0.17, 0.012), c.seg), 'blued');
  if (c.high) {
    P.axial(ringX(0.2, 0.014, c.seg), 'bluedPlate').position.x = -0.35;
    P.axial(ringX(0.2, 0.014, c.seg), 'bluedPlate').position.x = 3.3;
  }
}

function buildFrontUnit(P, c) {
  // black front block (tube + barrel pass through it) ~0.6 behind the muzzle
  P.add(bevExtrude(rrect(3.78, 0.24, 4.22, 0.64, 0.05), 0.26, 0.03, c), 'blued');
  // hinge cheeks reaching down on both sides of the pump arm
  for (const s of [1, -1]) {
    P.add(bevExtrude(rrect(3.32, 0.03, 3.86, 0.27, 0.1), 0.04, 0.01, c), 'blued', [0, 0, s * 0.13]);
    if (c.high) P.add(cylZ(0.05, 0.012, 24), 'steelDark', [PIVOT.x, PIVOT.y, s * 0.156]);
  }
  P.add(latheX(tubeLoop(4.2, 4.3, 0.085, 0.05, 0.008), c.seg), 'bluedPlate', [0, BY, 0]);
  P.add(latheX(tubeLoop(4.2, 4.3, 0.125, 0.095, 0.01), c.seg), 'bluedPlate', [0, TY, 0]);
}

function buildArm(P, c) {
  // pivot-local coordinates: hinge at (0,0) at the FRONT end; slim forend extends towards -X
  const s = new THREE.Shape();
  s.moveTo(0.02, 0.11);
  s.lineTo(-4.65, 0.11);
  s.quadraticCurveTo(-4.86, 0.11, -4.88, 0.0);
  s.quadraticCurveTo(-4.88, -0.10, -4.72, -0.118);
  s.quadraticCurveTo(-2.4, -0.145, -0.1, -0.112);
  s.quadraticCurveTo(0.13, -0.10, 0.13, 0.0);
  s.quadraticCurveTo(0.13, 0.1, 0.02, 0.11);
  holeCircle(s, 0, 0, 0.05);
  P.add(smoothNormals(bevExtrude(s, 0.22, 0.04, c)), 'walnutB');
  P.add(latheZ([[-0.115, 0.04], [-0.115, 0.055], [0.115, 0.055], [0.115, 0.04], [-0.115, 0.04]], c.seg2), 'brass');
  // black cap at the rear end
  const cap = new THREE.Shape();
  cap.moveTo(-4.72, 0.112); cap.quadraticCurveTo(-4.87, 0.112, -4.895, 0.0);
  cap.quadraticCurveTo(-4.895, -0.11, -4.72, -0.12); cap.lineTo(-4.72, 0.112);
  P.add(bevExtrude(cap, 0.226, 0.02, c), 'rubber');
}

// Stock thickness taper: full 0.38 at the butt, slim at the wrist, a little fuller at the grip / fore-part.
function stockZ(x) {
  const ss = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  return 1 - 0.34 * ss(-4.4, -3.4, x) + 0.10 * ss(-3.1, -2.5, x) - 0.04 * ss(-2.4, -1.5, x);
}

function buildStock(P, c) {
  // classic sporter side profile (butt -> comb -> wrist -> pistol grip -> short fore-part under the receiver)
  const s = new THREE.Shape();
  s.moveTo(-4.72, 0.50);
  s.quadraticCurveTo(-4.72, 0.60, -4.60, 0.60);                     // heel
  s.bezierCurveTo(-4.2, 0.56, -3.8, 0.47, -3.4, 0.39);              // gently falling comb
  s.quadraticCurveTo(-3.1, 0.32, -2.85, 0.30);                      // wrist into receiver
  s.lineTo(-1.65, 0.30);
  s.quadraticCurveTo(-1.45, 0.30, -1.45, 0.20);                     // fore-part tip
  s.quadraticCurveTo(-1.45, 0.11, -1.6, 0.11);
  s.lineTo(-1.95, 0.10);
  s.quadraticCurveTo(-2.12, 0.08, -2.20, 0.0);
  s.bezierCurveTo(-2.30, -0.08, -2.40, -0.2, -2.55, -0.30);         // grip front: down and back
  s.quadraticCurveTo(-2.62, -0.38, -2.78, -0.38);                   // grip bottom
  s.quadraticCurveTo(-3.0, -0.38, -3.0, -0.2);                      // grip back
  s.bezierCurveTo(-3.0, -0.05, -3.12, -0.04, -3.35, -0.07);         // wrist underside
  s.bezierCurveTo(-3.8, -0.2, -4.3, -0.45, -4.6, -0.60);            // toe line
  s.quadraticCurveTo(-4.72, -0.64, -4.72, -0.50);
  s.lineTo(-4.72, 0.50);
  let g = bevExtrude(s, 0.38, 0.09, c);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * stockZ(pos.getX(i)));
  g = smoothNormals(g);
  P.add(g, 'walnut');
  // subtle raised cheek-piece panel, left side only
  const cp = new THREE.Shape();
  cp.moveTo(-4.45, 0.50); cp.bezierCurveTo(-4.2, 0.50, -3.85, 0.44, -3.55, 0.35);
  cp.quadraticCurveTo(-3.46, 0.30, -3.52, 0.22);
  cp.bezierCurveTo(-3.8, 0.12, -4.2, 0.14, -4.42, 0.20);
  cp.quadraticCurveTo(-4.52, 0.3, -4.45, 0.50);
  const cpg = smoothNormals(bevExtrude(cp, 0.07, 0.025, c));
  P.add(cpg, 'walnut', [0, 0, 0.185]);
  // buttplate (black rubber) + thin white spacer line
  const bp = new THREE.Shape();
  bp.moveTo(-4.68, 0.60); bp.lineTo(-4.80, 0.585); bp.lineTo(-4.83, 0.5); bp.lineTo(-4.83, -0.55);
  bp.lineTo(-4.79, -0.64); bp.lineTo(-4.70, -0.64); bp.lineTo(-4.66, -0.62); bp.closePath();
  P.add(bevExtrude(bp, 0.40, 0.04, c), 'rubber');
  const sp = new THREE.Shape();
  sp.moveTo(-4.700, 0.585); sp.lineTo(-4.728, 0.585); sp.lineTo(-4.728, -0.62); sp.lineTo(-4.700, -0.62); sp.closePath();
  P.add(bevExtrude(sp, 0.385, 0.004, c), 'white');
  // grip cap
  const gc = new THREE.Shape();
  gc.moveTo(-2.57, -0.325); gc.lineTo(-2.99, -0.325);
  gc.quadraticCurveTo(-3.0, -0.39, -2.78, -0.39); gc.quadraticCurveTo(-2.62, -0.39, -2.57, -0.325); gc.closePath();
  P.add(bevExtrude(gc, 0.30, 0.02, c), 'rubber');
}

function buildGuard(P, c) {
  const s = new THREE.Shape();
  s.moveTo(-2.26, 0.14); s.lineTo(-1.45, 0.14); s.lineTo(-1.47, -0.02);
  s.quadraticCurveTo(-1.52, -0.22, -1.72, -0.22);
  s.lineTo(-2.0, -0.22);
  s.quadraticCurveTo(-2.24, -0.20, -2.26, -0.02);
  s.lineTo(-2.26, 0.14);
  const h = new THREE.Path();
  h.moveTo(-2.12, 0.06); h.lineTo(-1.63, 0.06); h.lineTo(-1.64, -0.03);
  h.quadraticCurveTo(-1.68, -0.14, -1.78, -0.14);
  h.lineTo(-1.98, -0.14);
  h.quadraticCurveTo(-2.1, -0.12, -2.12, -0.02);
  h.lineTo(-2.12, 0.06);
  s.holes.push(h);
  P.add(bevExtrude(s, 0.07, 0.015, c), 'blued');
}

function buildTrigger(P, c) {
  const s = new THREE.Shape();
  s.moveTo(-1.98, 0.22); s.lineTo(-1.88, 0.22); s.lineTo(-1.85, 0.0);
  s.quadraticCurveTo(-1.82, -0.1, -1.89, -0.115);
  s.quadraticCurveTo(-1.95, -0.115, -1.95, -0.05);
  s.lineTo(-1.97, 0.1); s.closePath();
  P.add(bevExtrude(s, 0.04, 0.008, c), 'steel');
  if (c.high) P.add(cylZ(0.016, 0.07, 14), 'steelDark', [-1.93, 0.17, 0]);
}

function buildSear(P, c) {
  const s = new THREE.Shape();
  s.moveTo(-2.3, 0.34); s.lineTo(-1.85, 0.34); s.lineTo(-1.85, 0.5); s.lineTo(-1.95, 0.5);
  s.lineTo(-1.95, 0.42); s.lineTo(-2.3, 0.42); s.closePath();
  holeCircle(s, -2.2, 0.38, 0.02);
  P.add(bevExtrude(s, 0.06, 0.01, c), 'steelDark');
  if (c.high) P.add(cylZ(0.018, 0.09, 14), 'steel', [-2.2, 0.38, 0]);
}

function buildBolt(P, c) {
  P.axialB(latheX([[-2.42, 0.055], [-2.42, 0.075], [-2.40, 0.085], [-1.80, 0.085], [-1.76, 0.06], [-1.76, 0], [-2.12, 0], [-2.12, 0.055], [-2.42, 0.055]], c.seg), 'steel');
  P.add(cylZ(0.022, 0.34, c.seg2), 'steel', [-2.2, BY, -0.17]);
  if (c.high) P.axialB(latheX(tubeLoop(-2.3, -2.26, 0.09, 0.06, 0.004), c.seg), 'steelDark');
}

function buildBoltKnob(P, c) {
  const pts = [[0, 0], [0, 0.026], [0.04, 0.026]];
  const n = c.high ? 14 : 7;
  for (let i = 0; i <= n; i++) {
    const u = 0.03 + (0.14 * i) / n;
    pts.push([u, 0.065 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.1) / 0.07, 2)))]);
  }
  P.add(latheNZ(pts, c.seg), 'blued', [-2.2, BY, -0.3]);
}

function buildBoltSpring(P, c) {
  P.axialB(helixX(-2.38, -2.08, 0.045, 0.01, 6, c.high), 'steelDark');
}

/* ---- valve & internals (inside the slim tube: radial scale K) ---- */
function buildBackGuide(P, c) {
  P.axial(latheX([[-1.35, 0.04], [-1.35, 0.15], [-1.32, 0.17], [-1.22, 0.17], [-1.2, 0.14], [-1.1, 0.14], [-1.1, 0.04], [-1.35, 0.04]], c.seg), 'steel');
}
function buildBumper(P, c) {
  P.axial(latheX([[-1.1, 0.045], [-1.1, 0.11], [-1.09, 0.12], [-1.01, 0.12], [-1.0, 0.11], [-1.0, 0.045], [-1.1, 0.045]], c.seg), 'rubber');
}
function buildSleeve(P, c) {
  P.axial(latheX(tubeLoop(-1.0, -0.65, 0.135, 0.11, 0.008), c.seg), 'steelDark');
}
function buildExhaustSpring(P, c) {
  P.axial(helixX(-1.0, -0.65, 0.08, 0.014, 7, c.high), 'steel');
}
function buildAirChamber(P, c) {
  P.axial(latheX([[-0.65, 0.05], [-0.65, 0.115], [-0.63, 0.125], [-0.55, 0.125], [-0.55, 0.15], [-0.53, 0.165],
    [-0.12, 0.165], [-0.12, 0.145], [-0.02, 0.145], [-0.02, 0.165], [0.03, 0.165], [0.05, 0.14], [0.15, 0.14],
    [0.15, 0.05], [-0.65, 0.05]], c.seg), 'brass');
}
function buildChamberORing(P, c) {
  P.add(ringX(0.075, 0.011, c.seg), 'rubber', [-0.07, TY, 0]);
}
function buildGuideBlock(P, c) {
  P.axial(latheX([[0.15, 0.075], [0.15, 0.14], [0.17, 0.15], [0.46, 0.15], [0.5, 0.12], [0.5, 0.075], [0.15, 0.075]], c.seg), 'brass');
  if (c.high) {
    P.add(cylZ(0.012, 0.19, 16), 'slot', [0.33, TY, 0]);
    P.axial(ringX(0.15, 0.008, c.seg), 'brassDull').position.x = 0.24;
  }
}
function buildInletBall(P, c) {
  P.add(new THREE.SphereGeometry(0.035, c.seg2, Math.max(8, c.seg2 / 2)), 'steel', [0.3, TY, 0]);
}
function buildInletSpring(P, c) {
  P.axial(helixX(0.35, 0.5, 0.035, 0.01, 4, c.high), 'steelDark');
}
function buildSeat(P, c) {
  P.axial(latheX([[0.5, 0.04], [0.5, 0.11], [0.52, 0.12], [0.66, 0.12], [0.7, 0.09], [0.7, 0.04], [0.5, 0.04]], c.seg), 'delrin');
}
function buildSlottedCollar(P, c) {
  P.axial(latheX(tubeLoop(0.7, 0.82, 0.14, 0.06, 0.01), c.seg), 'brass');
  if (c.high) {
    P.add(new THREE.BoxGeometry(0.025, 0.012, 0.13), 'slot', [0.815, TY, 0]);
    P.add(new THREE.BoxGeometry(0.025, 0.13, 0.012), 'slot', [0.815, TY, 0]);
  }
}
function buildFiringPin(P, c) {
  P.axial(latheX([[-1.72, 0], [-1.72, 0.06], [-1.70, 0.07], [-1.63, 0.07], [-1.62, 0.03], [-1.0, 0.03], [-0.60, 0.03], [-0.55, 0.015], [-0.55, 0]], c.seg), 'steel');
}
function buildPinCollar(P, c) {
  P.axial(latheX(tubeLoop(-1.0, -0.9, 0.06, 0.032, 0.008), c.seg2), 'brass');
}
function buildPinORing(P, c) {
  P.add(ringX(0.027, 0.007, c.seg2), 'rubber', [-0.85, TY, 0]);
}

/* ---- pump ---- */
function buildRod(P, c) {
  P.axial(cylX(0.06, 1.8, c.seg2).translate(3.05, 0, 0), 'steel');
  P.axial(latheX([[2.2, 0], [2.2, 0.085], [2.215, 0.095], [2.3, 0.095], [2.31, 0.085], [2.31, 0]], c.seg), 'steel');
  P.axial(latheX([[3.9, 0], [3.9, 0.07], [3.92, 0.08], [4.05, 0.08], [4.08, 0.05], [4.08, 0]], c.seg), 'brass');
  P.add(cylZ(0.016, 0.1, 16), 'slot', [3.99, TY, 0]);
  for (const x of [3.62, 3.7]) P.add(cylX(0.05, 0.05, 6), 'steel', [x, TY, 0]);
}
function buildSeal(P, c) {
  P.axial(latheX([[2.0, 0.15], [1.99, 0.16], [2.0, 0.172], [2.1, 0.17], [2.25, 0.145], [2.33, 0.09], [2.33, 0.036],
    [2.2, 0.036], [2.2, 0.10], [2.12, 0.14], [2.0, 0.15]], c.seg), 'orange');
}
function buildUnderlever(P, c) {
  const A = new THREE.Vector2(3.20, 0.15), B = new THREE.Vector2(3.99, TY);
  const len = A.distanceTo(B), ang = Math.atan2(B.y - A.y, B.x - A.x), r = 0.04;
  const s = new THREE.Shape();
  s.moveTo(0, -r); s.lineTo(len, -r); s.absarc(len, 0, r, -PI / 2, PI / 2, false);
  s.lineTo(0, r); s.absarc(0, 0, r, PI / 2, PI * 1.5, false);
  holeCircle(s, 0, 0, 0.02); holeCircle(s, len, 0, 0.02);
  P.add(bevExtrude(s, 0.04, 0.008, c).rotateZ(ang), 'steel', [A.x, A.y, 0]);
}
function buildHingePin(P, c) {
  P.add(latheZ([[-0.28, 0], [-0.28, 0.06], [-0.24, 0.06], [-0.24, 0.04], [0.22, 0.04], [0.22, 0.03], [0.25, 0.03], [0.25, 0.04], [0.28, 0.04], [0.28, 0]], c.seg2), 'steel', [PIVOT.x, PIVOT.y, 0]);
}
function buildCirclip(P, c) {
  P.add(new THREE.TorusGeometry(0.045, 0.011, 8, c.high ? 32 : 14, PI * 1.75).rotateZ(0.5), 'steelDark', [PIVOT.x, PIVOT.y, 0.235]);
}
function buildConnPin(P, c) {
  P.add(latheZ([[-0.17, 0], [-0.17, 0.03], [0.14, 0.03], [0.14, 0.045], [0.17, 0.045], [0.17, 0]], c.seg2), 'steel', [3.20, 0.15, 0]);
}
function buildFrontPin(P, c) {
  P.add(latheZ(tubeLoop(-0.17, 0.17, 0.03, 0.018, 0.004), c.seg2), 'steel', [4.0, TY, 0]);
}
function buildGuardScrew(P, c) {
  // crosshead screw seen inside the guard loop, in front of the trigger; head below, shank up into the receiver
  const pts = [[-0.045, 0], [-0.045, 0.04], [-0.035, 0.058], [-0.01, 0.062], [0, 0.05], [0, 0.028], [0.26, 0.028], [0.26, 0]];
  P.add(latheY(pts, c.seg2), 'steel', [-1.7, 0.105, 0]);
  if (c.high) {
    P.add(new THREE.BoxGeometry(0.07, 0.006, 0.012), 'slot', [-1.7, 0.06, 0]);
    P.add(new THREE.BoxGeometry(0.012, 0.006, 0.07), 'slot', [-1.7, 0.06, 0]);
  }
}
function buildCollar(P, c) {
  P.add(latheY(tubeLoop(-0.16, -0.08, 0.07, 0.03, 0.01), c.seg), 'brass', [-1.5, 0.26, 0]);
}
function buildStud(P, c) {
  P.add(latheY(threadPts(-0.1, 0.14, 0.03, 0.006, 0.03, c.high), c.seg2), 'steel', [-1.5, 0.20, 0]);
}
function buildGrub(P, c) {
  P.add(latheY(threadPts(-0.06, 0.10, 0.035, 0.007, 0.028, c.high), c.seg2), 'steelDark', [-2.6, 0.36, 0]);
  if (c.high) P.add(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), 'slot', [-2.6, 0.302, 0]);
}
function buildSquareNut(P, c) {
  const s = rrect(-0.08, -0.08, 0.08, 0.08, 0.008);
  holeCircle(s, 0, 0, 0.036);
  P.add(bevExtrude(s, 0.05, 0.006, c).rotateX(-PI / 2), 'steel', [-2.6, 0.365, 0]);
}
function buildSpacerWasher(P, c) {
  P.add(latheY(tubeLoop(-0.04, 0.0, 0.085, 0.038, 0.004), c.seg), 'brassDull', [-2.6, 0.34, 0]);
}
function buildORingBreech(P, c) { P.add(ringX(0.1, 0.012, c.seg), 'rubber', [-1.52, TY, 0]); }
function buildORingPort(P, c) { P.add(ringY(0.03, 0.008, c.seg2), 'rubber', [-1.0, 0.5, 0]); }

/* ------------------------------------------------------------------ */
/* Part table                                                          */
/* ------------------------------------------------------------------ */
// explode: [dx,dy,dz] in root space, or row:'A' => auto-slotted (axial order, even gaps) into one tidy row beneath the rifle.
const PART_DEFS = [
  { id: 'front-pin', name: 'Pin Berongga Depan', nameEn: 'Front hollow pin', group: 'luar', order: 2, build: buildFrontPin,
    desc: 'Pin berongga yang mengunci unit depan pada tabung kompresi.', explode: [1.25, 0.55, 0.5] },
  { id: 'hinge-pin', name: 'Pin Engsel', nameEn: 'Hinge pin', group: 'pompa', order: 3, build: buildHingePin,
    desc: 'Poros tempat tuas pompa berayun di unit depan.', explode: [0.7, -0.4, 0.5] },
  { id: 'circlip', name: 'Circlip', nameEn: 'Circlip', group: 'pompa', order: 3, build: buildCirclip,
    desc: 'Cincin pengunci yang menahan pin engsel agar tidak lepas.', explode: [1.35, -0.4, 0.9] },
  { id: 'front-unit', name: 'Unit Depan', nameEn: 'Front unit', group: 'luar', order: 4, build: buildFrontUnit,
    desc: 'Blok depan yang menyatukan laras dan tabung kompresi serta menjadi engsel tuas.', explode: [1.2, 0, 0] },
  { id: 'pump-arm', name: 'Tuas Pompa', nameEn: 'Pump arm (forend)', group: 'pompa', order: 4, build: buildArm, pivot: true,
    desc: 'Kayu walnut yang diayun turun untuk memompa udara ke tabung kompresi.', explode: [0.3, -1.3, 0] },
  { id: 'conn-pin', name: 'Pin Penghubung', nameEn: 'Connecting pin', group: 'pompa', order: 5, build: buildConnPin,
    desc: 'Menyambung tuas pompa dengan underlever.', explode: [0, -0.95, 0.3] },
  { id: 'underlever', name: 'Underlever', nameEn: 'Underlever link', group: 'pompa', order: 5, build: buildUnderlever,
    desc: 'Batang penghubung yang meneruskan gerak tuas ke batang piston.', explode: [0, -0.6, 0] },
  { id: 'pump-rod', name: 'Batang Piston Pompa', nameEn: 'Pump rod, hinge end & lock nuts', group: 'pompa', order: 6, build: buildRod, row: 'A',
    desc: 'Batang baja dengan ujung engsel kuningan dan mur pengunci; mendorong kepala pompa.' },
  { id: 'pump-seal', name: 'Seal Kepala Pompa', nameEn: 'Pump head seal (parachute)', group: 'pompa', order: 7, build: buildSeal, row: 'A',
    desc: 'Seal oranye berbentuk parasut yang menahan udara saat dikompresi.' },
  { id: 'guard-screw', name: 'Sekrup Pelindung Pelatuk', nameEn: 'Trigger-guard crosshead screw', group: 'luar', order: 8, build: buildGuardScrew,
    desc: 'Sekrup kepala silang yang memegang pelindung pelatuk.', explode: [0, -0.45, 0] },
  { id: 'stock', name: 'Popor', nameEn: 'Stock with buttplate', group: 'luar', order: 8, build: buildStock,
    desc: 'Popor kayu walnut berpegangan pistol dengan bantalan karet hitam.', explode: [-1.6, 0, 0] },
  { id: 'trigger-guard', name: 'Pelindung Pelatuk', nameEn: 'Trigger guard', group: 'pemicu', order: 9, build: buildGuard,
    desc: 'Lengkung baja yang melindungi pelatuk dari sentuhan tak sengaja.', explode: [0.1, -1.0, 0] },
  { id: 'brass-collar', name: 'Kerah Kuningan', nameEn: 'Brass collar', group: 'luar', order: 10, build: buildCollar,
    desc: 'Kerah kuningan di depan pelatuk, dudukan baut berulir.', explode: [0, -0.5, 0] },
  { id: 'threaded-stud', name: 'Baut Berulir', nameEn: 'Threaded stud', group: 'luar', order: 10, build: buildStud,
    desc: 'Baut berulir yang menahan kerah dan pelindung pelatuk.', explode: [0, -0.85, 0] },
  { id: 'grub-screw', name: 'Sekrup Grub', nameEn: 'Grub screw', group: 'luar', order: 11, build: buildGrub,
    desc: 'Sekrup tanpa kepala yang mengunci tabung kompresi pada receiver.', explode: [0, -0.9, 0] },
  { id: 'square-nut', name: 'Mur Kotak', nameEn: 'Square nut', group: 'luar', order: 11, build: buildSquareNut,
    desc: 'Mur persegi pengunci sekrup grub.', explode: [0, -0.55, 0] },
  { id: 'spacer-washer', name: 'Spacer', nameEn: 'Spacer washer', group: 'luar', order: 11, build: buildSpacerWasher,
    desc: 'Cincin pengatur jarak di bawah mur kotak.', explode: [0, -0.25, 0] },
  { id: 'compression-tube', name: 'Tabung Kompresi', nameEn: 'Compression tube', group: 'pompa', order: 12, build: buildTube,
    desc: 'Tabung baja tempat udara dikompresi oleh kepala pompa.', explode: [0, 0.9, 0] },
  { id: 'oring-breech', name: 'O-ring Breech', nameEn: 'Breech O-ring', group: 'katup', order: 12, build: buildORingBreech,
    desc: 'Karet penyegel antara tabung dan breech.', explode: [-0.7, 0.9, 0] },
  { id: 'oring-port', name: 'O-ring Lubang Transfer', nameEn: 'Transfer port O-ring', group: 'katup', order: 12, build: buildORingPort,
    desc: 'Menyegel lubang transfer udara menuju breech laras.', explode: [0, 1.35, 0] },
  { id: 'valve-back-guide', name: 'Pemandu Belakang Katup Buang', nameEn: 'Exhaust valve back guide', group: 'katup', order: 13, build: buildBackGuide, row: 'A',
    desc: 'Pemandu di belakang katup tempat sear menahan pin penembak.' },
  { id: 'exhaust-spring', name: 'Pegas Katup Buang', nameEn: 'Exhaust valve spring', group: 'katup', order: 14, build: buildExhaustSpring, row: 'A',
    desc: 'Pegas heliks yang menutup katup buang.' },
  { id: 'spacer-sleeve', name: 'Selongsong Spacer', nameEn: 'Spacer sleeve', group: 'katup', order: 14, build: buildSleeve, row: 'A',
    desc: 'Selongsong yang mengatur jarak dan memandu pegas.' },
  { id: 'bumper', name: 'Bumper', nameEn: 'Bumper', group: 'katup', order: 14, build: buildBumper, row: 'A',
    desc: 'Peredam karet di ujung gerak katup buang.' },
  { id: 'air-chamber', name: 'Ruang Udara Kuningan', nameEn: 'Brass air chamber', group: 'katup', order: 15, build: buildAirChamber, row: 'A',
    desc: 'Ruang kuningan tempat udara bertekanan ditampung sebelum ditembakkan.' },
  { id: 'valve-guide-block', name: 'Blok Pemandu Katup', nameEn: 'Brass valve guide block', group: 'katup', order: 15, build: buildGuideBlock, row: 'A',
    desc: 'Blok kuningan yang mengarahkan aliran udara dan menampung bola katup.' },
  { id: 'oring-chamber', name: 'O-ring Ruang Udara', nameEn: 'Air chamber O-ring', group: 'katup', order: 15, build: buildChamberORing, row: 'A',
    desc: 'Karet penyegel pada ruang udara kuningan.' },
  { id: 'firing-pin', name: 'Pin Penembak', nameEn: 'Firing pin', group: 'pemicu', order: 16, build: buildFiringPin, row: 'A',
    desc: 'Batang baja yang membuka katup buang saat sear dilepas.' },
  { id: 'pin-collar', name: 'Kerah Kecil', nameEn: 'Small collar', group: 'pemicu', order: 16, build: buildPinCollar, row: 'A',
    desc: 'Kerah kuningan kecil pemandu pin penembak.' },
  { id: 'oring-pin', name: 'O-ring Pin Penembak', nameEn: 'Firing pin O-ring', group: 'pemicu', order: 16, build: buildPinORing, row: 'A',
    desc: 'Karet penyegel di sekeliling pin penembak.' },
  { id: 'inlet-ball', name: 'Bola Katup Masuk', nameEn: 'Inlet ball', group: 'katup', order: 17, build: buildInletBall, row: 'A',
    desc: 'Bola baja katup satu arah: udara masuk dari pompa, tertahan saat menembak.' },
  { id: 'inlet-spring', name: 'Pegas Katup Masuk', nameEn: 'Inlet spring', group: 'katup', order: 17, build: buildInletSpring, row: 'A',
    desc: 'Pegas kecil yang menekan bola katup masuk.' },
  { id: 'delrin-seat', name: 'Dudukan Delrin', nameEn: 'Delrin inlet seat', group: 'katup', order: 17, build: buildSeat, row: 'A',
    desc: 'Dudukan putih lunak tempat bola menutup rapat.' },
  { id: 'slotted-collar', name: 'Kerah Beralur', nameEn: 'Slotted brass collar', group: 'katup', order: 17, build: buildSlottedCollar, row: 'A',
    desc: 'Kerah kuningan beralur yang mengunci dudukan delrin.' },
  { id: 'trigger', name: 'Pelatuk', nameEn: 'Trigger', group: 'pemicu', order: 18, build: buildTrigger,
    desc: 'Ditarik jari untuk menggerakkan sear.', explode: [-0.55, -1.0, 0] },
  { id: 'sear', name: 'Sear', nameEn: 'Sear', group: 'pemicu', order: 18, build: buildSear,
    desc: 'Pengait yang menahan pin penembak sampai pelatuk ditarik.', explode: [-1.0, -1.35, 0] },
  { id: 'bolt', name: 'Bolt', nameEn: 'Bolt', group: 'pemicu', order: 19, build: buildBolt,
    desc: 'Dibuka untuk memasukkan peluru ke breech, lalu ditutup.', explode: [-1.3, 1.05, 0] },
  { id: 'bolt-spring', name: 'Pegas Bolt', nameEn: 'Bolt spring', group: 'pemicu', order: 19, build: buildBoltSpring,
    desc: 'Pegas yang mengembalikan dan menahan bolt.', explode: [-1.3, 1.75, 0] },
  { id: 'bolt-knob', name: 'Knob Bolt', nameEn: 'Bolt knob', group: 'pemicu', order: 19, build: buildBoltKnob,
    desc: 'Gagang bulat di sisi kanan untuk menarik bolt.', explode: [-1.3, 0.55, 0] },
  { id: 'barrel', name: 'Laras & Pejera', nameEn: 'Barrel with muzzle and sights', group: 'laras', order: 20, build: buildBarrel,
    desc: 'Laras baja biru dengan cincin moncong, pejera depan berkap dan pejera belakang.', explode: [0, 1.8, 0] },
  { id: 'receiver', name: 'Receiver', nameEn: 'Receiver (breech unit)', group: 'luar', order: 99, build: buildReceiver,
    desc: 'Rumah mekanisme tempat bolt, sear, dan breech; menjadi dasar seluruh senapan.', explode: [0, 0, 0] },
];

const ROWS = {
  A: { y: -2.6, z: 0, cx: 0, gap: 0.2 },
};

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */
export function buildRifle(opts = {}) {
  const high = opts.detail !== 'low';
  const ctx = makeCtx(high);
  const root = new THREE.Group();
  root.name = 'sharp-innova';
  const pivot = new THREE.Object3D();
  pivot.name = 'pump-pivot';
  pivot.position.copy(PIVOT);
  root.add(pivot);

  const built = [];
  for (const def of PART_DEFS) {
    const P = new PartBuilder(def.id, ctx);
    def.build(P, ctx);
    const obj = new THREE.Group();
    obj.name = def.id;
    obj.add(P.group);
    (def.pivot ? pivot : root).add(obj);
    built.push({ def, obj, inner: P.group });
  }

  // centre the assembled rifle on the origin (shift inner content, keep part objects at identity)
  root.updateMatrixWorld(true);
  const centre = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
  for (const b of built) if (!b.def.pivot) b.inner.position.sub(centre);
  pivot.position.sub(centre);
  root.updateMatrixWorld(true);

  // assembled bounding boxes
  for (const b of built) {
    b.box = new THREE.Box3().setFromObject(b.obj);
    b.centre = b.box.getCenter(new THREE.Vector3());
  }

  // row layout for the internals
  for (const key of Object.keys(ROWS)) {
    const R = ROWS[key];
    const members = built.filter((b) => b.def.row === key).sort((a, b) => a.centre.x - b.centre.x);
    const widths = members.map((m) => m.box.max.x - m.box.min.x);
    const total = widths.reduce((s, w) => s + w, 0) + R.gap * (members.length - 1);
    let cursor = R.cx - total / 2;
    members.forEach((m, i) => {
      const tx = cursor + widths[i] / 2;
      cursor += widths[i] + R.gap;
      m.explode = new THREE.Vector3(tx - m.centre.x, R.y - m.centre.y, R.z - m.centre.z);
    });
  }

  const parts = built.map((b) => {
    const { def, obj } = b;
    const explode = b.explode || new THREE.Vector3(...def.explode);
    const anchor = new THREE.Vector3(b.centre.x, b.box.max.y, b.centre.z);
    obj.worldToLocal(anchor);
    obj.traverse((o) => { if (o.isMesh) o.userData.partId = def.id; });
    return {
      id: def.id, name: def.name, nameEn: def.nameEn, desc: def.desc, group: def.group, order: def.order,
      object: obj, explode, anchor,
    };
  });
  parts.sort((a, b) => a.order - b.order);

  const pump = {
    pivot,
    openAngle: OPEN_ANGLE,
    setOpen(t) { pivot.rotation.z = OPEN_ANGLE * Math.min(1, Math.max(0, t)); },
  };

  function dispose() {
    root.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => m.dispose());
      }
    });
    ctx.textures.forEach((t) => t.dispose());
  }

  return { root, parts, pump, dispose };
}

// Helper for tests/tools: returns pairs of parts whose exploded bounding boxes overlap.
export function auditExplode(rifle) {
  rifle.root.updateMatrixWorld(true);
  const items = rifle.parts.map((p) => ({
    id: p.id, box: new THREE.Box3().setFromObject(p.object).translate(p.explode),
  }));
  const out = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].box.clone().expandByScalar(-0.003);
      if (a.intersectsBox(items[j].box)) out.push([items[i].id, items[j].id]);
    }
  }
  return out;
}
