// Wi-Fi zanika bez pożegnania: telefon ma sam wrócić do gry, z punktami, a „ZNAM TO!” ma działać. node test/siec.mjs
import { spawn } from 'node:child_process'; import net from 'node:net'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), PORT = 3971, spij = (ms) => new Promise((r) => setTimeout(r, ms)), bledy = [];
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT, ATRAPA: '1' } }); await spij(900);
const pary = new Set(), posrednik = net.createServer((a) => { const p = { gluchy: false, a, b: net.connect(PORT, 'localhost') }; pary.add(p); for (const [x, y] of [[a, p.b], [p.b, a]]) { x.on('data', (d) => { if (!p.gluchy) y.write(d); }); x.on('close', () => { if (!p.gluchy) y.destroy(); }); x.on('error', () => {}); } }).listen(PORT + 1);
const b = await chromium.launch();
try {
  const strona = async (o, u) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', (e) => bledy.push(e.message)); await p.goto(u); return p; };
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, `http://localhost:${PORT}`); await tv.click('#wlacz');
  const t = await strona({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, `http://localhost:${PORT + 1}/graj`);
  await t.fill('#nick', 'Ola'); await t.tap('[data-z=mokka]'); await t.tap('#dolacz'); await t.tap('#start'); await t.waitForSelector('#buz', { timeout: 30000 });
  for (const p of pary) p.gluchy = true; const od = Date.now(); console.log('sieć ogłuszona');
  await t.waitForFunction(() => !document.querySelector('#siec') || document.querySelector('#siec').hidden === false, null, { timeout: 20000 }).catch(() => {});
  let ok = false; while (Date.now() - od < 22000 && !ok) { await spij(500); if (await t.locator('#buz').count()) { await t.tap('#buz').catch(() => {}); await spij(300); ok = !!(await tv.locator('.odp').count()); } }
  assert.ok(ok, 'przycisk działa po powrocie sieci'); console.log(`telefon wrócił i odpowiada po ${Math.round((Date.now() - od) / 1000)} s`); assert.deepEqual(bledy, []); console.log('SIEĆ OK');
} finally { await b.close(); srv.kill(); posrednik.close(); for (const p of pary) { p.a.destroy(); p.b.destroy(); } }
