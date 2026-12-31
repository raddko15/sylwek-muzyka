// Moce na zgadującego na prawdziwych ekranach: TV + zgadujący + rzucający. node test/moce.mjs [katalog zrzutów]
import { spawn } from 'node:child_process'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), kat = process.argv[2], PORT = 3975, U = `http://localhost:${PORT}`, bledy = [], spij = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1', MOCE: '1', SZYBKO: '1', SCIAGA: '1', BONUS: 'brak' } }); let poprawna = 0; srv.stdout.on('data', (d) => { for (const m of String(d).matchAll(/poprawna (\d+)/g)) poprawna = Number(m[1]); }); await spij(900);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const strona = async (o, u) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; }, zdj = (p, n) => kat && p.screenshot({ path: `${kat}/${n}.png` });
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, U); await tv.click('#wlacz'); const T = [];
  for (const [n, z] of [['Ola', 'mokka'], ['Ala', 'jacus'], ['Olek', 'geralt']]) { const t = await strona({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true }, U + '/graj'); await t.fill('#nick', n); await t.tap(`[data-z=${z}]`); await t.tap('#dolacz'); await t.waitForSelector('#wyjdz'); T.push(t); }
  const [a, c, d] = T; await a.tap('#start'); await c.waitForFunction(() => /Nowa moc/.test(document.querySelector('#toast').textContent)); await zdj(c, 'm-nowa');
  const opcje = () => a.locator('[data-odp]').allInnerTexts();
  await a.waitForSelector('#buz'); await a.tap('#buz'); await a.waitForSelector('[data-odp]'); await c.waitForSelector('[data-moc=kapec]'); await zdj(c, 'm-moce'); const przed = await opcje(), dobra = przed[poprawna];
  await c.tap('[data-moc=kapec]'); await spij(300); await zdj(a, 'm-kapec'); await spij(600); const po = await opcje(); assert.notDeepEqual(po, przed); assert.deepEqual([...po].sort(), [...przed].sort()); assert.equal(po[poprawna], dobra); await zdj(tv, 'm-tv-kapec'); assert.ok(await d.locator('[data-moc=kapec]').isDisabled());
  await d.tap('[data-moc=serce]'); await spij(500); assert.equal(await a.locator('[data-odp]:disabled').count(), 2); assert.equal(await tv.locator('.zdjeta').count(), 2); assert.equal(await c.locator('[data-moc]:not(:disabled)').count(), 0); await zdj(a, 'm-serce'); await zdj(tv, 'm-tv-serce');
  await a.tap(`[data-odp="${poprawna}"]`); await d.waitForFunction(() => /Serce pomogło/.test(document.body.innerText)); await zdj(d, 'm-pomogl');
  await c.waitForSelector('#buz'); await c.tap('#buz'); await c.waitForSelector('[data-odp]'); await a.waitForSelector('[data-moc=konfetti]'); await a.tap('[data-moc=konfetti]'); await spij(700); assert.ok(await c.evaluate(() => document.body.classList.contains('dogory'))); await zdj(c, 'm-konfetti'); await zdj(tv, 'm-tv-konfetti'); await d.tap('[data-moc=pomidor]'); await c.waitForSelector('#plama'); await c.waitForSelector('#plama', { state: 'detached' });
  await c.tap(`[data-odp="${poprawna}"]`); await c.waitForFunction(() => /Brawo/.test(document.body.innerText)); assert.ok(!await c.evaluate(() => document.body.classList.contains('dogory'))); assert.deepEqual(bledy, []); console.log('MOCE OK');
} finally { await b.close(); srv.kill(); }
