import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* Canon Lightning 802 low-poly, dibangun dari kontur foto produk. 1 unit = 10 px foto. */
const BASE = new URL('./', import.meta.url), IMG = new URL('../img/', import.meta.url);
export async function mountCanon(host, hots, ids = {}) {
  const parts = await (await fetch(new URL('canon-parts.json?v=' + (ids.v || '1'), BASE))).json();
  const P = (x, y) => new THREE.Vector2(x / 10, (66 - y) / 10), Y = (py) => (66 - py) / 10, X = (px) => px / 10;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(r.domElement); r.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  const scene = new THREE.Scene();
  { const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = .14; }
  const photoTex = await new THREE.TextureLoader().loadAsync(new URL('canon-wood.webp?v=' + (ids.v || '1'), IMG)); photoTex.colorSpace = THREE.SRGBColorSpace; photoTex.anisotropy = 8;
  function tex(draw,w=512,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
let s=11;const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
// kayu walnut gelap diwarnai: serat memanjang searah laras
const woodTex=tex((g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b130a');gr.addColorStop(.5,'#3a1b0e');gr.addColorStop(1,'#220f07');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){const y=rnd()*h;g.strokeStyle=`rgba(${90+rnd()*50|0},${38+rnd()*24|0},${16+rnd()*10|0},${.06+rnd()*.16})`;g.lineWidth=1.5+rnd()*5;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*16-8,w*.65,y+rnd()*16-8,w,y+rnd()*12-6);g.stroke()}
 for(let i=0;i<18;i++){const y=rnd()*h;g.strokeStyle=`rgba(8,3,1,${.12+rnd()*.2})`;g.lineWidth=.6+rnd()*2.4;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+rnd()*10-5);g.stroke()}},1024,512);
woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping; woodTex.repeat.set(.05,.07);
const mkCheck=(shape)=>tex((g,w,h)=>{g.clearRect(0,0,w,h);const path=()=>{g.beginPath();shape(g,w,h);g.closePath()};g.save();path();g.clip();g.strokeStyle='rgba(12,4,1,.92)';g.lineWidth=2.4;for(let i=-h;i<w+h;i+=19){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke()}g.restore();g.strokeStyle='rgba(12,4,1,.95)';g.lineWidth=4;path();g.stroke()},1024,256);
// forearm: heksagon memanjang, ujung bentuk panah "V" seperti di foto
const foreCheck=mkCheck((g,w,h)=>{g.moveTo(w*.03,h*.08);g.lineTo(w*.97,h*.08);g.lineTo(w*.89,h*.5);g.lineTo(w*.97,h*.92);g.lineTo(w*.03,h*.92);g.lineTo(w*.11,h*.5)});
const gripCheck=tex((g,w,h)=>{g.clearRect(0,0,w,h);const path=()=>{g.beginPath();g.moveTo(w*.02,h*.60);g.lineTo(w*.26,h*.40);g.lineTo(w*.42,h*.06);g.lineTo(w*.78,h*.03);g.lineTo(w*.97,h*.30);g.lineTo(w*.93,h*.80);g.lineTo(w*.55,h*.97);g.lineTo(w*.34,h*.80);g.closePath()};g.save();path();g.clip();g.strokeStyle='rgba(12,4,1,.92)';g.lineWidth=2.6;for(let i=-h;i<w+h;i+=17){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke()}g.restore();g.strokeStyle='rgba(12,4,1,.95)';g.lineWidth=5;path();g.stroke()},512,512);
const canonTex=tex((g,w,h)=>{g.fillStyle='#16181b';g.fillRect(0,0,w,h);g.strokeStyle='#3a3d42';g.lineWidth=7;g.beginPath();g.roundRect(7,7,w-14,h-14,h/2-7);g.stroke();g.fillStyle='#6b6f75';g.font='bold 100px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Canon',w/2,h/2+5)},512,150);
const dialTex=tex((g,w,h)=>{g.fillStyle='#15171a';g.fillRect(0,0,w,h);g.fillStyle='#1d2024';g.beginPath();g.arc(w/2,h/2,w/2-6,0,7);g.fill();g.fillStyle='#c4c7cc';g.font='bold 56px Arial';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<10;i++){const a=i/10*6.283-1.57;g.fillText(String(i),w/2+Math.cos(a)*(w/2-48),h/2+Math.sin(a)*(h/2-48))}g.fillStyle='#0b0c0e';g.beginPath();g.arc(w/2,h/2,w*.22,0,7);g.fill();g.strokeStyle='#2c3035';g.lineWidth=5;g.beginPath();g.arc(w/2,h/2,w*.22,0,7);g.stroke()},256,256);
const labelTex=tex((g,w,h)=>{g.fillStyle='#0f1012';g.fillRect(0,0,w,h);g.strokeStyle='#d8dadd';g.lineWidth=4;g.beginPath();g.arc(34,44,20,0,7);g.stroke();g.fillStyle='#d8dadd';g.font='bold 30px Arial';g.fillText('R',27,54);g.font='bold 52px "Arial Black",Arial';g.fillText('"Canon"',72,62);g.font='bold 26px Arial';g.fillText('LIGHTNING',300,38);g.font='24px Arial';g.fillText('MODEL  802      CAL  177',66,128)},512,160);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.55,metalness:.15,...o});
const wood=new THREE.MeshPhysicalMaterial({color:0xffc8b4,map:photoTex,roughness:.5,metalness:0,clearcoat:.22,clearcoatRoughness:.45,envMapIntensity:.5,flatShading:true});
const black=M(0x121416,{roughness:.5,metalness:.2}), black2=M(0x1c1f22,{roughness:.45,metalness:.25}), steel=M(0xcfd2d6,{roughness:.28,metalness:.9}), pad=M(0x0f1112,{roughness:1,metalness:0,envMapIntensity:0}), brass=M(0xb08d57,{roughness:.35,metalness:.9});
const rifle=new THREE.Group(); scene.add(rifle);
const add=(g,m,x=0,y=0,z=0)=>{const me=new THREE.Mesh(g,m);me.position.set(x,y,z);rifle.add(me);return me};
const cylX=(r,len,seg,m,x,y,z=0)=>{const g=new THREE.CylinderGeometry(r,r,len,seg);g.rotateZ(Math.PI/2);return add(g,m,x,y,z)};
const shapeFrom=(o)=>{const outer=parts_outer(o);return outer};
function ex(polyList,depth,m,bevel=.3,z=0){
  const outers=polyList.filter(o=>!o.hole), holes=polyList.filter(o=>o.hole);
  for(const ou of outers){const sh=new THREE.Shape(ou.p.map(([a,b])=>P(a,b)));for(const h of holes)sh.holes.push(new THREE.Path(h.p.map(([a,b])=>P(a,b))));
    const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5,curveSegments:2});g.translate(0,0,-depth/2);if(m.map===photoTex){const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,(p.getX(i)*10)/1200,1-(66-p.getY(i)*10)/264)}uv.needsUpdate=true}g.computeVertexNormals();add(g,m,0,0,z)}
}
// === kayu: siluet persis dari foto gambar utuh ===
ex(parts.stock,3.2,wood,.5);
ex(parts.fore,3.2,wood,.5);
ex(parts.pad,3.3,pad,.2);
// === picu: pelindung hitam + picu perak ===
{const se=(cx,cy,hw,hh,n,N=32)=>{const pts=[];for(let i=0;i<N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),sn=Math.sin(t);pts.push(P(cx+hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+hh*Math.sign(sn)*Math.pow(Math.abs(sn),2/n)))}return pts};
 // pelindung picu: loop kecil menempel di plat dudukan; jendela dalam condong ke kiri (sisi kanan terisi mekanisme)
 const sh=new THREE.Shape(se(707,138.5,29.5,14.8,3.6));sh.holes.push(new THREE.Path(se(703.5,138,22,9.6,3.2)));
 const g=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:1});g.translate(0,0,-.75);add(g,black);
 // picu perak berbentuk sabit ")" yang ujungnya melengkung ke belakang
 const tr=new THREE.Shape([[711,124],[719,128],[724,136],[724,144],[720,150],[713,153],[712,150],[716,146],[719,141],[719,136],[716,131],[710,128]].map(([a,b])=>P(a,b)));
 const g2=new THREE.ExtrudeGeometry(tr,{depth:.45,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:1});g2.translate(0,0,-.22);add(g2,steel)}
// plat dudukan di bawah popor + kancing bulat di ujung kanan
add(new THREE.BoxGeometry(9.6,.75,2.5),black,X(707),Y(126.5));
cylX(.0,0,3,black,0,0);
{const dg=new THREE.CylinderGeometry(.48,.48,1.3,12);dg.rotateX(Math.PI/2);add(dg,black2,X(738),Y(128.2),0);}
for(const z of[-1,1]) for(const px of[669,748]){const sg=new THREE.CylinderGeometry(.3,.3,.12,8);sg.rotateX(Math.PI/2);add(sg,M(0x2b2e32,{roughness:.4,metalness:.6}),X(px),Y(127),z*1.27)}
// === laras (jaket) + tabung pompa, ukuran dari kontur ===
cylX(.75,53.8,10,black,X(331),Y(73.5));          // laras x 62..600 (px)
cylX(1.02,24.5,10,black,X(260.5),Y(91));         // tabung pompa x 138..383
cylX(1.14,2.4,16,black2,X(140),Y(91));            // tutup ujung tabung pompa (tebal)
cylX(1.2,.35,16,black,X(133.6),Y(91));
{const sg=new THREE.CylinderGeometry(.32,.32,.18,14);sg.rotateZ(Math.PI/2);add(sg,brass,X(132.2),Y(91));add(new THREE.BoxGeometry(.2,.1,.5),M(0x050505),X(132),Y(91))}
cylX(1.0,.8,10,black2,X(383),Y(91));              // cincin sambungan ke forearm
add(new THREE.BoxGeometry(1.5,2.3,1.6),black2,X(158),Y(84));      // klem tabung-laras
// tuas pompa: pelat hitam pipih di bawah tabung pompa, melebar ke arah forearm (lihat foto close-up)
{const lv=new THREE.Shape([[148,97],[200,99.5],[383,100],[386,112],[330,110.5],[230,106],[170,103],[148,102]].map(([a,b])=>P(a,b)));
 const g=new THREE.ExtrudeGeometry(lv,{depth:.7,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:1});g.translate(0,0,-.35);add(g,black2);
 for(const z of[-1,1]){const sg=new THREE.CylinderGeometry(.3,.3,.12,8);sg.rotateX(Math.PI/2);add(sg,M(0x2b2e32,{roughness:.4,metalness:.6}),X(163),Y(100),z*.5)}}
// === moncong: shroud persegi + oval timbul + plat Canon + stub berulir + kap bidik di braket ===
{ // shroud: profil persegi membulat diekstrusi sepanjang X (x 62..190 px), tinggi 1.75, lebar 1.8
  const rr=(w,h,r)=>{const sh=new THREE.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);return sh};
  const g=new THREE.ExtrudeGeometry(rr(1.8,1.75,.18),{depth:12.8,bevelEnabled:false,curveSegments:2});g.rotateY(Math.PI/2);g.translate(6.2,0,0);add(g,black2,0,Y(75.2),0);
  // alur memanjang di sisi bawah
  for(const z of[-1,1]) add(new THREE.BoxGeometry(12.4,.07,.06),M(0x050505),X(126),Y(79.6),z*.9);
}
const SH=Y(75.2);   // pusat tinggi shroud
const oval=(x,y,z,sgn,rot=.28)=>{const w=.5,h=1.05,sh=new THREE.Shape();sh.absarc(0,h/2-w/2,w/2,0,Math.PI,false);sh.lineTo(-w/2,-h/2+w/2);sh.absarc(0,-h/2+w/2,w/2,Math.PI,Math.PI*2,false);sh.lineTo(w/2,h/2-w/2);const g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:1,curveSegments:6});const m=add(g,black,x,y,z+ (sgn>0?0:-.1));m.rotation.z=-rot;return m};
for(let i=0;i<4;i++){ oval(X(74+i*8.6),SH+.05,.89,1); const m=oval(X(74+i*8.6),SH+.05,-.89,-1); m.rotation.y=Math.PI; }
for(let i=0;i<2;i++){ oval(X(176+i*8.6),SH+.05,.89,1); const m=oval(X(176+i*8.6),SH+.05,-.89,-1); m.rotation.y=Math.PI; }
for(const z of[-1,1]){const g=new THREE.PlaneGeometry(4.3,1.0);const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:canonTex}));me.position.set(X(135),SH+.05,z*.905);if(z<0)me.rotation.y=Math.PI;rifle.add(me)}
// stub berulir di depan shroud
cylX(.5,1.15,12,black,X(56.5),SH+.02);
for(let i=0;i<6;i++) cylX(.54,.07,12,black2,X(51.5+i*1.45),SH+.02);
{const g=new THREE.CylinderGeometry(.3,.3,.06,14);g.rotateZ(Math.PI/2);add(g,brass,X(50.4),SH+.02);const g2=new THREE.CylinderGeometry(.19,.19,.07,14);g2.rotateZ(Math.PI/2);add(g2,M(0x020202),X(50.3),SH+.02)}
// kap bidik depan: silinder berlubang di atas braket yang menjorok ke sisi
add(new THREE.BoxGeometry(2.9,.28,1.7),black,X(76.5),Y(66.4),-.55);
cylX(.82,2.5,12,black,X(76),Y(61.2),-.78); cylX(.55,2.55,10,M(0x030303),X(76),Y(61.2),-.78);
cylX(.86,.14,12,black2,X(63.6),Y(61.2),-.78);
// === receiver: rel hitam beralur + sight belakang ===
add(new THREE.BoxGeometry(14.3,1.45,2.7),black,X(657),Y(66));                  // x 585..728
for(const z of[-.6,.6]) add(new THREE.BoxGeometry(14.2,.1,.1),M(0x000000),X(657),Y(58.3),z);
add(new THREE.BoxGeometry(14.3,.3,2.75),black2,X(657),Y(73.4));
for(const z of[-1,1]){const g=new THREE.PlaneGeometry(6.2,1.0);const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:labelTex}));me.position.set(X(655),Y(65.3),z*1.36);if(z<0)me.rotation.y=Math.PI;rifle.add(me)}
// menara sight belakang x 700..755
add(new THREE.BoxGeometry(3.0,2.6,2.9),black,X(719),Y(57.5));
add(new THREE.BoxGeometry(2.6,.5,2.0),black2,X(724),Y(70.5));
{const g=new THREE.CylinderGeometry(1.3,1.3,.5,16);g.rotateX(Math.PI/2);add(g,M(0xffffff,{map:dialTex,roughness:.6}),X(716),Y(57),1.68);
 const k=new THREE.CylinderGeometry(.6,.6,.55,10);k.rotateX(Math.PI/2);add(k,black,X(716),Y(57),-1.7);}
{const bl=new THREE.Shape([[728,66],[728,50],[744,46],[753,43],[755,48],[748,66]].map(([a,b])=>P(a,b)));const g=new THREE.ExtrudeGeometry(bl,{depth:1.1,bevelEnabled:false});g.translate(0,0,-.55);add(g,black)}                      // pelat bidik (notch)
// === checkering di kayu (dua sisi) ===
function plane(tx,w,h,cx,cy,rot,zoff){for(const z of[-1,1]){const g=new THREE.PlaneGeometry(w,h);const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.55,depthWrite:false}));me.position.set(cx,cy,z*zoff);me.rotation.z=rot;if(z<0){me.rotation.y=Math.PI;me.rotation.z=-rot;}rifle.add(me)}}
plane(foreCheck,16.2,3.4,X(482),Y(104),0,2.13);                 // forearm
plane(gripCheck,6.2,6.2,X(846),Y(143),-.95,2.13);                // genggaman
// medali perak di pipi popor
{const g=new THREE.CylinderGeometry(1,1,.1,16);g.rotateX(Math.PI/2);for(const z of[-1,1]){const m=add(g,steel,X(989),Y(104),z*2.16);m.scale.set(1.95,.66,1)}}
for(const z of[-1,1]) for(const [px,py] of [[1122,127],[1134,171]]){const sg=new THREE.CylinderGeometry(.34,.34,.14,12);sg.rotateX(Math.PI/2);add(sg,brass,X(px),Y(py),z*1.9);const sl=add(new THREE.BoxGeometry(.5,.07,.05),M(0x3a2c10),X(px),Y(py),z*1.99);sl.rotation.z=.6}
// knob sight: dial bergerigi + knob pipih
{const kg=new THREE.CylinderGeometry(1.05,1.05,.5,20);kg.rotateX(Math.PI/2);add(kg,black2,X(716),Y(57),1.98);
 for(let i=0;i<24;i++){const a=i/24*6.283;const rb=add(new THREE.BoxGeometry(.12,.28,.5),black,X(716)+Math.cos(a)*1.3,Y(57)+Math.sin(a)*1.3,1.7);rb.rotation.z=a}
 const fk=new THREE.CylinderGeometry(.85,.85,.3,16);fk.rotateX(Math.PI/2);add(fk,black2,X(716),Y(57),-2.0);add(new THREE.BoxGeometry(1.5,.18,.12),M(0x050505),X(716),Y(57),-2.17)}
rifle.position.set(-60,-.2,0);


  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x2a2018, 1.25));
  const key = new THREE.DirectionalLight(0xfff0dc, 3.4); key.position.set(-50, 70, 60); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ab6d6, 1.3); rim.position.set(70, 20, -50); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, .8); fill.position.set(0, -30, 60); scene.add(fill);

  const cam = new THREE.PerspectiveCamera(26, 2, .5, 600);
  const controls = new OrbitControls(cam, r.domElement);
  controls.enableDamping = true; controls.dampingFactor = .09; controls.enablePan = false; controls.minDistance = 16; controls.maxDistance = 260;
  controls.rotateSpeed = .7; controls.zoomSpeed = .8; controls.maxPolarAngle = Math.PI * .62; controls.minPolarAngle = Math.PI * .28;
  const HOME = { t: new THREE.Vector3(0, -6, 0), az: 0.22, el: 0.08, d: 0 };
  const sph = new THREE.Spherical(), tmp = new THREE.Vector3();
  function homeDist() { const asp = Math.max(.6, host.clientWidth / Math.max(1, host.clientHeight)); return 74 / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * Math.min(asp, 3.6)) ; }
  // anchor 3D dari persen gambar samping (render 1900x600, ortho 122 unit lebar, kropping 73,154, 1759x313)
  const anchors = hots.map((h) => { const px = 73 + h.x / 100 * 1759, py = 154 + h.y / 100 * 313; return new THREE.Vector3((px / 1900 - .5) * 122, -6 + (.5 - py / 600) * 38.5, 2.4); });
  const dots = [...host.parentElement.querySelectorAll('.ng-hot')];
  let tween = null, last = 0, running = true, still = 0;
  function setView(t, az, el, d, instant) {
    const to = { t: t.clone(), az, el, d };
    const from = { t: controls.target.clone(), ...sphFromCam() };
    if (instant) { apply(to); return; }
    tween = { from, to, t0: performance.now(), dur: 900 };
  }
  function sphFromCam() { tmp.copy(cam.position).sub(controls.target); sph.setFromVector3(tmp); return { az: sph.theta, el: Math.PI / 2 - sph.phi, d: sph.radius }; }
  function apply(v) { controls.target.copy(v.t); sph.set(v.d, Math.PI / 2 - v.el, v.az); cam.position.copy(tmp.setFromSpherical(sph).add(v.t)); cam.lookAt(v.t); }
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function layout() { size(); HOME.d = homeDist(); }
  layout(); apply({ ...HOME });
  const ro = new ResizeObserver(() => { const had = HOME.d; layout(); if (!tween && Math.abs(sphFromCam().d - had) < .5) apply({ ...HOME }); }); ro.observe(host);
  controls.addEventListener('start', () => { tween = null; });
  const v3 = new THREE.Vector3();
  function frame(now) {
    if (!host.isConnected) { ro.disconnect(); controls.dispose(); r.dispose(); return; }
    requestAnimationFrame(frame);
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur), e = ease(k), f = tween.from, t = tween.to;
      let da = t.az - f.az; da = Math.atan2(Math.sin(da), Math.cos(da));
      apply({ t: f.t.clone().lerp(t.t, e), az: f.az + da * e, el: f.el + (t.el - f.el) * e, d: f.d + (t.d - f.d) * e });
      if (k >= 1) tween = null;
    }
    controls.update();
    r.render(scene, cam);
    const w = host.clientWidth, h = host.clientHeight, front = cam.position.z > 0;
    anchors.forEach((a, i) => {
      const el = dots[i]; if (!el) return;
      v3.copy(a).project(cam);
      const ok = front && v3.z < 1 && Math.abs(v3.x) < 1.04 && Math.abs(v3.y) < 1.04;
      el.style.opacity = ok ? '' : '0'; el.style.pointerEvents = ok ? '' : 'none';
      el.style.left = ((v3.x * .5 + .5) * w) + 'px'; el.style.top = ((-v3.y * .5 + .5) * h) + 'px';
    });
  }
  requestAnimationFrame(frame);
  return {
    focus(i) { const a = anchors[i]; if (!a) return; const d = Math.min(HOME.d, Math.max(30, HOME.d * .42)); setView(new THREE.Vector3(a.x, a.y, 0), .25, .1, d); },
    home() { setView(HOME.t, HOME.az, HOME.el, HOME.d); },
  };
}
