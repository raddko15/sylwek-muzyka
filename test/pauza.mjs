// Odliczanie i pauza na prawdziwych ekranach, w normalnym tempie. node test/pauza.mjs [katalog zrzutów]
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const kat = process.argv[2], PORT = 3960, U = `http://localhost:${PORT}`, bledy = [], spij = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1' } }); await spij(900);
const b = await chromium.launch();
try {
  const strona = async (o, u) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(15000); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; }, zdj = (p, n) => kat && p.screenshot({ path: `${kat}/${n}.png` });
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, U); await tv.click('#wlacz');
  const t = await strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, U + '/graj');
  await t.fill('#nick', 'Ola'); await t.tap('[data-z=mokka]'); await t.tap('#dolacz'); await tv.waitForTimeout(600); console.log('na dołączenie:', await tv.locator('.dymek').innerText()); await t.tap('#start');
  await tv.waitForSelector('#odl'); const cyfry = await tv.evaluate(async () => { const l = []; for (let i = 0; i < 400; i++) { const x = document.querySelector('#odl')?.textContent; if (x && l.at(-1) !== x) l.push(x); if (!document.querySelector('#odl')) break; await new Promise((r) => setTimeout(r, 20)); } return l; });
  assert.deepEqual(cyfry, ['3', '2', '1', '0']); await t.waitForSelector('#buz'); await spij(3000);
  await t.tap('#pauzuj'); await tv.waitForSelector('#pauza:not([hidden])'); await spij(300); const p1 = await tv.locator('#pkt').innerText(); await zdj(tv, 'p-tv'); await zdj(t, 'p-tel'); await spij(3500);
  assert.equal(await tv.locator('#pkt').innerText(), p1); await t.tap('#wznow'); await tv.waitForSelector('#pauza', { state: 'hidden' }); await spij(3500); assert.ok(Number(await tv.locator('#pkt').innerText()) < Number(p1)); assert.ok(await t.locator('#buz').count());
  assert.ok(await tv.evaluate(async () => { for (let i = 0; i < 40; i++) { if (+getComputedStyle(document.documentElement).getPropertyValue('--bas') > 0) return true; await new Promise((r) => setTimeout(r, 30)); } }), 'muzyka wraca po pauzie');
  await tv.keyboard.press('Space'); await tv.waitForSelector('#pauza:not([hidden])'); await tv.keyboard.press('Space'); await tv.waitForSelector('#pauza', { state: 'hidden' });
  assert.deepEqual(bledy, []); console.log('PAUZA OK');
} finally { await b.close(); srv.kill(); }
