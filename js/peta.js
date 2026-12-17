// "Peta produk": katalog berbentuk peta pulau. Klik pulau -> kamera mendekat ke kategori,
// klik produk -> kamera mendekat ke produk. Tanpa library; kamera = CSS transform.
import { SITE, CATEGORIES, CATALOG } from './catalog.js?v=20261217b';

// Dua tata letak peta: lebar (desktop) dan tinggi (HP), supaya produk tetap besar di layar sempit.
const LAYOUTS = {
  wide: { w: 3200, h: 1650, Z: 190, islands: {
    Senapan: { cx: 1000, cy: 540, cols: 4, cw: 400, ch: 300, box: [330, 230] },
    Peluru: { cx: 2560, cy: 560, cols: 4, cw: 240, ch: 240, box: [180, 190] },
    Teleskop: { cx: 1880, cy: 1290, cols: 2, cw: 340, ch: 270, box: [280, 210] } } },
  tall: { w: 1240, h: 3800, Z: 240, islands: {
    Senapan: { cx: 620, cy: 840, cols: 2, cw: 440, ch: 300, box: [350, 230] },
    Peluru: { cx: 620, cy: 2310, cols: 3, cw: 270, ch: 240, box: [200, 190] },
    Teleskop: { cx: 620, cy: 3450, cols: 2, cw: 340, ch: 270, box: [280, 210] } } },
};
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
    <div class="pt-island" style="left:${g.cx}px;top:${g.ey}px;width:${g.rx * 2}px;height:${g.ry * 2}px"></div>
    <button type="button" class="pt-ilabel" data-island="${id}" style="left:${g.cx}px;top:${g.ey - g.ry + 4}px" aria-label="Lihat kategori ${esc(g.name)}, ${g.n} barang">
      <span class="pt-iname">${esc(g.name)}</span><span class="pt-icount">${g.n} barang</span></button>`).join('');
  const nodeHTML = nodes.map((n, k) => `
    <button type="button" class="pt-node" data-k="${k}" data-cat="${n.cat}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;--rot:${n.rot}deg" aria-label="${esc(n.it.name)}, ${esc(rupiah(n.it.price))}">
      <img src="${esc(n.it.img)}" width="${n.it.iw || ''}" height="${n.it.ih || ''}" alt="" loading="lazy" decoding="async">
      <span class="pt-tag">${esc(n.it.name)}</span></button>`).join('');
  world.style.width = WORLD.w + 'px'; world.style.height = WORLD.h + 'px';
  world.innerHTML = svg + islandHTML + nodeHTML;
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
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const m = narrowNow() ? 'tall' : 'wide'; if (m !== mode) { mode = m; WORLD = LAYOUTS[m]; build(); view = { mode: 'world', cat: null, k: null }; } apply(true); }, 80); }).observe(stage);
  apply(true);
}
