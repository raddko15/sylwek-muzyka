// Próba sceny 3D na żywo: wszystkie zwierzaki i Baltazar. Modele: blender/postacie.py
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TEKSTY } from './teksty.js';
import { ZWIERZAKI } from './zwierzaki.js';
const $ = (q) => document.querySelector(q), { sin, cos, abs, max, min, PI } = Math;

const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; document.body.prepend(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#150c2c'); sc.fog = new THREE.Fog('#150c2c', 14, 30);
sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.35;
const kam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const dodaj = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; sc.add(o); return o; };

// ---------- scena ----------
dodaj(new THREE.CircleGeometry(24, 48), M('#2a1758', { roughness: 0.32, metalness: 0.25 })).rotation.x = -PI / 2;
const faldy = new THREE.PlaneGeometry(26, 11, 260, 1), fp = faldy.attributes.position;
for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.32 * sin(fp.getX(i) * 5) + 0.012 * fp.getX(i) ** 2);
faldy.computeVertexNormals(); dodaj(faldy, M('#7a1f4d', { roughness: 0.85, side: THREE.DoubleSide }), 0, 5.4, -4.6);
const zloto = M('#f2c14e', { metalness: 0.75, roughness: 0.28 }), fiolet = M('#4a2f95', { roughness: 0.4 });
const podest = (x, z, w, s) => { const R = 1.3 * s; dodaj(new THREE.CylinderGeometry(R, R + 0.06, w, 48), fiolet, x, w / 2, z).castShadow = true; dodaj(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.08, 48), zloto, x, w, z); return w + 0.04; };
const zarowki = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial(), 66), mx = new THREE.Matrix4(), kol = new THREE.Color(), BARWY = ['#ffd76a', '#ff6b57', '#5fe0a8', '#8fb8ff'];
for (let i = 0; i < 66; i++) { const rzad = i % 3, k = ((i / 3) | 0) / 21, x = -9 + 18 * k; zarowki.setMatrixAt(i, mx.makeTranslation(x, 7.3 - rzad * 0.95 - 0.55 * abs(sin(k * PI * 4 + rzad)), -3.9)); }
sc.add(zarowki);
const kule = [-5.1, 5.1].map((x) => { dodaj(new THREE.CylinderGeometry(0.02, 0.02, 4), zloto, x, 7.4, -1.8); return dodaj(new THREE.IcosahedronGeometry(0.62, 5), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.12, flatShading: true, envMapIntensity: 4 }), x, 4.95, -1.8); });
const gwiazdki = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); // plamki od kuli
{ const p = [], c = []; for (let i = 0; i < 160; i++) { const a = Math.random() * PI * 2, d = 2 + Math.random() * 7; p.push(cos(a) * d, Math.random() < 0.5 ? 0.03 : Math.random() * 6, sin(a) * d * 0.5 - 1.2); kol.set(BARWY[i % 4]); c.push(kol.r, kol.g, kol.b); } gwiazdki.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gwiazdki.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sc.add(gwiazdki); }
sc.add(new THREE.HemisphereLight('#b9a6ff', '#3a1d5c', 0.7));
const glowne = new THREE.DirectionalLight('#fff0d8', 1.9); glowne.position.set(-4, 8, 8); glowne.castShadow = true; glowne.shadow.mapSize.set(2048, 2048); Object.assign(glowne.shadow.camera, { left: -9, right: 9, top: 7, bottom: -5, far: 26 }); glowne.shadow.bias = -0.0008; glowne.shadow.normalBias = 0.03; sc.add(glowne);
const reflektory = [['#ff5fa2', -6], ['#5fb8ff', 6]].map(([k, x]) => { const l = new THREE.SpotLight(k, 160, 22, 0.42, 0.6, 1.5); l.position.set(x, 8, -2.5); sc.add(l, l.target);
  const gs = new THREE.ConeGeometry(1.9, 9, 40, 12, true).translate(0, -4.5, 0), gp = gs.attributes.position, gc = []; for (let i = 0; i < gp.count; i++) { const j = max(0, 1 + gp.getY(i) / 7.5) ** 1.5; gc.push(j, j, j); } gs.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); // smuga gaśnie ku dołowi
  const st = new THREE.Mesh(gs, new THREE.MeshBasicMaterial({ color: k, vertexColors: true, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); st.position.copy(l.position); sc.add(st); return { l, st, x }; });

// ---------- ruchy: te same pomysły co w 2D; rytm 120 BPM, u = numer uderzenia ----------
// ty wysokość, by obrót, bz przechył, bx pochylenie, sq zgniecenie, gx gz głowa, l p łapy na boki (0 = w dół, 2 = w górę), lx px łapy w przód, nl np nogi, og ogon, oc oczy
const ZERO = { ty: 0, tx: 0, by: 0, bz: 0, bx: 0, sq: 0, gx: 0, gz: 0, gy: 0, l: 0, p: 0, lx: 0, px: 0, nl: 0, np: 0, nlx: 0, npx: 0, og: 0, oc: 1 };
const h = (u) => abs(sin(u * PI)), f = (u) => sin(u * PI);
export const TANCE = {
  Bujanie: (u) => ({ bz: 0.13 * f(u / 1), gz: -0.12 * f(u), l: 0.6 + 0.5 * f(u), p: 0.6 - 0.5 * f(u), nl: max(0, f(u)) * 0.35, np: max(0, -f(u)) * 0.35, ty: 0.06 * h(u) }),
  Twist: (u) => ({ by: 0.65 * f(u), sq: 0.07 * h(u), l: 0.7, p: 0.7, lx: -0.9 + 0.5 * f(u), px: -0.9 - 0.5 * f(u), gy: -0.5 * f(u) }),
  'Ręce w górze': (u) => ({ ty: 0.32 * h(u), sq: 0.1 * (1 - h(u)), l: 2.0 + 0.3 * f(u * 2), p: 2.0 - 0.3 * f(u * 2), nl: 0.25 * h(u), np: 0.25 * h(u), gx: -0.12 }),
  Disco: (u) => { const g = (1 - cos(u * PI)) / 2; return { tx: 0.12 * f(u), bz: -0.12 * f(u), l: 0.55, lx: 0.2, p: 2.15 * g, px: -0.5 * (1 - g), by: 0.3 - 0.5 * g, gy: 0.5 * g, np: 0.3 * g }; },
  Robot: (u) => { const k = ((u % 4) + 4) % 4 | 0; return [{ l: 1.2, p: 0.1, by: -0.35, gy: 0.5 }, { l: 1.2, lx: -1.1, p: 1.2, by: 0, gz: 0.25 }, { l: 0.1, p: 1.2, by: 0.35, gy: -0.5 }, { l: 1.9, p: 1.2, px: -1.1, sq: 0.12, gz: -0.25 }][k]; },
  Wiatrak: (u) => ({ l: 0.35, p: 0.35, lx: -u * PI, px: -u * PI - PI, ty: 0.2 * h(u), nl: 0.2 * h(u), np: 0.2 * h(u), krec: true }),
  Rock: (u) => ({ gx: 0.42 * f(u * 2 - 0.5) + 0.2, bx: 0.12 + 0.08 * f(u * 2 - 0.5), l: 0.5, lx: -0.9 + 0.25 * f(u * 2), p: 1.95 + 0.12 * f(u * 2), nl: 0.3, np: 0.3 }),
  Fala: (u) => ({ l: 1.15 + 0.7 * f(u / 2), p: 1.15 - 0.7 * f(u / 2), bz: -0.14 * f(u / 2), gz: 0.2 * f(u / 2 - 0.3), tx: 0.1 * f(u / 2) }),
  Kaczuszki: (u) => ({ l: 0.75 + 0.4 * f(u * 2), p: 0.75 + 0.4 * f(u * 2), sq: 0.16 * h(u / 1), by: 0.25 * f(u / 2), nl: 0.3, np: 0.3, bx: 0.08 }),
  Piruet: (u) => { const k = ((u % 4) + 4) % 4 / 4, e = k * k * (3 - 2 * k); return { by: e * PI * 2, krec: true, ty: 0.28 * sin(k * PI), l: 1.25, p: 1.25, npx: -0.7 * sin(k * PI) }; },
};
const RUCHY = {
  Stoi: (u) => ({ sq: 0.015 * f(u / 2), l: 0.05 + 0.04 * f(u / 2), p: 0.05 + 0.04 * f(u / 2), gz: 0.04 * f(u / 4) }),
  Radość: (u) => ({ ty: 0.6 * h(u), sq: 0.14 * (1 - h(u)), l: 2.05 + 0.25 * f(u * 4), p: 2.05 - 0.25 * f(u * 4), nl: 0.45 * h(u), np: 0.45 * h(u), gx: -0.18, og: 1 }),
  Smutek: (u) => ({ gx: 0.14, bx: 0.06, sq: 0.06, gz: 0.08 * f(u / 4), l: -0.05, p: -0.05, lx: -0.25, px: -0.25, oc: 0.62, og: -0.6 }),
  Mówi: (u) => ({ p: 0.8 + 0.35 * f(u * 0.7), px: -0.9 + 0.3 * f(u * 1.1), l: 0.35 + 0.2 * f(u * 0.5), lx: -0.5, gz: 0.09 * f(u * 0.8), gy: 0.16 * f(u * 0.45), by: 0.1 * f(u * 0.4) }),
};

// ---------- postacie ----------
const wczytaj = new GLTFLoader(), postacie = [];
async function postac(plik, x, z, wys, skala, start = 'Stoi') {
  const o = (await wczytaj.loadAsync(`/modele/${plik}.glb`)).scene, cz = {}; o.traverse((n) => { cz[n.name] ||= n; if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  const cialo = cz.cialo, y0 = podest(x, z, wys, skala); const g = new THREE.Group(); g.position.set(x, y0, z); g.scale.setScalar(skala); g.rotation.y = -x * 0.09; g.add(o); sc.add(g);
  const usta = []; cz.usta.traverse((n) => n.morphTargetInfluences && usta.push(n));
  postacie.push({ g, skala, plik, cz, cialo, poza: { ...ZERO }, ruch: start, faza: Math.random() * 4, otw: 0, smutno: 0, usta, mrug: 2 + Math.random() * 3, mowi: false });
}
function rusz(p, t, dt) {
  const u = t * 2, cel = { ...ZERO, ...(TANCE[p.ruch] || RUCHY[p.ruch])(p.ruch in TANCE ? u : u + p.faza) }, a = p.poza, k = 1 - Math.exp(-dt * (p.ruch === 'Robot' ? 26 : 16));
  for (const n in ZERO) { let d = cel[n] - a[n]; if (cel.krec && (n === 'by' || n === 'lx' || n === 'px')) { d = ((d + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; } else if (abs(a[n]) > PI) a[n] %= 2 * PI; a[n] += (cel.krec && n !== 'l' && n !== 'p' ? max(k, 0.35) : k) * d; }
  const { cz } = p; const y = cz.cialo; y.position.set(a.tx, a.ty, 0); y.rotation.set(a.bx, a.by, a.bz); y.scale.set(1 + a.sq * 0.5, 1 - a.sq, 1 + a.sq * 0.5);
  cz.glowa.rotation.set(a.gx, a.gy, a.gz); // uniesiona łapa rośnie i idzie na bok oraz do przodu, żeby nie chowała się za głową
  for (const [o, kat, x, s] of [[cz.lewa, a.l, a.lx, -1], [cz.prawa, a.p, a.px, 1]]) { const g = min(1, max(0, (kat - 0.9) / 1.1)); o.rotation.set(x - 0.45 * g, 0, s * (kat - 0.42 * g)); o.scale.setScalar(1 + 0.42 * g); }
  cz.nogaL.rotation.set(a.nlx, 0, -a.nl); cz.nogaP.rotation.set(a.npx, 0, a.np);
  if (!p.usta.length) cz.usta.rotation.x = p.otw * 0.5; // Halina otwiera dziób
  if (cz.ogon) cz.ogon.rotation.set(-a.og * 0.3, (p.ruch === 'Smutek' ? 0.08 : 0.35) * sin(t * (p.plik === 'mokka' ? 14 : p.plik === 'zdzich' ? 3 : 5)), 0);
  p.mrug -= dt; if (p.mrug < -0.13) p.mrug = 2 + Math.random() * 4; cz.oczy.scale.y = p.mrug < 0 ? 0.08 : a.oc;
  // usta: 0 zamknięte, 1 szeroko otwarte; „smutek” zmienia uśmiech w podkówkę
  const smutno = p.ruch === 'Smutek', otw = p.mowi ? 0.15 + 0.8 * abs(sin(t * 11) * cos(t * 4.7)) : smutno ? 0 : p.ruch === 'Radość' ? 1 : p.ruch === 'Stoi' || p.ruch === 'Mówi' ? 0.12 : 0.6;
  p.otw += (otw - p.otw) * min(1, dt * 22); p.smutno += ((smutno && !p.mowi) - p.smutno) * min(1, dt * 8);
  for (const m of p.usta) { m.morphTargetInfluences[m.morphTargetDictionary.otwarte] = p.otw; m.morphTargetInfluences[m.morphTargetDictionary.smutek] = p.smutno; }
}

// ---------- konfetti ----------
const N = 260, konf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), pap = [...Array(N)].map(() => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), o: Math.random() * 9 })); pap.forEach((_, i) => konf.setColorAt(i, kol.set(BARWY[i % 4]))); konf.frustumCulled = false; konf.visible = false; sc.add(konf);
const wystrzel = () => { konf.visible = true; pap.forEach((k, i) => { const s = i % 2 ? 1 : -1; k.p.set(s * 6, 0.4, 1); k.v.set(-s * (1.5 + Math.random() * 5), 6 + Math.random() * 6, (Math.random() - 0.5) * 3); }); };
const eu = new THREE.Euler(), qu = new THREE.Quaternion(), jeden = new THREE.Vector3(1, 1, 1);
function papierki(t, dt) { if (!konf.visible) return; let zyje = false; pap.forEach((k, i) => { if (k.p.y > -1) { zyje = true; k.v.y = max(-1.7, k.v.y - 9 * dt); k.v.x *= 1 - dt; k.p.addScaledVector(k.v, dt); } konf.setMatrixAt(i, mx.compose(k.p, qu.setFromEuler(eu.set(t * 5 + k.o, k.o, t * 3 + k.o)), jeden)); }); konf.instanceMatrix.needsUpdate = true; konf.visible = zyje; }

// ---------- sterowanie ----------
let tekst = '', mowaOd = 0; const zwykle = ['gra', 'losowanie', 'nikt', 'bonus', 'wystep'].flatMap((k) => TEKSTY[k]).filter((x) => !x.includes('{'));
function powiedz() { tekst = zwykle[(Math.random() * zwykle.length) | 0]; mowaOd = performance.now(); }
let tryb = '', zmianaO = 0; const kroki = Object.keys(TANCE), los = () => kroki[(Math.random() * kroki.length) | 0];
function ustaw(n) {
  tryb = n; zmianaO = 0; document.querySelectorAll('#ruch button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === n));
  for (const p of postacie) p.ruch = n === 'Każdy co innego' ? los() : n === 'Mówi' ? (p.plik === 'baltazar' ? 'Mówi' : 'Stoi') : n;
  if (n === 'Radość') wystrzel(); if (n === 'Mówi') powiedz();
}
for (const n of ['Każdy co innego', ...kroki, 'Radość', 'Smutek', 'Mówi', 'Stoi']) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => ustaw(n); $('#ruch').append(b); }
let jakosc = 0, wolno = 0;
const rozmiar = () => { r.setPixelRatio(min(devicePixelRatio, [1.5, 1, 0.75, 0.6][jakosc])); r.setSize(innerWidth, innerHeight); kam.aspect = innerWidth / innerHeight; kam.fov = kam.aspect < 1.5 ? 32 * 1.5 / kam.aspect : 32; kam.updateProjectionMatrix(); }; addEventListener('resize', rozmiar); rozmiar();

// Baltazar pośrodku z tyłu, gracze w dwóch rzędach; tył stoi wyżej i w przerwach między przodem
await Promise.all([postac('baltazar', 0, -1.5, 1.5, 0.86), ...[['geralt', -5.1], ['mokka', -3.06], ['jacus', -1.02], ['bogdan', 1.02], ['halina', 3.06], ['zdzich', 5.1]].map(([k, x]) => postac(k, x, 1.7, 0.2, 0.66)), ...[['rudolf', -4.9], ['stefan', -2.6], ['grazyna', 2.6], ['mirek', 4.9]].map(([k, x]) => postac(k, x, -1.2, 1.55, 0.66))]);
const IMIONA = { ...Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z.imie])), baltazar: 'Baltazar' };
let kogo = null; const cel = new THREE.Vector3(0, 2.35, 0), patrz = cel.clone(), odl = { teraz: 14.2, cel: 14.2 };
function pokaz(id) { // null = cała scena, inaczej zbliżenie na jedną postać
  kogo = id; const p = postacie.find((x) => x.plik === id); for (const x of postacie) x.g.visible = !p || x === p;
  if (p) { cel.copy(p.g.position); cel.y += 1.95 * p.skala; odl.cel = 9 * p.skala; } else { cel.set(0, 2.35, 0); odl.cel = 14.2; }
  document.querySelectorAll('#kto button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === (id || '')));
}
for (const [id, n] of [['', 'Wszyscy'], ...Object.entries(IMIONA)]) { const b = document.createElement('button'); b.textContent = n; b.dataset.id = id; b.onclick = () => pokaz(id || null); $('#kto').append(b); }
pokaz(null);
ustaw('Każdy co innego'); powiedz();
let t = 0, klatki = 0, licz = performance.now(), pop = licz;
function klatka(teraz, reczne) {
  const dt = reczne ?? min(0.05, max(0, (teraz - pop) / 1000)); pop = teraz; t += dt; zmianaO += dt;
  if (tryb === 'Każdy co innego' && zmianaO > 6) { zmianaO = 0; const razem = Math.random() < 0.3 && los(); for (const p of postacie) p.ruch = razem || los(); }
  const n = min(tekst.length, ((performance.now() - mowaOd) / 32) | 0), mowi = n < tekst.length; $('#okno span').textContent = tekst.slice(0, n); $('#okno s').textContent = tekst.slice(n);
  if (performance.now() - mowaOd > 9000) powiedz();
  for (const p of postacie) { p.mowi = p.plik === 'baltazar' && mowi; rusz(p, t, dt); }
  papierki(t, dt); for (const k of kule) k.rotation.y = t * 0.6; gwiazdki.rotation.y = t * 0.12;
  for (const { l, st, x } of reflektory) { l.target.position.set(sin(t * 0.8 + x) * 3.4, 1.5, 0.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), l.target.position.clone().sub(l.position).normalize()); }
  if (klatki % 15 === 0) { for (let i = 0; i < 66; i++) zarowki.setColorAt(i, kol.set(BARWY[(i + (t * 2 | 0)) % 4]).multiplyScalar((i + (t * 4 | 0)) % 3 ? 1 : 0.35)); zarowki.instanceColor.needsUpdate = true; }
  const kk = 1 - Math.exp(-dt * 4); patrz.lerp(cel, kk); odl.teraz += (odl.cel - odl.teraz) * kk;
  kam.position.set(patrz.x + sin(t * (kogo ? 0.5 : 0.22)) * (kogo ? 0.45 * odl.teraz : 0.9), patrz.y + (kogo ? 0.4 : 1.35), patrz.z + odl.teraz); kam.lookAt(patrz); r.render(sc, kam);
  klatki++; if (teraz - licz > 1000) {
    const fps = Math.round(klatki * 1000 / (teraz - licz)); klatki = 0; licz = teraz; wolno = fps < 40 && !document.hidden ? wolno + 1 : 0;
    if (wolno >= 3 && jakosc < 3) { jakosc++; wolno = 0; rozmiar(); if (jakosc === 3) glowne.castShadow = false; } // słabszy komputer: mniej pikseli, na końcu bez cieni
    $('#fps').textContent = `${fps} klatek/s, jakość ${['pełna', 'dobra', 'średnia', 'niska'][jakosc]}`;
  }
}
if (!new URLSearchParams(location.search).has('stop')) r.setAnimationLoop((x) => klatka(x));
window.scena = { ustaw, pokaz: (id) => { pokaz(id); patrz.copy(cel); odl.teraz = odl.cel; }, krok: (s) => { for (let i = 0; i < s * 30; i++) { t += 1 / 30; for (const p of postacie) rusz(p, t, 1 / 30); papierki(t, 1 / 30); } klatka(performance.now(), 0.001); }, gotowe: true, kroki, info: () => r.info.render };
