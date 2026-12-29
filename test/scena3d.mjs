// Próba sceny 3D: błędy i zrzuty. node test/scena3d.mjs katalog "Disco,Radość:jacus"
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , kat = '.', lista = 'Każdy co innego,Radość'] = process.argv, PORT = 3970 + (process.pid % 20);
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1' } }); await new Promise((x) => setTimeout(x, 900));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), bledy = [];
p.on('pageerror', (e) => bledy.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.location().url) && bledy.push(m.text()));
try {
  await p.goto(`http://localhost:${PORT}/pokaz3d?stop`); await p.waitForFunction(() => window.scena?.gotowe, null, { timeout: 30000 });
  for (const [i, wpis] of lista.split(',').entries()) { const [n, kto, stroj] = wpis.split(':'); if (stroj) await p.click(`#stroj >> text=${stroj}`); await p.waitForTimeout(400); await p.evaluate((k) => scena.pokaz(k), kto || null); await p.evaluate((x) => { scena.ustaw(x); scena.krok(x === 'Radość' ? 0.9 : 1.37); }, n); await p.screenshot({ path: `${kat}/3d-${i}.png` }); }
  console.log(JSON.stringify(await p.evaluate(() => scena.info()))); console.log(bledy.length ? bledy : 'SCENA 3D OK'); process.exitCode = bledy.length ? 1 : 0;
} finally { await b.close(); srv.kill(); }
