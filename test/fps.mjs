// Płynność ekranu TV przy 10 graczach (bez karty graficznej, więc to najgorszy przypadek).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import WebSocket from 'ws';
import { ZWIERZAKI } from '../public/zwierzaki.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: 3470, ATRAPA: '1', SZYBKO: '1' } }); await new Promise((r) => setTimeout(r, 700));
const b = await chromium.launch(); const tv = await b.newPage({ viewport: { width: 1280, height: 720 } });
await tv.goto('http://localhost:3470'); await tv.click('#wlacz');
const g = ZWIERZAKI.map((z, i) => { const w = new WebSocket('ws://localhost:3470/ws'); w.on('open', () => setTimeout(() => w.send(JSON.stringify({ typ: 'dolacz', nick: 'G' + i, zwierzak: z.id })), i * 20)); return w; });
await tv.waitForTimeout(800);
const fps = () => tv.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); (function k() { n++; performance.now() - t > 2500 ? r(Math.round(n / 2.5)) : requestAnimationFrame(k); })(); }));
console.log('lobby', await fps()); g[0].send('{"typ":"start"}'); await tv.waitForSelector('#pkt'); console.log('gra', await fps());
for (const css of process.argv.slice(2)) { await tv.addStyleTag({ content: css }); console.log('gra +', css.slice(0, 60), await fps()); }
await b.close(); srv.kill(); process.exit();
