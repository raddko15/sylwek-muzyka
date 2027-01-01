// Pokaz postaci 3D z przyciskami (/pokaz3d). Świat, ruchy i stroje: swiat3d.js
import { THREE, r, sc, kam, podest, TANCE, RUCHY, nowaPostac, rusz, ubierz, ruszTlo, mierz, gestosc, opisPlynnosci } from './swiat3d.js';
import { TEKSTY } from './teksty.js';
import { ZWIERZAKI } from './zwierzaki.js';
import { AKCESORIA } from './akcesoria.js';
const $ = (q) => document.querySelector(q), { sin, max, min } = Math, BARWY = ['#ffd76a', '#ff6b57', '#5fe0a8', '#8fb8ff'], kol = new THREE.Color(), mx = new THREE.Matrix4(), postacie = [];
document.body.prepend(r.domElement);
async function postac(plik, x, z, wys, skala) { const p = await nowaPostac(plik); p.skala = skala; p.g.position.set(x, podest(x, z, wys, skala), z); p.g.scale.setScalar(skala); p.g.rotation.y = -x * 0.09; postacie.push(p); }

// ---------- konfetti ----------
const N = 260, konf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), pap = [...Array(N)].map(() => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), o: Math.random() * 9 })); pap.forEach((_, i) => konf.setColorAt(i, kol.set(BARWY[i % 4]))); konf.frustumCulled = false; konf.visible = false; sc.add(konf);
const wystrzel = () => { konf.visible = true; pap.forEach((k, i) => { const s = i % 2 ? 1 : -1; k.p.set(s * 6, 0.4, 1); k.v.set(-s * (1.5 + Math.random() * 5), 6 + Math.random() * 6, (Math.random() - 0.5) * 3); }); };
const eu = new THREE.Euler(), qu = new THREE.Quaternion(), jeden = new THREE.Vector3(1, 1, 1);
function papierki(t, dt) { if (!konf.visible) return; let zyje = false; pap.forEach((k, i) => { if (k.p.y > -1) { zyje = true; k.v.y = max(-1.7, k.v.y - 9 * dt); k.v.x *= 1 - dt; k.p.addScaledVector(k.v, dt); } konf.setMatrixAt(i, mx.compose(k.p, qu.setFromEuler(eu.set(t * 5 + k.o, k.o, t * 3 + k.o)), jeden)); }); konf.instanceMatrix.needsUpdate = true; konf.visible = zyje; }

// ---------- sterowanie ----------
let tekst = '', mowaOd = 0; const zwykle = ['losowanie', 'nikt', 'bonus', 'wystep'].flatMap((k) => TEKSTY[k]).filter((x) => !x.includes('{'));
function powiedz() { tekst = zwykle[(Math.random() * zwykle.length) | 0]; mowaOd = performance.now(); }
const WSZYSTKIE = 'Wszystkie tańce'; let tryb = '', zmianaO = 0, strona = 1; // po 11 tańców naraz: zmiana co 8 s
 const kroki = Object.keys(TANCE), los = () => kroki[(Math.random() * kroki.length) | 0];
function ustaw(n) {
  if (n === WSZYSTKIE) strona = tryb === n ? (strona + 1) % Math.ceil(kroki.length / 11) : 0; tryb = n; zmianaO = 0; document.querySelectorAll('#ruch button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === n));
  for (const p of postacie) p.ruch = n === WSZYSTKIE ? kroki[(strona * 11 + postacie.indexOf(p)) % kroki.length] : n === 'Każdy co innego' ? los() : n === 'Mówi' ? (p.plik === 'baltazar' ? 'Mówi' : 'Stoi') : n;
  if (n === 'Radość') wystrzel(); if (n === 'Mówi') powiedz();
}
for (const n of [WSZYSTKIE, 'Każdy co innego', ...kroki, ...Object.keys(RUCHY)]) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => ustaw(n); $('#ruch').append(b); }
let wys = innerHeight; /* scena kończy się nad przyciskami, żeby było widać nogi */ const rozmiar = () => { r.setPixelRatio(gestosc()); wys = innerHeight - ($('#panel').offsetHeight || 0) * 0.85; r.setSize(innerWidth, wys); kam.aspect = innerWidth / wys; kam.fov = kam.aspect < 1.5 ? 32 * 1.5 / kam.aspect : 32; kam.updateProjectionMatrix(); }; addEventListener('resize', rozmiar); rozmiar();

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
ustaw(WSZYSTKIE); powiedz(); rozmiar();
for (const [id, n] of [['', 'Bez stroju'], ...AKCESORIA.map((a) => [a.id, a.nazwa])]) { const b = document.createElement('button'), a = AKCESORIA.find((x) => x.id === id); b.textContent = n; b.onclick = () => { for (const p of postacie) if (p.plik !== 'baltazar') ubierz(p, a ? { [a.miejsce]: id } : {}); document.querySelectorAll('#stroj button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }; $('#stroj').append(b); }
$('#stroj button').setAttribute('aria-pressed', true);
// Podpis z nazwą ruchu wisi pod łapami każdej postaci.
const wp = new THREE.Vector3();
function podpisz() {
  for (const p of postacie) {
    if (!p.podpis) { p.podpis = document.createElement('div'); p.podpis.className = 'podpis'; document.body.append(p.podpis); }
    const widac = p.g.visible && p.ruch in TANCE; p.podpis.hidden = !widac; if (!widac) continue; if (p.podpis.textContent !== p.ruch) p.podpis.textContent = p.ruch;
    wp.copy(p.g.position).project(kam); p.podpis.style.transform = `translate(${(wp.x + 1) / 2 * innerWidth}px,${(1 - wp.y) / 2 * wys}px) translate(-50%,-85%)`;
  }
}
let t = 0, pop = performance.now();
function klatka(teraz, reczne) {
  const dt = reczne ?? min(0.05, max(0, (teraz - pop) / 1000)); pop = teraz; t += dt; zmianaO += dt;
  if (tryb === WSZYSTKIE && zmianaO > 8) ustaw(WSZYSTKIE);
  if (tryb === 'Każdy co innego' && zmianaO > 6) { zmianaO = 0; const razem = Math.random() < 0.3 && los(); for (const p of postacie) p.ruch = razem || los(); }
  const n = min(tekst.length, ((performance.now() - mowaOd) / 32) | 0), mowi = n < tekst.length; $('#okno span').textContent = tekst.slice(0, n); $('#okno s').textContent = tekst.slice(n);
  if (performance.now() - mowaOd > 9000) powiedz();
  for (const p of postacie) { p.mowi = p.plik === 'baltazar' && mowi; rusz(p, t, dt); }
  papierki(t, dt); ruszTlo(t);
  const kk = 1 - Math.exp(-dt * 4); patrz.lerp(cel, kk); odl.teraz += (odl.cel - odl.teraz) * kk;
  kam.position.set(patrz.x + sin(t * (kogo ? 0.5 : 0.22)) * (kogo ? 0.45 * odl.teraz : 0.9), patrz.y + (kogo ? 0.4 : 1.35), patrz.z + odl.teraz); kam.lookAt(patrz); r.render(sc, kam); podpisz();
  if (mierz(teraz, rozmiar)) { $('#fps').textContent = opisPlynnosci(); r.render(sc, kam); } // zmiana jakości czyści ekran
}
if (!new URLSearchParams(location.search).has('stop')) r.setAnimationLoop((x) => klatka(x));
window.scena = { ustaw, pokaz: (id) => { pokaz(id); patrz.copy(cel); odl.teraz = odl.cel; }, krok: (s) => { for (let i = 0; i < s * 30; i++) { t += 1 / 30; for (const p of postacie) rusz(p, t, 1 / 30); papierki(t, 1 / 30); } klatka(performance.now(), 0.001); }, gotowe: true, kroki, info: () => r.info.render };
