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
// Design coordinates: X along the rifle (muzzle +X), Y up with Y = 0 on the compression tube axis.
// All outlines below are traced from the real rifle's side-view photo (img/cut/10.webp, deskewed, scaled to 9.6 units long).
const TY = 0;                                      // compression tube axis height
const RT = 0.075;                                  // compression tube radius (traced)
const RB = 0.075;                                  // barrel radius (traced)
const BY = 0.15;                                   // barrel (bore) axis height (traced)
const K = 0.36;                                    // radial scale of valve / pump internals (old tube r = 0.2 -> new inner r)
const PIVOT = new THREE.Vector3(4.34, -0.09, 0);   // pump arm hinge at its FRONT end (design coordinates)
const OPEN_ANGLE = 1.4;                           // ~80 deg: handle hangs nearly perpendicular to the barrel (as in the owner photo)

// Traced wood outlines (design coordinates).
const ARM_PTS = [[1.200,-0.390],[1.600,-0.393],[2.000,-0.388],[2.250,-0.372],[2.430,-0.364],[2.500,-0.352],[2.538,-0.327],[2.559,-0.284],[2.561,-0.233],[2.549,-0.114],[2.531,-0.071],[2.493,-0.053],[1.500,-0.005],[1.000,0.020],[0.520,0.046],[0.491,0.041],[0.460,0.006],[0.337,-0.281],[0.318,-0.343],[0.325,-0.366],[0.335,-0.373],[0.410,-0.378],[0.612,-0.382],[0.900,-0.386]];
const STOCK_PTS = [[0.506,-0.075],[0.482,-0.075],[0.104,-0.075],[0.064,-0.075],[-0.038,-0.075],[-0.109,-0.075],[-0.180,-0.075],[-0.267,-0.075],[-0.496,-0.075],[-0.606,-0.075],[-0.803,-0.075],[-0.961,-0.075],[-1.056,-0.123],[-1.324,-0.115],[-1.403,-0.075],[-1.584,-0.083],[-1.702,-0.154],[-1.947,-0.359],[-2.042,-0.415],[-2.144,-0.446],[-2.278,-0.422],[-2.420,-0.304],[-3.485,-0.328],[-4.652,-0.415],[-4.676,-0.438],[-4.676,-0.564],[-4.597,-1.471],[-4.565,-1.503],[-4.344,-1.463],[-3.138,-1.116],[-2.751,-1.022],[-2.491,-1.014],[-2.144,-1.077],[-1.994,-1.085],[-1.939,-1.038],[-1.805,-0.785],[-1.789,-0.714],[-1.758,-0.683],[-1.631,-0.612],[-1.505,-0.596],[-1.284,-0.517],[-1.072,-0.517],[-0.977,-0.549],[-0.827,-0.549],[-0.780,-0.533],[-0.725,-0.549],[0.387,-0.525],[0.427,-0.509],[0.482,-0.446]];
// Hooded front sight silhouette (two ears with a notch), traced.
const SIGHT_PTS = [[4.696,0.287],[4.678,0.339],[4.644,0.408],[4.644,0.530],[4.626,0.556],[4.557,0.556],[4.505,0.513],[4.487,0.408],[4.435,0.408],[4.418,0.495],[4.383,0.547],[4.313,0.556],[4.261,0.530],[4.235,0.443],[4.192,0.356],[4.122,0.304],[4.122,0.269]];
const RCV = { x0: -1.40, x1: 0.213, y0: -0.075, y1: 0.225 };   // receiver box (traced)
const GUARD = { cx: -0.935, top: -0.53, bottom: -0.87, half: 0.275 };   // trigger guard loop centre-line (traced)

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const MAT = {
  blued: () => new THREE.MeshPhysicalMaterial({ color: 0x17191c, metalness: 0.8, roughness: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
  bluedPlate: () => new THREE.MeshPhysicalMaterial({ color: 0x24272c, metalness: 0.8, roughness: 0.5, clearcoat: 0.1 }),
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
  grad.addColorStop(0, '#8f5b3a'); grad.addColorStop(0.35, '#9b6741');
  grad.addColorStop(0.65, '#955f3c'); grad.addColorStop(1, '#8a5636');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // broad, very subtle growth bands, long and straight
  for (let i = 0; i < 16; i++) {
    const y0 = rnd() * H, h = 6 + rnd() * 26, amp = 1 + rnd() * 3, f = 0.0008 + rnd() * 0.002, ph = rnd() * 6.28;
    g.fillStyle = rnd() > 0.45 ? `rgba(60,24,12,${0.04 + rnd() * 0.07})` : `rgba(190,120,76,${0.04 + rnd() * 0.07})`;
    g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp);
    for (let x = W; x >= 0; x -= 16) g.lineTo(x, y0 + h + Math.sin(x * f + ph) * amp);
    g.closePath(); g.fill();
  }
  // natural grain: clustered, irregular spacing and width, gentle waviness drifting along the length
  let yy = rnd() * 6;
  while (yy < H) {
    const cluster = rnd() < 0.25;
    yy += cluster ? 1 + rnd() * 3 : 2 + rnd() * 14;
    const amp = 0.8 + rnd() * 4, f = 0.0006 + rnd() * 0.0025, ph = rnd() * 6.28, drift = (rnd() - 0.5) * 14;
    const a = 0.03 + rnd() * (cluster ? 0.22 : 0.12), lw = 0.4 + Math.pow(rnd(), 2) * 2.6;
    g.strokeStyle = `rgba(${48 + rnd() * 30},${18 + rnd() * 12},8,${a})`;
    g.lineWidth = lw;
    g.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const y = yy + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph * 2) * amp * 0.25 + drift * (x / W);
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  // a few darker figure streaks
  for (let k = 0; k < 7; k++) {
    const y0 = rnd() * H, x0 = rnd() * W * 0.8, len = 250 + rnd() * 700, h = 3 + rnd() * 9;
    const gr = g.createLinearGradient(x0, 0, x0 + len, 0);
    gr.addColorStop(0, 'rgba(45,16,7,0)'); gr.addColorStop(0.5, `rgba(45,16,7,${0.12 + rnd() * 0.12})`); gr.addColorStop(1, 'rgba(45,16,7,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(x0, y0);
    for (let x = 0; x <= len; x += 20) g.lineTo(x0 + x, y0 - Math.sin(x / len * PI) * h + Math.sin(x * 0.01 + k) * 1.5);
    for (let x = len; x >= 0; x -= 20) g.lineTo(x0 + x, y0 + Math.sin(x / len * PI) * h + Math.sin(x * 0.01 + k) * 1.5);
    g.closePath(); g.fill();
  }
  // short pores along the grain
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = `rgba(50,20,10,${0.05 + rnd() * 0.1})`;
    g.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 12, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  tex.repeat.set(0.18, 0.9);         // u = model X (along the grain), v = model Y; long grain, no mirror seam over the stock
  tex.offset.set(0.9, 0);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCtx(high) {
  const wood = makeWoodTexture();
  // real photo of the Sharp Innova wood (stock + pump handle), projected in side view
  let photo = null;
  try {
    photo = new THREE.TextureLoader().load(new URL('../img/innova-wood.webp?v=20261222d', import.meta.url).href);
    photo.colorSpace = THREE.SRGBColorSpace; photo.anisotropy = 4;
  } catch (e) { photo = null; }
  const ctx = {
    high,
    seg: high ? 48 : 16,
    seg2: high ? 24 : 10,
    curveSeg: high ? 24 : 8,
    bevSeg: high ? 4 : 3,
    wood,
    photo,
    textures: [wood, photo].filter(Boolean),
    mat(key) {
      if ((key === 'walnut' || key === 'walnutB') && ctx.photo) {
        return new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: ctx.photo, metalness: 0, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 });
      }
      if (key === 'walnut' || key === 'walnutB') {
        let map = wood;
        if (wood && key === 'walnutB') {                      // forend: own offset so its u range stays inside one tile
          if (!ctx.woodB) { ctx.woodB = wood.clone(); ctx.woodB.offset.set(0.6, 0.3); ctx.woodB.needsUpdate = true; ctx.textures.push(ctx.woodB); }
          map = ctx.woodB;
        }
        return new THREE.MeshPhysicalMaterial({
          color: wood ? 0xc9aea0 : 0x86472a, map, bumpMap: map, bumpScale: 0.1,
          metalness: 0, roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5,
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
function bevExtrude(shape, depth, bev, c, bevT = bev) {
  const d = Math.max(depth - 2 * bevT, 0.001);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: d, curveSegments: c.curveSeg,
    bevelEnabled: bev > 0, bevelThickness: bevT, bevelSize: bev, bevelOffset: -bev, bevelSegments: c.bevSeg,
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
function shapeFromPts(pts, dx = 0, dy = 0) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x - dx, y - dy) : s.moveTo(x - dx, y - dy)));
  s.closePath();
  return s;
}

function buildReceiver(P, c) {
  // low, long, slightly rounded box (traced): top just above the barrel top line
  const { x0, x1, y0, y1 } = RCV, W = 0.25;
  P.add(bevExtrude(rrect(x0, y0, x1, y1, 0.035), W, 0.035, c), 'blued');
  for (const s of [1, -1]) {
    // thin side plate (the perforated panel of the photo)
    P.add(bevExtrude(rrect(x0 + 0.07, y0 + 0.035, x1 - 0.09, y1 - 0.035, 0.02), 0.02, 0.006, c), 'bluedPlate', [0, 0, s * (W / 2 + 0.002)]);
    // fine horizontal ribbing on the recessed panel + shield lock plate (reference photo)
    const zf = s * (W / 2 + 0.0125);
    if (c.high) for (let i = 0; i < 12; i++) P.add(new THREE.BoxGeometry(x1 - x0 - 0.32, 0.004, 0.004), 'bluedPlate', [(x0 + x1) / 2 - 0.02, y0 + 0.06 + i * 0.0105, zf]);
    const sh = shapeFromPts([[-0.075, y1 - 0.045], [0.075, y1 - 0.045], [0.075, y1 - 0.09], [0.035, y1 - 0.15], [-0.035, y1 - 0.15], [-0.075, y1 - 0.09]], 0.77, 0);
    P.add(bevExtrude(sh, 0.026, 0.006, c), 'bluedPlate', [0, 0, s * (W / 2 + 0.006)]);
    P.add(new THREE.BoxGeometry(0.06, 0.012, 0.004), 'slot', [-0.77, y1 - 0.085, zf + s * 0.012]);
  }
  // bolt slot on the right side
  P.add(new THREE.BoxGeometry(0.5, 0.025, 0.012), 'slot', [-0.75, BY, -W / 2 - 0.0005]);
  // thin collar where the barrel enters the receiver
  P.add(latheX(tubeLoop(0.19, 0.25, RB + 0.008, RB - 0.012, 0.006), c.seg), 'blued', [0, BY, 0]);
}

function buildBarrel(P, c) {
  const S = c.seg;
  // barrel: from inside the receiver to the muzzle
  P.add(latheX([[-1.2, 0], [-1.2, RB], [4.70, RB], [4.70, 0]], S), 'blued', [0, BY, 0]);
  // small crown bump at the muzzle + bore
  P.add(latheX([[4.70, 0], [4.70, 0.058], [4.78, 0.055], [4.80, 0.042], [4.80, 0]], S), 'blued', [0, BY, 0]);
  P.add(new THREE.CircleGeometry(0.03, c.seg2).rotateY(PI / 2), 'slot', [4.801, BY, 0]);
  // small hooded front sight (traced silhouette: two ears with a notch)
  // muzzle clamp block spanning both tubes + knurled front-sight hood on top (from reference photos)
  const yb = TY - RT - 0.012, yt = BY + RB + 0.012;
  P.add(bevExtrude(rrect(4.31, yb, 4.68, yt, 0.045), 0.19, 0.012, c), 'bluedPlate');
  P.add(bevExtrude(rrect(4.44, yt - 0.01, 4.64, yt + 0.16, 0.012), 0.17, 0.01, c), 'blued');
  if (c.high) for (let i = 0; i < 4; i++) P.add(new THREE.BoxGeometry(0.012, 0.05, 0.176), 'slot', [4.475 + i * 0.05, yt + 0.145, 0]);
  for (const s of [1, -1]) P.add(cylZ(0.014, 0.01, 12), 'steelDark', [4.60, yb + 0.07, s * 0.097]);
  // pump link: flat wedge bar under the pump tube, thick at the handle end, thin at the muzzle
  // thin raised rail on the receiver top + brass rear sight leaf
  P.add(bevExtrude(rrect(-1.36, RCV.y1 - 0.01, -0.10, RCV.y1 + 0.02, 0.01), 0.12, 0.01, c), 'blued');
  if (c.high) for (let i = 0; i < 9; i++) P.add(new THREE.BoxGeometry(0.03, 0.01, 0.125), 'slot', [-1.28 + i * 0.13, RCV.y1 + 0.02, 0]);
  const leafOLD = shapeFromPts([[-0.86, 0.335], [-0.98, 0.375], [-1.08, 0.40], [-1.2, 0.425], [-1.32, 0.43], [-1.32, 0.335]], 0, 0.11);
  // flip wire rear sight: knob + wire loop (reference photo)
  const yr = RCV.y1 + 0.03;
  P.add(cylZ(0.03, 0.05, 14).rotateX(0), 'blued', [-1.17, yr + 0.115, 0]);
  const wire = new THREE.CatmullRomCurve3([[-1.40, yr, 0], [-1.41, yr + 0.2, 0], [-1.39, yr + 0.07, 0], [-1.17, yr + 0.115, 0], [-0.98, yr + 0.11, 0], [-0.95, yr + 0.04, 0], [-0.96, yr, 0]].map((p) => new THREE.Vector3(...p)));
  P.add(new THREE.TubeGeometry(wire, c.high ? 40 : 16, 0.011, 6, false), 'bluedPlate');
  P.add(new THREE.BoxGeometry(0.07, 0.03, 0.05), 'blued', [-1.40, yr, 0]);
  // round threaded cap protruding from the rear of the receiver
  P.add(latheX([[0, 0.068], [0.2, 0.068], [0.2, 0]], c.seg), 'blued', [RCV.x0 - 0.2, RCV.y1 - 0.10, 0]);
  if (c.high) for (let k = 0; k < 4; k++) P.add(latheX(tubeLoop(0.012 + k * 0.04, 0.026 + k * 0.04, 0.072, 0.064, 0.003), c.seg), 'bluedPlate', [RCV.x0 - 0.2, RCV.y1 - 0.10, 0]);
}

function buildTube(P, c) {
  P.add(latheX(tubeLoop(-1.30, 4.68, RT, RT - 0.018, 0.008), c.seg), 'blued', [0, TY, 0]);
  if (c.high) for (const x of [1.3, 3.6]) P.add(ringX(RT, 0.005, c.seg), 'bluedPlate', [x, TY, 0]);
  // long slot on the underside where the anak stang pin rides inside the tube
  P.add(new THREE.BoxGeometry(2.5, 0.014, 0.1), 'steelDark', [2.7, TY - RT + 0.002, 0]);
  if (c.high) for (const z of [-0.058, 0.058]) P.add(new THREE.BoxGeometry(2.5, 0.016, 0.014), 'bluedPlate', [2.7, TY - RT + 0.002, z]);
}

function buildFrontUnit(P, c) {
  // slim muzzle clamp band holding barrel + tube
  P.add(latheX(tubeLoop(4.28, 4.38, RT + 0.01, RT - 0.01, 0.006), c.seg), 'bluedPlate', [0, TY, 0]);
  P.add(latheX(tubeLoop(4.28, 4.38, RB + 0.01, RB - 0.01, 0.006), c.seg), 'bluedPlate', [0, BY, 0]);
  P.add(new THREE.BoxGeometry(0.1, 0.05, 0.1), 'bluedPlate', [4.33, (TY + RT + BY - RB) / 2, 0]);
}

function buildArm(P, c) {
  // pivot-local coords (hinge at the FRONT end, wood extends to -X): plain flat rectangular pump handle, square ends, two small holes
  const x0 = 0.60 - PIVOT.x, x1 = 2.87 - PIVOT.x, y0 = -0.525 - PIVOT.y, y1 = -0.075 - PIVOT.y;
  P.add(photoUV(smoothNormals(bevExtrude(rrect(x0, y0, x1, y1, 0.02), 0.30, 0.025, c, 0.03)), (x, y) => armUV(x + PIVOT.x, y + PIVOT.y), armUV(1.7, -0.28)), 'walnutB');
  // pump link: flat wedge bar from the handle front up to the muzzle-block hinge; swings with the handle
  P.add(bevExtrude(shapeFromPts([[2.28, TY - RT], [2.86, TY - RT - 0.105], [4.34, TY - RT - 0.03], [4.34, TY - RT]], PIVOT.x, PIVOT.y), 0.12, 0.01, c), 'bluedPlate');
}


/* Anak stang: thin flat link rods from a rivet on the steel pump arm to a slider pin under the pump tube.
   The slider moves along the tube while the arm swings (fixed rod length). All in pivot-local coords. */
const AS_R = [3.04, -0.14], AS_SY = -0.045, AS_L = 1.4;
function buildAnakStang(P, c) {
  const L = AS_L, rod = new THREE.Group(), slider = new THREE.Group();
  for (const z of [0.078]) {
    rod.add(P.add(bevExtrude(rrect(-0.05, -0.05, L + 0.05, 0.05, 0.05), 0.026, 0.005, c), 'bluedPlate', [0, 0, z]));
    const head = P.add(new THREE.CylinderGeometry(0.04, 0.04, 0.02, c.high ? 20 : 10).rotateX(PI / 2), 'steel', [0, 0, z + Math.sign(z) * 0.022]);
    rod.add(head);
    const head2 = P.add(new THREE.CylinderGeometry(0.034, 0.034, 0.02, c.high ? 20 : 10).rotateX(PI / 2), 'steel', [L, 0, z + Math.sign(z) * 0.022]);
    rod.add(head2);
  }
  rod.add(P.add(new THREE.CylinderGeometry(0.018, 0.018, 0.15, 10).rotateX(PI / 2), 'steelDark', [0, 0, 0.0]));
  slider.add(P.add(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10).rotateX(PI / 2), 'steelDark', [0, 0, 0.012]));
  slider.add(P.add(new THREE.BoxGeometry(0.13, 0.03, 0.09), 'steel', [0, -0.012, 0]));
  P.group.add(rod, slider);
  const R = [AS_R[0] - PIVOT.x, AS_R[1] - PIVOT.y];
  P.group.userData.update = (th) => {
    const cs = Math.cos(th), sn = Math.sin(th);
    const rx = R[0] * cs - R[1] * sn, ry = R[0] * sn + R[1] * cs;
    const dy = (AS_SY - PIVOT.y) - ry, dx = Math.sqrt(Math.max(0, L * L - dy * dy));
    const sx = rx - dx, sy = AS_SY - PIVOT.y;
    const lx = sx * cs + sy * sn, ly = -sx * sn + sy * cs;
    rod.position.set(R[0], R[1], 0);
    rod.rotation.z = Math.atan2(ly - R[1], lx - R[0]);
    slider.position.set(lx, ly, 0);
    slider.rotation.z = -th;
  };
  P.group.userData.update(0);
}

// Stock thickness taper (z): full at the butt, slimmer from the wrist forward.
function stockZ(x) {
  const ss = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  return 1 - 0.17 * ss(-3.9, -2.5, x);
}

// planar side-view UVs onto the wood photo atlas (see img/innova-wood.webp, 990x250 crop)
function photoUV(g, f, wall) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const side = n && Math.abs(n.getZ(i)) < 0.55;           // end-grain / edge walls: flat wood tone (avoids smeared edge pixels)
    const [u, v] = side && wall ? wall : f(p.getX(i), p.getY(i));
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
const stockUV = (x, y) => [(28 + (x + 4.652) * 126.8 - 10) / 990, 1 - (327 - (y - 0.106) * 126.8 - 340) / 250];
const armUV = (x, y) => [(691 + (x - 0.60) / 2.27 * 299 - 10) / 990, 1 - (364 + (-0.075 - y) / 0.41 * 75 - 340) / 250];

function buildStock(P, c) {
  // traced stock + fore-stock: wedge-like, slim wrist, top line dropping from the receiver, semi-pistol grip underside
  let g = bevExtrude(shapeFromPts(STOCK_PTS), 0.36, 0.07, c, 0.08);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * 0.92);
  g = smoothNormals(g);
  photoUV(g, stockUV, stockUV(-3.3, -0.75));
  P.add(g, 'walnut');
}

function buildGuard(P, c) {
  // rounded loop (tube along a rounded path) + flat strap under the wood
  const { cx, top, bottom, half } = GUARD;
  const pts = [[cx - half, top + 0.03], [cx - half, bottom + 0.1], [cx - half + 0.04, bottom + 0.03], [cx - half + 0.1, bottom], [cx + half - 0.1, bottom], [cx + half - 0.04, bottom + 0.03], [cx + half, bottom + 0.1], [cx + half, top + 0.03]]
    .map((p) => new THREE.Vector3(p[0], p[1], 0));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  P.add(new THREE.TubeGeometry(curve, c.high ? 56 : 24, 0.016, c.high ? 10 : 6, false), 'blued');
  P.add(bevExtrude(rrect(cx - 0.52, top - 0.05, cx + 0.52, top + 0.005, 0.02), 0.09, 0.012, c), 'blued');
}

function buildTrigger(P, c) {
  const s = shapeFromPts([[-0.95, -0.30], [-1.05, -0.30], [-1.06, -0.43], [-1.03, -0.56], [-0.98, -0.68], [-0.94, -0.65], [-0.985, -0.50], [-0.94, -0.40]], 0, 0.14);
  P.add(bevExtrude(s, 0.035, 0.007, c), 'blued');
  if (c.high) P.add(cylZ(0.016, 0.07, 14), 'steelDark', [-1.0, -0.46, 0]);
}

function buildSear(P, c) {
  const s = shapeFromPts([[-1.25, -0.18], [-0.80, -0.18], [-0.80, -0.02], [-0.90, -0.02], [-0.90, -0.10], [-1.25, -0.10]]);
  holeCircle(s, -1.15, -0.14, 0.02);
  P.add(bevExtrude(s, 0.06, 0.01, c), 'steelDark');
  if (c.high) P.add(cylZ(0.018, 0.09, 14), 'steel', [-1.15, -0.14, 0]);
}

function buildBolt(P, c) {
  P.axialB(latheX([[-2.42, 0.055], [-2.42, 0.075], [-2.40, 0.085], [-1.80, 0.085], [-1.76, 0.06], [-1.76, 0], [-2.12, 0], [-2.12, 0.055], [-2.42, 0.055]], c.seg), 'steel');
  P.add(cylZ(0.022, 0.2, c.seg2), 'steel', [-2.2, BY, -0.17]);
  if (c.high) P.axialB(latheX(tubeLoop(-2.3, -2.26, 0.09, 0.06, 0.004), c.seg), 'steelDark');
}

function buildBoltKnob(P, c) {
  const pts = [[0, 0], [0, 0.026], [0.04, 0.026]];
  const n = c.high ? 14 : 7;
  for (let i = 0; i <= n; i++) {
    const u = 0.03 + (0.14 * i) / n;
    pts.push([u, 0.065 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.1) / 0.07, 2)))]);
  }
  P.add(latheNZ(pts, c.seg), 'blued', [-2.2, BY, -0.27]);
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
    P.add(cylZ(0.012, 0.15, 16), 'slot', [0.33, TY, 0]);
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
  const A = new THREE.Vector2(2.05, TY), B = new THREE.Vector2(2.40, TY);   // inside the tube: hidden when closed or open
  const len = A.distanceTo(B), ang = Math.atan2(B.y - A.y, B.x - A.x), r = 0.04;
  const s = new THREE.Shape();
  s.moveTo(0, -r); s.lineTo(len, -r); s.absarc(len, 0, r, -PI / 2, PI / 2, false);
  s.lineTo(0, r); s.absarc(0, 0, r, PI / 2, PI * 1.5, false);
  holeCircle(s, 0, 0, 0.02); holeCircle(s, len, 0, 0.02);
  P.add(bevExtrude(s, 0.04, 0.008, c).rotateZ(ang), 'steel', [A.x, A.y, 0]);
}
function buildHingePin(P, c) {
  P.add(latheZ([[-0.158, 0], [-0.158, 0.03], [-0.148, 0.03], [0.148, 0.03], [0.158, 0.03], [0.158, 0]], c.seg2), 'bluedPlate', [PIVOT.x, PIVOT.y, 0]);
}
function buildCirclip(P, c) {
  P.add(new THREE.TorusGeometry(0.028, 0.007, 8, c.high ? 32 : 14, PI * 1.75).rotateZ(0.5), 'blued', [PIVOT.x, PIVOT.y, 0.158]);
}
function buildConnPin(P, c) {
  P.add(latheZ([[-0.07, 0], [-0.07, 0.025], [0.06, 0.025], [0.06, 0.032], [0.07, 0.032], [0.07, 0]], c.seg2), 'steel', [2.05, TY, 0]);
}
function buildFrontPin(P, c) {
  P.add(latheZ(tubeLoop(-0.075, 0.075, 0.03, 0.018, 0.004), c.seg2), 'steelDark', [2.80, TY, 0]);
}
function buildGuardScrew(P, c) {
  // crosshead screw seen inside the guard loop, in front of the trigger; head below, shank up into the receiver
  const pts = [[-0.045, 0], [-0.045, 0.04], [-0.035, 0.058], [-0.01, 0.062], [0, 0.05], [0, 0.028], [0.26, 0.028], [0.26, 0]];
  P.add(latheY(pts, c.seg2), 'steel', [-0.80, -0.365, 0]);
  if (c.high) {
    P.add(new THREE.BoxGeometry(0.07, 0.006, 0.012), 'slot', [-0.80, -0.411, 0]);
    P.add(new THREE.BoxGeometry(0.012, 0.006, 0.07), 'slot', [-0.80, -0.411, 0]);
  }
}
function buildCollar(P, c) {
  P.add(latheY(tubeLoop(-0.16, -0.08, 0.07, 0.03, 0.01), c.seg), 'brass', [-0.55, -0.14, 0]);
}
function buildStud(P, c) {
  P.add(latheY(threadPts(-0.1, 0.14, 0.03, 0.006, 0.03, c.high), c.seg2), 'steel', [-0.55, -0.20, 0]);
}
function buildGrub(P, c) {
  P.add(latheY(threadPts(-0.06, 0.10, 0.035, 0.007, 0.028, c.high), c.seg2), 'steelDark', [-1.6, -0.20, 0]);
  if (c.high) P.add(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), 'slot', [-1.6, -0.258, 0]);
}
function buildSquareNut(P, c) {
  const s = rrect(-0.08, -0.08, 0.08, 0.08, 0.008);
  holeCircle(s, 0, 0, 0.036);
  P.add(bevExtrude(s, 0.05, 0.006, c).rotateX(-PI / 2), 'steel', [-1.6, -0.195, 0]);
}
function buildSpacerWasher(P, c) {
  P.add(latheY(tubeLoop(-0.04, 0.0, 0.085, 0.038, 0.004), c.seg), 'brassDull', [-1.6, -0.22, 0]);
}
function buildORingBreech(P, c) { P.add(ringX(0.07, 0.009, c.seg), 'rubber', [-1.25, TY, 0]); }
function buildORingPort(P, c) { P.add(ringY(0.03, 0.008, c.seg2), 'rubber', [-0.5, 0.10, 0]); }

/* ------------------------------------------------------------------ */
/* Part table                                                          */
/* ------------------------------------------------------------------ */
// explode: [dx,dy,dz] offset in root space, or at:[x,y] target centre in root space, or row:'A' => auto-slotted (axial order, even gaps) into one tidy row beneath the rifle.
const PART_DEFS = [
  { id: 'front-pin', name: 'Pin Berongga Depan', nameEn: 'Front hollow pin', group: 'luar', order: 2, build: buildFrontPin,
    desc: 'Pin berongga yang mengunci unit depan pada tabung kompresi.', at: [5.9, 1.5] },
  { id: 'hinge-pin', name: 'Pin Engsel', nameEn: 'Hinge pin', group: 'pompa', order: 3, build: buildHingePin,
    desc: 'Poros tempat tuas pompa berayun di unit depan.', at: [5.9, 0.7] },
  { id: 'circlip', name: 'Circlip', nameEn: 'Circlip', group: 'pompa', order: 3, build: buildCirclip,
    desc: 'Cincin pengunci yang menahan pin engsel agar tidak lepas.', at: [6.4, 0.7] },
  { id: 'front-unit', name: 'Unit Depan', nameEn: 'Front unit', group: 'luar', order: 4, build: buildFrontUnit,
    desc: 'Klem tipis di moncong yang menyatukan laras dan tabung kompresi.', explode: [1.1, 0, 0] },
  { id: 'pump-arm', name: 'Anak Stang Depan', nameEn: 'Front link (pump handle)', group: 'pompa', order: 4, build: buildArm, pivot: true,
    desc: 'Anak stang yang besar di depan, lengkap dengan gagang kayu tempat tangan memompa. Berengsel di blok moncong dan diayun turun untuk memompa udara ke tabung kompresi.', explode: [0.3, -1.3, 0] },
  { id: 'anak-stang', name: 'Anak Stang Belakang', nameEn: 'Rear link rod (anak stang)', group: 'pompa', order: 4, build: buildAnakStang, pivot: true,
    desc: 'Batang pipih kecil yang menyambung anak stang depan (tuas pompa) ke pin di dalam slot tabung. Saat tuas dibuka, batang ini menarik pin sepanjang slot sehingga piston pompa ikut bergerak.', explode: [-0.5, -1.9, 0] },
  { id: 'conn-pin', name: 'Pin Penghubung', nameEn: 'Connecting pin', group: 'pompa', order: 5, build: buildConnPin,
    desc: 'Menyambung tuas pompa dengan underlever.', at: [5.9, -0.2] },
  { id: 'underlever', name: 'Underlever', nameEn: 'Underlever link', group: 'pompa', order: 5, build: buildUnderlever,
    desc: 'Batang penghubung yang meneruskan gerak tuas ke batang piston.', at: [6.3, -0.9] },
  { id: 'pump-rod', name: 'Batang Piston Pompa', nameEn: 'Pump rod, hinge end & lock nuts', group: 'pompa', order: 6, build: buildRod, row: 'A',
    desc: 'Batang baja dengan ujung engsel kuningan dan mur pengunci; mendorong kepala pompa.' },
  { id: 'pump-seal', name: 'Seal Kepala Pompa', nameEn: 'Pump head seal (parachute)', group: 'pompa', order: 7, build: buildSeal, row: 'A',
    desc: 'Seal oranye berbentuk parasut yang menahan udara saat dikompresi.' },
  { id: 'guard-screw', name: 'Sekrup Pelindung Pelatuk', nameEn: 'Trigger-guard crosshead screw', group: 'luar', order: 8, build: buildGuardScrew,
    desc: 'Sekrup kepala silang yang memegang pelindung pelatuk.', at: [-1.0, -1.95] },
  { id: 'stock', name: 'Popor', nameEn: 'Stock with buttplate', group: 'luar', order: 8, build: buildStock,
    desc: 'Popor kayu polos berpegangan pistol landai, menyatu dengan kayu depan di bawah receiver dan tabung.', explode: [-1.9, -0.3, 0] },
  { id: 'trigger-guard', name: 'Pelindung Pelatuk', nameEn: 'Trigger guard', group: 'pemicu', order: 9, build: buildGuard,
    desc: 'Lengkung baja yang melindungi pelatuk dari sentuhan tak sengaja.', at: [0.4, -2.0] },
  { id: 'brass-collar', name: 'Kerah Kuningan', nameEn: 'Brass collar', group: 'luar', order: 10, build: buildCollar,
    desc: 'Kerah kuningan di depan pelatuk, dudukan baut berulir.', at: [-2.0, -1.95] },
  { id: 'threaded-stud', name: 'Baut Berulir', nameEn: 'Threaded stud', group: 'luar', order: 10, build: buildStud,
    desc: 'Baut berulir yang menahan kerah dan pelindung pelatuk.', at: [-1.5, -1.95] },
  { id: 'grub-screw', name: 'Sekrup Grub', nameEn: 'Grub screw', group: 'luar', order: 11, build: buildGrub,
    desc: 'Sekrup tanpa kepala yang mengunci tabung kompresi pada receiver.', at: [-3.5, -1.95] },
  { id: 'square-nut', name: 'Mur Kotak', nameEn: 'Square nut', group: 'luar', order: 11, build: buildSquareNut,
    desc: 'Mur persegi pengunci sekrup grub.', at: [-3.0, -1.95] },
  { id: 'spacer-washer', name: 'Spacer', nameEn: 'Spacer washer', group: 'luar', order: 11, build: buildSpacerWasher,
    desc: 'Cincin pengatur jarak di bawah mur kotak.', at: [-2.5, -1.95] },
  { id: 'compression-tube', name: 'Tabung Kompresi', nameEn: 'Compression tube', group: 'pompa', order: 12, build: buildTube,
    desc: 'Tabung baja tempat udara dikompresi oleh kepala pompa.', explode: [0, 1.1, 0] },
  { id: 'oring-breech', name: 'O-ring Breech', nameEn: 'Breech O-ring', group: 'katup', order: 12, build: buildORingBreech,
    desc: 'Karet penyegel antara tabung dan breech.', at: [-2.3, 1.3] },
  { id: 'oring-port', name: 'O-ring Lubang Transfer', nameEn: 'Transfer port O-ring', group: 'katup', order: 12, build: buildORingPort,
    desc: 'Menyegel lubang transfer udara menuju breech laras.', at: [-2.3, 1.9] },
  { id: 'valve-back-guide', shift: [0.42, 0], name: 'Pemandu Belakang Katup Buang', nameEn: 'Exhaust valve back guide', group: 'katup', order: 13, build: buildBackGuide, row: 'A',
    desc: 'Pemandu di belakang katup tempat sear menahan pin penembak.' },
  { id: 'exhaust-spring', shift: [0.42, 0], name: 'Pegas Katup Buang', nameEn: 'Exhaust valve spring', group: 'katup', order: 14, build: buildExhaustSpring, row: 'A',
    desc: 'Pegas heliks yang menutup katup buang.' },
  { id: 'spacer-sleeve', shift: [0.42, 0], name: 'Selongsong Spacer', nameEn: 'Spacer sleeve', group: 'katup', order: 14, build: buildSleeve, row: 'A',
    desc: 'Selongsong yang mengatur jarak dan memandu pegas.' },
  { id: 'bumper', shift: [0.42, 0], name: 'Bumper', nameEn: 'Bumper', group: 'katup', order: 14, build: buildBumper, row: 'A',
    desc: 'Peredam karet di ujung gerak katup buang.' },
  { id: 'air-chamber', shift: [0.42, 0], name: 'Ruang Udara Kuningan', nameEn: 'Brass air chamber', group: 'katup', order: 15, build: buildAirChamber, row: 'A',
    desc: 'Ruang kuningan tempat udara bertekanan ditampung sebelum ditembakkan.' },
  { id: 'valve-guide-block', shift: [0.42, 0], name: 'Blok Pemandu Katup', nameEn: 'Brass valve guide block', group: 'katup', order: 15, build: buildGuideBlock, row: 'A',
    desc: 'Blok kuningan yang mengarahkan aliran udara dan menampung bola katup.' },
  { id: 'oring-chamber', shift: [0.42, 0], name: 'O-ring Ruang Udara', nameEn: 'Air chamber O-ring', group: 'katup', order: 15, build: buildChamberORing, row: 'A',
    desc: 'Karet penyegel pada ruang udara kuningan.' },
  { id: 'firing-pin', shift: [0.42, 0], name: 'Pin Penembak', nameEn: 'Firing pin', group: 'pemicu', order: 16, build: buildFiringPin, row: 'A',
    desc: 'Batang baja yang membuka katup buang saat sear dilepas.' },
  { id: 'pin-collar', shift: [0.42, 0], name: 'Kerah Kecil', nameEn: 'Small collar', group: 'pemicu', order: 16, build: buildPinCollar, row: 'A',
    desc: 'Kerah kuningan kecil pemandu pin penembak.' },
  { id: 'oring-pin', shift: [0.42, 0], name: 'O-ring Pin Penembak', nameEn: 'Firing pin O-ring', group: 'pemicu', order: 16, build: buildPinORing, row: 'A',
    desc: 'Karet penyegel di sekeliling pin penembak.' },
  { id: 'inlet-ball', shift: [0.42, 0], name: 'Bola Katup Masuk', nameEn: 'Inlet ball', group: 'katup', order: 17, build: buildInletBall, row: 'A',
    desc: 'Bola baja katup satu arah: udara masuk dari pompa, tertahan saat menembak.' },
  { id: 'inlet-spring', shift: [0.42, 0], name: 'Pegas Katup Masuk', nameEn: 'Inlet spring', group: 'katup', order: 17, build: buildInletSpring, row: 'A',
    desc: 'Pegas kecil yang menekan bola katup masuk.' },
  { id: 'delrin-seat', shift: [0.42, 0], name: 'Dudukan Delrin', nameEn: 'Delrin inlet seat', group: 'katup', order: 17, build: buildSeat, row: 'A',
    desc: 'Dudukan putih lunak tempat bola menutup rapat.' },
  { id: 'slotted-collar', shift: [0.42, 0], name: 'Kerah Beralur', nameEn: 'Slotted brass collar', group: 'katup', order: 17, build: buildSlottedCollar, row: 'A',
    desc: 'Kerah kuningan beralur yang mengunci dudukan delrin.' },
  { id: 'trigger', name: 'Pelatuk', nameEn: 'Trigger', group: 'pemicu', order: 18, build: buildTrigger,
    desc: 'Ditarik jari untuk menggerakkan sear.', at: [-0.4, -2.0] },
  { id: 'sear', name: 'Sear', nameEn: 'Sear', group: 'pemicu', order: 18, build: buildSear,
    desc: 'Pengait yang menahan pin penembak sampai pelatuk ditarik.', at: [-4.2, -1.95] },
  { id: 'bolt', shift: [1.12, 0], name: 'Bolt', nameEn: 'Bolt', group: 'pemicu', order: 19, build: buildBolt,
    desc: 'Dibuka untuk memasukkan peluru ke breech, lalu ditutup.', at: [-3.5, 1.5] },
  { id: 'bolt-spring', shift: [1.12, 0], name: 'Pegas Bolt', nameEn: 'Bolt spring', group: 'pemicu', order: 19, build: buildBoltSpring,
    desc: 'Pegas yang mengembalikan dan menahan bolt.', at: [-3.5, 2.0] },
  { id: 'bolt-knob', shift: [1.12, 0], name: 'Knob Bolt', nameEn: 'Bolt knob', group: 'pemicu', order: 19, build: buildBoltKnob,
    desc: 'Gagang bulat di sisi kanan untuk menarik bolt.', at: [-3.5, 1.0] },
  { id: 'barrel', name: 'Laras & Pejera', nameEn: 'Barrel with muzzle and sights', group: 'laras', order: 20, build: buildBarrel,
    desc: 'Laras baja biru dengan cincin moncong, pejera depan berkap dan pejera belakang.', explode: [0, 1.9, 0] },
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
    if (def.shift) P.group.position.set(def.shift[0], def.shift[1], 0);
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
    const explode = b.explode || (def.at ? new THREE.Vector3(def.at[0] - b.centre.x, def.at[1] - b.centre.y, 0) : new THREE.Vector3(...def.explode));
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
    setOpen(t) {
      pivot.rotation.z = OPEN_ANGLE * Math.min(1, Math.max(0, t));
      const as = built.find((b) => b.def.id === 'anak-stang');
      if (as) as.inner.userData.update(pivot.rotation.z);
    },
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
