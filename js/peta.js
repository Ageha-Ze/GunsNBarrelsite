// "Peta produk": katalog berbentuk dinding senjata. Klik rak -> kamera mendekat ke kategori,
// klik produk -> kamera mendekat ke produk. Tanpa library; kamera = CSS transform.
import { SITE, CATEGORIES, CATALOG } from './catalog.js?v=20261223b';

// Peta produk = "Gun Wall": dinding armory berlubang (pegboard) dengan tiga fixture:
// rak senapan kayu, lemari kaca peluru, dan rak busa teleskop. Klik -> kamera mendekat + spotlight.
// Dua tata letak: lebar (desktop) dan tinggi (HP), supaya produk tetap besar di layar sempit.
const LAYOUTS = {
  wide: { w: 3400, h: 2200, fx: {
    Senapan: { kind: 'rack', x: 100, y: 200, w: 1700, h: 1260, cols: 2, box: [760, 230] },
    Peluru: { kind: 'cab', x: 1960, y: 200, w: 1340, h: 1260, cols: 4, box: [240, 240] },
    Teleskop: { kind: 'shelf', x: 640, y: 1680, w: 2120, h: 450, cols: 4, box: [440, 250] } } },
  tall: { w: 1300, h: 4780, fx: {
    Senapan: { kind: 'rack', x: 60, y: 200, w: 1180, h: 1880, cols: 1, box: [1000, 200] },
    Peluru: { kind: 'cab', x: 60, y: 2340, w: 1180, h: 1380, cols: 3, box: [300, 230] },
    Teleskop: { kind: 'shelf', x: 60, y: 3980, w: 1180, h: 700, cols: 2, box: [500, 230] } } },
};
const PAD = 34, PLATE = 130;

const rupiah = (n) => (n == null ? 'Tanya harga' : 'Rp ' + n.toLocaleString('id-ID'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// PRNG deterministik supaya letak produk selalu sama.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function layout(L) {
  const nodes = [], islands = {};
  CATEGORIES.forEach((cat, ci) => {
    const f = L.fx[cat.id]; if (!f) return;
    const items = CATALOG.filter((i) => i.category === cat.id);
    const rows = Math.ceil(items.length / f.cols), r = rng(11 + ci * 97);
    const cw = (f.w - PAD * 2) / f.cols, ch = (f.h - PAD * 2) / rows;
    items.forEach((it, k) => {
      const col = k % f.cols, row = Math.floor(k / f.cols);
      const x = f.x + PAD + cw * (col + 0.5);
      const y = f.y + PAD + ch * row + ch * (f.kind === 'rack' ? 0.46 : 0.5);
      const ar = it.iw && it.ih ? it.iw / it.ih : 1.4;
      let w = f.box[0], h = w / ar;
      if (h > f.box[1]) { h = f.box[1]; w = h * ar; }
      nodes.push({ it, cat: cat.id, x, y, w, h, rot: f.kind === 'cab' ? (r() - 0.5) * 4 : 0 });
    });
    const top = f.y - PLATE, bot = f.y + f.h;
    islands[cat.id] = { ...f, rows, cw, ch, name: cat.name, n: items.length, cx: f.x + f.w / 2, rx: f.w / 2 + 30, ry: (bot - top) / 2 + 20, ey: (top + bot) / 2 };
  });
  return { nodes, islands };
}

// Dekorasi fixture (kayu, rel, rak kaca, slot busa) sebagai HTML absolut di dunia.
function fixtureHTML(id, g) {
  let inner = '';
  if (g.kind === 'rack') {
    for (let i = 0; i < g.rows; i++) {
      const y = PAD + g.ch * (i + 1) - 30;
      inner += `<i class="pt-rail" style="left:${PAD - 8}px;right:${PAD - 8}px;top:${y}px"></i>`;
    }
  } else if (g.kind === 'cab') {
    for (let i = 1; i < g.rows; i++) inner += `<i class="pt-shelfline" style="left:12px;right:12px;top:${PAD + g.ch * i}px"></i>`;
  } else {
    const n = g.rows * g.cols;
    for (let i = 0; i < Math.max(n, g.n); i++) {
      const c = i % g.cols, r = Math.floor(i / g.cols);
      inner += `<i class="pt-slot" style="left:${PAD + g.cw * c + 12}px;top:${PAD + g.ch * r + 12}px;width:${g.cw - 24}px;height:${g.ch - 24}px"></i>`;
    }
  }
  return `<div class="pt-fix pt-${g.kind}" data-island="${id}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px">${inner}</div>`;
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
  const fixHTML = Object.entries(islands).map(([id, g]) => fixtureHTML(id, g)).join('');
  const glass = Object.entries(islands).filter(([, g]) => g.kind === 'cab').map(([, g]) => `<div class="pt-glass" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px"></div>`).join('');
  const islandHTML = Object.entries(islands).map(([id, g]) => `
    <button type="button" class="pt-ilabel" data-island="${id}" style="left:${g.cx}px;top:${g.y - PLATE + 14}px" aria-label="Lihat kategori ${esc(g.name)}, ${g.n} barang">
      <span class="pt-iname">${esc(g.name)}</span><span class="pt-icount">${g.n} barang</span></button>`).join('');
  const nodeHTML = nodes.map((n, k) => `
    <button type="button" class="pt-node" data-k="${k}" data-cat="${n.cat}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;--rot:${n.rot}deg" aria-label="${esc(n.it.name)}, ${esc(rupiah(n.it.price))}">
      <img src="${esc(n.it.img)}" width="${n.it.iw || ''}" height="${n.it.ih || ''}" alt="" loading="lazy" decoding="async">
      <span class="pt-tag">${esc(n.it.name)}</span></button>`).join('');
  world.style.width = WORLD.w + 'px'; world.style.height = WORLD.h + 'px';
  world.innerHTML = fixHTML + nodeHTML + glass + islandHTML;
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

  const spotEl = root.querySelector('#pt-spot');
  function spot(on, x, y, rx, ry) {
    if (!spotEl) return;
    spotEl.style.opacity = on ? 1 : 0;
    if (on) { spotEl.style.setProperty('--sx', x + 'px'); spotEl.style.setProperty('--sy', y + 'px'); spotEl.style.setProperty('--sw', rx + 'px'); spotEl.style.setProperty('--sh', ry + 'px'); }
  }
  function apply(instant) {
    /* HP: dinding penuh selebar layar (stage setinggi dinding), zoom kategori/produk setinggi layar */
    if (narrow()) {
      const w0 = stage.clientWidth;
      stage.style.height = Math.round(view.mode === 'world' ? (WORLD.h + 40) * w0 / (WORLD.w + 40) : Math.min(760, Math.max(560, innerHeight * 0.86))) + 'px';
    } else stage.style.height = '';
    const { W, H } = size();
    stage.classList.toggle('instant', !!instant || reduced());
    stage.dataset.view = view.mode;
    if (view.mode === 'world') {
      cam(WORLD.w / 2, WORLD.h / 2, fit(0, 0, WORLD.w / 2 + 20, WORLD.h / 2 + 20, W, H));
      spot(0, 0, 0, 0, 0);
    } else if (view.mode === 'island') {
      const g = islands[view.cat];
      const sc = fit(g.cx, g.ey, g.rx + 40, g.ry + 40, W * 0.96, H * 0.94);
      cam(g.cx, g.ey, sc, 0, 8);
      spot(1, W / 2, H / 2 + 8, g.rx * sc * 1.02, g.ry * sc * 1.02);
    } else {
      const n = nodes[view.k];
      const panelW = narrow() ? 0 : 340, panelH = narrow() ? H * 0.42 : 0;
      const availW = W - panelW, availH = H - panelH;
      const s = Math.min((availW * 0.78) / n.w, (availH * 0.62) / n.h);
      cam(n.x, n.y, s, -panelW / 2, -panelH / 2);
      spot(1, W / 2 - panelW / 2, H / 2 - panelH / 2, n.w * s * 0.72 + 90, n.h * s * 0.9 + 90);
    }
    stage.querySelectorAll('.pt-node').forEach((el) => {
      const k = +el.dataset.k;
      el.classList.toggle('on', view.mode === 'product' && k === view.k);
      el.classList.toggle('dim', (view.mode === 'product' && k !== view.k) || (view.mode === 'island' && nodes[k].cat !== view.cat));
      el.tabIndex = view.mode === 'world' ? -1 : (view.mode === 'island' && nodes[k].cat !== view.cat ? -1 : 0);
    });
    stage.querySelectorAll('.pt-fix').forEach((el) => { el.classList.toggle('dim', view.mode !== 'world' && el.dataset.island !== view.cat); });
    stage.querySelectorAll('.pt-glass').forEach((el) => { el.classList.toggle('dim', view.mode === 'product'); });
    stage.querySelectorAll('.pt-ilabel').forEach((el) => { el.classList.toggle('dim', view.mode !== 'world' && el.dataset.island !== view.cat); });
    const act = view.mode === 'world' ? 'world' : view.cat;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.go === act)));
    backBtn.hidden = view.mode === 'world';
    backBtn.textContent = view.mode === 'product' ? '← Kembali ke ' + islands[view.cat].name : '← Lihat seluruh dinding';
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
      ${it.id === 'canon-lightning-802' ? '<a class="btn" href="#ngulik" data-ngtab="canon">Kenali bagian-bagiannya</a>' : ''}
      <div class="pt-step"><button type="button" class="btn" data-step="-1" aria-label="Produk sebelumnya">← Sebelumnya</button><button type="button" class="btn" data-step="1" aria-label="Produk berikutnya">Berikutnya →</button></div>`;
    live.textContent = it.name + ', ' + rupiah(it.price);
  }

  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-ngtab]'); if (!a) return;
    setTimeout(() => { const t = document.getElementById('ngt-' + a.dataset.ngtab); if (t) t.click(); }, 60);
  });

  const go = (v, instant) => {
    const was = view.mode; view = v; apply(instant);
    if (narrow() && !instant && was !== v.mode && (was === 'world' || v.mode === 'world')) {
      requestAnimationFrame(() => scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - 76), behavior: reduced() ? 'auto' : 'smooth' }));
    }
  };
  const step = (d) => {
    const same = nodes.map((x, k) => [x, k]).filter(([x]) => x.cat === view.cat).map(([, k]) => k);
    const i = same.indexOf(view.k); go({ mode: 'product', cat: view.cat, k: same[(i + d + same.length) % same.length] });
  };
  const back = () => { if (view.mode === 'product') go({ mode: 'island', cat: view.cat, k: null }); else go({ mode: 'world', cat: null, k: null }); };

  stage.addEventListener('click', (e) => {
    const nd = e.target.closest('.pt-node'), il = e.target.closest('.pt-ilabel') || (view.mode === 'world' ? e.target.closest('.pt-fix') : null);
    if (nd) {
      const k = +nd.dataset.k;
      if (view.mode === 'world') go({ mode: 'island', cat: nodes[k].cat, k: null });
      else if (view.mode === 'island' && nodes[k].cat !== view.cat) go({ mode: 'island', cat: nodes[k].cat, k: null });
      else go({ mode: 'product', cat: nodes[k].cat, k });
    } else if (il) go({ mode: 'island', cat: il.dataset.island, k: null });
    else if (e.target.closest('[data-step]')) step(+e.target.closest('[data-step]').dataset.step);
    else if ((e.target === world || e.target.closest('.pt-bg')) && view.mode !== 'world') back();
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
