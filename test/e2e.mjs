// Pełna gra: jeden TV i 10 telefonów. Uruchom: node test/e2e.mjs [katalog na zrzuty]
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const kat = process.argv[2], PORT = Number(process.env.PORT) || 3456, U = `http://localhost:${PORT}`;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: process.env.PRAWDZIWA ? '0' : '1', SZYBKO: '1' }, stdio: 'inherit' });
await new Promise((r) => setTimeout(r, 700));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const bledy = [], dziennik = [];
try {
  const strona = async (opt, url) => { const p = await (await b.newContext(opt)).newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => bledy.push(e.message)); p.on('console', (m) => m.type() === 'error' && bledy.push(m.text())); await p.goto(url); if (opt.viewport.width < 500) await p.addStyleTag({ content: '*{animation:none!important}' }); return p; }; // bez animacji na telefonach: 12 stron w jednej przeglądarce dławi procesor
  const zdj = (p, n) => kat && p.screenshot({ path: `${kat}/${n}.png` });
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, U); await tv.exposeFunction('zapis', (x) => dziennik.push(Date.now() % 1e6 + ' ' + x)); await tv.evaluate(() => new MutationObserver(() => window.zapis(document.querySelector('#scena').innerText.replace(/\s+/g, ' ').slice(0, 70) + ' | bęben: ' + !!document.querySelector('.beben'))).observe(document.querySelector('#scena'), { childList: true })); await tv.click('#wlacz');
  const tel = await Promise.all(Array.from({ length: 10 }, () => strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, U + '/graj')));
  await zdj(tel[0], 'tel-wybor');
  for (let i = 0; i < 10; i++) { await tel[i].fill('#nick', ['Radek', 'Ola', 'Żaneta', 'Kuba', 'Magda', 'Tomek', 'Ewa', 'Piotrek', 'Kasia', 'Bartłomiej'][i]); await tel[i].click(`[data-z]:nth-child(${i + 1})`); await tel[i].click('#dolacz'); await tel[i].waitForSelector('#wyjdz'); }
  const jedenasty = await strona({ viewport: { width: 390, height: 760 } }, U + '/graj'); await jedenasty.getByText('Komplet!').waitFor();
  await tv.waitForTimeout(400); await zdj(tv, 'tv-lobby'); await zdj(tel[0], 'tel-lobby');
  const beben = tv.waitForSelector('.beben'); dziennik.push(Date.now() % 1e6 + ' klikam start'); await tel[0].click('#start'); dziennik.push(Date.now() % 1e6 + ' kliknięte'); await beben; await tv.waitForTimeout(500); await zdj(tv, 'tv-beben');
  await tel[1].waitForSelector('#buz', { timeout: 15000 }); await tv.waitForTimeout(900); await zdj(tv, 'tv-gra'); await zdj(tel[1], 'tel-buzer');
  const bas = await tv.evaluate(async () => { let m = 0; for (let i = 0; i < 30; i++) { m = Math.max(m, +getComputedStyle(document.documentElement).getPropertyValue('--bas')); await new Promise((r) => setTimeout(r, 20)); } return m; });
  assert.ok(bas > 0, 'na TV słychać muzykę'); console.log('poziom basu', bas);
  // wszyscy naraz: odpowiada dokładnie jedna osoba
  await Promise.all(tel.map((t) => t.tap('#buz', { timeout: 1500 }).catch(() => {}))); await tv.waitForSelector('#sek');
  let kto = null; for (const t of tel) if (await t.locator('[data-odp]').count()) { assert.equal(kto, null); kto = t; } assert.ok(kto);
  await tv.waitForTimeout(500); await zdj(tv, 'tv-odpowiedz'); await zdj(kto, 'tel-odpowiedz');
  assert.equal(await kto.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  // odświeżenie telefonu w trakcie odpowiedzi: wraca ta sama osoba
  await kto.reload(); await kto.waitForSelector('[data-odp]');
  // po kolei zgadują, aż ktoś trafi albo wszyscy odpadną
  for (let i = 0; i < 40 && await tv.locator('.karta').count() === 0; i++) {
    let o = null; for (const t of tel) if (await t.locator('[data-odp]').count()) o = t;
    if (!o) { for (const t of tel) if (await t.locator('#buz').count()) { await t.tap('#buz'); break; } await tv.waitForTimeout(150); continue; }
    await o.click(`[data-odp="${i % 8}"]`); await tv.waitForTimeout(250);
  }
  await tv.waitForSelector('.karta', { timeout: 3000 }); await tv.waitForTimeout(500); await zdj(tv, 'tv-wynik');
  await tel[2].waitForSelector('#buz', { timeout: 12000 }); console.log('druga runda ruszyła');
  // najdłuższy tekst prowadzącego mieści się na ekranie
  const gora = await tv.evaluate(async () => { const { TEKSTY } = await import('/teksty.js'); const d = document.querySelector('.dymek'); d.textContent = Object.values(TEKSTY).flat().sort((a, b) => b.length - a.length)[0]; return d.getBoundingClientRect().top; });
  await zdj(tv, 'tv-dlugi-dymek'); assert.ok(gora >= 0, 'dymek wychodzi poza ekran: ' + gora);
  assert.deepEqual(bledy, []); console.log('E2E OK');
} catch (e) { console.log("BŁĘDY STRON:", bledy, "\nTV:", dziennik.join("\n")); throw e; } finally { await b.close(); srv.kill(); }
