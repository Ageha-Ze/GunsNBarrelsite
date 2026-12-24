import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRifle, GROUP_COLORS, GROUP_LABELS } from './rifle.js?v=20261224c';

/* ------------------------------------------------------------------ */
/* Timeline constants (seconds)                                        */
/* ------------------------------------------------------------------ */
const INTRO = 3, PUMP = 3, HOLD = 10, END = 2;
/* cinematic cast-off: parts launch in a rapid overlapping cascade (one every STAG s, each flight lasts DUR s) */
const STAG = 0.34, DUR = 3.4, RSTAG = 0.14, RDUR = 1.6;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const HOLD_W = 2.2; /* scroll weight of the exploded-hold segment */
/* pump linkage parts come off without the generic upward arc / tumble, so nothing swings up over the barrel */
const PUMP_LINK = new Set(['pump-arm', 'anak-stang', 'underlever', 'conn-pin', 'hinge-pin', 'circlip']);
const LEVER_SWING = 0.8; /* rad, peak downward swing of the lever about its front hinge while it detaches */
const CARD_FADE = 0.16; /* scroll units a step card takes to fade in / out at its segment edges */
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const IDLE_RESUME_MS = 4000;
const NARROW = 720;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapPi = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const fmtTime = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function el(tag, cls, parent, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
function svgEl(tag, attrs, parent) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h2v14H7zM20 5.5v13L10.5 12z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5h2v14h-2zM4 5.5v13L13.5 12z" fill="currentColor"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
};

function ensureCss() {
  try {
    if (document.querySelector('link[href*="showcase.css"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL('../css/showcase.css', import.meta.url).href;
    document.head.appendChild(l);
  } catch (e) { /* ignore */ }
}

function groupCss(g) {
  try { return '#' + new THREE.Color(GROUP_COLORS[g] ?? 0xcccccc).getHexString(); } catch (e) { return '#cccccc'; }
}

function radialTexture(size, stops) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------------ */
let lastStepCount = 0;
export function getStepCount() { return lastStepCount; }

export function initShowcase(container, opts = {}) {
  ensureCss();
  const api = { play() {}, pause() {}, setProgress() {}, dispose() {} };
  if (!container) return api;

  const scrollMode = opts.mode === 'scroll';
  const outer = container;
  let track = null;
  if (scrollMode) {
    outer.textContent = '';
    outer.classList.add('sc-scroll-host');
    track = el('div', 'sc-scroll-track', outer);
    track.style.height = '600vh';
    container = el('div', 'sc-stage', track);
    container.classList.add('sc-scroll');
  }
  container.textContent = '';
  container.classList.add('sc-root');
  if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '0');
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', 'Animasi bongkar-pasang Sharp Innova');

  const loading = el('div', 'sc-loading', container);
  el('div', 'sc-spinner', loading);
  el('div', 'sc-loading-text', loading, 'Merakit model 3D…');

  let disposed = false;
  let impl = null;
  let buildTimer = setTimeout(() => {
    if (disposed) return;
    try {
      impl = build(container, Object.assign({}, opts, { _track: track }), loading);
    } catch (err) {
      console.error('[showcase]', err);
      showFallback(container, loading);
      if (track) { track.style.height = 'auto'; container.style.position = 'relative'; container.style.height = 'auto'; }
    }
  }, 40);

  api.play = () => impl && impl.play();
  api.pause = () => impl && impl.pause();
  api.setProgress = (p) => impl && impl.setProgress && impl.setProgress(p);
  api.dispose = () => {
    disposed = true;
    clearTimeout(buildTimer);
    if (impl) impl.dispose();
    impl = null;
    container.classList.remove('sc-root');
    if (scrollMode) { outer.textContent = ''; outer.classList.remove('sc-scroll-host'); }
  };
  return api;
}

function showFallback(container, loading) {
  if (loading && loading.parentNode) loading.remove();
  container.textContent = '';
  const f = el('div', 'sc-fallback', container);
  el('div', 'sc-fallback-icon', f, '⚠');
  el('h3', '', f, 'Tampilan 3D tidak tersedia');
  el('p', '', f, 'Peramban atau perangkat Anda belum mendukung WebGL, jadi animasi bongkar-pasang Sharp Innova tidak bisa ditampilkan. Coba perbarui peramban atau aktifkan akselerasi perangkat keras.');
}

/* ------------------------------------------------------------------ */
function build(container, opts, loadingEl) {
  /* ---------- renderer ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    showFallback(container, loadingEl);
    if (opts._track) { opts._track.style.height = 'auto'; container.style.position = 'relative'; container.style.height = 'auto'; }
    return { play() {}, pause() {}, setProgress() {}, dispose() { container.textContent = ''; } };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'sc-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.insertBefore(canvas, container.firstChild);

  const scrollMode = opts.mode === 'scroll';
  const track = opts._track || null;
  const cleanups = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };

  /* ---------- scene ---------- */
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomScene = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomScene, 0.04);
  scene.environment = envRT.texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;
  pmrem.dispose();
  roomScene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(4, 2, 12);

  const rifle = buildRifle({ detail: 'high' });
  scene.add(rifle.root);
  rifle.pump.setOpen(0);
  rifle.root.updateMatrixWorld(true);

  /* ---------- part data ---------- */
  const rootInv = new THREE.Matrix4().copy(rifle.root.matrixWorld).invert();
  const orders = [...new Set(rifle.parts.map((p) => p.order).filter((o) => o !== 99))].sort((a, b) => a - b);
  const N = orders.length;
  lastStepCount = N;
  const UP = new THREE.Vector3(0, 1, 0);
  const tmpM = new THREE.Matrix4();
  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();

  const PD = rifle.parts.map((p, idx) => {
    const obj = p.object;
    const m0 = new THREE.Matrix4().multiplyMatrices(rootInv, obj.matrixWorld);
    const A = new THREE.Vector3(), Q0 = new THREE.Quaternion(), S0 = new THREE.Vector3();
    m0.decompose(A, Q0, S0);
    let parentInv = null;
    if (obj.parent && obj.parent !== rifle.root) {
      parentInv = new THREE.Matrix4().multiplyMatrices(rootInv, obj.parent.matrixWorld).invert();
    }
    const box = new THREE.Box3().setFromObject(obj).applyMatrix4(rootInv);
    const exp = p.explode.clone();
    const axis = exp.clone().cross(UP);
    if (axis.lengthSq() < 1e-6) axis.set(0, 0, 1);
    axis.normalize();
    const meshes = [];
    const mats = new Map();
    obj.traverse((o) => {
      if (o.isMesh) {
        o.userData.partId = p.id;
        meshes.push(o);
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          if (m && !mats.has(m)) {
            mats.set(m, {
              m,
              hasEm: 'emissive' in m,
              e0: m.emissive ? m.emissive.clone() : null,
              ei0: m.emissiveIntensity,
              op0: m.opacity, tr0: m.transparent, dw0: m.depthWrite,
              c0: m.color ? m.color.clone() : null,
            });
          }
        });
      }
    });
    return {
      p, idx, id: p.id, group: p.group,
      step: p.order === 99 ? -1 : orders.indexOf(p.order),
      color: new THREE.Color(GROUP_COLORS[p.group] ?? 0xffffff),
      css: groupCss(p.group),
      obj, A, Q0, S0, parentInv, box, exp, axis,
      local0: { pos: obj.position.clone(), quat: obj.quaternion.clone(), scl: obj.scale.clone() },
      dirty: false,
      meshes, mats: [...mats.values()],
      external: p.group === 'luar',
      glow: 0, lastGlow: -1, lastOp: 1, m: 0, dim: 0, lastDim: 0,
      anchorV: new THREE.Vector3(),
    };
  });
  const byId = new Map(PD.map((d) => [d.id, d]));
  const stepParts = orders.map((_, i) => PD.filter((d) => d.step === i));
  const pickMeshes = PD.flatMap((d) => d.meshes);

  /* bounding boxes */
  const boxAsm = new THREE.Box3(), boxExp = new THREE.Box3();
  PD.forEach((d) => {
    boxAsm.union(d.box);
    boxExp.union(d.box.clone().translate(d.step < 0 ? new THREE.Vector3() : d.exp));
  });
  /* assembled box incl. the pump arm swung fully open */
  rifle.pump.setOpen(1); rifle.root.updateMatrixWorld(true);
  const boxPump = new THREE.Box3().setFromObject(rifle.root).applyMatrix4(rootInv).union(boxAsm);
  rifle.pump.setOpen(0); rifle.root.updateMatrixWorld(true);
  const sizeAsm = boxAsm.getSize(new THREE.Vector3()), ctrAsm = boxAsm.getCenter(new THREE.Vector3());
  const sizeExp = boxExp.getSize(new THREE.Vector3()), ctrExp = boxExp.getCenter(new THREE.Vector3());
  const stepBoxes = stepParts.map((arr) => {
    const b = new THREE.Box3();
    arr.forEach((d) => b.union(d.box.clone().translate(d.exp)));
    return b.expandByScalar(0.35);
  });

  /* ---------- lights & backdrop ---------- */
  const floorY = boxAsm.min.y - 0.35;
  const key = new THREE.DirectionalLight(0xfff1de, 2.6);
  key.position.set(5, 11, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const ext = Math.max(sizeExp.x, sizeExp.z, 8) * 0.75;
  Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 40 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0x9db8ff, 0.7); fill.position.set(-8, 3, 5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffc88a, 1.6); rim.position.set(-3, 5, -9); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x88aaff, 0.9); rim2.position.set(8, 4, -6); scene.add(rim2);

  const disposables = [];
  const glowTex = radialTexture(256, [[0, 'rgba(74,80,92,0.85)'], [0.5, 'rgba(40,44,52,0.45)'], [1, 'rgba(20,22,28,0)']]);
  const blobTex = radialTexture(128, [[0, 'rgba(0,0,0,0.65)'], [0.55, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]);
  disposables.push(glowTex, blobTex);
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false });
  const glowGeo = new THREE.PlaneGeometry(1, 1);
  const glowDisc = new THREE.Mesh(glowGeo, glowMat);
  glowDisc.rotation.x = -Math.PI / 2; glowDisc.position.set(ctrAsm.x, floorY - 0.01, ctrAsm.z);
  glowDisc.scale.set(30, 30, 1); glowDisc.renderOrder = -3;
  scene.add(glowDisc);
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
  const blob = new THREE.Mesh(glowGeo, blobMat);
  blob.rotation.x = -Math.PI / 2; blob.position.set(ctrAsm.x, floorY + 0.005, ctrAsm.z); blob.renderOrder = -2;
  scene.add(blob);

  /* ---------- controls ---------- */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 0.5; controls.maxDistance = 70;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI * 0.52;
  controls.rotateSpeed = 0.7;
  if (scrollMode) { controls.enableZoom = false; canvas.style.touchAction = 'pan-y'; }

  /* ---------- DOM ---------- */
  const lines = svgEl('svg', { class: 'sc-lines', 'aria-hidden': 'true' }, container);
  const labelsHost = el('div', 'sc-labels', container);
  /* focus card: tap a part when exploded -> camera flies in, card explains it */
  const fc = el('aside', 'sc-focus', container);
  fc.setAttribute('aria-live', 'polite');
  const fcTop = el('div', 'sc-focus-top', fc);
  const fcChip = el('span', 'sc-focus-chip', fcTop);
  const fcClose = el('button', 'sc-focus-x', fcTop, '×'); fcClose.type = 'button'; fcClose.setAttribute('aria-label', 'Tutup');
  const fcName = el('h4', 'sc-focus-name', fc);
  const fcEn = el('small', 'sc-focus-en', fc);
  const fcDesc = el('p', 'sc-focus-desc', fc);
  const fcNav = el('div', 'sc-focus-nav', fc);
  const fcPrev = el('button', 'sc-focus-btn', fcNav, '‹ Sebelumnya'); fcPrev.type = 'button';
  const fcCount = el('span', 'sc-focus-count', fcNav);
  const fcNext = el('button', 'sc-focus-btn', fcNav, 'Berikutnya ›'); fcNext.type = 'button';
  labelsHost.setAttribute('aria-hidden', 'true');
  const caption = el('div', 'sc-caption', container);
  caption.setAttribute('aria-live', 'polite');
  const capStep = el('span', 'sc-cap-step', caption);
  const capText = el('span', 'sc-cap-text', caption);
  const legend = el('div', 'sc-legend', container);
  const groupKeys = [...new Set([...Object.keys(GROUP_LABELS || {}), ...PD.map((d) => d.group)])].filter((g) => PD.some((d) => d.group === g));
  const legendItems = [];
  groupKeys.forEach((g) => {
    const it = el('span', 'sc-legend-item', legend);
    legendItems.push(it);
    const dot = el('i', 'sc-dot', it); dot.style.setProperty('--c', groupCss(g));
    el('span', '', it, (GROUP_LABELS && GROUP_LABELS[g]) || g);
  });

  /* parts panel */
  const panel = el('aside', 'sc-panel', container);
  panel.id = 'sc-panel-' + Math.random().toString(36).slice(2, 7);
  panel.setAttribute('aria-label', 'Daftar komponen');
  const panelHead = el('div', 'sc-panel-head', panel);
  el('span', 'sc-panel-title', panelHead, 'Daftar komponen');
  const panelClose = el('button', 'sc-btn sc-icon sc-panel-close', panelHead, '✕');
  panelClose.type = 'button'; panelClose.setAttribute('aria-label', 'Tutup daftar komponen');
  const panelBody = el('div', 'sc-panel-body', panel);
  const itemEls = new Map();
  groupKeys.forEach((g) => {
    const members = PD.filter((d) => d.group === g).sort((a, b) => a.p.order - b.p.order);
    const sec = el('div', 'sc-group', panelBody);
    const h = el('div', 'sc-group-head', sec);
    const dot = el('i', 'sc-dot', h); dot.style.setProperty('--c', groupCss(g));
    el('span', '', h, (GROUP_LABELS && GROUP_LABELS[g]) || g);
    el('em', '', h, String(members.length));
    members.forEach((d) => {
      const b = el('button', 'sc-item', sec);
      b.type = 'button'; b.dataset.id = d.id;
      b.style.setProperty('--c', d.css);
      el('span', 'sc-item-name', b, d.p.name);
      el('span', 'sc-item-step', b, d.step < 0 ? 'dasar' : String(d.step + 1));
      b.title = d.p.nameEn + ' — ' + d.p.desc;
      on(b, 'click', () => jumpToPart(d.id));
      on(b, 'pointerenter', () => { listHover = d.id; });
      on(b, 'pointerleave', () => { if (listHover === d.id) listHover = null; });
      on(b, 'focus', () => { listHover = d.id; });
      on(b, 'blur', () => { if (listHover === d.id) listHover = null; });
      itemEls.set(d.id, b);
    });
  });

  /* controls bar */
  const bar = el('div', 'sc-controls', container);
  const mkBtn = (cls, html, label, parent = bar) => {
    const b = el('button', 'sc-btn ' + cls, parent);
    b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-label', label); b.title = label;
    return b;
  };
  const btnPlay = mkBtn('sc-icon sc-play', ICONS.pause, 'Jeda');
  const btnPrev = mkBtn('sc-icon', ICONS.prev, 'Langkah sebelumnya');
  const btnNext = mkBtn('sc-icon', ICONS.next, 'Langkah berikutnya');
  const trackWrap = el('div', 'sc-track', bar);
  const ticks = el('div', 'sc-ticks', trackWrap);
  const range = el('input', 'sc-range', trackWrap);
  range.type = 'range'; range.min = 0; range.max = 1000; range.value = 0; range.step = 1;
  range.setAttribute('aria-label', 'Garis waktu animasi');
  const timeLbl = el('span', 'sc-time', bar, '0:00');
  const speedGroup = el('div', 'sc-seg', bar);
  speedGroup.setAttribute('role', 'group'); speedGroup.setAttribute('aria-label', 'Kecepatan');
  const speedBtns = [0.5, 1, 2].map((s) => {
    const b = el('button', 'sc-btn sc-seg-btn', speedGroup, s + '×');
    b.type = 'button'; b.setAttribute('aria-label', 'Kecepatan ' + s + ' kali');
    on(b, 'click', () => { speed = s; syncUI(); });
    return [s, b];
  });
  const mkToggle = (label, fn) => {
    const b = el('button', 'sc-btn sc-toggle', bar, label);
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    on(b, 'click', fn);
    return b;
  };
  const tLabel = mkToggle('Label', () => { showLabels = !showLabels; syncUI(); });
  const tXray = mkToggle('Tembus pandang', () => { xray = !xray; syncUI(); });
  tXray.classList.add('sc-xray');
  const tExplode = mkToggle('Urai', () => { seek(tHoldStart + 1.6); });
  const tPanel = mkToggle('Komponen', () => { setPanel(!panelOpen); });
  tPanel.setAttribute('aria-controls', panel.id);
  tPanel.innerHTML = ICONS.list + '<span>Komponen</span>';

  /* ---------- timeline ---------- */
  const tDis0 = INTRO + PUMP;
  const CAST = (N - 1) * STAG + DUR, REAT = (N - 1) * RSTAG + RDUR;
  const tHoldStart = tDis0 + CAST;
  const tReaStart = tHoldStart + HOLD;
  const tEnd = tReaStart + REAT;
  const total = tEnd + END;

  const boundaries = [0, INTRO];
  for (let k = 0; k < 3; k++) boundaries.push(tDis0 + CAST * k / 3);
  boundaries.push(tHoldStart, tReaStart, tEnd);
  const bnd = [...new Set(boundaries.map((b) => +b.toFixed(3)))].sort((a, b) => a - b);

  for (let k = 0; k < 3; k++) {
    const tk = el('i', 'sc-tick', ticks);
    tk.style.left = ((tDis0 + CAST * k / 3) / total * 100) + '%';
  }
  [tHoldStart, tReaStart].forEach((tt) => {
    const tk = el('i', 'sc-tick sc-tick-major', ticks);
    tk.style.left = (tt / total * 100) + '%';
  });

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, playing = opts.autoplay !== false && !reduced && !scrollMode, speed = 1;
  if (!scrollMode && (reduced || opts.startExploded)) t = tHoldStart + 1.6;
  let showLabels = true, xray = false, xrayLevel = 0;
  let panelOpen = false, narrow = false, scrubbing = false;
  let hoverId = null, listHover = null, selectedId = null, selectedUntil = 0;
  let lastFocusId = null;
  let focusId = null, focusK = 0, focusScrollY = 0, pendingFocus = null;
  let progressOverride = null;
  let visible = false, raf = 0, lastNow = 0, userNow = 0, disposed = false;

  /* part state at time t */
  const st = { m: 0, arc: 0, glow: 0 };
  function partState(i, tt) {
    st.m = 0; st.arc = 0; st.glow = 0;
    if (i < 0) return st;
    if (tt < tHoldStart) {
      const u = (tt - tDis0 - i * STAG) / DUR;
      if (u <= 0) return st;
      if (u >= 1) { st.m = 1; return st; }
      st.m = easeOut(u); st.arc = Math.sin(Math.PI * u);
      st.glow = Math.pow(Math.sin(Math.PI * u), 0.6);
    } else if (tt < tReaStart) {
      st.m = 1;
    } else {
      const j = N - 1 - i;
      const u = (tt - tReaStart - j * RSTAG) / RDUR;
      if (u <= 0) { st.m = 1; return st; }
      if (u >= 1) return st;
      st.m = 1 - ease(u); st.arc = Math.sin(Math.PI * u);
      st.glow = 0.55 * Math.sin(Math.PI * u);
    }
    return st;
  }

  /* step-phase label alpha (hold phase is handled by the column layout) */
  function labelAlphaFor(d, tt) {
    if (d.step < 0) return 0;
    const i = d.step;
    if (tt < tHoldStart) {
      const ts = tDis0 + i * STAG + DUR * 0.4;
      let a = smooth(ts, ts + 0.35, tt);
      if (i < N - 1) a *= 1 - smooth(ts + 1.2, ts + 1.7, tt);
      return a;
    }
    if (tt < tReaStart) return 0;
    const j = N - 1 - i;
    const ts = tReaStart + j * RSTAG;
    return smooth(ts - 0.1, ts + 0.15, tt) * (1 - smooth(ts + 0.5, ts + RDUR * 0.7, tt));
  }
  /* which group is spotlighted in the exploded hold (deterministic from t) */
  function holdGroup() {
    if (t < tHoldStart || t >= tReaStart) return -1;
    const u = clamp01((t - tHoldStart - 0.5) / (HOLD - 0.5));
    return Math.min(groupKeys.length - 1, Math.floor(u * groupKeys.length));
  }
  function activeStepIdx() {
    if (t >= tDis0 && t < tHoldStart) return Math.min(N - 1, Math.floor((t - tDis0) / STAG));
    if (t >= tReaStart && t < tEnd) return Math.max(0, N - 1 - Math.floor((t - tReaStart) / RSTAG));
    return -1;
  }
  let frameDt = 0.016;

  function applyTime(tt, now) {
    /* pump demo */
    let pv = 0;
    if (tt >= INTRO && tt < INTRO + PUMP) {
      const s = (tt - INTRO) / (PUMP / 2);
      const f = s - Math.floor(s);
      pv = ease(f < 0.5 ? f * 2 : 2 - f * 2);
    }
    rifle.pump.setOpen(pv);

    const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
    const hi = (id) => (id && id === (hoverId || listHover) ? 1 : 0) || (id && id === selectedId ? 1 : 0);

    xrayLevel += ((xray ? 1 : 0) - xrayLevel) * 0.15;
    if (Math.abs(xrayLevel - (xray ? 1 : 0)) < 0.004) xrayLevel = xray ? 1 : 0;

    const curG = holdGroup();
    for (const d of PD) {
      const s = partState(d.step, tt);
      d.m = s.m;
      if (s.m > 0 || s.arc > 0) {
        const link = PUMP_LINK.has(d.id);
        /* the two lever parts hang on the hinge (parentInv set): open downward first, then slide away */
        const lever = link && !!d.parentInv;
        const e = lever ? smooth(0.1, 1, s.m) : s.m;
        const arc = link ? 0 : s.arc;
        const rnd = ((d.idx * 37) % 11) / 11;
        const px = d.A.x + d.exp.x * e, py = d.A.y + d.exp.y * e + arc * (0.3 + 0.6 * rnd), pz = d.A.z + d.exp.z * e + arc * (rnd - 0.5) * 0.9;
        if (lever) tmpQ.setFromAxisAngle(Z_AXIS, LEVER_SWING * Math.sin(Math.PI * s.m)).multiply(d.Q0); /* +z = rear end goes down */
        else tmpQ.setFromAxisAngle(d.axis, arc * (0.8 + 0.9 * rnd) * (d.idx % 2 ? 1 : -1)).multiply(d.Q0);
        if (d.parentInv) {
          tmpM.compose(tmpV.set(px, py, pz), tmpQ, d.S0).premultiply(d.parentInv);
          tmpM.decompose(d.obj.position, d.obj.quaternion, d.obj.scale);
        } else {
          d.obj.position.set(px, py, pz);
          d.obj.quaternion.copy(tmpQ);
          d.obj.scale.copy(d.S0);
        }
        d.dirty = true;
      } else if (d.dirty) {
        d.obj.position.copy(d.local0.pos);
        d.obj.quaternion.copy(d.local0.quat);
        d.obj.scale.copy(d.local0.scl);
        d.dirty = false;
      }
      /* glow */
      let g = s.glow * (0.45 + 0.4 * pulse) * 0.45;
      if (hi(d.id)) g = Math.max(g, 0.5 + 0.3 * pulse);
      d.glow = g;
      if (Math.abs(g - d.lastGlow) > 0.003 || (g === 0 && d.lastGlow !== 0)) {
        d.lastGlow = g;
        for (const r of d.mats) {
          if (!r.hasEm) continue;
          if (g > 0.003) { r.m.emissive.copy(d.color); r.m.emissiveIntensity = g; }
          else { r.m.emissive.copy(r.e0); r.m.emissiveIntensity = r.ei0; }
        }
      }
      /* dim parts outside the spotlighted group (exploded hold, desktop) */
      const dimT = focusId ? (d.id === focusId ? 0 : 1) : ((showLabels && !narrow && curG >= 0 && d.group !== groupKeys[curG]) ? 1 : 0);
      d.dim += (dimT - d.dim) * Math.min(1, frameDt * 6);
      if (Math.abs(d.dim - dimT) < 0.01) d.dim = dimT;
      if (Math.abs(d.dim - d.lastDim) > 0.01 || (d.dim === 0 && d.lastDim !== 0)) {
        d.lastDim = d.dim;
        for (const r of d.mats) if (r.c0) r.m.color.copy(r.c0).multiplyScalar(1 - 0.72 * d.dim);
      }
      /* x-ray */
      const op = d.external ? 1 - 0.75 * xrayLevel * (1 - d.m) : 1;
      if (Math.abs(op - d.lastOp) > 0.002) {
        d.lastOp = op;
        for (const r of d.mats) {
          const on_ = op < 0.999;
          const tr = on_ || r.tr0;
          if (r.m.transparent !== tr) { r.m.transparent = tr; r.m.needsUpdate = true; }
          r.m.opacity = r.op0 * op;
          r.m.depthWrite = on_ ? false : r.dw0;
        }
      }
    }

    /* contact shadow blob follows spread */
    let mAvg = 0;
    for (const d of PD) mAvg += d.m;
    mAvg /= Math.max(1, PD.length);
    blob.scale.set(sizeAsm.x * 1.12, sizeAsm.z * 2.4 + 1.4, 1);
    blobMat.opacity = 0.8 * (1 - smooth(0, 0.14, mAvg));
    glowMat.opacity = lerp(1, 0.45, smooth(0, 0.3, mAvg));
  }


  /* ---------- scroll mode: segments, cards ---------- */
  const segs = [{ a: 0, b: INTRO }, { a: INTRO, b: tDis0 }];
  for (let k = 0; k < 3; k++) segs.push({ a: tDis0 + CAST * k / 3, b: tDis0 + CAST * (k + 1) / 3 });
  segs.push({ a: tHoldStart, b: tReaStart }, { a: tReaStart, b: total });
  const M = segs.length;
  const holdIdx = 2 + 3;
  const segW = segs.map((_, i) => (i === holdIdx ? HOLD_W : (i >= 2 && i < holdIdx ? 1.7 : 1)));
  const segS = []; let sumW = 0;
  segW.forEach((w) => { segS.push(sumW); sumW += w; });
  const pToTime = (p) => {
    const u = clamp01(p) * sumW;
    let k = M - 1;
    for (let i = 0; i < M; i++) if (u < segS[i] + segW[i]) { k = i; break; }
    const fr = clamp01((u - segS[k]) / segW[k]);
    return segs[k].a + fr * (segs[k].b - segs[k].a);
  };
  const timeToP = (tt) => {
    tt = Math.min(total, Math.max(0, tt));
    let k = segs.findIndex((s2, i) => tt >= s2.a && (tt < s2.b || i === M - 1));
    if (k < 0) k = M - 1;
    return (segS[k] + (tt - segs[k].a) / (segs[k].b - segs[k].a) * segW[k]) / sumW;
  };
  let pCur = 0, scrollDirty = true, userScrollY = 0, cardsHost = null, cardEls = [], cardH = [];
  function readProgress() {
    if (!track) return;
    const r = track.getBoundingClientRect();
    const range = Math.max(1, r.height - window.innerHeight);
    pCur = clamp01(-r.top / range);
  }
  function scrollToP(p) {
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + clamp01(p) * range, behavior: reduced ? 'auto' : 'smooth' });
  }
  if (scrollMode) {
    container.classList.add('sc-scroll');
    if (track) track.style.height = (sumW * 70) + 'vh';
    cardsHost = el('div', 'sc-cards', container);
    const mk = (kicker, title, text, cls) => {
      const c = el('article', 'sc-card' + (cls ? ' ' + cls : ''), cardsHost);
      el('div', 'sc-card-kicker', c, kicker);
      el('h3', 'sc-card-title', c, title);
      el('p', 'sc-card-text', c, text);
      cardEls.push(c);
    };
    const nm = (arr) => { const n = arr.map((d) => d.p.name); return n.length > 3 ? n.slice(0, 3).join(', ') + ' +' + (n.length - 3) : n.join(', '); };
    mk('Pengantar', 'Sharp Innova, utuh', 'Senapan angin pompa bolt-action satu tembakan. Gulir ke bawah untuk melihat isinya.');
    mk('Cara kerja', 'Memompa', 'Tuas pompa diayun ke bawah dan ke depan untuk mengisi udara. Semakin banyak pompa, semakin besar tenaganya.');
    mk('Lepas', 'Popor, pompa, dan pelindung terlepas', 'Bagian luar copot lebih dulu: popor kayu, gagang pompa dan tuasnya, pelindung pelatuk. Nama tiap part muncul saat ia terlepas.');
    mk('Bongkar', 'Isi tabung berhamburan', 'Bolt, per, piston, seal, dan sear terlempar keluar satu demi satu. Gulir pelan untuk melihat tiap bagian.');
    mk('Pretel total', 'Semua part terpisah', 'Sekitar ' + PD.length + ' komponen melayang terpisah. Sebentar lagi kamu bisa menelusuri tiap grupnya.');
    mk('Terurai', 'Semua part terurai', 'Seluruh komponen terlihat sekaligus. Arahkan kursor atau ketuk komponen untuk detailnya.');
    mk('Rakit ulang', 'Dirakit kembali', 'Urutan dibalik: setiap komponen kembali ke tempatnya sampai senapan utuh lagi.');
    on(window, 'scroll', () => { scrollDirty = true; }, { passive: true });
    on(window, 'resize', () => { scrollDirty = true; });
  }
  function layoutCards() {
    if (!cardsHost) return;
    const mobile = W < 900;
    const fu = pCur * sumW;
    const anchor = mobile ? H - 150 - 70 : H * 0.62;
    for (let k = 0; k < cardEls.length; k++) {
      /* all cards share one slot; each is visible only inside its own scroll segment, so two never overlap */
      let x = segS[k] + segW[k] / 2 - fu; /* >0: still to come, <0: already passed */
      if ((k === 0 && x > 0) || (k === cardEls.length - 1 && x < 0)) x = 0;
      const half = segW[k] / 2;
      const ax = Math.max(0, Math.abs(x) - (segW[k] - 1) / 2);
      const h = cardH[k] || 160;
      const op = 1 - smooth(half - CARD_FADE, half, Math.abs(x));
      const c = cardEls[k];
      let yy = anchor - h / 2 + Math.sign(x) * (1 - op) * 18;
      if (!mobile && k === holdIdx) {
        const pf = 1 - smooth(0.0, 0.45, ax);
        c.classList.toggle('sc-card-pill', pf > 0.5);
        yy = lerp(yy, 12, pf);
      } else if (c.classList.contains('sc-card-pill')) c.classList.remove('sc-card-pill');
      c.style.transform = 'translate3d(0,' + yy.toFixed(1) + 'px,0)';
      c.style.opacity = op.toFixed(3);
      c.classList.toggle('sc-card-active', ax < 0.5);
      c.style.visibility = op < 0.02 ? 'hidden' : '';
    }
  }
  function measureCards() { cardH = cardEls.map((c) => c.offsetHeight); }

  /* ---------- camera framing (computed from real bounding boxes) ---------- */
  let W = 800, H = 520, colW = 150, lab = { l: 8, r: 792, t: 14, b: 420 };
  const tanV = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fbDir = new THREE.Vector3(), fbR = new THREE.Vector3(), fbU = new THREE.Vector3(), fbC = new THREE.Vector3();
  const fbPts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(),
    new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  /* base free rectangle (px): not covered by cards / controls bar / caption */
  function baseRect() {
    const reserve = scrollMode ? (W >= 900 ? 188 : 0) : (panelOpen && !narrow ? (panel.offsetWidth || 240) + 24 : 0);
    const mobScroll = scrollMode && W < 900;
    return {
      x0: 12, x1: W - reserve - 12,
      y0: scrollMode ? (narrow ? 56 : 24) : 64,
      y1: H - (mobScroll ? 300 : narrow ? 160 : 96),
    };
  }
  /* fit `box` seen from (az, el) into rect (px); result {c,az,el,d} */
  function fitBox(box, az, el, r, out) {
    const ce = Math.cos(el);
    fbDir.set(Math.sin(az) * ce, Math.sin(el), Math.cos(az) * ce);
    fbR.crossVectors(UP, fbDir).normalize();
    fbU.crossVectors(fbDir, fbR);
    box.getCenter(fbC);
    let i = 0;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      fbPts[i++].set(x - fbC.x, y - fbC.y, z - fbC.z);
    }
    const asp = W / H, tv = tanV();
    const rcx = (r.x0 + r.x1) / W - 1, rcy = 1 - (r.y0 + r.y1) / H;
    const hw = (r.x1 - r.x0) / W, hh = (r.y1 - r.y0) / H;
    let sx = 0, sy = 0, d = 10;
    const ext = { u0: 0, u1: 0, v0: 0, v1: 0 };
    const extents = (dd) => {
      ext.u0 = ext.v0 = Infinity; ext.u1 = ext.v1 = -Infinity;
      for (const p of fbPts) {
        const px = p.dot(fbR), py = p.dot(fbU), pz = p.dot(fbDir);
        const dep = Math.max(0.25, dd - pz);
        const u = (px - sx) / (dep * tv * asp), v = (py - sy) / (dep * tv);
        if (u < ext.u0) ext.u0 = u; if (u > ext.u1) ext.u1 = u;
        if (v < ext.v0) ext.v0 = v; if (v > ext.v1) ext.v1 = v;
      }
    };
    for (let it = 0; it < 5; it++) {
      let lo = 0.5, hi = 400;
      for (let k = 0; k < 28; k++) {
        const mid = (lo + hi) / 2;
        extents(mid);
        if (ext.u1 - ext.u0 <= 2 * hw && ext.v1 - ext.v0 <= 2 * hh) hi = mid; else lo = mid;
      }
      d = hi;
      extents(d);
      sx += ((ext.u0 + ext.u1) / 2 - rcx) * d * tv * asp;
      sy += ((ext.v0 + ext.v1) / 2 - rcy) * d * tv;
    }
    out.c = fbC.clone().addScaledVector(fbR, sx).addScaledVector(fbU, sy);
    out.az = az; out.el = el; out.d = d;
    return out;
  }
  const shrinkRect = (r, fx, fy, dxPx = 0, dyBot = 0) => {
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, w = (r.x1 - r.x0) * fx - 2 * dxPx, h = (r.y1 - r.y0 - dyBot) * fy;
    return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y0 + ((r.y1 - dyBot - r.y0) - h) / 2, y1: r.y0 + ((r.y1 - dyBot - r.y0) + h) / 2 };
  };
  let K = null;
  function buildKeys() {
    const base = baseRect();
    const rAsm = shrinkRect(base, 0.98, 0.9);
    const rStep = shrinkRect(base, 0.98, 0.92);
    const colSpace = !narrow && (W >= 900 || !scrollMode) ? colW * 0.6 + 6 : 0;
    const hb = (scrollMode && W >= 900) ? { x0: 8, x1: W - 8, y0: 70, y1: base.y1 } : base;
    const rExp = shrinkRect(hb, 0.98, 0.94, colSpace, narrow ? 0 : 46);   /* leave room for label columns + legend */
    const A0 = 0.55;
    const boxMid = boxAsm.clone(); boxMid.min.lerp(boxPump.min, 0.5); boxMid.max.lerp(boxPump.max, 0.5);
    K = {
      asm: fitBox(boxMid, A0, 0.2, rAsm, { c: null, az: 0, el: 0, d: 1 }),
      steps: stepBoxes.map((sb, i) => {
        const u = boxAsm.clone();
        /* earlier removed parts only count up to 1.2 units outside the body, so far ones drift off-frame */
        const lim = boxAsm.clone().expandByScalar(1.2);
        for (let j = 0; j < i; j++) { const c = stepBoxes[j].clone(); c.min.max(lim.min); c.max.min(lim.max); if (c.min.x <= c.max.x && c.min.y <= c.max.y) u.union(c); }
        u.union(stepBoxes[i]);
        return fitBox(u, 0.32 + 0.14 * Math.sin(i * 1.7), 0.22, rStep, { c: null, az: 0, el: 0, d: 1 });
      }),
      ov: fitBox(boxExp.clone().expandByScalar(0.25), 0.22, 0.2, rExp, { c: null, az: 0, el: 0, d: 1 }),
    };
  }
  const cs = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  const csA = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  const setCS = (o, c, az, el, d) => { o.c.copy(c); o.az = az; o.el = el; o.d = d; return o; };
  function mix(o, a, b, k) {
    o.c.lerpVectors(a.c, b.c, k);
    o.az = lerp(a.az, b.az, k); o.el = lerp(a.el, b.el, k); o.d = lerp(a.d, b.d, k);
    return o;
  }
  const tmpA = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  const tmpB = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  function ovAt(o, tt) {
    const k = K.ov;
    const u = clamp01((tt - tHoldStart) / HOLD);
    return setCS(o, k.c, 0.12 + 0.12 * Math.sin(Math.PI * 2 * u), k.el, k.d);   /* sway within 0..0.24 rad */
  }
  function stepEndState(o, i) {
    if (i < 0) { const k = K.asm; return setCS(o, k.c, k.az + 0.1, k.el, k.d); }
    const k = K.steps[i];
    return setCS(o, k.c, k.az, k.el, k.d);
  }
  function camAt(tt, out) {
    const k0 = K.asm;
    if (tt < INTRO) {
      const f = ease(tt / INTRO);
      return setCS(out, k0.c, k0.az + 0.35 * (1 - f), lerp(0.3, k0.el, f), k0.d * lerp(1.12, 1, f));
    }
    if (tt < tDis0) {
      const f = (tt - INTRO) / PUMP;
      return setCS(out, k0.c, k0.az + 0.1 * f, k0.el, k0.d);
    }
    if (tt < tHoldStart) {
      const f = clamp01((tt - tDis0) / CAST);
      mix(out, K.asm, ovAt(tmpB, tHoldStart), easeOut(Math.min(1, f * 1.15)));
      out.az += Math.sin(Math.PI * f) * 0.6;
      out.el += Math.sin(Math.PI * f) * 0.14;
      return out;
    }
    if (tt < tReaStart) {
      return ovAt(out, tt);
    }
    if (tt < tEnd) {
      const a = ovAt(tmpA, tReaStart);
      const f = ease(clamp01((tt - tReaStart) / Math.max(0.1, tEnd - tReaStart)));
      return mix(out, a, stepEndState(tmpB, -1), f);
    }
    return stepEndState(out, -1);
  }

  let autoOn = true, interacting = false, blendT = 1;
  const blendFrom = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  function resumeAuto() {
    blendFrom.c.copy(controls.target);
    tmpV.copy(camera.position).sub(controls.target);
    blendFrom.d = Math.max(0.001, tmpV.length());
    blendFrom.el = Math.asin(THREE.MathUtils.clamp(tmpV.y / blendFrom.d, -1, 1));
    blendFrom.az = Math.atan2(tmpV.x, tmpV.z);
    blendT = 0; autoOn = true;
  }
  function placeCam(s) {
    const ce = Math.cos(s.el);
    controls.target.copy(s.c);
    camera.position.set(s.c.x + s.d * Math.sin(s.az) * ce, s.c.y + s.d * Math.sin(s.el), s.c.z + s.d * Math.cos(s.az) * ce);
  }
  on(controls, 'start', () => { interacting = true; autoOn = false; userScrollY = window.scrollY; });
  on(controls, 'end', () => { interacting = false; userNow = performance.now(); userScrollY = window.scrollY; });

  /* ---------- labels ---------- */
  const labels = PD.map((d) => {
    const box = el('div', 'sc-label', labelsHost);
    box.style.setProperty('--c', d.css);
    const head = el('div', 'sc-label-head', box);
    const dot = el('i', 'sc-dot', head);
    dot.style.setProperty('--c', d.css);
    el('b', 'sc-label-name', head, d.p.name);
    el('small', 'sc-label-en', box, d.p.nameEn);
    el('span', 'sc-label-desc', box, d.p.desc);
    const line = svgEl('polyline', { class: 'sc-line', stroke: d.css, fill: 'none' }, lines);
    const node = svgEl('circle', { class: 'sc-node', r: 4, fill: d.css }, lines);
    const vol = d.box.getSize(new THREE.Vector3());
    return { d, box, line, node, size: vol.length(), x: 0, y: 0, w: 140, h: 40, wc: 120, hc: 24, w1: 190, h1: 70, vis: false,
      side: 1, ox: 0, tier: 0, a: 0, tx: 0, ty: 0, tw: 0, th: 0, ax: 0, ay: 0, ok: false, desc: false, col: false, colSide: 0, ex: 0, ey: 0 };
  });
  labels.forEach((L, i) => { L.side = i % 2 ? 1 : -1; L.ox = ((i % 5) - 2) * 26; L.tier = i % 3; });
  function measureLabels() {
    let mw = 0;
    for (const L of labels) {
      L.box.classList.remove('sc-desc-on', 'sc-col');
      L.box.style.width = '';
      L.box.classList.add('sc-col');
      L.wc = L.box.offsetWidth; L.hc = L.box.offsetHeight;
      mw = Math.max(mw, L.wc);
      L.box.classList.remove('sc-col');
      L.w = L.box.offsetWidth; L.h = L.box.offsetHeight;
      L.box.classList.add('sc-desc-on');
      L.w1 = L.box.offsetWidth; L.h1 = L.box.offsetHeight;
      L.box.classList.toggle('sc-desc-on', L.desc);
      L.box.classList.toggle('sc-col', L.col);
    }
    colW = Math.min(150, Math.max(110, mw));
  }
  /* leave the DOM labels in a state consistent with their flags */
  function setLabelClasses(L) {
    L.box.classList.toggle('sc-col', L.col);
    L.box.classList.toggle('sc-desc-on', L.desc);
    L.box.style.width = L.col ? colW + 'px' : '';
  }

  const activeIds = new Set();
  const colCache = { key: '', set: new Set() };
  function colSetFor(gi, cap) {
    const key = gi + ':' + cap + ':' + (showLabels ? 1 : 0);
    if (colCache.key === key) return colCache.set;
    colCache.key = key;
    const g = groupKeys[gi];
    const mem = labels.filter((L) => L.d.group === g).sort((p, q) => q.size - p.size);
    colCache.set = new Set(mem.slice(0, cap));
    return colCache.set;
  }
  const PITCH = 28;
  function placeColumn(arr, x, toRight, top, bot) {
    const n = arr.length;
    if (!n) return;
    arr.sort((p, q) => p.ay - q.ay);
    const sp = n > 1 ? Math.min(44, Math.max(PITCH, (bot - top - PITCH) / (n - 1))) : 0;
    const span = (n - 1) * sp;
    let mean = 0; arr.forEach((L) => { mean += L.ay; }); mean /= n;
    const start = Math.min(Math.max(mean - span / 2 - PITCH / 2, top), Math.max(top, bot - PITCH - span));
    arr.forEach((L, i) => {
      L.tw = colW; L.th = L.hc;
      L.tx = x; L.ty = start + i * sp + (PITCH - L.hc) / 2;
      L.colSide = toRight ? 1 : -1;
    });
  }
  function updateLabels(dt, now) {
    const hovered = hoverId || listHover;
    if (selectedId && now > selectedUntil) selectedId = null;
    const inHold = t >= tHoldStart && t < tReaStart;
    const gi = inHold ? holdGroup() : -1;
    const stepNow = activeStepIdx();
    const colMode = inHold && !narrow;
    const colTop = (scrollMode && W >= 900) ? 66 : 16, colBot = H - 142;
    const labR = colMode && scrollMode ? W - 8 : lab.r;
    const cap = Math.max(3, Math.floor((colBot - colTop) / PITCH)) * 2;
    const colSet = colMode && gi >= 0 ? colSetFor(gi, cap) : null;
    activeIds.clear();
    const anyForced = !!(hovered || selectedId);
    const free = [], colL = [];
    for (const L of labels) {
      const d = L.d;
      const forced = d.id === hovered || d.id === selectedId;
      let a = 0, col = false;
      if (showLabels && !focusId) {
        if (inHold) { if (colMode && colSet && colSet.has(L) && !forced) { a = 1; col = true; } }
        else {
          a = labelAlphaFor(d, t);
          if (narrow && (anyForced || (stepNow >= 0 && d !== stepParts[stepNow][0]))) a = 0;
        }
      }
      if (forced) a = 1;
      L.a += (a - L.a) * Math.min(1, dt * (col ? 8 : 14));
      if (Math.abs(a - L.a) < 0.01) L.a = a;
      let ok = L.a > 0.02;
      if (ok) {
        d.obj.updateWorldMatrix(true, false);
        tmpV.copy(d.p.anchor);
        d.obj.localToWorld(tmpV);
        tmpV.project(camera);
        L.ax = (tmpV.x * 0.5 + 0.5) * W; L.ay = (-tmpV.y * 0.5 + 0.5) * H;
        if (tmpV.z > 1 || tmpV.z < -1) ok = false;
        else if (!col && (L.ax < -10 || L.ax > W + 10 || L.ay < -10 || L.ay > H + 10)) ok = false;
      }
      const wantDesc = !narrow && !col && (forced || activeIds.has(d.id));
      if (wantDesc !== L.desc || col !== L.col) { L.desc = wantDesc; L.col = col; setLabelClasses(L); }
      L.ok = ok;
      const o = ok ? String(L.a) : '0';
      L.box.style.opacity = o; L.line.style.opacity = o; L.node.style.opacity = o;
      L.box.classList.toggle('sc-hot', forced);
      if (!ok) { L.vis = false; continue; }
      (col ? colL : free).push(L);
    }

    /* two clean columns for the exploded hold */
    if (colL.length) {
      const mid = (lab.l + labR) / 2;
      let left = colL.filter((L) => L.ax < mid), right = colL.filter((L) => L.ax >= mid);
      const per = Math.max(1, Math.floor((colBot - colTop) / PITCH));
      left.sort((p, q) => p.ax - q.ax); right.sort((p, q) => q.ax - p.ax);
      if (Math.abs(left.length - right.length) > 2) {
        const all = colL.slice().sort((p, q) => p.ax - q.ax), h = Math.ceil(all.length / 2);
        left = all.slice(0, h); right = all.slice(h);
        left.sort((p, q) => p.ax - q.ax); right.sort((p, q) => q.ax - p.ax);
      }
      while (left.length > per) right.push(left.pop());
      while (right.length > per) left.push(right.pop());
      placeColumn(left, lab.l + 4, true, colTop, colBot);
      placeColumn(right, labR - colW - 4, false, colTop, colBot);
    }

    /* free-floating labels (steps / hover) */
    if (narrow) {
      let yy = 12;
      for (const L of free) {
        const h = L.h; L.tw = L.w; L.th = h;
        L.tx = Math.round(W / 2 - L.w / 2); L.ty = yy; yy += h + 4;
      }
    } else {
      for (const L of free) {
        const w = L.desc ? L.w1 : L.w, h = L.desc ? L.h1 : L.h;
        if (Math.abs(L.ay - H / 2) > 40) L.side = L.ay < H / 2 ? -1 : 1;
        const cx = L.ax + L.ox, cy = L.ay + L.side * (46 + L.tier * 30 + h * 0.5);
        L.tw = w; L.th = h;
        L.tx = cx - w / 2; L.ty = cy - h / 2;
      }
      /* screen-space rect of the assembled body: free labels stay above / below it */
      let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
      for (const x of [boxAsm.min.x, boxAsm.max.x]) for (const y of [boxAsm.min.y, boxAsm.max.y]) for (const z of [boxAsm.min.z, boxAsm.max.z]) {
        tmpV.set(x, y, z).project(camera);
        const px = (tmpV.x * 0.5 + 0.5) * W, py = (-tmpV.y * 0.5 + 0.5) * H;
        bx0 = Math.min(bx0, px); bx1 = Math.max(bx1, px); by0 = Math.min(by0, py); by1 = Math.max(by1, py);
      }
      const bodyOn = t < tHoldStart || t >= tReaStart;
      const top = lab.t, bot = lab.b, lo = lab.l, hi = lab.r;
      for (let it = 0; it < 7; it++) {
        for (let i = 0; i < free.length; i++) {
          const a = free[i];
          for (let j = i + 1; j < free.length; j++) {
            const b = free[j];
            const ox = Math.min(a.tx + a.tw, b.tx + b.tw) - Math.max(a.tx, b.tx) + 6;
            const oy = Math.min(a.ty + a.th, b.ty + b.th) - Math.max(a.ty, b.ty) + 4;
            if (ox > 0 && oy > 0) {
              if (oy <= ox * 0.8) {
                const dir = (a.ty + a.th / 2) <= (b.ty + b.th / 2) ? -1 : 1;
                a.ty += dir * oy / 2; b.ty -= dir * oy / 2;
              } else {
                const dir = (a.tx + a.tw / 2) <= (b.tx + b.tw / 2) ? -1 : 1;
                a.tx += dir * ox / 2; b.tx -= dir * ox / 2;
              }
            }
          }
        }
        if (bodyOn) for (const L of free) {
          if (L.tx + L.tw > bx0 - 4 && L.tx < bx1 + 4 && L.ty + L.th > by0 - 4 && L.ty < by1 + 4) {
            const above = L.ay < (by0 + by1) / 2;
            const room = by0 - top > L.th + 12;
            L.ty = (above && room) || (by1 + L.th + 12 > bot) ? by0 - L.th - 10 : by1 + 10;
          }
        }
        for (const L of free) {
          L.tx = Math.min(Math.max(L.tx, lo), Math.max(lo, hi - L.tw));
          L.ty = Math.min(Math.max(L.ty, top), Math.max(top, bot - L.th));
          /* never cover the part the label is about: keep its anchor clear of the box */
          if (L.ax > L.tx - 36 && L.ax < L.tx + L.tw + 36 && L.ay > L.ty - 40 && L.ay < L.ty + L.th + 40) {
            const below = L.ay + 42, above = L.ay - 42 - L.th;
            L.ty = below + L.th <= bot ? below : Math.max(top, above);
          }
        }
      }
    }

    const k = Math.min(1, dt * 9);
    for (const L of free.concat(colL)) {
      if (!L.vis) { L.x = L.tx; L.y = L.ty; L.vis = true; }
      else { L.x += (L.tx - L.x) * k; L.y += (L.ty - L.y) * k; }
      L.box.style.transform = 'translate3d(' + L.x.toFixed(1) + 'px,' + L.y.toFixed(1) + 'px,0)';
      const w = L.tw, h = L.th;
      let pts;
      if (L.col) {
        const ex = L.colSide > 0 ? L.x + w : L.x, ey = L.y + h / 2, kx = ex + L.colSide * 16;
        pts = ex.toFixed(1) + ',' + ey.toFixed(1) + ' ' + kx.toFixed(1) + ',' + ey.toFixed(1) + ' ' + L.ax.toFixed(1) + ',' + L.ay.toFixed(1);
      } else {
        const px = Math.min(Math.max(L.ax, L.x), L.x + w), py = Math.min(Math.max(L.ay, L.y), L.y + h);
        pts = px.toFixed(1) + ',' + py.toFixed(1) + ' ' + px.toFixed(1) + ',' + py.toFixed(1) + ' ' + L.ax.toFixed(1) + ',' + L.ay.toFixed(1);
      }
      L.line.setAttribute('points', pts);
      L.node.setAttribute('cx', L.ax.toFixed(1)); L.node.setAttribute('cy', L.ay.toFixed(1));
    }
  }

  /* ---------- UI sync ---------- */
  function syncUI() {
    btnPlay.innerHTML = playing ? ICONS.pause : ICONS.play;
    btnPlay.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
    btnPlay.title = playing ? 'Jeda' : 'Putar';
    speedBtns.forEach(([s, b]) => b.setAttribute('aria-pressed', String(s === speed)));
    tLabel.setAttribute('aria-pressed', String(showLabels));
    tXray.setAttribute('aria-pressed', String(xray));
    tPanel.setAttribute('aria-pressed', String(panelOpen));
    tPanel.setAttribute('aria-expanded', String(panelOpen));
    tExplode.setAttribute('aria-pressed', String(t >= tHoldStart && t < tReaStart));
    container.classList.toggle('sc-panel-open', panelOpen);
    container.classList.toggle('sc-narrow', narrow);
  }
  let lastCap = '', lastCapStep = '', lastActiveList = '';
  function names(arr) {
    const n = arr.map((d) => d.p.name);
    return n.length > 3 ? n.slice(0, 3).join(', ') + ' +' + (n.length - 3) + ' lainnya' : n.join(', ');
  }
  function updateCaption() {
    let a = '', b = '', activeStep = -1;
    if (t < INTRO) { a = 'Sharp Innova'; b = 'Senapan angin pompa dalam keadaan utuh'; }
    else if (t < tDis0) { a = 'Demo'; b = 'Memompa: tuas diayun untuk mengisi udara'; }
    else if (t < tHoldStart) {
      activeStep = Math.min(N - 1, Math.floor((t - tDis0) / STAG));
      a = 'Terlepas ' + (activeStep + 1) + '/' + N; b = names(stepParts[activeStep]);
    } else if (t < tReaStart) { a = 'Terurai'; b = 'Semua komponen terlihat — arahkan kursor ke komponen untuk detail'; }
    else if (t < tEnd) {
      activeStep = Math.max(0, N - 1 - Math.floor((t - tReaStart) / RSTAG));
      a = 'Merakit ' + (activeStep + 1) + '/' + N; b = names(stepParts[activeStep]);
    } else { a = 'Selesai'; b = 'Sharp Innova kembali utuh dan siap digunakan'; }
    if (a !== lastCapStep) { capStep.textContent = a; lastCapStep = a; }
    if (b !== lastCap) { capText.textContent = b; lastCap = b; }
    legend.classList.toggle('sc-on', t >= tHoldStart + 0.5 && t < tReaStart);
    const lg = holdGroup();
    legendItems.forEach((it, i) => { it.classList.toggle('sc-cur', lg === i); it.classList.toggle('sc-dim', lg >= 0 && lg !== i); });
    const key = activeStep + ':' + (selectedId || '') + ':' + (hoverId || '');
    if (key !== lastActiveList) {
      lastActiveList = key;
      itemEls.forEach((b2, id) => {
        const d = byId.get(id);
        b2.classList.toggle('sc-active', activeStep >= 0 && d.step === activeStep);
        b2.classList.toggle('sc-selected', id === selectedId || id === hoverId);
      });
    }
  }

  /* ---------- actions ---------- */
  function seek(tt) {
    if (scrollMode) { scrollToP(timeToP(((tt % total) + total) % total)); resumeAuto(); syncUI(); return; }
    t = ((tt % total) + total) % total;
    resumeAuto();
    syncUI();
  }
  function stepNext() {
    const nx = bnd.find((b) => b > t + 0.05);
    seek(nx === undefined ? 0 : nx + (nx >= tDis0 && nx < tHoldStart ? 0.02 : 0.02));
  }
  function stepPrev() {
    let pv;
    for (const b of bnd) if (b < t - 0.5) pv = b;
    seek(pv === undefined ? bnd[bnd.length - 1] : pv + 0.02);
  }
  function jumpToPart(id) {
    const d = byId.get(id);
    if (!d) return;
    if (t >= tHoldStart + 1.2 && t < tReaStart) { focusPart(id); }
    else { pendingFocus = id; seek(tHoldStart + 1.6); }
    if (narrow) setPanel(false);
  }
  function setPanel(v) {
    panelOpen = v;
    onResize();
    syncUI();
  }
  const setPlaying = (v) => {
    playing = v;
    if (v) { userNow = 0; if (!autoOn) resumeAuto(); }
    syncUI();
  };

  on(btnPlay, 'click', () => setPlaying(!playing));
  on(btnPrev, 'click', stepPrev);
  on(btnNext, 'click', stepNext);
  on(panelClose, 'click', () => setPanel(false));
  on(range, 'pointerdown', () => { scrubbing = true; });
  on(range, 'input', () => { seek((range.value / 1000) * total); });
  const endScrub = () => { scrubbing = false; };
  on(range, 'change', endScrub);
  on(window, 'pointerup', endScrub);
  on(container, 'keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (e.code === 'Space') {
      if (scrollMode) return;
      if (tag === 'BUTTON' || tag === 'INPUT') return;
      e.preventDefault(); setPlaying(!playing);
    } else if (e.key === 'ArrowRight' && tag !== 'INPUT') { e.preventDefault(); stepNext(); }
    else if (e.key === 'ArrowLeft' && tag !== 'INPUT') { e.preventDefault(); stepPrev(); }
    else if (e.key === 'Escape' && focusId) clearFocus();
    else if (e.key === 'Escape' && panelOpen && narrow) setPanel(false);
  });

  /* ---------- focus (tap a part) ---------- */
  const worldBox = new THREE.Box3(), fSize = new THREE.Vector3(), fCtr = new THREE.Vector3();
  const csF = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 }, csM = { c: new THREE.Vector3(), az: 0, el: 0, d: 1 };
  const orderIdx = PD.filter((d) => d.step >= 0).sort((a, b) => a.step - b.step || a.idx - b.idx);
  function focusPart(id) {
    const d = byId.get(id);
    if (!d) return;
    focusId = id; pendingFocus = null; selectedId = null; hoverId = null;
    focusScrollY = window.scrollY;
    if (!autoOn) resumeAuto();
    fcChip.textContent = (GROUP_LABELS && GROUP_LABELS[d.group]) || d.group;
    fcChip.style.setProperty('--c', d.css);
    fcName.textContent = d.p.name; fcEn.textContent = d.p.nameEn || ''; fcDesc.textContent = d.p.desc || '';
    const k = orderIdx.indexOf(d);
    fcCount.textContent = k >= 0 ? (k + 1) + ' / ' + orderIdx.length : '';
    fc.classList.add('sc-on'); container.classList.add('sc-focusing');
  }
  function clearFocus() {
    focusId = null; pendingFocus = null;
    fc.classList.remove('sc-on'); container.classList.remove('sc-focusing');
  }
  function focusStep(dir) {
    const d = byId.get(focusId); if (!d) return;
    const k = orderIdx.indexOf(d);
    const n = orderIdx[(k + dir + orderIdx.length) % orderIdx.length];
    focusPart(n.id);
  }
  on(fcClose, 'click', clearFocus);
  on(fcPrev, 'click', () => focusStep(-1));
  on(fcNext, 'click', () => focusStep(1));
  function focusCam(d, ref, out) {
    worldBox.setFromObject(d.obj);
    worldBox.getSize(fSize); worldBox.getCenter(fCtr);
    const R = Math.max(0.3, fSize.length() * 0.5);
    const tv = tanV(), asp = Math.min(1, camera.aspect);
    const dist = Math.max(1.1, (R * 1.35) / (tv * asp));
    const shift = narrow ? dist * tv * 0.42 : dist * tv * 0.1;
    out.c.copy(fCtr); out.c.y -= shift;
    out.az = ref.az + 0.45; out.el = 0.32; out.d = dist;
    return out;
  }
  function pickNear(cx, cy) {
    const r = canvas.getBoundingClientRect();
    let best = null, bd = narrow ? 46 : 34;
    for (const d of PD) {
      if (d.step < 0 || d.m < 0.5) continue;
      worldBox.setFromObject(d.obj); worldBox.getCenter(fCtr);
      fCtr.project(camera);
      if (fCtr.z > 1 || fCtr.z < -1) continue;
      const dd = Math.hypot(r.left + (fCtr.x * 0.5 + 0.5) * r.width - cx, r.top + (-fCtr.y * 0.5 + 0.5) * r.height - cy);
      if (dd < bd) { bd = dd; best = d.id; }
    }
    return best;
  }

  /* hover / pick */
  const raycaster = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let ptrMoved = false, ptrInside = false, downXY = null;
  on(canvas, 'pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ptrMoved = true; ptrInside = true;
    if (e.pointerType !== 'mouse') ptrMoved = false;
  });
  on(canvas, 'pointerleave', () => { ptrInside = false; hoverId = null; canvas.style.cursor = ''; });
  on(canvas, 'pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
  on(canvas, 'pointerup', (e) => {
    if (!downXY || Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 5) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    let id = pick();
    if (id && byId.get(id).m < 0.5) id = null;
    if (!id) id = pickNear(e.clientX, e.clientY);
    if (id) { if (byId.get(id).step < 0) { selectedId = id; selectedUntil = performance.now() + 5000; } else focusPart(id); }
    else { selectedId = null; if (focusId) clearFocus(); }
  });
  function pick() {
    raycaster.setFromCamera(ptr, camera);
    const hit = raycaster.intersectObjects(pickMeshes, false)[0];
    return hit ? hit.object.userData.partId : null;
  }

  /* ---------- resize ---------- */
  function onResize() {
    W = container.clientWidth || 800; H = container.clientHeight || 520;
    narrow = W < NARROW;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    container.classList.toggle('sc-narrow', narrow);
    const br = baseRect();
    lab = { l: 8, r: scrollMode && W >= 900 ? W - 300 - 8 : (panelOpen && !narrow ? br.x1 : W - 8), t: scrollMode ? 14 : 56, b: H - (narrow ? 130 : 96) };
    measureLabels();
    buildKeys();
    measureCards();
  }
  const ro = new ResizeObserver(() => onResize());
  ro.observe(container);

  /* ---------- loop ---------- */
  function frame(now) {
    raf = 0;
    if (!visible || disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, lastNow ? (now - lastNow) / 1000 : 0.016);
    lastNow = now;
    frameDt = dt;

    if (scrollMode) {
      if (scrollDirty) { scrollDirty = false; progressOverride = null; readProgress(); }
      if (progressOverride != null) pCur = progressOverride;
      const tt = pToTime(pCur);
      t = reduced ? tt : (Math.abs(tt - t) < 0.002 ? tt : t + (tt - t) * Math.min(1, dt * 7));
      if (!autoOn && !interacting && Math.abs(window.scrollY - userScrollY) > 40) resumeAuto();
      layoutCards();
    } else if (playing && !scrubbing) {
      t += dt * speed;
      if (t >= total) t -= total;
    }
    applyTime(t, now);

    if (!scrollMode && !autoOn && !interacting && playing && userNow && performance.now() - userNow > IDLE_RESUME_MS) resumeAuto();
    if (focusId && (t < tHoldStart + 0.4 || t >= tReaStart || Math.abs(window.scrollY - focusScrollY) > 90)) clearFocus();
    if (pendingFocus && t >= tHoldStart + 1.2 && t < tReaStart) focusPart(pendingFocus);
    focusK += ((focusId ? 1 : 0) - focusK) * Math.min(1, dt * 4.5);
    if (Math.abs(focusK - (focusId ? 1 : 0)) < 0.002) focusK = focusId ? 1 : 0;
    if (autoOn) {
      camAt(t, csA);
      let fin = csA;
      if (blendT < 1) {
        blendT = Math.min(1, blendT + dt / 0.9);
        const k = ease(blendT);
        const daz = wrapPi(csA.az - blendFrom.az);
        cs.c.lerpVectors(blendFrom.c, csA.c, k);
        cs.az = blendFrom.az + daz * k; cs.el = lerp(blendFrom.el, csA.el, k); cs.d = lerp(blendFrom.d, csA.d, k);
        fin = cs;
      }
      if (focusK > 0.001) {
        const fd = byId.get(focusId || lastFocusId);
        if (fd) { focusCam(fd, fin, csF); mix(csM, fin, csF, ease(focusK)); fin = csM; }
      }
      placeCam(fin);
    }
    if (focusId) lastFocusId = focusId;
    controls.update();

    if (ptrMoved && ptrInside && !interacting) {
      ptrMoved = false;
      hoverId = focusId ? null : pick();
      canvas.style.cursor = hoverId ? 'pointer' : '';
    }
    renderer.render(scene, camera);
    updateLabels(dt, now);

    if (!scrubbing) range.value = String(Math.round((t / total) * 1000));
    timeLbl.textContent = fmtTime(t);
    updateCaption();
    tExplode.setAttribute('aria-pressed', String(t >= tHoldStart && t < tReaStart));
  }
  function startLoop() { if (!raf && visible && !disposed) { lastNow = 0; raf = requestAnimationFrame(frame); } }
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    if (visible) startLoop(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0.05 });
  io.observe(container);

  /* init */
  onResize();
  if (scrollMode) { readProgress(); scrollDirty = false; t = pToTime(pCur); }
  panelOpen = false;
  syncUI();
  const remeasure = setTimeout(() => { measureLabels(); buildKeys(); }, 700);
  cleanups.push(() => clearTimeout(remeasure));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!disposed) { measureLabels(); buildKeys(); } });
  if (loadingEl && loadingEl.parentNode) loadingEl.remove();
  container.classList.add('sc-ready');
  if (autoOn) { camAt(t, csA); placeCam(csA); controls.update(); }
  applyTime(t, 0);

  return {
    play() { if (!scrollMode) setPlaying(true); },
    setProgress(p) {
      p = clamp01(+p || 0);
      if (scrollMode) { progressOverride = p; pCur = p; resumeAuto(); }
      else seek(p * total);
    },
    pause() { if (!scrollMode) setPlaying(false); },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect(); ro.disconnect();
      cleanups.forEach((f) => f());
      controls.dispose();
      rifle.dispose();
      glowGeo.dispose(); glowMat.dispose(); blobMat.dispose(); 
      disposables.forEach((x) => x.dispose());
      envRT.dispose();
      key.shadow.map && key.shadow.map.dispose();
      renderer.dispose();
      container.textContent = '';
    },
  };
}
