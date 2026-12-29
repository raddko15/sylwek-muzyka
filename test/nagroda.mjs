// Wygrana → wybór nagrody → rewanż z akcesorium. node test/nagroda.mjs [katalog zrzutów]
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const kat = process.argv[2], PORT = 3950, U = `http://localhost:${PORT}`, bledy = [];
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1', SZYBKO: '1', CEL: '10', SCIAGA: '1' } }); let poprawna = 0; srv.stdout.on('data', (d) => { poprawna = [...String(d).matchAll(/poprawna (\d)/g)].at(-1)?.[1] ?? poprawna; }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch();
try {
  const strona = async (o, u) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; }, zdj = (p, n) => kat && p.screenshot({ path: `${kat}/${n}.png` });
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, U); await tv.click('#wlacz');
  const t = await strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, U + '/graj');
  await t.fill('#nick', 'Ola'); await t.tap('[data-z=geralt]'); await t.tap('#dolacz'); await t.tap('#start');
  for (let r = 0; r < 5; r++) { await t.waitForSelector('#buz, .nagrody', { timeout: 30000 }); // po drodze może wypaść minigra
    if (await t.locator('.nagrody').count()) break; await t.tap('#buz'); await t.tap(`[data-odp="${poprawna}"]`); await tv.waitForSelector('.karta'); await t.waitForSelector('#buz', { state: 'detached' }); }
  await zdj(t, 'n-wybor'); await t.locator('[data-nagroda]').first().tap(); await tv.waitForSelector('.podium .akc'); await tv.waitForTimeout(500); await zdj(tv, 'n-tv');
  await t.tap('#lobby'); await t.waitForSelector('.szafa .on'); await tv.waitForSelector('#sala .akc'); await zdj(t, 'n-szafa'); await zdj(tv, 'n-lobby');
  await t.tap('[data-zaloz]'); await tv.waitForSelector('#sala .akc', { state: 'detached' }); assert.deepEqual(bledy, []); console.log('NAGRODA OK');
} finally { await b.close(); srv.kill(); }
