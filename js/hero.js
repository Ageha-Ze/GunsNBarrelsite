import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRifle } from './rifle.js?v=20261222b';

export function initHero(host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroEl = host.closest('.hero') || host;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    heroEl.classList.add('no-webgl');
    throw e;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.7;

  const key = new THREE.DirectionalLight(0xfff0dd, 2.4);
  key.position.set(5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 30 });
  key.shadow.bias = -0.0004;
  const rim = new THREE.DirectionalLight(0xaac4ff, 1.6);
  rim.position.set(-6, 3, -6);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0x201810, 0.25));

  const rifle = buildRifle({ detail: 'low' });
  const pivot = new THREE.Group();
  pivot.add(rifle.root);
  scene.add(pivot);
  const box = new THREE.Box3().setFromObject(rifle.root);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = box.min.y - 0.35;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  let aspect = 1, baseDist = 14;
  const resize = () => {
    const w = Math.max(host.clientWidth, 1), h = Math.max(host.clientHeight, 1);
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(16));
    baseDist = 1.12 * Math.max(13, (9.6 * 1.02) / (2 * t * aspect));
    pivot.position.x = aspect > 1.3 ? 3.2 : 0;
    pivot.position.y = aspect > 1.3 ? 0 : -1.2;
    if (reduce || !running) draw();
  };

  let mx = 0, my = 0, tx = 0, ty = 0, scrollP = 0, targetP = 0, running = false, raf = 0, last = performance.now(), t0 = 0;
  const onMove = (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
  if (!reduce) addEventListener('pointermove', onMove, { passive: true });
  const sm = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const setProgress = (p) => { targetP = Math.min(Math.max(p || 0, 0), 1); if (!running && reduce) draw(); };

  function draw() {
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    scrollP = reduce || !running ? targetP : scrollP + (targetP - scrollP) * 0.1;
    const idle = reduce ? 0 : Math.sin(t0 * 0.3) * 0.07;
    const yaw = 0.62 * (1 - sm(0, 0.8, scrollP)) + idle + mx * 0.08;
    pivot.rotation.y = yaw;
    pivot.rotation.x = my * 0.05;
    pivot.rotation.z = -0.03;
    const d = baseDist * (1 - 0.18 * sm(0, 1, scrollP));
    try { rifle.pump.setOpen(sm(0.65, 1, scrollP)); } catch (e) {}
    camera.position.set(0, 1.6 + my * 0.3, d);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (!running) return;
    t0 += Math.min((now - last) / 1000, 0.1); last = now;
    draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const io = new IntersectionObserver((es) => { es[0].isIntersecting ? start() : stop(); });
  io.observe(heroEl);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const onLost = (e) => { e.preventDefault(); stop(); heroEl.classList.add('no-webgl'); renderer.domElement.style.display = 'none'; };
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  resize();
  draw();

  return {
    setProgress,
    dispose() {
      stop(); io.disconnect(); ro.disconnect();
      removeEventListener('pointermove', onMove);
      try { rifle.dispose(); } catch (e) {}
      envTex.dispose(); pmrem.dispose(); ground.geometry.dispose(); ground.material.dispose();
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
