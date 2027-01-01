// Wspólny świat 3D: światła, scena, postacie, ruchy i stroje. Używa go gra (gra3d.js) i pokaz (scena3d.js). Modele: blender/postacie.py
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ubrania } from './ubrania3d.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { sin, cos, abs, max, min, PI } = Math;

const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; 
export { THREE, r };
export const sc = new THREE.Scene(); sc.background = new THREE.Color('#150c2c'); sc.fog = new THREE.Fog('#150c2c', 14, 30);
sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.35;
export const kam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const dodaj = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; tlo.add(o); return o; };
export const tlo = new THREE.Group(); sc.add(tlo); // wszystko poza postaciami

// ---------- scena ----------
dodaj(new THREE.CircleGeometry(24, 48), M('#2a1758', { roughness: 0.32, metalness: 0.25 })).rotation.x = -PI / 2;
const faldy = new THREE.PlaneGeometry(26, 11, 260, 1), fp = faldy.attributes.position;
for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.32 * sin(fp.getX(i) * 5) + 0.012 * fp.getX(i) ** 2);
faldy.computeVertexNormals(); export const kurtyna = dodaj(faldy, M('#7a1f4d', { roughness: 0.85, side: THREE.DoubleSide }), 0, 5.4, -4.6);
const zloto = M('#f2c14e', { metalness: 0.75, roughness: 0.28 }), fiolet = M('#4a2f95', { roughness: 0.4 });
export const podest = (x, z, w, s) => { const R = 1.3 * s; dodaj(new THREE.CylinderGeometry(R, R + 0.06, w, 48), fiolet, x, w / 2, z).castShadow = true; dodaj(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.08, 48), zloto, x, w, z); return w + 0.04; };
const zarowki = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial(), 66), mx = new THREE.Matrix4(), kol = new THREE.Color(), BARWY = ['#ffd76a', '#ff6b57', '#5fe0a8', '#8fb8ff'];
for (let i = 0; i < 66; i++) { const rzad = i % 3, k = ((i / 3) | 0) / 21, x = -9 + 18 * k; zarowki.setMatrixAt(i, mx.makeTranslation(x, 7.3 - rzad * 0.95 - 0.55 * abs(sin(k * PI * 4 + rzad)), -3.9)); }
tlo.add(zarowki);
export const kule = [-5.1, 5.1].map((x) => { const l = dodaj(new THREE.CylinderGeometry(0.02, 0.02, 6), zloto, x, 8.4, -1.8), k = dodaj(new THREE.IcosahedronGeometry(0.62, 5), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.12, flatShading: true, envMapIntensity: 4 }), x, 4.95, -1.8); k.linka = l; return k; });
const gwiazdki = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); // plamki od kuli
{ const p = [], c = []; for (let i = 0; i < 160; i++) { const a = Math.random() * PI * 2, d = 2 + Math.random() * 7; p.push(cos(a) * d, Math.random() < 0.5 ? 0.03 : Math.random() * 6, sin(a) * d * 0.5 - 1.2); kol.set(BARWY[i % 4]); c.push(kol.r, kol.g, kol.b); } gwiazdki.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gwiazdki.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); tlo.add(gwiazdki); }
sc.add(new THREE.HemisphereLight('#b9a6ff', '#3a1d5c', 0.7));
export const glowne = new THREE.DirectionalLight('#fff0d8', 1.9); glowne.position.set(-4, 8, 8); glowne.castShadow = true; glowne.shadow.mapSize.set(2048, 2048); Object.assign(glowne.shadow.camera, { left: -9, right: 9, top: 7, bottom: -5, far: 26 }); glowne.shadow.bias = -0.0008; glowne.shadow.normalBias = 0.03; sc.add(glowne);
const reflektory = [['#ff5fa2', -6], ['#5fb8ff', 6]].map(([k, x]) => { const l = new THREE.SpotLight(k, 160, 22, 0.42, 0.6, 1.5); l.position.set(x, 8, -2.5); tlo.add(l, l.target);
  const gs = new THREE.ConeGeometry(1.9, 9, 40, 12, true).translate(0, -4.5, 0), gp = gs.attributes.position, gc = []; for (let i = 0; i < gp.count; i++) { const j = max(0, 1 + gp.getY(i) / 7.5) ** 1.5; gc.push(j, j, j); } gs.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); // smuga gaśnie ku dołowi
  const st = new THREE.Mesh(gs, new THREE.MeshBasicMaterial({ color: k, vertexColors: true, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); st.position.copy(l.position); tlo.add(st); return { l, st, x }; });

// ---------- ruchy: te same pomysły co w 2D; rytm 120 BPM, u = numer uderzenia ----------
// ty wysokość, by obrót, bz przechył, bx pochylenie, sq zgniecenie, gx gz głowa, l p łapy na boki (0 = w dół, 2 = w górę), lx px łapy w przód, nl np nogi, og ogon, oc oczy
const ZERO = { ty: 0, tx: 0, by: 0, bz: 0, bx: 0, sq: 0, gx: 0, gz: 0, gy: 0, l: 0, p: 0, lx: 0, px: 0, nl: 0, np: 0, nlx: 0, npx: 0, og: 0, oc: 1 };
const h = (u) => abs(sin(u * PI)), f = (u) => sin(u * PI);
const w = (u, n) => ((u % n) + n) % n, ostro = (u) => Math.tanh(2.5 * f(u)); // miejsce w układzie n uderzeń; bujanie z przytrzymaniem na końcach
// Macarena: jedna poza na uderzenie. Łapa z ujemnym kątem idzie w poprzek ciała.
const PRZOD = [0.12, -1.5], BARK = [-0.75, -1.45], GLOWA = [0.45, -2.45], BIODRO = [0.5, 0.35], DOL = [0.15, 0];
const MACARENA = [[DOL, PRZOD], [PRZOD, PRZOD], [DOL, BARK], [BARK, BARK], [BARK, GLOWA], [GLOWA, GLOWA], [GLOWA, BIODRO], [BIODRO, BIODRO]];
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
  // Znane tańce. `znany` = ruch gotowy, bez dokładanych podskoków i przebierania nogami.
  'Rapowy flow': (u) => { const k = w(u, 16), s = f(u / 2); return k < 8 // jedna łapa tnie powietrze do rytmu, potem obie „hands up”
    ? { znany: true, by: 0.35 * s, bx: 0.14 + 0.1 * h(u), bz: 0.1 * s, sq: 0.13 * h(u), gx: 0.22 * h(u), gz: 0.14 * s, ...(k < 4 ? { p: 0.5, px: -1.35 + 0.5 * f(u * 2), l: 0.45, lx: 0.3 } : { l: 0.5, lx: -1.35 + 0.5 * f(u * 2), p: 0.45, px: 0.3 }), nl: 0.3, np: 0.3 }
    : { znany: true, bz: 0.14 * ostro(u / 2), sq: 0.12 * h(u), gx: 0.15 * h(u), gz: -0.1 * s, l: 2.0 - 0.3 * ostro(u / 2), p: 2.0 + 0.3 * ostro(u / 2), nl: 0.3, np: 0.3 }; },
  'Running man': (u) => { const s = f(u); return { znany: true, by: w(u, 16) < 8 ? 0.75 : -0.75, bx: 0.14, ty: 0.2 * h(u), l: 0.2, p: 0.2, lx: -0.55 + 1.05 * s, px: -0.55 - 1.05 * s, nlx: -1.15 * max(0, -s) + 0.6 * max(0, s), npx: -1.15 * max(0, s) + 0.6 * max(0, -s), gx: 0.08 * h(u) }; },
  Breakdance: (u) => { const k = w(u, 12), s = f(u); if (k < 6) return { znany: true, by: 0.3 * s, sq: 0.1 * h(u), ty: 0.14 * h(u), l: 0.9 * h(u) - 0.35, p: 0.9 * h(u) - 0.35, lx: -1.1, px: -1.1, nlx: -0.9 * max(0, s), npx: -0.9 * max(0, -s), gx: 0.1 };
    return { znany: true, krec: true, bz: PI, ty: 3.5, by: (k - 6) * PI * 0.9, l: 2.3, p: 2.3, nl: 0.95 + 0.25 * f(u * 2), np: 0.95 - 0.25 * f(u * 2), nlx: 0.5 * s, npx: -0.5 * s }; }, // stanie na głowie z obrotem
  Dab: (u) => { const k = w(u, 8), lewy = k >= 4, z = lewy ? -1 : 1; if (k % 4 < 2) return { znany: true, sq: 0.13 * h(u), by: 0.25 * f(u), l: 0.6, p: 0.6, lx: -1 + 0.5 * f(u), px: -1 - 0.5 * f(u), gx: 0.12 * h(u), nl: 0.25, np: 0.25 };
    const wyc = [2.05, -0.1], zg = [-0.55, -2.0]; const [a, b] = lewy ? [wyc, zg] : [zg, wyc]; return { znany: true, l: a[0], lx: a[1], p: b[0], px: b[1], gx: 0.5, gy: -0.45 * z, gz: 0.28 * z, bz: 0.17 * z, bx: 0.1, sq: 0.08, nl: 0.35, np: 0.35 }; },
  Moonwalk: (u) => { const k = w(u, 12), s = ostro(u); if (k >= 9) return { znany: true, krec: true, by: PI / 2 - (k - 9) / 3 * PI * 2, ty: 0.18 * h((k - 9) / 3), l: 0.2, p: 0.2, tx: -0.55 };
    return { znany: true, by: PI / 2 - 0.35, bx: 0.17, tx: 0.55 - k / 9 * 1.1, l: 0.2, p: 0.35, lx: 0.55 * s, px: -2.3, gx: 0.2, nlx: 0.6 * s, npx: -0.6 * s, ty: 0.03 * h(u) }; }, // bokiem, łapa przy rondzie kapelusza
  Floss: (u) => { const s = ostro(u), prz = w(u, 4) < 2 ? 1 : -1; return { znany: true, tx: -0.16 * s, bz: 0.13 * s, gz: -0.12 * s, l: -0.75 * s, p: 0.75 * s, lx: (s > 0 ? -0.75 : 0.35) * prz, px: (s > 0 ? -0.75 : 0.35) * prz, sq: 0.06 * h(u), nl: 0.18, np: 0.18 }; },
  Gangnam: (u) => { const k = w(u, 16), s = f(u), nogi = { znany: true, ty: 0.24 * h(u), nl: 0.3 + 0.3 * max(0, s), np: 0.3 + 0.3 * max(0, -s), nlx: -0.8 * max(0, s), npx: -0.8 * max(0, -s), sq: 0.1 * (1 - h(u)), gx: 0.1 * h(u) }; // najpierw lejce, potem lasso
    return k < 8 ? { ...nogi, l: -0.5, p: -0.5, lx: -1.15 + 0.28 * f(u * 2), px: -1.3 + 0.28 * f(u * 2) } : { ...nogi, p: 1.9 + 0.3 * f(u * 2), px: 0.45 * cos(u * 2 * PI), l: -0.5, lx: -1.2, bz: -0.06, by: 0.2 }; },
  Macarena: (u) => { const k = w(u, 12) | 0; if (k >= 8) return k < 11 ? { znany: true, bz: 0.2 * f(u * 2), tx: 0.14 * f(u * 2), gz: -0.18 * f(u * 2), l: BIODRO[0], p: BIODRO[0], lx: BIODRO[1], px: BIODRO[1] } : { znany: true, ty: 0.5 * h(u), l: 1.9, p: 1.9 };
    const [[l, lx], [p, px]] = MACARENA[k]; return { znany: true, l, lx, p, px, bz: 0.07 * f(u), sq: 0.07 * h(u), gz: 0.08 * f(u) }; },
  'Y-M-C-A': (u) => { const k = w(u, 8) / 2 | 0, s = 0.06 * h(u); return { znany: true, sq: s, ...[{ l: 2.05, p: 2.05, gx: -0.12 }, { l: 1.0, p: 1.0, lx: -2.55, px: -2.55 }, { l: 1.75, p: -0.75, px: -1.7, bz: 0.16, gz: 0.1 }, { l: 2.45, p: 2.45, lx: -0.35, px: -0.35, gx: 0.1, nl: 0.35, np: 0.35 }][k] }; },
  Zombie: (u) => { const k = w(u, 16), z = w(u, 4) < 2 ? 1 : -1, s = f(u); return k < 8 ? { znany: true, l: 0.2, p: 0.2, lx: -1.5 + 0.12 * s, px: -1.35 - 0.12 * s, by: 0.4 * z, gz: 0.3 * z, bz: -0.1 * z, tx: 0.12 * s, nlx: -0.5 * max(0, s), npx: -0.5 * max(0, -s), oc: 0.7 } // sztywny marsz, potem pazury na boki
    : { znany: true, l: z > 0 ? 1.95 : 0.9, p: z > 0 ? 0.9 : 1.95, lx: -0.5, px: -0.5, bz: 0.16 * z, by: -0.35 * z, gz: -0.25 * z, sq: 0.12 * h(u), nl: 0.3, np: 0.3, oc: 0.75 }; },
  Kankan: (u) => { const s = f(u), l = max(0, s), p = max(0, -s); return { znany: true, ty: 0.22 * h(u), l: 0.8, p: 0.8, lx: 0.3, px: 0.3, nl: 0.15 + 0.75 * l, np: 0.15 + 0.75 * p, nlx: -1.6 * l, npx: -1.6 * p, bx: -0.12 * h(u), bz: 0.07 * s, gz: -0.1 * s }; },
  'Gorączka nocy': (u) => { const k = w(u, 8), z = k < 4 ? 1 : -1, d = ostro(u / 1), gora = d > 0 ? [2.25, -0.25] : [-0.45, -1.0], bi = BIODRO, [a, b] = z > 0 ? [bi, gora] : [gora, bi]; return { znany: true, l: a[0], lx: a[1], p: b[0], px: b[1], bz: -0.14 * d * z, tx: 0.14 * d * z, gz: 0.22 * d * z, gx: -0.12 * d, sq: 0.06 * h(u), nl: 0.3, np: 0.3 }; },
  Egipcjanin: (u) => { const k = w(u, 8), z = k < 4 ? 1 : -1, g = w(u, 2) < 1; return { znany: true, by: 1.05 * z, gy: -0.75 * z, tx: 0.3 * z * f(u / 2), gz: 0.12 * f(u), l: 0.2, p: 0.2, lx: g ? -2.1 : 0.75, px: g ? 0.75 : -2.1, nlx: 0.35 * f(u), npx: -0.35 * f(u), ty: 0.05 * h(u) }; },
  Kazaczok: (u) => { const k = w(u, 8), s = f(u); return k < 6.5 ? { znany: true, sq: 0.26, l: -0.5, p: -0.5, lx: -1.25, px: -1.45, nlx: -1.5 * max(0, s), npx: -1.5 * max(0, -s), bx: -0.14, ty: 0.16 * h(u), bz: 0.06 * s } : { znany: true, ty: 1.0 * h((k - 6.5) / 1.5), l: 1.9, p: 1.9, nl: 0.85, np: 0.85 }; },
  Carlton: (u) => { const s = ostro(u); return { znany: true, tx: -0.18 * s, bz: 0.13 * s, gz: 0.22 * s, by: 0.28 * s, l: s > 0 ? 1.35 * s : 0.4 * s, p: s < 0 ? -1.35 * s : -0.4 * s, lx: s > 0 ? -0.3 : -1.1, px: s < 0 ? -0.3 : -1.1, sq: 0.08 * h(u), nl: 0.28, np: 0.28 }; },
  Pływak: (u) => { const k = w(u, 12); return k < 7 ? { znany: true, krec: true, bx: 0.35, gx: -0.2, l: 0.3, p: 0.3, lx: -k * PI, px: -k * PI - PI, by: 0.25 * f(u), ty: 0.05 * h(u) } : { znany: true, sq: 0.36 * min(1, (k - 7) / 3.5), tx: 0.2 * f(u), bz: 0.08 * f(u), l: -0.5, lx: -2.1, p: 2.1, px: 0.15 * f(u * 2), gx: 0.05 }; },
  Zraszacz: (u) => { const k = w(u, 8), s = k < 6 ? Math.floor(k) / 5 : 1 - (k - 6) / 2; return { znany: true, by: -0.95 + 1.9 * s, l: 2.3, lx: 0.35, p: 1.45, px: -0.5, sq: 0.07 * h(u), gz: -0.1, nl: 0.25, np: 0.25, ty: 0.04 * h(u) }; },
  Wednesday: (u) => { const k = w(u, 8), z = w(u, 4) < 2 ? 1 : -1; return k < 4 ? { znany: true, l: z > 0 ? 2.0 : 0.25, p: z > 0 ? 0.25 : 2.0, lx: -0.2, px: -0.2, gz: 0.28 * z, bz: -0.07 * z, sq: 0.05 * h(u), oc: 0.72 } : { znany: true, l: 1.35, p: 1.35, lx: -0.75 + 0.6 * ostro(u), px: -0.75 - 0.6 * ostro(u), gz: 0.32 * ostro(u / 2), by: 0.3 * f(u / 2), oc: 0.72, ty: 0.05 * h(u) }; },
  Griddy: (u) => { const k = w(u, 8), s = f(u), nogi = { znany: true, ty: 0.16 * h(u), nlx: -0.8 * max(0, s), npx: -0.8 * max(0, -s), by: 0.2 * s }; return k < 4 ? { ...nogi, l: 0.25, p: 0.25, lx: -1.1 * s, px: 1.1 * s, bx: 0.12 } : { ...nogi, l: -0.35, p: -0.35, lx: -2.25, px: -2.25, gz: 0.16 * s, bx: -0.05 }; },
  Belgijka: (u) => { const k = w(u, 16), s = f(u), marsz = { znany: true, l: 0.85, p: 0.85, nlx: -0.7 * s, npx: 0.7 * s, ty: 0.14 * h(u) }; return k < 4 ? { ...marsz, by: 0.7, tx: -0.5 + k / 4 } : k < 8 ? { ...marsz, by: 0.7, tx: 0.5 - (k - 4) / 4 } : k < 12 ? { znany: true, ty: 0.5 * h(u), l: 1.2, p: 1.2, nl: 0.4 * h(u), np: 0.4 * h(u), sq: 0.1 * (1 - h(u)) } : { znany: true, krec: true, by: (k - 12) / 4 * PI * 4, l: 1.7, p: 0.5, px: 0.3, ty: 0.16 * h(u), nlx: -0.5 * s, npx: 0.5 * s }; },
};
const wolniej = (x) => x * x * (3 - 2 * x);
const GESTY = [
  { l: 1.1, lx: -0.7, p: 1.1, px: -0.7, bx: 0.08, gx: -0.08 }, { p: 2.0, px: -0.3, l: 0.5, lx: 0.3, by: -0.15, gy: 0.15, gz: 0.1 }, { p: 0.25, px: -1.35, l: 0.8, lx: -0.2, bx: -0.08, gx: -0.12, gz: -0.12 },
  { l: 1.45, lx: -1.0, p: 0.45, px: 0.3, by: 0.35, gy: 0.25, bz: 0.06 }, { l: 1.0, p: 1.0, sq: -0.05, gz: 0.25, lx: -0.3, px: -0.3 }, { p: 1.5, px: -1.1, l: 0.6, by: -0.35, gy: -0.2, bx: 0.14 }, { l: 1.9, p: 1.9, ty: 0.1, gx: -0.2 },
];
export const RUCHY = {
  Stoi: (u) => ({ sq: 0.035 * f(u / 2), l: 0.14 + 0.1 * f(u / 2), p: 0.14 - 0.1 * f(u / 2 + 0.5), bz: 0.06 * f(u / 3), tx: 0.05 * f(u / 3), gz: -0.07 * f(u / 3 - 0.3), by: 0.1 * f(u / 5) }),
  Radość: (u) => ({ ty: 0.6 * h(u), sq: 0.14 * (1 - h(u)), l: 2.05 + 0.25 * f(u * 4), p: 2.05 - 0.25 * f(u * 4), nl: 0.45 * h(u), np: 0.45 * h(u), gx: -0.18, og: 1 }),
  'Zwycięski piruet': (u) => { const k = (((u / 3) % 1) + 1) % 1; return { by: wolniej(k) * PI * 2, krec: true, ty: 0.45 * sin(k * PI), l: 1.9 + 0.2 * f(u * 2), p: 1.9 - 0.2 * f(u * 2) }; },
  'Pięść w górę': (u) => ({ ty: 0.28 * h(u), l: 0.6, lx: 0.3, p: 1.2 + 0.95 * h(u), nl: 0.2 * h(u), np: 0.2 * h(u), gx: -0.12, bz: -0.06, og: 1 }),
  'Machanie do tłumu': (u) => ({ l: 1.65 + 0.4 * f(u * 2), p: 1.65 + 0.4 * f(u * 2), bz: 0.12 * f(u), by: 0.35 * f(u / 2), ty: 0.08 * h(u), og: 1 }),
  'Ukłon i wyskok': (u) => { const k = ((u % 3) + 3) % 3, d = k < 1.5 ? sin(k / 1.5 * PI) : 0, w = k >= 1.5 ? sin((k - 1.5) / 1.5 * PI) : 0; return { bx: 0.6 * d, gx: 0.2 * d, l: 0.6 + 1.5 * w, p: 0.6 + 1.5 * w, ty: 0.75 * w, nl: 0.4 * w, np: 0.4 * w }; },
  Myśli: (u) => ({ gz: 0.16 + 0.05 * f(u / 3), gx: -0.08, gy: 0.18 * f(u / 5), p: 0.5, px: -1.95 + 0.12 * f(u), l: 0.2, bz: 0.03 * f(u / 4) }),
  Smutek: (u) => ({ gx: 0.14, bx: 0.06, sq: 0.06, gz: 0.08 * f(u / 4), l: -0.05, p: -0.05, lx: -0.25, px: -0.25, oc: 0.62, og: -0.6 }),
  Ogłuszenie: (u) => { const w = u * 2.6; return { gx: 0.12 + 0.24 * sin(w), gz: 0.3 * cos(w), gy: 0.2 * sin(w), bz: 0.13 * sin(w / 2), bx: 0.05 * cos(w / 2), tx: 0.12 * sin(w / 2), sq: 0.05, l: 0.2 + 0.15 * sin(w / 2), p: 0.2 - 0.15 * sin(w / 2), oc: 0.5, og: -0.4 }; },
  // co dwa uderzenia nowy gest, dobierany jak u człowieka: zaproszenie, palec w górę, łapa na serce, wskazanie sali, wzruszenie ramion
  Mówi: (u) => { const n = Math.floor(u / 2.4), g = GESTY[((n * 7 + (n >> 2) * 3) % GESTY.length + GESTY.length) % GESTY.length]; return { ...g, ty: 0.05 * h(u), gz: (g.gz || 0) + 0.07 * f(u * 0.9), gx: (g.gx || 0) + 0.06 * f(u * 1.7), px: (g.px || 0) + 0.12 * f(u * 1.3), lx: (g.lx || 0) + 0.1 * f(u * 1.1) }; },
};

// ---------- postacie ----------
export const WESOLE = new Set(['Radość', 'Zwycięski piruet', 'Pięść w górę', 'Machanie do tłumu', 'Ukłon i wyskok']);
const wczytaj = new GLTFLoader(), modele = {};
export const model = (plik) => (modele[plik] ||= wczytaj.loadAsync(`/modele/${plik}.glb`).then((g) => { g.scene.updateMatrixWorld(true); const miara = zmierz(g.scene); przyszyj(g.scene, plik, miara); return { o: g.scene, miara }; }));
// Osobny egzemplarz postaci; kształty i kolory są wspólne, więc kopie prawie nic nie kosztują
export async function nowaPostac(plik) {
  const { o: wzor, miara } = await model(plik), o = wzor.clone(true), cz = {}, usta = []; o.traverse((n) => { cz[n.name] ||= n; if (n.isMesh) { n.castShadow = !n.material.transparent; n.receiveShadow = true; } });
  cz.usta.traverse((n) => n.morphTargetInfluences && usta.push(n)); const g = new THREE.Group(); g.add(o); sc.add(g);
  return { plik, g, cz, usta, miara, poza: { ...ZERO }, v: { ...ZERO, oc: 0 }, vty: 0, spoj: 0, sx: 0, sy: 0, akcent: ((Math.random() * 8) | 0) * 2, spoznienie: (Math.random() - 0.5) * 0.14, nuda: 1 + Math.random() * 4, nr: (Math.random() * 6) | 0, ruch: 'Stoi', faza: Math.random() * 4, otw: 0, smutno: 0, mrug: 2 + Math.random() * 3, mowi: false, stroje: [], ubior: '{}' };
}
// Sprężyny: każda część ciała dogania cel z własną bezwładnością, więc głowa i łapy lekko się spóźniają i odbijają. [sztywność, tłumienie]
const SPREZYNA = { gx: [400, 0.4], gz: [380, 0.4], gy: [220, 0.55], l: [430, 0.45], p: [430, 0.45], lx: [430, 0.5], px: [430, 0.5], sq: [520, 0.32], og: [90, 0.4], oc: [300, 0.9], ty: [900, 0.8] }, ZWYKLA = [520, 0.7], SZTYWNA = [1100, 0.75];
const LEKKOSC = { zdzich: 0.65, mirek: 0.8, bogdan: 0.85, halina: 1.15, grazyna: 1.4, rudolf: 1.2, jacus: 1.2, stefan: 1.05, mokka: 1.15 }; // żubr dudni, żaba skacze
const DROBIAZGI = [ // co robi zwierzak, gdy akurat nic się nie dzieje (x: 0–1)
  (x) => ({ p: 2.05, px: 0.35 * sin(x * 22), gz: 0.14, bz: 0.05 }), (x) => ({ gy: 0.7 * sin(x * 2 * PI), by: 0.2 * sin(x * 2 * PI) }), (x) => ({ ty: 0.4 * abs(sin(x * 2 * PI)), l: 1.4, p: 1.4 }),
  (x) => ({ l: 2.15, p: 2.15, sq: -0.14 * sin(x * PI), gx: -0.25 }), (x) => ({ p: 0.5, px: -1.9 + 0.2 * sin(x * 30), gz: 0.22 }), (x) => ({ bz: 0.16 * sin(x * 4 * PI), l: 0.7, p: 0.7, gz: -0.12 * sin(x * 4 * PI) }),
];
function dodajZycie(p, cel, t, dt, u) {
  const tan = p.ruch in TANCE, k = LEKKOSC[p.plik] || 1, los = Math.random;
  // spojrzenia: na salę, na sąsiada, na ekran
  p.spoj -= dt; if (p.spoj < 0) { p.spoj = 1.2 + los() * 2.8; p.sx = (los() - 0.5) * 1.1; p.sy = (los() - 0.6) * 0.3; } const s = tan ? 0.45 : p.ruch === 'Mówi' ? 0.3 : WESOLE.has(p.ruch) ? 0.35 : p.ruch === 'Smutek' ? 0.25 : 0.8; if (!cel.znany) { cel.gy += p.sx * s; cel.gx += p.sy * s; }
  if (tan && !cel.znany) {
    const w = ((u + p.akcent) % 16 + 16) % 16;
    if (w >= 14 && !cel.krec) { const x = (w - 14) / 2; cel.ty += 0.55 * sin(x * PI); cel.l = cel.p = 2.2; cel.lx = cel.px = 0; cel.gx = -0.25; cel.nl += 0.4 * sin(x * PI); cel.np += 0.4 * sin(x * PI); } // co osiem taktów okrzyk z wyskokiem
    if (!cel.krec && p.ruch !== 'Robot') { cel.nlx -= 0.5 * max(0, f(u)); cel.npx -= 0.5 * max(0, -f(u)); } // przebieranie nogami
    cel.bz *= 1.35; cel.gz *= 1.4; cel.tx *= 1.4; cel.sq *= 1.3;
  }
  if (!cel.znany) { cel.ty *= k; cel.bz *= 1.7 - 0.7 * k; cel.tx *= 1.7 - 0.7 * k; }
  if (p.ruch === 'Stoi') { p.nuda -= dt; if (p.nuda < 0) { const x = -p.nuda / 1.7; if (x < 1) Object.assign(cel, DROBIAZGI[p.nr](x)); else { p.nuda = 1 + los() * 3; p.nr = (los() * DROBIAZGI.length) | 0; } } }
  // fizyka: w locie ciało się wydłuża, łapy unoszą się przy spadaniu, a lądowanie ugina
  const v = p.v.ty; cel.sq -= max(-0.12, min(0.16, abs(v) * 0.045)); if (!cel.znany) { cel.l -= v * 0.05; cel.p -= v * 0.05; } cel.gx += v * 0.035; if (p.vty < -0.7 && v > -0.35 && p.poza.ty < 0.22) p.v.sq += min(5.5, -p.vty * 1.8) * (1.6 - 0.6 * k); p.vty = v;
}
export function rusz(p, t, dt) {
  const u = t * 2 + p.spoznienie, gada = p.mowi && !(p.ruch in TANCE) && !['Smutek', 'Ogłuszenie'].includes(p.ruch), bylo = p.ruch; if (gada) p.ruch = 'Mówi';
  const cel = { ...ZERO, ...(TANCE[p.ruch] || RUCHY[p.ruch])(p.ruch in TANCE ? u : u + p.faza) }, a = p.poza, V = p.v; dodajZycie(p, cel, t, dt, u);
  for (const n in ZERO) {
    let d = cel[n] - a[n]; const kreci = cel.krec && (n === 'by' || n === 'lx' || n === 'px'); if (kreci) d = ((d + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; else if (abs(a[n]) > PI) { a[n] %= 2 * PI; d = cel[n] - a[n]; }
    if (kreci) { a[n] += max(1 - Math.exp(-dt * 16), 0.35) * d; V[n] = 0; continue; }
    const [K, z] = p.ruch === 'Robot' ? SZTYWNA : SPREZYNA[n] || ZWYKLA, D = 2 * z * Math.sqrt(K), kroki = Math.ceil(dt / 0.009), q = dt / kroki; for (let i = 0; i < kroki; i++) { V[n] += (K * (cel[n] - a[n]) - D * V[n]) * q; a[n] += V[n] * q; }
  }
  a.sq = max(-0.3, min(0.42, a.sq)); p.ruch = bylo;
  const { cz } = p; const y = cz.cialo; y.position.set(a.tx, a.ty, 0); y.rotation.set(a.bx, a.by, a.bz); y.scale.set(1 + a.sq * 0.5, 1 - a.sq, 1 + a.sq * 0.5);
  cz.glowa.rotation.set(a.gx, a.gy, a.gz); // uniesiona łapa rośnie i idzie na bok oraz do przodu, żeby nie chowała się za głową
  for (const [o, kat, x, s] of [[cz.lewa, a.l, a.lx, -1], [cz.prawa, a.p, a.px, 1]]) { const g = min(1, max(0, (kat - 0.9) / 1.1)); o.rotation.set(x - 0.45 * g, 0, s * (kat - 0.42 * g)); o.scale.setScalar(1 + 0.42 * g); }
  cz.nogaL.rotation.set(a.nlx, 0, -a.nl); cz.nogaP.rotation.set(a.npx, 0, a.np);
  if (!p.usta.length) cz.usta.rotation.x = p.otw * 0.5; // Halina otwiera dziób
  if (cz.ogon) cz.ogon.rotation.set(-a.og * 0.3, (p.ruch === 'Smutek' ? 0.08 : 0.35) * sin(t * (p.plik === 'mokka' ? 14 : p.plik === 'zdzich' ? 3 : 5)), 0);
  p.mrug -= dt; if (p.mrug < -0.13) p.mrug = 2 + Math.random() * 4; cz.oczy.scale.y = p.mrug < 0 ? 0.08 : a.oc;
  // usta: 0 zamknięte, 1 szeroko otwarte; „smutek” zmienia uśmiech w podkówkę
  const smutno = p.ruch === 'Smutek' || p.ruch === 'Ogłuszenie', otw = p.mowi ? p.glos !== undefined ? 0.08 + p.glos : 0.15 + 0.8 * abs(sin(t * 11) * cos(t * 4.7)) : smutno ? 0 : WESOLE.has(p.ruch) ? 1 : ['Stoi', 'Mówi', 'Myśli'].includes(p.ruch) ? 0.12 : 0.6;
  p.otw += (otw - p.otw) * min(1, dt * 22); p.smutno += ((smutno && !p.mowi) - p.smutno) * min(1, dt * 8);
  for (const m of p.usta) { m.morphTargetInfluences[m.morphTargetDictionary.otwarte] = p.otw; m.morphTargetInfluences[m.morphTargetDictionary.smutek] = p.smutno; }
  gestyStrojow(p, t);
}

// ---------- stroje z nagród: dopasowują się do głowy i szyi zmierzonej na modelu ----------
const promien = new THREE.Raycaster();
function zmierz(o) {
  const gl = o.getObjectByName('glowa'), ci = o.getObjectByName('cialo'), traf = (co, x, y, z, kx, ky, kz) => { promien.set(new THREE.Vector3(x, y, z), new THREE.Vector3(kx, ky, kz)); return promien.intersectObject(co, false)[0]?.point; };
  const G = 1.8, oczy = new THREE.Box3().setFromObject(o.getObjectByName('oczy')), ro = (oczy.max.y - oczy.min.y) / 2 * 0.88;
  return { gora: min(...[-0.3, 0, 0.3].map((x) => traf(gl, x, 6, 0.05, 0, -1, 0)?.y ?? 3.1)) - G, zaglebienie: (traf(gl, 0, 6, 0.1, 0, -1, 0)?.y ?? 3) - G, bok: (traf(gl, 5, 2.4, 0, -1, 0, 0)?.x ?? 0.9), oy: (oczy.min.y + oczy.max.y) / 2 - G, oz: oczy.max.z, ox: max(abs(oczy.min.x), abs(oczy.max.x)) - ro, ro, szyja: (traf(ci, 0, 1.62, 4, 0, 0, -1)?.z ?? 0.45), brzuch: (traf(ci, 0.24, 1.0, 4, 0, 0, -1)?.z ?? 0.55), plecy: (traf(ci, 0, 1.3, -4, 0, 0, 1)?.z ?? -0.5) };
}
const mFiolet = M('#5b4a96', { roughness: 0.55 }), mKoral = M('#ff6b57', { roughness: 0.45 }), mCzerw = M('#d8283f', { roughness: 0.7, side: THREE.DoubleSide }), mBial = M('#ffffff', { roughness: 0.85 }), mSzklo = M('#120d1c', { roughness: 0.08, metalness: 0.4, envMapIntensity: 3 }), mZloto2 = M('#f2c14e', { metalness: 0.75, roughness: 0.28, side: THREE.DoubleSide });
const czesc = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
const mBraz = M('#a8683a', { roughness: 0.8 }), mCiemny = M('#4a2412', { roughness: 0.6 }), mMorski = M('#35b6c9', { roughness: 0.4 }), mStal = M('#9aa5b8', { metalness: 0.7, roughness: 0.35 }), mLisc = M('#3f8f4a', { roughness: 0.8 }), mRozowy = M('#ff4f7b', { roughness: 0.25 }), mZolty = M('#ffd15c', { roughness: 0.45 }), mNiebieski = M('#2f8fe0', { roughness: 0.5 }), mCzerwone = M('#e5384f', { roughness: 0.12 }), mNiebieskie = M('#2f8fe0', { roughness: 0.12 }), mMaska = M('#5b2fc0', { roughness: 0.4 }), mPioro = M('#f4f6ff', { roughness: 0.75 });
const kwiatek = (g, r, mt) => { for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; czesc(g, new THREE.SphereGeometry(r * 0.6, 12, 8), mt, sin(a) * r * 0.72, cos(a) * r * 0.72, 0).scale.z = 0.5; } czesc(g, new THREE.SphereGeometry(r * 0.42, 12, 8), mt === mZolty ? mBraz : mZloto2, 0, 0, r * 0.25); };
const wieniec = (g, R, n, r) => { for (let i = 0; i < n; i++) { const a = i * PI * 2 / n, q = new THREE.Group(); kwiatek(q, r, [mKoral, mBial, mZolty, mRozowy][i % 4]); q.position.set(sin(a) * (R + 0.07), 0.05, cos(a) * (R + 0.07)); q.rotation.y = a; g.add(q); } };
// Naszyjnik: z przodu opada na brzuch, z tyłu leży na karku
const naszyjnik = (g, m, daj, n, opad = 0.42) => { for (let i = 0; i < n; i++) { const a = -PI * 0.78 + i / (n - 1) * PI * 1.56, c = max(0, cos(a)), R = m.szyja + 0.07 + (m.brzuch - m.szyja + 0.03) * c * c; daj(sin(a) * (m.szyja + 0.1), -opad * c * c, cos(a) * R, i); } };
const wisior = (k, m) => { k.position.set(0, -0.42, m.brzuch + 0.12); k.rotation.x = -0.12; };
const SZYCIE = {
  cylinder(g, m) { czesc(g, new THREE.CylinderGeometry(0.66, 0.66, 0.06, 40), mFiolet); czesc(g, new THREE.CylinderGeometry(0.46, 0.41, 0.74, 40), mFiolet, 0, 0.38); czesc(g, new THREE.CylinderGeometry(0.425, 0.42, 0.16, 40), mKoral, 0, 0.12); g.position.set(0.06, m.gora - 0.02, 0); g.rotation.z = -0.12; },
  korona(g, m) { czesc(g, new THREE.CylinderGeometry(0.5, 0.45, 0.26, 40, 1, true), mZloto2, 0, 0.12); for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = sin(a) * 0.5, z = cos(a) * 0.5; czesc(g, new THREE.ConeGeometry(0.27, 0.36, 4), mZloto2, x * 0.98, 0.42, z * 0.98, 0, a + PI / 4).scale.set(1, 1, 1); czesc(g, new THREE.SphereGeometry(0.06, 12, 8), i % 2 ? mKoral : mBial, x, 0.63, z); } g.position.set(0, m.gora - 0.04, 0); },
  mikolaj(g, m) { const k = new THREE.ConeGeometry(0.62, 1.15, 32, 14).translate(0, 0.55, 0), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const y = max(0, p.getY(i)); p.setX(i, p.getX(i) + 0.55 * y * y); p.setY(i, p.getY(i) - 0.28 * y * y); } k.computeVertexNormals(); czesc(g, k, mCzerw); czesc(g, new THREE.TorusGeometry(0.6, 0.13, 14, 36), mBial, 0, 0.02, 0, PI / 2); czesc(g, new THREE.SphereGeometry(0.17, 18, 12), mBial, 0.76, 0.72); g.position.set(0, m.gora - 0.1, 0); },
  sluchawki(g, m) { const R = m.bok + 0.07, y = 0.55; czesc(g, new THREE.TorusGeometry(1, 0.07, 12, 40, PI), mFiolet).scale.set(R, max(0.5, m.gora - y + 0.1), 1); for (const k of [-1, 1]) { czesc(g, new THREE.CylinderGeometry(0.27, 0.27, 0.2, 28), mKoral, k * R, 0, 0, 0, 0, PI / 2); czesc(g, new THREE.CylinderGeometry(0.17, 0.17, 0.24, 28), mFiolet, k * R, 0, 0, 0, 0, PI / 2); } g.position.y = y; },
  okulary(g, m) { const R = m.ro * 1.12; for (const k of [-1, 1]) { czesc(g, new THREE.CylinderGeometry(R, R, 0.04, 32), mSzklo, k * m.ox, 0, 0, PI / 2); czesc(g, new THREE.TorusGeometry(R, 0.035, 10, 36), mZloto2, k * m.ox, 0, 0.01); czesc(g, new THREE.BoxGeometry(0.04, 0.05, m.oz * 0.9), mZloto2, k * (m.ox + R), 0.05, -m.oz * 0.45, 0, -k * 0.14); } czesc(g, new THREE.BoxGeometry(max(0.05, 2 * (m.ox - R)), 0.05, 0.05), mZloto2, 0, 0.05); g.position.set(0, m.oy, m.oz + 0.05); },
  muszka(g, m) { for (const k of [-1, 1]) { const o = czesc(g, new THREE.ConeGeometry(0.27, 0.42, 28), mKoral, k * 0.21, 0, 0, 0, 0, k * PI / 2); o.scale.z = 0.5; } czesc(g, new THREE.SphereGeometry(0.11, 18, 12), M('#b33a2a'), 0, 0, 0.03); g.position.set(0, 1.62, m.szyja + 0.12); },
  szalik(g, m) { for (const [y, mt] of [[0, mBial], [0.13, mCzerw]]) { const o = czesc(g, new THREE.TorusGeometry(m.szyja + 0.03, 0.115, 12, 36), mt, 0, y, 0, PI / 2); o.scale.x = 1.12; } const k = new THREE.Group(); k.name = 'kraniec'; for (let i = 0; i < 4; i++) czesc(k, new THREE.BoxGeometry(0.28, 0.19, 0.08), i % 2 ? mCzerw : mBial, 0, -0.1 - i * 0.19); k.position.set(0.24, 0, m.szyja + 0.12); k.rotation.x = -Math.atan2(max(0, m.brzuch - m.szyja) + 0.06, 0.6); // koniec leży na brzuchu, także pulchnym
    g.add(k); g.position.y = 1.6; },
  peleryna(g, m) { const k = new THREE.CylinderGeometry(0.46, 1.12, 1.45, 28, 6, true, PI / 2 + 0.15, PI - 0.3).translate(0, -0.72, 0); czesc(g, k, mCzerw); for (const x of [-1, 1]) czesc(g, new THREE.SphereGeometry(0.09, 14, 10), mZloto2, x * 0.42, 0, 0.16); g.position.set(0, 1.62, min(0, m.plecy + 0.52)); },
  kowboj(g, m) { const r = new THREE.CylinderGeometry(1, 1, 0.06, 44, 1).scale(0.98, 1, 0.74), p = r.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.3 * p.getX(i) ** 2); r.computeVertexNormals(); czesc(g, r, mBraz); czesc(g, new THREE.CylinderGeometry(0.34, 0.48, 0.58, 36), mBraz, 0, 0.3).scale.z = 0.85; czesc(g, new THREE.CylinderGeometry(0.475, 0.49, 0.12, 36), mCiemny, 0, 0.1).scale.z = 0.87; czesc(g, new THREE.SphereGeometry(0.08, 16, 10), mZloto2, 0, 0.12, 0.42); g.position.set(0, m.gora - 0.03, 0); },
  imprezowa(g, m) { czesc(g, new THREE.ConeGeometry(0.44, 1.05, 36), mMorski, 0, 0.5); for (const [y, R] of [[0.2, 0.37], [0.55, 0.23]]) czesc(g, new THREE.TorusGeometry(R, 0.035, 10, 32), mZloto2, 0, y, 0, PI / 2); for (let i = 0; i < 7; i++) { const a = i * 0.9; czesc(g, new THREE.SphereGeometry(0.055, 12, 8), i % 2 ? mKoral : mBial, sin(a) * 0.3, 0.38, cos(a) * 0.3); } czesc(g, new THREE.SphereGeometry(0.15, 18, 12), mKoral, 0, 1.05); g.position.set(0.05, m.gora - 0.08, 0); g.rotation.z = -0.1; },
  wiking(g, m) { const R = min(0.72, m.bok * 0.82); czesc(g, new THREE.SphereGeometry(R, 36, 18, 0, PI * 2, 0, PI / 2), mStal); czesc(g, new THREE.TorusGeometry(R, 0.075, 12, 40), mZloto2, 0, 0.02, 0, PI / 2); czesc(g, new THREE.TorusGeometry(R + 0.01, 0.05, 10, 30, PI), mZloto2, 0, 0, 0, 0, PI / 2); for (const k of [-1, 1]) for (let i = 0; i < 16; i++) { const t = i / 15; czesc(g, new THREE.SphereGeometry(0.16 - 0.125 * t, 14, 10), mBial, k * (R + 0.02 + 0.3 * sin(t * 1.5)), 0.22 + 0.55 * t * t + 0.08 * t, 0); } g.position.set(0, m.gora - 0.32, 0); },
  kucharz(g, m) { czesc(g, new THREE.CylinderGeometry(0.47, 0.45, 0.34, 36), mBial, 0, 0.15); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; czesc(g, new THREE.SphereGeometry(0.28, 20, 14), mBial, sin(a) * 0.34, 0.48, cos(a) * 0.34); } czesc(g, new THREE.SphereGeometry(0.38, 22, 16), mBial, 0, 0.58); g.position.set(0, m.gora - 0.06, 0); },
  wianek(g, m) { const R = min(0.68, m.bok * 0.8); czesc(g, new THREE.TorusGeometry(R, 0.07, 10, 40), mLisc, 0, 0, 0, PI / 2); wieniec(g, R, 10, 0.16); g.position.set(0, m.gora - 0.16, 0); g.rotation.x = 0.12; },
  serca(g, m) { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-1.5, 0.05, -1.15, 1, -0.55, 1); s.quadraticCurveTo(-0.15, 1, 0, 0.55); s.quadraticCurveTo(0.15, 1, 0.55, 1); s.bezierCurveTo(1.15, 1, 1.5, 0.05, 0, -1); const q = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 14 }); for (const k of [-1, 1]) { czesc(g, q, mRozowy, k * m.ox, 0).scale.setScalar(m.ro * 1.12); czesc(g, new THREE.BoxGeometry(0.04, 0.05, m.oz * 0.9), mCzerw, k * (m.ox + m.ro * 1.1), 0.06, -m.oz * 0.45, 0, -k * 0.14); } czesc(g, new THREE.BoxGeometry(max(0.08, 2 * m.ox - m.ro * 1.6), 0.05, 0.05), mCzerw, 0, 0.06, 0.04); g.position.set(0, m.oy, m.oz + 0.05); },
  kino(g, m) { const W = 2 * m.ro * 1.02, H = m.ro * 1.5; for (const [k, mt] of [[-1, mCzerwone], [1, mNiebieskie]]) { czesc(g, new THREE.BoxGeometry(W + 0.1, H + 0.14, 0.05), mBial, k * m.ox, 0); czesc(g, new THREE.BoxGeometry(W - 0.06, H - 0.08, 0.06), mt, k * m.ox, 0, 0.012); czesc(g, new THREE.BoxGeometry(0.04, 0.09, m.oz * 0.9), mBial, k * (m.ox + W / 2 + 0.02), 0.04, -m.oz * 0.45, 0, -k * 0.14); } czesc(g, new THREE.BoxGeometry(2 * m.ox, 0.09, 0.05), mBial, 0, H / 2); g.position.set(0, m.oy, m.oz + 0.05); },
  maska(g, m) { for (const k of [-1, 1]) { const o = czesc(g, new THREE.TorusGeometry(m.ro * 1.18, m.ro * 0.42, 12, 36), mMaska, k * m.ox, 0); o.scale.z = 0.3; czesc(g, new THREE.ConeGeometry(m.ro * 0.5, m.ro * 1.5, 20), mMaska, k * (m.ox + m.ro * 1.35), m.ro * 0.85, -0.05, 0, 0, -k * 0.95).scale.z = 0.3; } czesc(g, new THREE.BoxGeometry(max(0.1, 2 * m.ox - m.ro * 1.6), m.ro * 0.9, 0.07), mMaska, 0, 0.02); g.position.set(0, m.oy, m.oz - 0.02); },
  lancuch(g, m) { const k = new THREE.Group(); k.name = 'kraniec'; naszyjnik(g, m, (x, y, z) => czesc(g, new THREE.SphereGeometry(0.075, 14, 10), mZloto2, x, y, z), 17); czesc(k, new THREE.CylinderGeometry(0.22, 0.22, 0.07, 32), mZloto2, 0, -0.2, 0, PI / 2); czesc(k, new THREE.TorusGeometry(0.22, 0.03, 10, 32), mZloto2, 0, -0.2, 0.03); wisior(k, m); g.add(k); g.position.y = 1.6; },
  medal(g, m) { const k = new THREE.Group(); k.name = 'kraniec'; naszyjnik(g, m, (x, y, z, i) => czesc(g, new THREE.SphereGeometry(0.085, 12, 10), [mCzerw, mBial, mNiebieski][i % 3], x, y, z), 17); czesc(k, new THREE.CylinderGeometry(0.27, 0.27, 0.08, 36), mZloto2, 0, -0.24, 0, PI / 2); czesc(k, new THREE.TorusGeometry(0.25, 0.04, 10, 36), mZloto2, 0, -0.24, 0.04); czesc(k, new THREE.BoxGeometry(0.06, 0.24, 0.03), mCiemny, 0.01, -0.24, 0.05); wisior(k, m); g.add(k); g.position.y = 1.6; },
  hawaje(g, m) { let n = 0; naszyjnik(g, m, (x, y, z) => { const q = new THREE.Group(); kwiatek(q, 0.13, [mKoral, mZolty, mRozowy, mBial][n++ % 4]); q.position.set(x, y, z); q.rotation.y = Math.atan2(x, z); g.add(q); }, 13, 0.3); g.position.y = 1.6; },
  skrzydla(g, m) { for (const k of [-1, 1]) { const q = new THREE.Group(); q.name = k < 0 ? 'lewe' : 'prawe'; for (let i = 0; i < 6; i++) { const o = czesc(q, new THREE.SphereGeometry(0.5, 20, 12), mPioro, k * (0.5 + 0.13 * i), 0.34 - 0.17 * i, -0.02 * i, 0, 0, k * (0.75 - 0.27 * i)); o.scale.set(1.25 - 0.13 * i, 0.26, 0.13); } q.position.x = k * 0.12; g.add(q); } g.position.set(0, 1.25, m.plecy - 0.1); },
  balony(g, m) { for (const [x, y, z, mt] of [[0.75, 2.15, 0, mKoral], [1.3, 1.75, 0.1, mMorski], [1.2, 2.6, -0.1, mZolty]]) { czesc(g, new THREE.SphereGeometry(0.36, 26, 18), mt, x, y, z).scale.y = 1.2; czesc(g, new THREE.ConeGeometry(0.07, 0.1, 12), mt, x, y - 0.46, z); const d = Math.hypot(x - 0.35, y - 0.45), o = czesc(g, new THREE.CylinderGeometry(0.012, 0.012, d, 6), mBial, (x + 0.35) / 2, (y - 0.45) / 2, z / 2); o.rotation.z = -Math.atan2(x - 0.35, y - 0.45); } g.position.set(0, 1.0, m.plecy - 0.12); },
};
// Własne ubrania szyjemy raz na wzorze postaci; kopie dzielą z nim kształty
// Wszystkie kawałki z jednego materiału łączymy w jeden kształt: łańcuch z 26 kulek kosztuje wtedy tyle co jedna.
function zszyj(g) {
  const wg = new Map(); g.updateMatrixWorld(true); const odw = g.matrixWorld.clone().invert();
  g.traverse((n) => { if (!n.isMesh) return; let q = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry.clone(); for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); q.applyMatrix4(odw.clone().multiply(n.matrixWorld)); if (!wg.has(n.material)) wg.set(n.material, []); wg.get(n.material).push(q); });
  g.clear(); for (const [m, l] of wg) g.add(new THREE.Mesh(mergeGeometries(l), m));
}
const BEZ_MUCHY = ['geralt', 'rudolf']; let szafa;
function przyszyj(o, plik, miara) {
  const gl = o.getObjectByName('glowa'), ci = o.getObjectByName('cialo');
  for (const [miejsce, szyj] of Object.entries((szafa ||= ubrania({ THREE, M, czesc }))[plik] || {})) {
    if (miejsce === 'rekawy') { for (const l of ['lewa', 'prawa']) { const g = new THREE.Group(), lapa = o.getObjectByName(l); szyj(g, miara, lapa); zszyj(g); lapa.add(g); } continue; }
    const g = new THREE.Group(); szyj(g, miara, gl, ci); zszyj(g); g.name = 'u_' + miejsce; (['glowa', 'oczy'].includes(miejsce) ? gl : ci).add(g); }
  if (BEZ_MUCHY.includes(plik)) o.getObjectByName('stroj').visible = false;
}
const OPASKA = /^#(d8283f|c9243a|e8b53a|ffffff0\.5)/;
export function ubierz(p, noszone = {}) {
  const klucz = JSON.stringify(noszone); if (klucz === p.ubior) return; p.ubior = klucz; for (const x of p.stroje) { x.g.parent.remove(x.g); x.g.traverse((n) => n.geometry?.dispose()); } p.stroje = [];
  for (const [miejsce, id] of Object.entries(noszone)) { if (!SZYCIE[id]) continue; const g = new THREE.Group(); SZYCIE[id](g, p.miara); (['glowa', 'oczy'].includes(miejsce) ? p.cz.glowa : p.cz.cialo).add(g); p.stroje.push({ id, g, y: g.position.y, z: g.position.z, rz: g.rotation.z }); }
  for (const x of ['glowa', 'oczy', 'szyja', 'plecy']) if (p.cz['u_' + x]) p.cz['u_' + x].visible = !noszone[x];
  if (p.plik === 'jacus') p.cz.glowa.traverse((n) => { if (n.isMesh && OPASKA.test(n.material.name)) n.visible = !noszone.oczy; }); // przepaska przebijałaby przez okulary
  if (p.cz.stroj) p.cz.stroj.visible = !noszone.szyja && !BEZ_MUCHY.includes(p.plik); // własna mucha albo obroża ustępuje nagrodzie
}
function gestyStrojow(p, t) {
  const wes = WESOLE.has(p.ruch), tan = p.ruch in TANCE;
  for (const { id, g, y, z, rz } of p.stroje) {
    g.position.y = y; g.position.z = z; g.rotation.set(0, 0, rz); g.scale.setScalar(1); const k = (t / 1.5) % 1, s = max(0, sin(k * PI * 2));
    if (id === 'cylinder' && wes) { g.position.y = y + 1.1 * s; g.rotation.x = k < 0.5 ? k * 4 * PI : 0; }
    else if (id === 'korona' && wes) { g.position.y = y + 0.25 * s; g.rotation.y = t * 5; }
    else if (id === 'mikolaj' && wes || id === 'cylinder' && tan) { g.position.y = y + 0.3 * s; g.rotation.z = rz - 0.35 * s; }
    else if (id === 'sluchawki' && (wes || tan)) g.scale.setScalar(1 + 0.05 * abs(sin(t * 2 * PI)));
    else if (id === 'okulary' && wes) { g.position.y = y - 0.2 * s; g.position.z = z + 0.1 * s; }
    else if (id === 'muszka') { if (wes) g.rotation.z = t * 11; else if (tan) g.scale.setScalar(1 + 0.12 * abs(sin(t * 2 * PI))); }
    else if (id === 'szalik') g.getObjectByName('kraniec').rotation.z = (wes ? 0.6 : tan ? 0.25 : 0.04) * sin(t * (wes ? 12 : 6));
    else if (id === 'kowboj' && (wes || tan)) { g.position.y = y + 0.3 * s; g.rotation.z = rz - 0.35 * s; }
    else if (id === 'imprezowa' && wes || id === 'kino' && wes) { g.position.y = y + 0.16 * s; g.rotation.z = rz + 0.1 * s; }
    else if (id === 'wiking' && wes) g.rotation.z = 0.07 * sin(t * 26);
    else if (id === 'kucharz' && (wes || tan)) g.scale.set(1 + 0.08 * abs(sin(t * 4)), 1 + 0.25 * abs(sin(t * 4)), 1 + 0.08 * abs(sin(t * 4)));
    else if (id === 'wianek') g.rotation.set(0.12, wes ? t * 3 : 0, wes ? 0.08 * sin(t * 6) : 0);
    else if ((id === 'serca' || id === 'maska') && wes) g.scale.setScalar(1 + 0.12 * abs(sin(t * 7)));
    else if (id === 'lancuch' || id === 'medal') g.getObjectByName('kraniec').rotation.z = (wes ? 0.3 : tan ? 0.18 : 0.04) * sin(t * (wes ? 11 : 6));
    else if (id === 'hawaje' && (wes || tan)) g.rotation.z = 0.05 * sin(t * 6);
    else if (id === 'skrzydla') { const k2 = (wes || tan ? 0.4 : 0.1) * sin(t * (wes || tan ? 12 : 2)); g.getObjectByName('lewe').rotation.y = -k2; g.getObjectByName('prawe').rotation.y = k2; }
    else if (id === 'balony') { g.rotation.z = 0.06 * sin(t * 1.7); if (wes) g.position.y = y + 0.15 * s; }
    else if (id === 'peleryna') g.rotation.x = 0.06 + (wes ? 0.3 : tan ? 0.16 : 0.03) * (1 + sin(t * (wes ? 9 : 6)));
  }
}
// ---------- tło w ruchu i dobór jakości ----------
let ostatnie = -1;
export function ruszTlo(t, bas = 0) {
  const x0 = fp.array; for (let i = 0; i < fp.count; i++) { const x = x0[i * 3]; x0[i * 3 + 2] = (0.32 + 0.05 * bas) * sin(x * 5 + 0.5 * sin(t * 0.7 + x * 0.35)) + 0.012 * x * x; } fp.needsUpdate = true; // kurtyna faluje
  for (const { st, l } of reflektory) { st.material.opacity = 0.11 + 0.16 * bas; l.intensity = 140 + 160 * bas; }
  for (const k of kule) k.rotation.y = t * 0.6; gwiazdki.rotation.y = t * 0.12;
  for (const { l, st, x } of reflektory) { l.target.position.set(sin(t * 0.8 + x) * 3.4, 1.5, 0.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), l.target.position.clone().sub(l.position).normalize()); }
  const takt = t * 4 | 0; if (takt !== ostatnie) { ostatnie = takt; for (let i = 0; i < 66; i++) zarowki.setColorAt(i, kol.set(BARWY[(i + (t * 2 | 0)) % 4]).multiplyScalar((i + takt) % 3 ? 1 : 0.35)); zarowki.instanceColor.needsUpdate = true; }
}
const PELNA = location.search.includes('pelna'); // ?pelna: bez obniżania jakości
export const plynnosc = { fps: 0, jakosc: 0, wolno: 0, n: 0, od: 0 };
export const opisPlynnosci = () => `${plynnosc.fps} klatek/s, jakość ${['pełna', 'dobra', 'średnia', 'niska'][plynnosc.jakosc]}`;
export const gestosc = () => min(devicePixelRatio, [1.5, 1, 0.75, 0.6][plynnosc.jakosc]);
// Raz na sekundę liczy klatki; słabszy komputer dostaje mniej pikseli, na końcu bez cieni. Zwraca true, gdy wynik jest nowy.
export function mierz(teraz, rozmiar) {
  const p = plynnosc; if (!p.od || teraz - p.od > 3000) { p.od = teraz; p.n = 0; return false; } p.n++; if (teraz - p.od < 1000) return false;
  p.fps = Math.round(p.n * 1000 / (teraz - p.od)); p.n = 0; p.od = teraz; p.wolno = p.fps < 40 && !document.hidden ? p.wolno + 1 : 0;
  if (p.wolno >= 3 && !PELNA && p.jakosc < 3) { p.jakosc++; p.wolno = 0; rozmiar(); if (p.jakosc === 3) glowne.castShadow = false; } return true;
}
