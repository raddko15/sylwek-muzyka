// Własne ubrania postaci w 3D (wersja 2D: ubrania.js). Każda część zajmuje miejsce: glowa, oczy, szyja, plecy albo tulow.
// Nagroda na tym samym miejscu zastępuje część własną, tułów zostaje zawsze.
export function ubrania({ THREE, M, czesc }) {
  const { min, max, abs, sin, cos, PI, atan2, hypot } = Math, V = THREE.Vector3, dwa = { side: THREE.DoubleSide };
  const m = Object.fromEntries(Object.entries({ zolty: '#f2a200', granat: '#27407f', pomarancz: '#ff7a1a', czern: '#1d1a24', biel: '#fbf8f0', czerwien: '#d8283f', skora: '#5a3520', zielen: '#2f8060', roz: '#ff5fa2', kremowy: '#ffe9c9', slomka: '#e9c46a', brazik: '#6b4a34', krata: '#7f6248', worek: '#b08a55', lisc: '#4fa34a', blizna: '#e59a93', niebieski: '#3d7fd9' }).map(([k, h]) => [k, M(h, { roughness: 0.75, ...dwa })]));
  m.zloto = M('#f2c14e', { metalness: 0.75, roughness: 0.28 }); m.srebro = M('#dfe5ee', { metalness: 0.8, roughness: 0.25, ...dwa }); m.odblask = M('#eef3f7', { roughness: 0.35, emissive: '#8c98a4' }); m.szklo = M('#ffffff', { transparent: true, opacity: 0.16, roughness: 0.05 });
  // Tkanina: kawałek powierzchni ciała, gdzie f(x,y,z) > 0, odsunięty na zewnątrz o d. Brzeg jest docięty dokładnie, więc wychodzi gładki.
  const tkanina = (g, siatka, mat, d, f) => {
    const { position: P, normal: N } = siatka.geometry.attributes, I = siatka.geometry.index, poz = [], nor = [], n = I ? I.count : P.count;
    const w = (i) => { const k = I ? I.getX(i) : i, p = new V().fromBufferAttribute(P, k), o = new V().fromBufferAttribute(N, k); return { p, o, f: f(p.x, p.y, p.z) }; };
    for (let i = 0; i < n; i += 3) {
      const t = [w(i), w(i + 1), w(i + 2)], q = []; if (t.every((a) => a.f <= 0)) continue;
      for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (a.f > 0) q.push(a); if (a.f > 0 !== b.f > 0) { const s = a.f / (a.f - b.f); q.push({ p: a.p.clone().lerp(b.p, s), o: a.o.clone().lerp(b.o, s).normalize() }); } }
      for (let j = 2; j < q.length; j++) for (const a of [q[0], q[j - 1], q[j]]) { poz.push(a.p.x + a.o.x * d, a.p.y + a.o.y * d, a.p.z + a.o.z * d); nor.push(a.o.x, a.o.y, a.o.z); }
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const o = new THREE.Mesh(G, mat); g.add(o); return o;
  };
  // wykroje
  const kamizelka = (x, y, z) => min(y - 0.62, 1.7 - y, abs(x) - 0.07 - max(0, y - 0.95) * 0.3 + max(0, -z * 4));
  const koszulka = (x, y) => min(y - 0.6, 1.36 + max(0, 0.42 - abs(abs(x) - 0.27) * 3.2) - y), pelna = (x, y) => min(y - 0.6, 1.72 - y);
  const kropki = (f, r = 0.055, co = 0.27) => (x, y, z) => { const a = atan2(x, z) * 0.62, w = Math.round(y / co), px = a - (w % 2 ? co / 2 : 0); return min(f(x, y, z), r - hypot(px - Math.round(px / co) * co, y - w * co)); };
  const pas = (f, y0, s) => (x, y, z) => min(f(x, y, z), s - abs(y - y0));
  const wal = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), kul = (r) => new THREE.SphereGeometry(r, 20, 14), pol = (r) => new THREE.SphereGeometry(r, 32, 16, 0, 2 * PI, 0, PI / 2), obr = (R, r) => new THREE.TorusGeometry(R, r, 12, 40), kl = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const gwiazda = (R) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.45 : R, a = i * PI / 5; s[i ? 'lineTo' : 'moveTo'](sin(a) * r, cos(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }); };
  const lancuch = (g, k, r, mat, dol, zDol) => { const pkt = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, c = max(0, cos(a)); pkt.push([sin(a) * (k.szyja + 0.1), 1.6 - dol * c * c, cos(a) * (k.szyja + 0.06) + (zDol - k.szyja) * c * c]); } for (const [x, y, z] of pkt) czesc(g, kul(r), mat, x, y, z); };

  return {
    geralt: { // wiedźmiński kot
      oczy(g, k, gl) { const x0 = -k.ox; for (const [a, b] of [[0.33, 0.24], [-0.24, -0.36]]) tkanina(g, gl, m.blizna, 0.02, (x, y, z) => { const dy = y - k.oy; return z < 0 ? -1 : min(0.035 - abs(x - x0 + dy * 0.25), max(a, b) + 0.06 - dy, dy - min(a, b) + 0.06); }); },
      szyja(g, k) { lancuch(g, k, 0.026, m.srebro, 0.3, k.brzuch + 0.07); czesc(g, wal(0.15, 0.15, 0.05), m.srebro, 0, 1.2, k.brzuch + 0.09, PI / 2 - 0.2); czesc(g, gwiazda(0.1), m.czern, 0, 1.2, k.brzuch + 0.11, -0.2); },
      plecy(g, k, gl, ci) { tkanina(g, ci, m.skora, 0.03, (x, y) => 0.075 - abs(x * 0.75 + (y - 1.15) * 0.66)); for (const s of [-1, 1]) { const h = new THREE.Group(); czesc(h, wal(0.065, 0.05, 1.5, 14), s > 0 ? m.czern : m.skora, 0, -0.3); czesc(h, kl(0.42, 0.07, 0.09), m.srebro, 0, 0.5); czesc(h, wal(0.045, 0.045, 0.36, 12), m.skora, 0, 0.7); czesc(h, kul(0.075), s > 0 ? m.srebro : m.zloto, 0, 0.92); h.position.set(s * 0.28, 1.35, k.plecy - 0.16 - s * 0.05); h.rotation.z = -s * 0.75; h.scale.setScalar(1.12); g.add(h); } },
    },
    mokka: { // pies policyjny
      glowa(g, k) { czesc(g, wal(0.47, 0.44, 0.2), m.czern, 0, 0.06); const w = czesc(g, wal(0.66, 0.47, 0.2), m.granat, 0, 0.24, 0.02); w.rotation.x = 0.1; czesc(g, wal(0.6, 0.66, 0.07), m.granat, 0, 0.36, 0.01, 0.1); czesc(g, new THREE.CylinderGeometry(0.62, 0.62, 0.045, 32, 1, false, -1, 2), m.czern, 0, -0.02, 0.1, 0.22); czesc(g, gwiazda(0.13), m.zloto, 0, 0.23, 0.56, -0.35); g.position.set(0, k.gora - 0.03, 0.06); g.rotation.z = -0.08; },
      tulow(g, k, gl, ci) { tkanina(g, ci, m.granat, 0.035, kamizelka); czesc(g, gwiazda(0.14), m.zloto, 0.33, 1.3, k.brzuch - 0.03, -0.25, 0.45); for (const y of [0.75, 0.92]) tkanina(g, ci, m.zloto, 0.045, (x, yy, z) => (z < 0 ? -1 : 0.035 - hypot(x - 0.16, yy - y))); },
    },
    bogdan: { // majster od tamy
      glowa(g, k) { czesc(g, pol(0.62), m.zolty).scale.set(1, 0.82, 1.08); czesc(g, wal(0.68, 0.7, 0.06, 40), m.zolty, 0, 0.01).scale.z = 1.12; czesc(g, kl(0.16, 0.07, 1.12), m.zolty, 0, 0.47).scale.y = 1.3; czesc(g, wal(0.13, 0.13, 0.04), m.biel, 0, 0.27, 0.62, PI / 2 - 0.45); g.position.set(0, k.gora - 0.17, 0); g.rotation.x = -0.1; },
      tulow(g, k, gl, ci) { tkanina(g, ci, m.pomarancz, 0.035, kamizelka); for (const y of [0.82, 1.12]) tkanina(g, ci, m.odblask, 0.045, pas(kamizelka, y, 0.05)); tkanina(g, ci, m.odblask, 0.045, (x, y, z) => min(kamizelka(x, y, z), 0.045 - abs(abs(x) - 0.36), y - 1.15)); },
      plecy(g, k) { const o = new THREE.Group(); czesc(o, wal(0.05, 0.05, 1.1, 12), m.slomka); czesc(o, kl(0.44, 0.24, 0.2), m.srebro, 0, 0.55); o.position.set(-0.2, 1.4, k.plecy - 0.14); o.rotation.z = 0.7; g.add(o); },
    },
    halina: { // gospodyni, której się nie wyprasza
      glowa(g, k) { czesc(g, wal(0.88, 0.9, 0.05, 44), m.slomka); czesc(g, pol(0.5), m.slomka).scale.y = 0.85; czesc(g, wal(0.485, 0.51, 0.12, 40), m.czerwien, 0, 0.08); for (const [x, z, mt] of [[0.3, 0.44, m.roz], [0.08, 0.53, m.biel], [-0.14, 0.52, m.niebieski]]) { for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; czesc(g, kul(0.062), mt, x + sin(a) * 0.075, 0.12 + cos(a) * 0.075, z).scale.z = 0.5; } czesc(g, kul(0.05), m.zolty, x, 0.12, z + 0.03); } g.position.set(0, k.gora - 0.2, -0.02); g.rotation.set(-0.16, 0, -0.1); },
      tulow(g, k, gl, ci) { const f = (x, y, z) => min(1.42 - y, y - 0.45, 0.56 - abs(x) * (y > 1.02 ? 1.5 : 1), z); tkanina(g, ci, m.niebieski, 0.03, f); tkanina(g, ci, m.biel, 0.04, kropki(f, 0.045, 0.22)); tkanina(g, ci, m.biel, 0.045, (x, y, z) => 0.045 - abs(y - 1.02)); },
    },
    zdzich: { // dwie tony aerobiku
      glowa(g, k, gl) { for (const [mt, s, d] of [[m.czerwien, 0.13, 0.05], [m.biel, 0.04, 0.065]]) tkanina(g, gl, mt, d, (x, y, z) => min(s - abs(y - (k.oy + k.ro + 0.27)), 0.95 - abs(x))); },
      tulow(g, k, gl, ci) { tkanina(g, ci, m.czerwien, 0.035, koszulka); for (const x0 of [-0.44, 0.44]) tkanina(g, ci, m.biel, 0.045, (x, y, z) => min(koszulka(x, y), 0.045 - abs(x - x0))); tkanina(g, ci, m.biel, 0.045, (x, y, z) => (z < 0 ? -1 : max(min(0.045 - abs(x - 0.03), 0.17 - abs(y - 1.0)), min(0.035 - abs(x + 0.04 - (y - 1.13) * 0.8), 0.055 - abs(y - 1.11)), min(0.11 - abs(x - 0.03), 0.035 - abs(y - 0.85))))); },
      szyja(g, k) { lancuch(g, k, 0.05, m.zloto, 0.12, k.brzuch); },
    },
    rudolf: { // policzcie sztućce
      oczy(g, k, gl) { tkanina(g, gl, m.czern, 0.02, (x, y, z) => { const dx = abs(x), dy = y - k.oy - max(0, dx - k.ox) * 0.25; return z < -0.05 ? -1 : max(1 - hypot((dx - k.ox * 1.05) / (k.ro * 1.6), dy / (k.ro * 1.42)), (0.07 - abs(dy)) * 2); }); },
      rekawy(g, k, lapa) { const f = (x, y, z) => 0.6 - hypot(x, y, z); tkanina(g, lapa, m.biel, 0.03, f); tkanina(g, lapa, m.czern, 0.04, (x, y, z) => min(f(x, y, z), cos(hypot(x, y, z) * 2 * PI / 0.24) * 0.05)); },
      tulow(g, k, gl, ci) { tkanina(g, ci, m.biel, 0.03, pelna); tkanina(g, ci, m.czern, 0.04, (x, y, z) => min(pelna(x, y), cos((y - 0.72) * 2 * PI / 0.27) * 0.05)); },
      plecy(g, k) { const w = czesc(g, kul(0.52), m.worek, -0.55, 1.15, k.plecy - 0.38); w.scale.set(0.9, 1.1, 0.8); czesc(g, wal(0.24, 0.13, 0.24), m.worek, -0.5, 1.8, k.plecy - 0.34); czesc(g, obr(0.14, 0.035), m.czerwien, -0.5, 1.7, k.plecy - 0.34, PI / 2); const l = new THREE.Group(); czesc(l, wal(0.025, 0.025, 0.5, 8), m.srebro); czesc(l, kul(0.1), m.srebro, 0, 0.3).scale.set(0.75, 1.2, 0.3); l.position.set(-0.62, 2.05, k.plecy - 0.3); l.rotation.z = 0.35; g.add(l); const n = new THREE.Group(); czesc(n, wal(0.025, 0.025, 0.5, 8), m.srebro); czesc(n, kl(0.17, 0.05, 0.03), m.srebro, 0, 0.24); for (const x of [-0.07, 0, 0.07]) czesc(n, kl(0.028, 0.18, 0.03), m.srebro, x, 0.34); n.position.set(-0.86, 1.95, k.plecy - 0.3); n.rotation.z = 0.75; g.add(n); },
    },
    stefan: { // oczytany jeż
      rekawy(g, k, lapa) { tkanina(g, lapa, m.zielen, 0.03, (x, y, z) => 0.62 - hypot(x, y, z)); tkanina(g, lapa, m.kremowy, 0.045, (x, y, z) => 0.045 - abs(hypot(x, y, z) - 0.6)); },
      glowa(g, k) { czesc(g, kul(0.27), m.czerwien, 0, 0.2).scale.y = 0.9; czesc(g, wal(0.022, 0.028, 0.2, 8), m.brazik, 0.02, 0.5, 0, 0, 0, -0.2); czesc(g, kul(0.12), m.lisc, 0.15, 0.53, 0, 0, 0, 0.5).scale.set(1, 0.3, 0.55); g.position.set(-0.12, k.gora + 0.02, 0); g.rotation.z = 0.16; },
      oczy(g, k) { const R = k.ro * 1.18; for (const s of [-1, 1]) { czesc(g, obr(R, 0.035), m.czern, s * k.ox); czesc(g, new THREE.CircleGeometry(R, 32), m.szklo, s * k.ox).castShadow = false; czesc(g, kl(0.035, 0.045, k.oz * 0.9), m.czern, s * (k.ox + R), 0.04, -k.oz * 0.45, 0, -s * 0.14); } czesc(g, kl(max(0.06, 2 * (k.ox - R)), 0.05, 0.05), m.czern, 0, 0.04); g.position.set(0, k.oy, k.oz + 0.05); },
      tulow(g, k, gl, ci) { const f = pelna; tkanina(g, ci, m.zielen, 0.035, f); tkanina(g, ci, m.kremowy, 0.05, (x, y) => 0.05 - abs(y - 1.6)); for (const [y0, mt] of [[0.68, m.kremowy], [0.98, m.kremowy]]) tkanina(g, ci, mt, 0.045, (x, y, z) => { const a = atan2(x, z) * 5; return min(f(x, y, z), 0.035 - abs(y - y0 - (y0 > 0.7 ? 0.05 * (abs(((a / PI % 2) + 2) % 2 - 1) * 2 - 1) : 0))); }); },
    },
    grazyna: { // wałki na głowie, bo wieczór dopiero się zaczyna
      glowa(g, k) { for (const [x, y, z] of [[0, 0.1, 0.1], [0, 0.06, -0.28], [0, -0.08, 0.42]]) { czesc(g, wal(0.15, 0.15, 0.56, 20), m.roz, x, y, z, 0, 0, PI / 2); for (const e of [-1, 1]) czesc(g, obr(0.15, 0.03), m.kremowy, x + e * 0.28, y, z, 0, PI / 2); } g.position.y = k.zaglebienie + 0.06; },
      oczy(g, k) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 0.35 + i * 0.42; czesc(g, new THREE.ConeGeometry(0.028, 0.22, 8), m.czern, s * (k.ox + sin(a) * (k.ro + 0.1)), k.oy + cos(a) * (k.ro + 0.1), k.oz - 0.13, 0.5, 0, -s * a); } },
      tulow(g, k, gl, ci) { const f = (x, y) => min(y - 0.42, koszulka(x, y + 0.02) + (y < 0.7 ? 1 : 0)); tkanina(g, ci, m.roz, 0.035, f); tkanina(g, ci, m.biel, 0.045, kropki(f)); tkanina(g, ci, m.kremowy, 0.05, (x, y) => 0.045 - abs(y - 1.0)); const R = k.brzuch + 0.02, sp = new THREE.CylinderGeometry(R, R + 0.3, 0.46, 48, 1, true), P = sp.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0) { const a = atan2(P.getX(i), P.getZ(i)), q = 1 + 0.05 * sin(a * 12); P.setX(i, P.getX(i) * q); P.setZ(i, P.getZ(i) * q); } sp.computeVertexNormals(); czesc(g, sp, m.roz, 0, 0.77, 0).scale.x = 1.06; },
    },
    mirek: { // sąsiad z grilla
      glowa(g, k) { const c = czesc(g, pol(0.64), m.krata); c.scale.set(1.02, 0.5, 1.12); czesc(g, wal(0.655, 0.655, 0.08, 40), m.brazik, 0, 0.02).scale.z = 1.12; const d = czesc(g, wal(0.6, 0.64, 0.05, 40), m.brazik, 0, 0, 0.32, 0.1); d.scale.set(0.92, 1, 0.85); czesc(g, kul(0.06), m.brazik, 0, 0.33); g.position.set(0, k.gora - 0.12, 0.02); g.rotation.set(-0.06, 0, 0.06); },
      tulow(g, k, gl, ci) { tkanina(g, ci, m.biel, 0.03, koszulka); tkanina(g, ci, m.czerwien, 0.045, (x, y, z) => min(0.05 - abs(abs(x) - (z > 0 ? 0.29 : 0.2)), y - 0.55, 1.72 - y)); for (const s of [-1, 1]) for (const y of [0.72]) tkanina(g, ci, m.zloto, 0.055, (x, yy, z) => (z < 0 ? -1 : 0.055 - max(abs(x - s * 0.29), abs(yy - y)))); },
      szyja(g, k) { lancuch(g, k, 0.036, m.zloto, 0.16, k.brzuch + 0.02); },
    },
  };
}
