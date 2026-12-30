// Playlista, rzuty, północ i gala na prawdziwych ekranach. node test/nowosci.mjs [katalog zrzutów] [3d]
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createRequire } from 'node:module';
import { ZWIERZAKI } from '../public/zwierzaki.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const kat = process.argv[2], D3 = process.argv[3] === '3d', PORT = 3900 + (process.pid % 25), U = `http://localhost:${PORT}`, bledy = [], spij = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1', SCIAGA: '1', CEL: '10' } }); let poprawna = 0; srv.stdout.on('data', (d) => { poprawna = Number([...String(d).matchAll(/poprawna (\d)/g)].at(-1)?.[1] ?? poprawna); }); await spij(900);
const b = await chromium.launch(D3 ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
try {
  const strona = async (o, u) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; }, zdj = (p, n) => kat && p.screenshot({ path: `${kat}/${D3 ? '3-' : ''}${n}.png` });
  const tv = await strona({ viewport: { width: 960, height: 540 } }, U + (D3 ? '/3d' : '')); if (D3) await tv.waitForSelector('body.d3', { timeout: 60000 }); await tv.click('#wlacz');
  const t = await strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, U + '/graj');
  await t.fill('#nick', 'Ola'); await t.tap('[data-z=mokka]'); await t.tap('#dolacz'); await t.waitForSelector('.rzutnia');
  const inni = ['geralt', 'halina', 'rudolf', 'grazyna', 'stefan', 'mirek'].map((z, i) => { const w = new WebSocket(U.replace('http', 'ws') + '/ws'); w.on('message', (d) => { const m = JSON.parse(d); if (m.typ === 'ja') w.id = m.gracz?.id; if (m.typ === 'stan') w.stan = m; }); w.on('open', () => w.send(JSON.stringify({ typ: 'dolacz', nick: ['Kuba', 'Magda', 'Ewa', 'Żaneta', 'Piotrek', 'Bartłomiej'][i], zwierzak: z }))); return w; }); await tv.waitForFunction(() => document.querySelectorAll('#sala .g').length === 7);
  // playlista z TV
  await tv.click('#dodajPl'); await tv.fill('#playlista input', 'hity'); await tv.click('#playlista .glowny'); await tv.click('#playlista [data-id="22222"]'); await tv.waitForFunction(() => /Za mało/.test(document.querySelector('.stan').textContent)); await tv.fill('#playlista input', 'hity'); await tv.click('#playlista .glowny'); await tv.waitForSelector('[data-id="11111"]'); await zdj(tv, 'pl-okno'); await tv.click('[data-id="11111"]'); await tv.waitForFunction(() => /Gotowe/.test(document.querySelector('.stan').textContent)); await tv.click('[data-zamknij]'); await tv.waitForSelector('[data-kat=pl11111].on'); assert.equal(await tv.locator('.kats .on').count(), 1); await spij(500); await zdj(tv, 'pl-lobby'); await zdj(t, 'tel-lobby');
  // rzuty: pomidor, kapeć w prowadzącego, serce
  const cel = await t.locator('[data-cel-rzutu]').first().getAttribute('data-cel-rzutu'); await t.tap(`[data-cel-rzutu="${cel}"]`); await tv.waitForSelector('.slad.pomidor', { state: 'attached' }); assert.ok(await tv.locator(`#sala .traf-pomidor[data-id="${cel}"] .smutek`).count()); await spij(200); await zdj(tv, 'rzut-pomidor');
  inni[0].send(JSON.stringify({ typ: 'rzut', co: 'kapec', w: 'baltazar' })); await tv.waitForSelector('.slad.kapec', { state: 'attached' }); await zdj(tv, 'rzut-kapec'); await t.tap('[data-pocisk=serce]'); await spij(1500); await t.tap(`[data-cel-rzutu="${cel}"]`); await tv.waitForSelector('.slad.serce', { state: 'attached' }); await spij(300); await zdj(tv, 'rzut-serce');
  await spij(1900); inni[1].send(JSON.stringify({ typ: 'rzut', co: 'pomidor', w: await t.evaluate(() => 0) || inni[0].stan.gracze[0].id })); await t.waitForSelector('#toast:not([hidden])'); assert.match(await t.innerText('#toast'), /Magda → Ty/); await tv.waitForFunction(() => !document.querySelector('.slad, [class*=traf-]'));
  // próba północy
  await tv.click('#proba'); await tv.waitForSelector('#zegar'); await spij(1500); await zdj(tv, 'pn-przed'); await zdj(t, 'tel-przed'); await tv.waitForSelector('#zegar.wielkie'); await spij(300); await zdj(tv, 'pn-odlicza'); await tv.waitForSelector('.rok'); await spij(D3 ? 5000 : 2500); await zdj(tv, 'pn-po'); await zdj(t, 'tel-po'); assert.ok((await t.innerText('.zyczenie')).length > 10); await tv.click('#koniecPolnocy'); await tv.waitForSelector('.lobby');
  // wygrana → gala → podium
  await t.tap('#start'); await t.waitForSelector('#buz', { timeout: 40000 }); await t.tap('#buz'); await t.waitForSelector('[data-odp]'); assert.equal(await t.locator('.rzutnia').count(), 0); inni[1].send(JSON.stringify({ typ: 'rzut', co: 'kapec', w: inni[2].id })); await spij(900); await zdj(tv, 'odp-rzut'); await t.tap(`[data-odp="${poprawna}"]`); await t.waitForSelector('#pomin'); await t.tap('#pomin'); await tv.waitForSelector('body.final .mod'); await zdj(tv, 'final'); await t.waitForSelector('#buz', { timeout: 40000 }); await t.tap('#pomin'); await t.waitForSelector('#buz', { state: 'detached' }); await t.tap('#pomin'); await tv.waitForSelector('.gala'); await spij(1200); await zdj(tv, 'gala'); await zdj(t, 'tel-gala');
  for (let i = 0; i < 9 && !await tv.locator('.podium').count(); i++) { await t.locator('#pomin').click({ timeout: 3000 }).catch(() => {}); await spij(350); } await t.waitForSelector('.nagrody'); await spij(600); await zdj(tv, 'podium');
  assert.deepEqual(bledy, []); console.log('NOWOŚCI OK');
} catch (e) { console.log(e); process.exitCode = 1; } finally { await b.close(); srv.kill(); process.exit(process.exitCode); }
