// Tablica animacji: błędy, zgodność obrysu łap i zrzuty kolejnych faz. node test/tance.mjs katalog
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), kat = process.argv[2], PORT = 3985, bledy = [];
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1' } }); await new Promise((r) => setTimeout(r, 900)); const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1900, height: 900 } }); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(`http://localhost:${PORT}/animacje`); await p.waitForSelector('figure');
  const zawsze = [...await p.locator('figure').all()].length; assert.equal(zawsze, 19);
  for (const [i, ms] of [60, 300, 520, 800].entries()) {
    await p.evaluate((t) => { for (const a of document.querySelector('#tablica').getAnimations({ subtree: true })) { a.pause(); a.currentTime = t; } }, ms);
    // obrys i wypełnienie łapy ruszają się razem
    const zle = await p.evaluate(() => [...document.querySelectorAll('figure')].flatMap((f) => ['lewa', 'prawa'].flatMap((k) => { const w = [...f.querySelectorAll('.' + k + ' .przed')].map((e) => { const m = e.getCTM(); return [m.e, m.f]; }); return Math.hypot(w[0][0] - w[1][0], w[0][1] - w[1][1]) > 0.5 ? [f.innerText + ' ' + k] : []; }))); assert.deepEqual(zle, []);
    if (kat) await p.screenshot({ path: `${kat}/tance-${i}.png` });
  }
  await p.click('text=Wszystkie zwierzaki'); await p.click('#ruchy >> text=Hurra!'); await p.click('text=Cylinder'); await p.click('text=25%'); assert.equal(await p.locator('figure').count(), 11); await p.waitForTimeout(700); if (kat) await p.screenshot({ path: `${kat}/tance-z.png` });
  assert.deepEqual(bledy, []); console.log('ANIMACJE OK');
} finally { await b.close(); srv.kill(); }
