// Widok 3D gry. Każdy rysunek zwierzaka na ekranie TV dostaje w tym samym miejscu model 3D z tą samą miną, tańcem i strojem.
// Dzięki temu tv.js i zasady gry są wspólne dla 2D i 3D.
import { THREE, r, sc, kam, tlo, kurtyna, glowne, kule, nowaPostac, model, rusz, ubierz, ruszTlo, mierz, gestosc, opisPlynnosci, TANCE } from './swiat3d.js';
import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
const { min, max, abs } = Math, WYS = 3.75, KROKI = Object.keys(TANCE), RADOSC = ['Radość', 'Zwycięski piruet', 'Pięść w górę', 'Machanie do tłumu', 'Ukłon i wyskok'];
const plotno = r.domElement; plotno.id = 'swiat'; kurtyna.material.color.set('#38206e'); const barwa = { gra: new THREE.Color('#38206e'), mini: new THREE.Color('#8a1f55'), polnoc: new THREE.Color('#1b3a7a'), ...Object.fromEntries(Object.entries({ koncert: '#7a1a2c', disco: '#8a1f8a', miasto: '#1c2a66', retro: '#a02a78', plaza: '#b85a2c', zima: '#3f6cb0', kino: '#8e1f36', dzungla: '#17694a', gwiazdy: '#3b34a8' }).map(([k, v]) => [k, new THREE.Color(v)])) }; // ta sama scena co w sceny.js
kule.forEach((k, i) => { k.visible = k.linka.visible = i === 1; k.position.x = k.linka.position.x = 8.1; k.position.y = 5.6; k.linka.position.y = 9; }); // w grze jedna kula, po prawej, żeby nie wchodziła pod napisy
kam.position.set(0, 4.4, 16); kam.fov = 30; kam.lookAt(0, 3.6, 0);
const rozmiar = () => { r.setPixelRatio(gestosc()); r.setSize(innerWidth, innerHeight); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); podloga = null; };
let podloga = null, dziala = false, t = 0, pop = 0; const obsada = new Map(), w1 = new THREE.Vector3(), w2 = new THREE.Vector3();
// punkt ekranu → punkt w świecie na pionowej płaszczyźnie z
const wSwiecie = (px, py, z, v) => { v.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(kam).sub(kam.position); return v.multiplyScalar((z - kam.position.z) / v.z).add(kam.position); };
const slupek = () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.34, 12, 48), new THREE.MeshStandardMaterial({ color: '#4a2f95', roughness: 0.4 })), b = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.1, 48), new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.75, roughness: 0.28 })); a.position.y = -6.05; b.position.y = -0.05; a.receiveShadow = b.receiveShadow = true; g.add(a, b); return g; };
function ruchZ(k) { // klasa rysunku 2D → ruch 3D
  const nr = Number(/ [tr](\d+)/.exec(k)?.[1] || 1) - 1;
  return / oszol/.test(k) ? 'Ogłuszenie' : / tanczy/.test(k) ? KROKI[nr] : / radosc/.test(k) ? RADOSC[nr] : / smutek/.test(k) ? 'Smutek' : / mysli/.test(k) ? 'Myśli' : / mowi/.test(k) ? 'Mówi' : 'Stoi';
}
function ustawObsade(dt) {
  const ile = {}, widac = new Set(); let nisko = Infinity;
  for (const e of document.querySelectorAll('#sala svg.zwierz, #scena svg.zwierz')) {
    const q = e.getBoundingClientRect(); if (!q.width) continue; const gracz = e.closest('.g'), miejsce = gracz ? 'sala' + gracz.dataset.id : e.closest('.prow') ? 'prow' : 'srodek', kl = miejsce + e.dataset.z, klucz = kl + (ile[kl] = (ile[kl] || 0) + 1);
    let o = obsada.get(klucz); if (!o) { o = { p: null, nowy: true }; obsada.set(klucz, o); nowaPostac(e.dataset.z).then((p) => { o.p = p; p.g.visible = false; if (!gracz) p.g.add(slupek()); }); }
    o.byl = t; widac.add(o); const p = o.p; if (!p) continue;
    // gracze: popiersie za tabliczką jak w 2D; Baltazar i gwiazdy: cała postać na słupku
    const z = gracz ? 3 : miejsce === 'prow' ? 1 : 1.6, H = q.height * (gracz ? 1.42 : 1.02), dol = q.bottom + (gracz ? q.height * 0.36 : 0), x = q.left + q.width / 2;
    wSwiecie(x, dol, z, w1); wSwiecie(x, dol - H, z, w2); const sk = (w2.y - w1.y) / WYS, k = o.nowy ? 1 : 1 - Math.exp(-dt * 14);
    nisko = min(nisko, w1.y - 0.1);
    p.g.position.lerp(w1, k); if (o.nowy) { o.sk = sk * 0.3; o.sv = 0; } else for (let i = 0; i < 4; i++) { o.sv += (260 * (sk - o.sk) - 15 * o.sv) * dt / 4; o.sk += o.sv * dt / 4; } /* wskakuje na scenę z lekkim odbiciem */ p.g.scale.setScalar(o.sk); p.g.rotation.y = -Math.atan2(w1.x, kam.position.z - z) * 0.75; p.g.visible = true; o.nowy = false;
    p.ruch = gracz?.classList.contains('off') ? 'Smutek' : ruchZ(e.getAttribute('class')); p.mowi = e.classList.contains('mowi'); p.glos = miejsce === 'prow' && window.glosBaltazara?.mowi ? window.glosBaltazara.poziom : undefined;
    if (o.ubior !== e.dataset.ubior) { o.ubior = e.dataset.ubior; ubierz(p, JSON.parse(o.ubior || '{}')); }
  }
  if (nisko < Infinity) { podloga = podloga === null ? nisko : podloga + (nisko - podloga) * min(1, dt * 4); tlo.position.y = podloga; } // podłoga zawsze pod najniższymi łapami
  for (const [k, o] of obsada) if (!widac.has(o)) { if (o.p) { o.p.g.visible = false; o.nowy = true; } if (o.p && t - o.byl > 60) { sc.remove(o.p.g); obsada.delete(k); } }
}
function klatka(teraz) {
  const dt = min(0.05, max(0, (teraz - pop) / 1000)); pop = teraz; if (!document.querySelector('#pauza').hidden) return; t += dt; // pauza zatrzymuje też tańce
  kam.position.set(0.5 * Math.sin(t * 0.23), 4.4 + 0.15 * Math.sin(t * 0.31), 16); kam.lookAt(0, 3.6, 0); kam.updateMatrixWorld(); // kamera delikatnie płynie
  ustawObsade(dt); for (const o of obsada.values()) if (o.p?.g.visible) rusz(o.p, t, dt);
  kurtyna.material.color.lerp(document.body.classList.contains('polnoc') ? barwa.polnoc : document.body.classList.contains('mini') ? barwa.mini : barwa[document.body.dataset.scena] || barwa.gra, min(1, dt * 2)); ruszTlo(t, Number(document.documentElement.style.getPropertyValue('--bas')) || 0); r.render(sc, kam);
  if (mierz(teraz, rozmiar)) { document.querySelector('#fps').textContent = opisPlynnosci(); r.render(sc, kam); } // zmiana jakości czyści ekran
}
export async function wlacz3d() {
  if (dziala) return; await Promise.all([...ZWIERZAKI, PROWADZACY].map((z) => model(z.id))); dziala = true;
  Object.assign(glowne.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7, far: 32 }); glowne.shadow.camera.updateProjectionMatrix();
  document.body.prepend(plotno); addEventListener('resize', rozmiar); rozmiar(); document.body.classList.add('d3'); pop = performance.now(); r.setAnimationLoop(klatka);
}
export function wylacz3d() { dziala = false; r.setAnimationLoop(null); removeEventListener('resize', rozmiar); plotno.remove(); document.body.classList.remove('d3'); }
export const stan3d = () => ({ postacie: [...obsada.values()].filter((o) => o.p?.g.visible).map((o) => ({ plik: o.p.plik, ruch: o.p.ruch, stroje: o.p.stroje.map((x) => x.id) })), ...r.info.render });
