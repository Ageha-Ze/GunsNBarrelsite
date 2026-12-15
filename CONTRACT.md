# Sharp Innova 3D website — module contract

Static site, no build step. ES modules + importmap. All UI text in **Bahasa Indonesia**.

```
sharp-innova-web/
  index.html          (Agent C)  page shell, importmap, all sections
  css/style.css       (Agent C)  site styles
  css/showcase.css    (Agent B)  styles for the animation section widget only (prefix .sc-)
  js/main.js          (Agent C)  boots hero + showcase, nav, scroll reveal
  js/hero.js          (Agent C)  hero 3D scene (uses buildRifle)
  js/rifle.js         (Agent A)  procedural Sharp Innova model + part metadata
  js/showcase.js      (Agent B)  disassembly/reassembly animation widget
```

Also `js/catalog.js` (Agent C): `export const SITE = {...}; export const CATALOG = [...]` — all shop/brand text and catalog items live here as data so the owner's real catalog can be dropped in later. Items are SAMPLE until then.

## Site concept (Agent C)
A shop/catalog site for air rifles & accessories, in the style of mingshendu.com: an immersive three.js scroll tour.
- Loader with real % progress ("Memuat 0%").
- Hero: full-screen 3D rifle (hero.js), brand wordmark, one-line pitch, two CTAs: "Gulir untuk tur" and "Lihat semua katalog".
- Scroll tour: each catalog item is a full-screen section: index label, name, short "input→output"-style tagline, one bold key fact with small caption, one-sentence description, a CTA button ("Tanya via WhatsApp" – plain link placeholder) and "Berikutnya: <item>" link.
- One special section, id `#murah-oke`, heading **"Barang murah tapi oke punya"**, hosts the showcase widget (`<div id="showcase">`) full-width, ~90vh, for the Sharp Innova disassembly animation, with intro copy beside/above it.
- "Semua katalog" list section (#katalog) grouped by category, then footer (contact placeholders with a Copy button, credit line "Digambar langsung di browser dengan three.js — tanpa foto, tanpa model 3D").
- Look: dark studio graphite, walnut-wood brown and brass accent, the subject's own colours. Font Inter Tight (Google Fonts). Dark in both themes.

## Three.js
importmap in index.html (pinned):
```html
<script type="importmap">{"imports":{
 "three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
 "three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
```
Only CDN hosts allowed: cdn.jsdelivr.net/npm, unpkg.com, cdnjs, fonts.googleapis/gstatic. No remote images (data:/blob: or procedural CanvasTexture only). No alert/confirm/window.open.

## js/rifle.js (Agent A)
```js
import * as THREE from 'three';
export function buildRifle(opts = {}) // opts.detail: 'high'|'low' (low = hero/mobile, fewer segments)
returns {
  root,        // THREE.Group. Rifle fully assembled. Units: 1 unit = 10 cm. Muzzle points +X,
               // overall length ≈ 9.6 units, centred on origin (bbox centre at 0,0,0). Up = +Y. Left side faces +Z.
  parts,       // Array<Part>, see below. Sorted by `order`.
  pump,        // { pivot: THREE.Object3D, openAngle: number(rad), setOpen(t:0..1) } swings forend/pump arm open & closed
  dispose(),   // frees geometries/materials/textures
}
Part = {
  id: 'pump-arm',              // kebab-case, unique
  name: 'Tuas Pompa',          // Indonesian display name
  nameEn: 'Pump arm',          // English technical name (shown small)
  desc: 'Diayun untuk memompa udara ke tabung kompresi.', // 1 short Indonesian line on function
  group: 'luar'|'pompa'|'katup'|'pemicu'|'laras',         // category (for colour chips / filter)
  order: 1,                    // disassembly step (1 = removed first). Parts sharing a step share the number.
  object: THREE.Object3D,      // the part's own group, child of root (or of pump.pivot), at assembled pose
  explode: THREE.Vector3,      // offset in ROOT-local space to its exploded position (clear of all others)
  anchor: THREE.Vector3,       // point in the part's OBJECT-local space where the label leader line attaches
}
```
Rules: every part's meshes use their **own** material instances (so the showcase can set `emissive` per part for highlight and `opacity`/`transparent` for x-ray). Set `mesh.castShadow = mesh.receiveShadow = true`. Each mesh gets `userData.partId`. Internal parts sit inside the tube/receiver in the assembled pose (hidden until exploded).

## js/showcase.js (Agent B)
```js
export function initShowcase(container /* HTMLElement */, opts = {}) // returns { play(), pause(), dispose() }
```
Builds its own renderer/scene/camera inside `container`, calls `buildRifle({detail:'high'})`, builds its own controls UI + label overlay inside container. Starts rendering only when container is in viewport (IntersectionObserver), pauses when out. Respects prefers-reduced-motion (starts paused, at exploded view).

## js/hero.js (Agent C)
```js
export function initHero(canvasHost) // returns { dispose() }
```
Uses `buildRifle({detail:'low'})`, slow turntable, studio lighting.

## Facts (do not invent beyond these)
Sharp Innova: Japanese (Sharp Rifle Mfg Co., Tokyo) multi-pump pneumatic air rifle, bolt-action single shot, .177 (4.5 mm) and .22 (5.5 mm), wooden stock, pump arm/forend under the barrel that swings down and forward to pump; 3–8 pumps typical, more pumps = more power. Barrel sits on top of the compression (pump) tube. Brass valve internals. Do not quote velocities, prices, weights or lengths as facts.

## Disassembly order (from the reference article, angryangryguncompany.blogspot.com 2013)
1. Tuas pompa dibuka penuh (pump arm opened) — animation only
2. Pin berongga depan (front hollow pin)
3. Pin engsel + circlip (hinge pin + circlip)
4. Unit depan + tuas pompa (front unit incl. front sight block, pump arm/forend wood)
5. Pin penghubung + underlever (connecting pin, underlever link)
6. Batang piston pompa + mur pengunci (pump rod unit + lock nuts, brass hinge end)
7. Seal kepala pompa (pump head seal — orange "parachute" seal)
8. Sekrup pelindung pelatuk (trigger-guard crosshead screw) + popor (stock with buttplate)
9. Pelindung pelatuk (trigger guard)
10. Kerah kuningan (brass collar in front of trigger) + baut berulir (threaded stud)
11. Sekrup grub + mur kotak + spacer (grub screw, square nut, spacer)
12. Tabung kompresi (compression tube) + O-ring breech + O-ring transfer port
13. Pemandu belakang katup buang (exhaust valve back guide)
14. Pegas katup buang + selongsong spacer + bumper (exhaust valve spring, spacer sleeve, bumper)
15. Unit katup: ruang udara kuningan, blok pemandu kuningan, O-ring (brass air chamber, brass valve guide block)
16. Pin penembak (firing pin) + kerah kecil + O-ring
17. Bola & pegas katup masuk, dudukan delrin + kerah (inlet ball & spring, delrin seat + slotted collar)
18. Pelatuk + sear (trigger + sear)
19. Bolt + pegas bolt (bolt, bolt spring, bolt knob)
20. Laras + pejera (barrel with muzzle, front/rear sights) — remains with receiver
Receiver (Unit breech / receiver) stays as the base, order 99 (never moves, or moves last).
