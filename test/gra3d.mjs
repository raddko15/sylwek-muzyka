// Gra w widoku 3D: pełna runda z 10 graczami, stroje, przełączanie 2D/3D. node test/gra3d.mjs [katalog]. Bez karty graficznej liczy się wolno.
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createRequire } from 'node:module';
import { ZWIERZAKI } from '../public/zwierzaki.js';
const { chromium } = createRequire(import.meta.url)('playwright'), kat = process.argv[2], KONIEC = process.argv[3] === 'koniec', BONUS = KONIEC ? null : process.argv[3], PORT = 3930 + (process.pid % 20), bledy = [], spij = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1', SCIAGA: '1', ...(BONUS ? { BONUS } : {}), ...(KONIEC ? { CEL: '10' } : {}) } }); let poprawna = 0; srv.stdout.on('data', (d) => { poprawna = Number([...String(d).matchAll(/poprawna (\d)/g)].at(-1)?.[1] ?? poprawna); }); await spij(900);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const tv = await b.newPage({ viewport: { width: 960, height: 540 } }); tv.setDefaultTimeout(60000); tv.on('pageerror', (e) => bledy.push(e.message)); tv.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|fallback/i.test(m.text()) && bledy.push(m.text()));
  await tv.goto(`http://localhost:${PORT}/3d${process.env.PELNA ? '?pelna' : ''}`); await tv.waitForSelector('body.d3'); await tv.click('#wlacz');
  let stan; const g = ZWIERZAKI.map((z, i) => { const w = new WebSocket(`ws://localhost:${PORT}/ws`); w.on('message', (d) => { const m = JSON.parse(d); if (m.typ === 'stan') stan = m; }); w.on('open', () => setTimeout(() => w.send(JSON.stringify({ typ: 'dolacz', nick: ['Radek', 'Ola', 'Żaneta', 'Kuba', 'Magda', 'Tomek', 'Ewa', 'Piotrek', 'Kasia', 'Bartłomiej'][i], zwierzak: z.id })), i * 30)); return w; });
  const faza = async (f) => { for (let i = 0; i < 400; i++) { if ((stan?.bonus ? 'bonus' + stan.bonus.etap : stan?.faza) === f) return; await spij(100); } throw new Error('nie ma fazy ' + f + ', jest ' + stan?.faza); }, zdj = async (n) => { await tv.waitForTimeout(1800); if (kat) await tv.screenshot({ path: `${kat}/g3-${n}.png` }); };
  await tv.waitForFunction(() => window.stan3d?.().postacie.length === 11); await zdj('lobby');
  g[0].send('{"typ":"start"}'); await faza('gra'); await zdj('gra'); assert.ok((await tv.evaluate(() => stan3d())).postacie.every((p) => p.ruch !== 'Stoi'), 'wszyscy tańczą');
  g[1].send('{"typ":"zglos"}'); await faza('odpowiedz'); await zdj('odpowiedz'); g[1].send(JSON.stringify({ typ: 'odpowiedz', nr: poprawna })); await faza('wynik'); await zdj('wynik');
  if (BONUS) { await faza('bonustytul'); await zdj('minirunda'); await faza('bonustrwa'); await zdj('trwa'); }
  if (KONIEC) {
    await faza('koniec'); const o = stan.gracze.find((x) => x.oferta)?.oferta; assert.ok(o?.length); g[1].send(JSON.stringify({ typ: 'nagroda', id: o[0].id || o[0] })); await tv.waitForFunction(() => stan3d().postacie.some((p) => p.stroje.length)); await zdj('podium');
    assert.deepEqual(bledy, []); console.log('PODIUM 3D OK', JSON.stringify((await tv.evaluate(() => stan3d())).postacie)); process.exit(0);
  }
  // przełączenie w trakcie gry nie rusza stanu, a stroje są te same w obu widokach
  await tv.click('#guzik3d'); await tv.waitForSelector('body:not(.d3)'); assert.equal(new URL(tv.url()).pathname, '/'); await tv.click('#guzik3d'); await tv.waitForSelector('body.d3'); assert.equal(await tv.locator('#sala .g').count(), 10);
  console.log(await tv.evaluate(() => { const { triangles, calls } = stan3d(); return JSON.stringify({ triangles, calls }); })); assert.deepEqual(bledy, []); console.log('GRA 3D OK');
} finally { await b.close(); srv.kill(); process.exit(process.exitCode); }
