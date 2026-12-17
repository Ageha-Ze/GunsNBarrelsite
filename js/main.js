import { SITE, CATALOG, CATEGORIES } from './catalog.js?v=20261217b';
import { setupBelajar } from './belajar.js?v=20261217b';
import { setupPeta } from './peta.js?v=20261217b';

const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rupiah = (p) => (p == null ? 'Tanya harga' : 'Rp ' + String(p).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const safe = (name, fn) => { try { return fn(); } catch (e) { console.warn('[boot:' + name + ']', e); } };

/* ---------- loader ---------- */
const loader = (() => {
  const pct = $('#loader-pct'), bar = $('#loader-bar'), el = $('#loader');
  const W = { fonts: 25, three: 30, hero: 45 };
  const done = new Set();
  let target = 0, shown = 0, finished = false;
  const paint = () => {
    shown += (target - shown) * 0.2 + 0.4;
    if (shown > target) shown = target;
    const v = Math.round(shown);
    if (pct) pct.textContent = 'Memuat ' + v + '%';
    if (bar) bar.style.width = v + '%';
    if (!finished || shown < 100) requestAnimationFrame(paint);
  };
  requestAnimationFrame(paint);
  const hide = () => { if (el) el.classList.add('done'); setTimeout(() => el && el.remove(), 900); };
  const finish = () => { if (finished) return; finished = true; target = 100; setTimeout(hide, 350); };
  setTimeout(finish, 8000);
  return {
    mark(k) { if (done.has(k)) return; done.add(k); target = Math.min(99, Object.keys(W).filter((x) => done.has(x)).reduce((a, x) => a + W[x], 0)); if (done.size === 3) finish(); },
    finish,
  };
})();

/* ---------- visuals (procedural SVG) ---------- */
const VIS = {
  rifle: `<svg viewBox="0 0 400 200" aria-hidden="true"><g fill="none" stroke="#c8cbcf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 92h220" stroke-width="5"/><path d="M14 104h205" stroke-width="3"/><path d="M60 82h105M86 76v6M140 76v6"/>
    <path d="M230 84h50l92 12c8 2 14 12 10 22l-8 24c-3 8-12 10-20 8l-60-16-26 6-26-4z" fill="#3a2515" stroke="#8d9196"/>
    <path d="M232 112l-6 34 14 4 14-34" stroke="#c9a14a"/><path d="M120 112c14 8 40 10 70 4" stroke="#c9a14a"/></g></svg>`,
  pellet: `<svg viewBox="0 0 400 200" aria-hidden="true"><g stroke="#8d9196" stroke-width="2">
    <ellipse cx="150" cy="60" rx="62" ry="14" fill="#17181a"/><path d="M88 60v82c0 18 28 28 62 28s62-10 62-28V60" fill="#202225"/>
    <ellipse cx="150" cy="60" rx="62" ry="14" fill="#2a2c2f"/><rect x="104" y="92" width="92" height="44" rx="4" fill="none" stroke="#c9a14a"/></g>
    <g fill="#c8cbcf" stroke="#8d9196"><path d="M268 70h20l-4 8h-12zM268 86h20l-4 8h-12z" opacity="0"/>
    <path d="M280 56c-12 0-14 14-8 20 4 2 4 6 0 8-6 6-4 20 8 20h2c12 0 14-14 8-20-4-2-4-6 0-8 6-6 4-20-8-20z"/>
    <path d="M330 100c-12 0-14 14-8 20 4 2 4 6 0 8-6 6-4 20 8 20h2c12 0 14-14 8-20-4-2-4-6 0-8 6-6 4-20-8-20z"/>
    <path d="M330 30c-12 0-14 14-8 20 4 2 4 6 0 8-6 6-4 20 8 20h2c12 0 14-14 8-20-4-2-4-6 0-8 6-6 4-20-8-20z"/></g></svg>`,
  scope: `<svg viewBox="0 0 400 200" aria-hidden="true"><g stroke="#c8cbcf" stroke-width="2" stroke-linejoin="round">
    <path d="M30 86h60l16-14h60l12 14h100v28H190l-12 14h-60l-16-14H30z" fill="#202225"/>
    <ellipse cx="330" cy="100" rx="22" ry="36" fill="#17181a"/><ellipse cx="34" cy="100" rx="12" ry="22" fill="#17181a"/>
    <rect x="160" y="56" width="22" height="16" fill="#2a2c2f"/><rect x="226" y="132" width="26" height="14" fill="#2a2c2f"/></g>
    <g stroke="#c9a14a" stroke-width="1.5"><path d="M330 78v44M312 100h36"/><circle cx="330" cy="100" r="10" fill="none"/></g></svg>`,
};
const visual = (key) => VIS[key] || VIS.rifle;

/* ---------- render ---------- */
const lowest = (items) => items.reduce((m, i) => (i.price != null && (m == null || i.price < m) ? i.price : m), null);

const catOf = (it) => CATEGORIES.find((c) => c.id === it.category);
const media = (it, big) => it.img
  ? `<img src="${esc(it.img)}"${it.iw ? ` width="${it.iw}" height="${it.ih}"` : ''} alt="${esc(it.name)}" loading="lazy" decoding="async" data-vis="${esc((catOf(it) || {}).visual || 'rifle')}">`
  : visual(catOf(it) && catOf(it).visual);

const NEXT = { Senapan: ['#murah-oke', 'Barang murah tapi oke punya'], Peluru: ['#tur-teleskop', 'Teleskop'], Teleskop: ['#etalase', 'Etalase kami'] };
const IDX = { Senapan: '_01_', Peluru: '_03_', Teleskop: '_04_' };

const waLink = (i) => esc(SITE.whatsapp + "?text=" + encodeURIComponent("Halo Guns N' Barrel, mau tanya " + i.name));
function carouselHTML(items, n) {
  const pad = (k) => String(k).padStart(2, '0');
  return `<div class="car" data-car>
    <div class="car-track" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Senapan, geser ke samping">
      ${items.map((i, k) => `<article class="slide${k === 0 ? ' active' : ''}" aria-roledescription="slide" aria-label="${k + 1} dari ${n}: ${esc(i.name)}">
        <div class="slide-stage">${media(i)}${i.img2 ? `<img class="alt-thumb" src="${esc(i.img2)}" alt="${esc(i.name)} — foto kedua" loading="lazy" decoding="async" data-hide="1">` : ''}</div>
        <div class="slide-info">
          <span class="no">${pad(k + 1)} / ${pad(n)}</span>
          <h3>${esc(i.name)}</h3>
          ${i.detail ? `<span class="detail">${esc(i.detail)}</span>` : ''}
          <span class="price">${esc(rupiah(i.price))}</span>
          <a class="btn" href="${waLink(i)}" aria-label="Tanya ${esc(i.name)} via WhatsApp">Tanya</a>
        </div></article>`).join('')}
    </div>
    <div class="car-ctl">
      <button class="car-btn" type="button" data-dir="-1" aria-label="Senapan sebelumnya">&larr;</button>
      <div class="car-pos"><span class="car-count" aria-live="polite">01 / ${pad(n)}</span><div class="car-bar" aria-hidden="true"><i></i></div></div>
      <button class="car-btn" type="button" data-dir="1" aria-label="Senapan berikutnya">&rarr;</button>
    </div>
  </div>`;
}

function setupCarousel() {
  document.querySelectorAll('[data-car]').forEach((car) => {
    const track = car.querySelector('.car-track'), slides = [...car.querySelectorAll('.slide')];
    const count = car.querySelector('.car-count'), bar = car.querySelector('.car-bar i');
    const prev = car.querySelector('[data-dir="-1"]'), next = car.querySelector('[data-dir="1"]');
    const n = slides.length; let cur = 0, raf = 0;
    const pad = (k) => String(k + 1).padStart(2, '0');
    const update = () => {
      raf = 0;
      const c = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      slides.forEach((s, k) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
      if (best !== cur || !slides[best].classList.contains('active')) {
        cur = best; slides.forEach((s, k) => s.classList.toggle('active', k === best));
        count.textContent = pad(best) + ' / ' + String(n).padStart(2, '0');
      }
      const max = Math.max(track.scrollWidth - track.clientWidth, 1);
      bar.style.transform = 'scaleX(' + Math.min(Math.max(track.scrollLeft / max, 0), 1).toFixed(4) + ')';
      prev.disabled = cur === 0; next.disabled = cur === n - 1;
    };
    const go = (k) => {
      k = Math.min(Math.max(k, 0), n - 1);
      const s = slides[k];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); });
    prev.addEventListener('click', () => go(cur - 1));
    next.addEventListener('click', () => go(cur + 1));
    car.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.target.closest('a')) return;
      e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    });
    update();
  });
}

function sectionHTML(cat, flip) {
  const items = CATALOG.filter((i) => i.category === cat.id);
  const n = items.length, min = lowest(items), nx = NEXT[cat.id] || ['#katalog', 'Semua katalog'];
  const unit = cat.id === 'Peluru' ? 'merek' : 'model';
  return `<section class="cat${flip ? ' flip' : ''}" id="tur-${esc(cat.id.toLowerCase())}" data-tour data-tourname="${esc(cat.name)}">
    <div class="cat-head reveal">
      <p class="idx">${IDX[cat.id] || '_'}</p>
      <h2>${esc(cat.name)}</h2>
      <p class="tagline">${esc(cat.tagline)}</p>
      <div class="fact"><strong>${n} ${unit}</strong>${min != null ? `<strong class="brass">mulai ${esc(rupiah(min))}</strong>` : ''}</div>
      <p class="desc">${esc(cat.desc)}</p>
    </div>
    ${cat.id === 'Senapan' ? carouselHTML(items, n) : `<div class="cat-body">
      <div class="cat-stage" aria-hidden="true">
        ${items.map((i, k) => `<div class="stage-layer${k === 0 ? ' active' : ''}" data-k="${k}">${i.img ? `<div class="frame">${media(i)}</div>` : media(i)}${i.img2 ? `<img class="alt-thumb" src="${esc(i.img2)}" alt="${esc(i.name)} — foto kedua" loading="lazy" decoding="async" data-hide="1">` : ''}</div>`).join('')}
        <div class="stage-cap" data-cap>${esc(items[0] ? items[0].name : '')}</div>
      </div>
      <ul class="cat-cards" role="list">${items.map((i, k) => `<li class="icard${k === 0 ? ' active' : ''}" data-k="${k}">
        <span class="no">${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span>
        <h3>${esc(i.name)}</h3>
        ${i.detail ? `<span class="detail">${esc(i.detail)}</span>` : ''}
        <span class="price">${esc(rupiah(i.price))}</span>
        <a class="btn" href="${esc(SITE.whatsapp + "?text=" + encodeURIComponent("Halo Guns N' Barrel, mau tanya " + i.name))}" aria-label="Tanya ${esc(i.name)} via WhatsApp">Tanya</a></li>`).join('')}</ul>
    </div>`}
    <p class="next-wrap"><a class="next" href="${esc(nx[0])}">Berikutnya: ${esc(nx[1])} &rarr;</a></p>
  </section>`;
}

function renderAll() {
  document.querySelectorAll('[data-brand]').forEach((e) => { e.textContent = SITE.brand; });
  document.querySelectorAll('[data-sub]').forEach((e) => { e.textContent = SITE.sub; });
  const pitch = $('#pitch'); if (pitch) pitch.textContent = SITE.tagline;

  const a = $('#tour-a'), b = $('#tour-b');
  const [s, p, t] = ['Senapan', 'Peluru', 'Teleskop'].map((id) => CATEGORIES.find((c) => c.id === id));
  if (a && s) a.innerHTML = sectionHTML(s, false);
  if (b) b.innerHTML = [p && sectionHTML(p, true), t && sectionHTML(t, false)].filter(Boolean).join('');

  const sharp = CATALOG.filter((i) => i.sharp), minS = lowest(sharp);
  const sl = $('#sharp-list');
  if (sl) sl.innerHTML = `<p class="row-label" style="margin:0">Varian Sharp Innova</p>` + sharp.map((i) =>
    `<div class="sharp-row${i.price === minS ? " best" : ""}"><span class="th">${media(i)}</span><span class="nm">${esc(i.name)}${i.price === minS ? ' <span class="badge">Termurah</span>' : ''}</span><span class="price">${esc(rupiah(i.price))}</span></div>`).join('');

  const sg = $('#sharp-gallery');
  if (sg) sg.innerHTML = (SITE.sharpGallery || []).map((src, k) => `<img src="${esc(src)}" alt="Sharp Innova polos, foto ${k + 1}" loading="lazy" decoding="async" data-hide="1">`).join('');

  const eg = $('#etalase-grid');
  if (eg) eg.innerHTML = (SITE.etalase || []).map((src, k) => `<figure class="reveal" data-par="${k}"><img src="${esc(src)}" alt="Etalase toko ${k + 1}" loading="lazy" decoding="async"></figure>`).join('');

  // katalog: kartu produk + pencarian + urutan harga
  const chips = $('#chips'), groups = $('#list-groups'), qIn = $('#q'), sortSel = $('#sort'), countEl = $('#result-count');
  const cats = CATEGORIES.map((c) => c.id);
  const state = { cat: 'Semua', q: '', sort: 'default' };
  if (chips) chips.innerHTML = ['Semua', ...cats].map((c, i) => `<button class="chip" type="button" data-f="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
  const cardHTML = (i) => `<li class="pcard"><div class="pth">${media(i)}</div><div class="pbody"><h4>${esc(i.name)}</h4>${i.detail ? `<p class="dt">${esc(i.detail)}</p>` : '<p class="dt">&nbsp;</p>'}<div class="prow"><span class="price${i.price == null ? ' ask-price' : ''}">${esc(rupiah(i.price))}</span><a class="ask" href="${waLink(i)}" aria-label="Tanya ${esc(i.name)} via WhatsApp">Tanya</a></div></div></li>`;
  const byPrice = (dir) => (a, b) => {
    if (a.price == null && b.price == null) return 0;
    if (a.price == null) return 1;
    if (b.price == null) return -1;
    return dir * (a.price - b.price);
  };
  const renderList = () => {
    if (!groups) return;
    const q = state.q.trim().toLowerCase();
    let total = 0;
    groups.innerHTML = cats.filter((c) => state.cat === 'Semua' || state.cat === c).map((c) => {
      let items = CATALOG.filter((i) => i.category === c && (!q || (i.name + ' ' + (i.detail || '')).toLowerCase().includes(q)));
      if (state.sort === 'asc') items = items.slice().sort(byPrice(1));
      if (state.sort === 'desc') items = items.slice().sort(byPrice(-1));
      total += items.length;
      return items.length ? `<div class="group" data-cat="${esc(c)}"><h3>${esc(c)} <span class="count">${items.length}</span></h3><ul class="cards" role="list">${items.map(cardHTML).join('')}</ul></div>` : '';
    }).join('');
    if (countEl) countEl.textContent = total ? total + ' barang' : '';
    if (!total) groups.innerHTML = '<p class="empty">Tidak ada barang yang cocok. Coba kata lain, atau <a href="' + esc(SITE.whatsapp) + '">tanya langsung lewat WhatsApp</a>.</p>';
  };
  renderList();
  if (chips) chips.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip'); if (!btn) return;
    chips.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
    state.cat = btn.dataset.f; renderList();
  });
  if (qIn) qIn.addEventListener('input', () => { state.q = qIn.value; renderList(); });
  if (sortSel) sortSel.addEventListener('change', () => { state.sort = sortSel.value; renderList(); });

  // tombol WhatsApp utama + data terstruktur untuk mesin pencari
  const waGeneric = SITE.whatsapp + '?text=' + encodeURIComponent("Halo Guns N' Barrel, mau tanya barang.");
  ['#nav-wa', '#wa-main', '#fab'].forEach((sel) => { const a = $(sel); if (a) { a.href = waGeneric; a.rel = 'noopener'; } });
  try {
    const ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'ItemList', name: SITE.brand + ' — katalog',
      itemListElement: CATALOG.map((i, k) => ({
        '@type': 'ListItem', position: k + 1,
        item: Object.assign({ '@type': 'Product', name: i.name, category: i.category, description: i.detail || i.category },
          i.price != null ? { offers: { '@type': 'Offer', priceCurrency: 'IDR', price: i.price, availability: 'https://schema.org/InStock' } } : {}),
      })),
    });
    document.head.appendChild(ld);
  } catch (e) { /* abaikan */ }

  // kontak
  const ul = $('#contacts');
  if (ul) {
    const rows = [
      ['WhatsApp', SITE.whatsappLabel, SITE.whatsapp, SITE.whatsappLabel],
      ['Instagram', SITE.instagramLabel, SITE.instagram, SITE.instagramLabel],
      ['Email', SITE.email, 'mailto:' + SITE.email, SITE.email],
    ];
    ul.innerHTML = rows.map((r) => `<li><a href="${esc(r[2])}">${esc(r[1])}</a><button class="btn" type="button" data-copy="${esc(r[3])}" aria-label="Salin ${esc(r[0])}">Salin</button></li>`).join('');
    ul.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-copy]'); if (!btn) return;
      const st = $('#copy-status');
      try { await navigator.clipboard.writeText(btn.dataset.copy); st.textContent = 'Tersalin: ' + btn.dataset.copy; }
      catch (err) { st.textContent = 'Tidak bisa menyalin otomatis — salin teksnya secara manual.'; }
    });
  }
}

/* ---------- observers ---------- */
// Gambar 404 -> siluet SVG
document.addEventListener('error', (e) => {
  const t = e.target;
  if (!t || t.tagName !== 'IMG') return;
  if (t.dataset.vis && t.parentNode) t.parentNode.innerHTML = visual(t.dataset.vis);
  else if (t.dataset.hide) t.remove();
}, true);

function setupObservers() {
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((r) => rio.observe(r));
    setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach((r) => { const b = r.getBoundingClientRect(); if (b.top < innerHeight) r.classList.add('in'); }), 1500);
  }
}

function setupShowcase() {
  const host = document.getElementById('showcase-scrolly'), sec = document.getElementById('murah-oke');
  if (!host || !sec) return;
  let started = false;
  const go = async () => {
    if (started) return; started = true;
    try {
      const m = await import('./showcase.js?v=20261217b');
      m.initShowcase(host, { mode: 'scroll' });
    } catch (e) {
      console.warn('[showcase]', e);
      host.innerHTML = '<p style="padding:24px;color:#9a9ea4">Animasi tidak dapat dimuat di perangkat ini.</p>';
    }
  };
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '150% 0px' });
  io.observe(sec);
}

/* ---------- scrollytelling ---------- */
let heroApi = null, ticking = false;
function storyFrame() {
  ticking = false;
  const vh = innerHeight, de = document.documentElement;
  const max = Math.max(de.scrollHeight - vh, 1);
  const bar = $('#progress'); if (bar) bar.style.transform = 'scaleX(' + Math.min(scrollY / max, 1).toFixed(4) + ')';

  // hero
  const hero = $('#top');
  if (hero) {
    const track = Math.max(hero.offsetHeight - vh, 1);
    const p = reduce ? 0 : Math.min(Math.max(-hero.getBoundingClientRect().top / track, 0), 1);
    if (heroApi) heroApi.setProgress(p);
    if (!reduce) hero.querySelectorAll('.hl').forEach((el, i) => el.classList.toggle('on', p >= [0, 0.25, 0.55][i]));
  }

  // kategori: item aktif = kartu terdekat dengan titik tengah area kartu
  document.querySelectorAll('.cat').forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) return;
    const stage = sec.querySelector('.cat-stage'), cards = sec.querySelectorAll('.icard');
    if (!stage || !cards.length) return;
    const sb = stage.getBoundingClientRect();
    const narrow = innerWidth <= 820;
    const cy = narrow ? sb.bottom + (vh - sb.bottom) / 2 : vh / 2;
    let best = 0, bd = Infinity;
    cards.forEach((c, k) => { const b = c.getBoundingClientRect(); const d = Math.abs(b.top + b.height / 2 - cy); if (d < bd) { bd = d; best = k; } });
    cards.forEach((c, k) => c.classList.toggle('active', k === best));
    sec.querySelectorAll('.stage-layer').forEach((l, k) => l.classList.toggle('active', k === best));
    const cap = sec.querySelector('[data-cap]'); const nm = cards[best].querySelector('h3');
    if (cap && nm && cap.textContent !== nm.textContent) cap.textContent = nm.textContent;
    if (!reduce) {
      const t = Math.min(Math.max((vh / 2 - (r.top + r.height / 2)) / r.height, -1), 1);
      stage.style.setProperty('--f', (Math.sin(t * 9) * 8).toFixed(1) + 'px');
    }
  });

  // tombol chat melayang: muncul setelah hero; disembunyikan di HP saat animasi bongkar-pasang (kontrolnya ada di bawah layar)
  const fab = $('#fab');
  if (fab) {
    const m = $('#murah-oke'); const mr = m ? m.getBoundingClientRect() : null;
    const pe = $('#pt-stage'); const pr = pe ? pe.getBoundingClientRect() : null;
    const inMap = innerWidth <= 820 && pr && pr.top < vh * 0.7 && pr.bottom > vh * 0.3;
    const inShowcase = (innerWidth <= 820 && mr && mr.top < vh * 0.9 && mr.bottom > vh * 0.1) || inMap;
    const show = scrollY > vh * 0.9 && !inShowcase;
    if (fab.hidden === show) fab.hidden = !show;
  }

  // etalase: paralaks ringan
  if (!reduce) document.querySelectorAll('[data-par]').forEach((f) => {
    const b = f.parentElement.getBoundingClientRect();
    const t = Math.min(Math.max((vh / 2 - (b.top + b.height / 2)) / vh, -1), 1);
    f.style.transform = 'translateY(' + (t * (f.dataset.par === '0' ? 22 : -22)).toFixed(1) + 'px)';
  });
}
function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(storyFrame); } }
safe('story', () => {
  if (!reduce) document.documentElement.classList.add('js-story');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
});

/* ---------- boot (each step isolated) ---------- */
safe('render', renderAll);
safe('carousel', setupCarousel);
safe('belajar', setupBelajar);
safe('peta', setupPeta);
safe('observers', setupObservers);
safe('showcase', setupShowcase);

(async () => {
  try { await Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 3000))]); } catch (e) {}
  loader.mark('fonts');
  let threeOk = false;
  try { await import('three'); threeOk = true; } catch (e) { console.warn('[three]', e); }
  loader.mark('three');
  if (threeOk) {
    try {
      const { initHero } = await import('./hero.js?v=20261217b');
      heroApi = initHero(document.getElementById('hero-canvas'));
      onScroll();
    } catch (e) {
      console.warn('[hero]', e);
      const h = document.querySelector('.hero'); if (h) h.classList.add('no-webgl');
    }
  } else { const h = document.querySelector('.hero'); if (h) h.classList.add('no-webgl'); }
  loader.mark('hero');
})();
