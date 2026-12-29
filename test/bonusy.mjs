// Każdy bonus na prawdziwych ekranach (TV + 4 telefony). node test/bonusy.mjs [katalog zrzutów] [id,id…]
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { miesci } from './miesci.mjs';
import { createRequire } from 'node:module';
import { MINIGRY, UTRUDNIENIA } from '../server/bonusy.js';
import { ZWIERZAKI } from '../public/zwierzaki.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const kat = process.argv[2] || null, ids = process.argv[3]?.split(',') || [...MINIGRY, ...UTRUDNIENIA].map((x) => x.id);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let zle = 0, port = 3500 + Math.floor(Math.random() * 400);
async function jeden(id) {
  const PORT = port++, U = `http://localhost:${PORT}`, mini = MINIGRY.find((m) => m.id === id), bledy = [];
  const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1', SZYBKO: "1", BONUS: id } }); await new Promise((r) => setTimeout(r, 900)); const ctxs = [];
  try {
    const strona = async (o, u) => { const c = await b.newContext(o); ctxs.push(c); const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; };
    const zdj = async (p, n) => { if (kat) await p.screenshot({ path: `${kat}/${n}.png` }); if (!n.startsWith('bt-')) { const z = await miesci(p); if (z.length) bledy.push(n + ': ' + z); } };
    const tv = await strona({ viewport: { width: 1280, height: 720 } }, U); await tv.click('#wlacz');
    const tel = await Promise.all([0, 1, 2, 3].map(() => strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, U + '/graj')));
    for (const t of tel) await t.addStyleTag({ content: '*{animation:none!important}' });
    for (let i = 0; i < 4; i++) { await tel[i].fill('#nick', ['Ola', 'Kuba', 'Ewa', 'Jan'][i]); await tel[i].tap(`[data-z=${ZWIERZAKI[i].id}]`); await tel[i].tap('#dolacz'); await tel[i].waitForSelector('#wyjdz'); }
    await tel[0].tap('#start');
    // zgadujemy, aż ktoś trafi: kolejne osoby próbują, w kolejnych rundach też
    const zgaduj = async () => { for (let k = 0; k < 60; k++) { if (await tv.locator('.karta').count()) return; for (const t of tel) { if (await t.locator('[data-odp]').count()) { await t.tap(`[data-odp="${k % 8}"]`); break; } if (await t.locator('#buz').count()) { await t.tap('#buz').catch(() => {}); break; } } await tv.waitForTimeout(120); } };
    if (!mini) { await tel[1].waitForSelector('#buz'); await tv.waitForSelector('.mod'); await tv.waitForTimeout(500); await zdj(tv, 'b-' + id); await zgaduj(); await tv.waitForSelector('.karta'); }
    else {
      for (let i = 0; i < 6 && !(await tv.locator('.minirunda, .bikona').count()); i++) { await tel[1].waitForSelector('#buz, .wys', {}); await zgaduj(); await tv.waitForSelector('.minirunda, .bikona, .beben', {}); if (!(await tv.locator('.minirunda, .bikona').count())) await tel[1].waitForSelector('#buz'); }
      if (id === 'quiz') { await tv.waitForSelector('.minirunda'); await tv.waitForTimeout(900); await zdj(tv, 'b-tytul'); } await tv.waitForSelector('.bikona'); await tv.waitForTimeout(400); if (id === 'quiz') await zdj(tv, 'b-zapowiedz');
      const sel = { wybor: '[data-bonus]', wystep: '[data-bonus]', liczba: '#liczba', stuk: '#stukaj', refleks: '#refleks.teraz', petarda: '#petarda' }[mini.typ];
      if (mini.typ === 'wystep') { await tv.waitForSelector('#sek'); await tv.waitForTimeout(400); await zdj(tv, 'b-' + id); }
      await Promise.any(tel.map((t) => t.waitForSelector(sel, { timeout: 25000 }))); if (!['refleks', 'petarda'].includes(mini.typ)) await tv.waitForTimeout(250);
      if (mini.typ !== 'wystep') await zdj(tv, 'b-' + id); for (const t of tel) if (await t.locator(sel).count()) { await zdj(t, 'bt-' + id); break; }
      await Promise.all(tel.map(async (t, i) => {
        if (!(await t.locator(sel).count())) return;
        if (mini.typ === 'liczba') { await t.fill('#liczba', String(1900 + i)); await t.tap('#wyslijLiczbe'); }
        else if (mini.typ === 'stuk') for (let k = 0; k < 6; k++) await t.tap('#stukaj').catch(() => {});
        else if (mini.typ === 'petarda') await t.tap('#petarda', { timeout: 1000 }).catch(() => {});
        else if (mini.typ === 'refleks') await t.tap('#refleks').catch(() => {});
        else await t.locator(sel).first().tap();
      }));
      await tv.waitForSelector('.bikona.mala', { timeout: 15000 }); await tv.waitForTimeout(400); await zdj(tv, 'bw-' + id); await tv.waitForSelector('.beben', { timeout: 12000 });
    }
    assert.deepEqual(bledy, []); console.log('OK', id);
  } catch (e) { zle++; console.log('BŁĄD', id, bledy, String(e.message).split('\n')[0]); }
  finally { for (const c of ctxs) await c.close(); srv.kill(); }
}
for (let i = 0; i < ids.length; i += 2) await Promise.all(ids.slice(i, i + 2).map(jeden));
await b.close(); console.log(zle ? `Nieudane: ${zle}` : 'BONUSY OK'); process.exit(zle ? 1 : 0);
