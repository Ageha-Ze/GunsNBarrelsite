// "Peta produk": katalog berbentuk peta pulau. Klik pulau -> kamera mendekat ke kategori,
// klik produk -> kamera mendekat ke produk. Tanpa library; kamera = CSS transform.
import { SITE, CATEGORIES, CATALOG } from './catalog.js?v=20261217c';

// Dua tata letak peta: lebar (desktop) dan tinggi (HP), supaya produk tetap besar di layar sempit.
const LAYOUTS = {
  wide: { w: 3300, h: 1700, Z: 190, islands: {
    Senapan: { cx: 1000, cy: 540, cols: 4, cw: 400, ch: 300, box: [330, 230] },
    Peluru: { cx: 2640, cy: 560, cols: 4, cw: 240, ch: 240, box: [180, 190] },
    Teleskop: { cx: 1760, cy: 1340, cols: 2, cw: 340, ch: 270, box: [280, 210] } } },
  tall: { w: 1240, h: 3800, Z: 240, islands: {
    Senapan: { cx: 620, cy: 840, cols: 2, cw: 440, ch: 300, box: [350, 230] },
    Peluru: { cx: 620, cy: 2310, cols: 3, cw: 270, ch: 240, box: [200, 190] },
    Teleskop: { cx: 620, cy: 3450, cols: 2, cw: 340, ch: 270, box: [280, 210] } } },
};

// Bentuk pulau organik (bukan elips polos): kontur bergelombang, deterministik per pulau.
const TINT = { Senapan: ['#3d2c1f', '#241a13', '#7a5535'], Peluru: ['#3a3d42', '#23252a', '#8d9196'], Teleskop: ['#28323d', '#171d24', '#6f8aa6'] };
function blobPath(cx, cy, rx, ry, seed, k) {
  const r = rng(seed), p = [r() * 6.28, r() * 6.28, r() * 6.28], N = 140; let d = '';
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const f = (1.045 + 0.03 * Math.sin(2 * t + p[0]) + 0.025 * Math.sin(3 * t + p[1]) + 0.018 * Math.sin(5 * t + p[2])) * k;
    d += (i ? 'L' : 'M') + (cx + rx * f * Math.cos(t)).toFixed(1) + ',' + (cy + ry * f * Math.sin(t)).toFixed(1);
  }
  return d + 'Z';
}
function terrainSVG(islands, WORLD) {
  const defs = Object.keys(islands).map((id) => `<radialGradient id="pt-g-${id}" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="${TINT[id][0]}"/><stop offset="1" stop-color="${TINT[id][1]}"/></radialGradient>`).join('');
  const body = Object.entries(islands).map(([id, g], n) => {
    const seed = 31 + n * 53, c = TINT[id][2];
    return `<g>
      <path d="${blobPath(g.cx, g.ey, g.rx, g.ry, seed, 1.2)}" fill="none" stroke="${c}" stroke-opacity=".10" stroke-width="3"/>
      <path d="${blobPath(g.cx, g.ey, g.rx, g.ry, seed, 1.1)}" fill="none" stroke="${c}" stroke-opacity=".16" stroke-width="3"/>
      <path d="${blobPath(g.cx, g.ey, g.rx, g.ry, seed, 1)}" fill="url(#pt-g-${id})" stroke="${c}" stroke-opacity=".55" stroke-width="4"/>
      <path d="${blobPath(g.cx, g.ey, g.rx, g.ry, seed, .9)}" fill="none" stroke="${c}" stroke-opacity=".16" stroke-width="2"/>
      <path d="${blobPath(g.cx, g.ey, g.rx, g.ry, seed, .78)}" fill="none" stroke="${c}" stroke-opacity=".10" stroke-width="2"/>
    </g>`;
  }).join('');
  return `<svg class="pt-terrain" viewBox="0 0 ${WORLD.w} ${WORLD.h}" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
}
const rupiah = (n) => (n == null ? 'Tanya harga' : 'Rp ' + n.toLocaleString('id-ID'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// PRNG deterministik supaya letak produk selalu sama.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function layout(L) {
  const ISLANDS = L.islands, nodes = [], islands = {};
  CATEGORIES.forEach((cat, ci) => {
    const cfg = ISLANDS[cat.id]; if (!cfg) return;
    const items = CATALOG.filter((i) => i.category === cat.id);
    const rows = Math.ceil(items.length / cfg.cols), r = rng(11 + ci * 97);
    items.forEach((it, k) => {
      const col = k % cfg.cols, row = Math.floor(k / cfg.cols);
      const inRow = row === rows - 1 ? items.length - row * cfg.cols : cfg.cols;
      const x0 = cfg.cx - (inRow * cfg.cw) / 2 + cfg.cw / 2;
      const x = x0 + col * cfg.cw + (r() - 0.5) * cfg.cw * 0.2;
      const y = cfg.cy - (rows * cfg.ch) / 2 + cfg.ch / 2 + row * cfg.ch + (r() - 0.5) * cfg.ch * 0.22 + 20;
      const ar = it.iw && it.ih ? it.iw / it.ih : 1.4;
      let w = cfg.box[0], h = w / ar;
      if (h > cfg.box[1]) { h = cfg.box[1]; w = h * ar; }
      nodes.push({ it, cat: cat.id, x, y, w, h, rot: (r() - 0.5) * 9 });
    });
    const top = cfg.cy - (rows * cfg.ch) / 2 - L.Z, bot = cfg.cy + (rows * cfg.ch) / 2 + 70;
    islands[cat.id] = { ...cfg, name: cat.name, n: items.length, rx: (cfg.cols * cfg.cw) / 2 + 110, ry: (bot - top) / 2, ey: (top + bot) / 2 };
  });
  return { nodes, islands };
}

export function setupPeta() {
  const root = document.getElementById('peta'); if (!root) return;
  const stage = root.querySelector('#pt-stage'), world = root.querySelector('#pt-world');
  const panel = root.querySelector('#pt-panel'), live = root.querySelector('#pt-live');
  const nav = root.querySelector('#pt-nav'), backBtn = root.querySelector('#pt-back');
  const narrowNow = () => matchMedia('(max-width: 820px)').matches;
  let mode = narrowNow() ? 'tall' : 'wide', WORLD = LAYOUTS[mode], nodes, islands;

  function build() {
  ({ nodes, islands } = layout(WORLD));
  const lines = Object.values(islands);
  const svg = `<svg class="pt-lines" viewBox="0 0 ${WORLD.w} ${WORLD.h}" aria-hidden="true"><path d="M${lines[0].cx},${lines[0].cy} Q${(lines[0].cx + lines[1].cx) / 2},${Math.min(lines[0].cy, lines[1].cy) - 120} ${lines[1].cx},${lines[1].cy} T${lines[2].cx},${lines[2].cy}" /></svg>`;
  const islandHTML = Object.entries(islands).map(([id, g]) => `
    <button type="button" class="pt-ilabel" data-island="${id}" style="left:${g.cx}px;top:${g.ey - g.ry + 4}px" aria-label="Lihat kategori ${esc(g.name)}, ${g.n} barang">
      <span class="pt-iname">${esc(g.name)}</span><span class="pt-icount">${g.n} barang</span></button>`).join('');
  const nodeHTML = nodes.map((n, k) => `
    <button type="button" class="pt-node" data-k="${k}" data-cat="${n.cat}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;--rot:${n.rot}deg" aria-label="${esc(n.it.name)}, ${esc(rupiah(n.it.price))}">
      <img src="${esc(n.it.img)}" width="${n.it.iw || ''}" height="${n.it.ih || ''}" alt="" loading="lazy" decoding="async">
      <span class="pt-tag">${esc(n.it.name)}</span></button>`).join('');
  world.style.width = WORLD.w + 'px'; world.style.height = WORLD.h + 'px';
  world.innerHTML = terrainSVG(islands, WORLD) + svg + islandHTML + nodeHTML;
  }
  build();

  nav.innerHTML = `<button type="button" class="pt-chip" data-go="world" aria-pressed="true">Semua</button>` +
    CATEGORIES.filter((c) => islands[c.id]).map((c) => `<button type="button" class="pt-chip" data-go="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('');
  const chips = [...nav.querySelectorAll('.pt-chip')];

  // --- kamera ---
  let view = { mode: 'world', cat: null, k: null };
  const size = () => ({ W: stage.clientWidth, H: stage.clientHeight });
  const narrow = () => matchMedia('(max-width: 820px)').matches;
  function cam(cx, cy, s, ox = 0, oy = 0) { world.style.transform = `translate(${size().W / 2 + ox}px,${size().H / 2 + oy}px) scale(${s}) translate(${-cx}px,${-cy}px)`; }
  function fit(cx, cy, hw, hh, availW, availH) { return Math.min(availW / (hw * 2), availH / (hh * 2)); }

  function apply(instant) {
    const { W, H } = size();
    stage.classList.toggle('instant', !!instant || reduced());
    stage.dataset.view = view.mode;
    if (view.mode === 'world') {
      cam(WORLD.w / 2, WORLD.h / 2, fit(0, 0, WORLD.w / 2 + 20, WORLD.h / 2 + 20, W, H));
    } else if (view.mode === 'island') {
      const g = islands[view.cat];
      cam(g.cx, g.ey, fit(g.cx, g.ey, g.rx + 40, g.ry + 40, W * 0.96, H * 0.94), 0, 8);
    } else {
      const n = nodes[view.k];
      const panelW = narrow() ? 0 : 340, panelH = narrow() ? H * 0.42 : 0;
      const availW = W - panelW, availH = H - panelH;
      const s = Math.min((availW * 0.78) / n.w, (availH * 0.62) / n.h);
      cam(n.x, n.y, s, -panelW / 2, -panelH / 2);
    }
    stage.querySelectorAll('.pt-node').forEach((el) => {
      const k = +el.dataset.k;
      el.classList.toggle('on', view.mode === 'product' && k === view.k);
      el.classList.toggle('dim', (view.mode === 'product' && k !== view.k) || (view.mode === 'island' && nodes[k].cat !== view.cat));
      el.tabIndex = view.mode === 'world' ? -1 : (view.mode === 'island' && nodes[k].cat !== view.cat ? -1 : 0);
    });
    stage.querySelectorAll('.pt-ilabel').forEach((el) => { el.classList.toggle('dim', view.mode !== 'world' && el.dataset.island !== view.cat); });
    const act = view.mode === 'world' ? 'world' : view.cat;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.go === act)));
    backBtn.hidden = view.mode === 'world';
    backBtn.textContent = view.mode === 'product' ? '← Kembali ke ' + islands[view.cat].name : '← Lihat semua pulau';
    renderPanel();
  }

  function renderPanel() {
    if (view.mode !== 'product') {
      panel.hidden = true; panel.innerHTML = '';
      live.textContent = view.mode === 'world' ? 'Tampilan semua kategori.' : 'Kategori ' + islands[view.cat].name + '.';
      return;
    }
    const n = nodes[view.k], it = n.it;
    const wa = SITE.whatsapp + '?text=' + encodeURIComponent("Halo Guns N' Barrel, mau tanya " + it.name);
    const same = nodes.map((x, k) => [x, k]).filter(([x]) => x.cat === n.cat), pos = same.findIndex(([, k]) => k === view.k);
    panel.hidden = false;
    panel.innerHTML = `<p class="pt-pos">${esc(islands[n.cat].name)} · ${pos + 1} dari ${same.length}</p>
      <h3 class="pt-name">${esc(it.name)}</h3>
      ${it.detail ? `<p class="pt-detail">${esc(it.detail)}</p>` : ''}
      <p class="price pt-price">${esc(rupiah(it.price))}</p>
      <a class="btn btn-primary btn-lg" href="${esc(wa)}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
      <div class="pt-step"><button type="button" class="btn" data-step="-1" aria-label="Produk sebelumnya">← Sebelumnya</button><button type="button" class="btn" data-step="1" aria-label="Produk berikutnya">Berikutnya →</button></div>`;
    live.textContent = it.name + ', ' + rupiah(it.price);
  }

  const go = (v, instant) => { view = v; apply(instant); };
  const step = (d) => {
    const same = nodes.map((x, k) => [x, k]).filter(([x]) => x.cat === view.cat).map(([, k]) => k);
    const i = same.indexOf(view.k); go({ mode: 'product', cat: view.cat, k: same[(i + d + same.length) % same.length] });
  };
  const back = () => { if (view.mode === 'product') go({ mode: 'island', cat: view.cat, k: null }); else go({ mode: 'world', cat: null, k: null }); };

  stage.addEventListener('click', (e) => {
    const nd = e.target.closest('.pt-node'), il = e.target.closest('.pt-ilabel');
    if (nd) {
      const k = +nd.dataset.k;
      if (view.mode === 'world') go({ mode: 'island', cat: nodes[k].cat, k: null });
      else if (view.mode === 'island' && nodes[k].cat !== view.cat) go({ mode: 'island', cat: nodes[k].cat, k: null });
      else go({ mode: 'product', cat: nodes[k].cat, k });
    } else if (il) go({ mode: 'island', cat: il.dataset.island, k: null });
    else if (e.target.closest('[data-step]')) step(+e.target.closest('[data-step]').dataset.step);
    else if (e.target.closest('.pt-bg') && view.mode !== 'world') back();
  });
  nav.addEventListener('click', (e) => { const c = e.target.closest('.pt-chip'); if (!c) return; go(c.dataset.go === 'world' ? { mode: 'world', cat: null, k: null } : { mode: 'island', cat: c.dataset.go, k: null }); });
  backBtn.addEventListener('click', back);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && view.mode !== 'world') { e.preventDefault(); back(); }
    else if (view.mode === 'product' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
  });

  // --- mode Peta / Daftar (satu section katalog, bukan dua) ---
  const listSec = document.getElementById('katalog'), wrap = root.querySelector('.pt-stagewrap'), desc = root.querySelector('#pt-desc');
  const modeBtns = [...root.querySelectorAll('.pt-mode')];
  function setMode(m, scroll) {
    const list = m === 'list';
    wrap.hidden = list; if (listSec) listSec.hidden = !list; nav.hidden = list;
    if (list) backBtn.hidden = true; else apply(true);
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    if (desc) desc.hidden = list;
    if (scroll) root.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode, false)));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#katalog"]'); if (!a) return;
    e.preventDefault(); setMode('list', true);
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#katalog') setMode('list', true); else if (location.hash === '#peta') setMode('map', false); });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const m = narrowNow() ? 'tall' : 'wide'; if (m !== mode) { mode = m; WORLD = LAYOUTS[m]; build(); view = { mode: 'world', cat: null, k: null }; } apply(true); }, 80); }).observe(stage);
  apply(true);
  if (location.hash === '#katalog') setMode('list', true);
}
