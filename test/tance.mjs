// Zrzut wszystkich tańców i radości w dwóch momentach ruchu: node test/tance.mjs plik.png
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
import { ZWIERZAKI } from '../public/zwierzaki.js'; import { zwierz, ruch } from '../public/rysuj.js';
const { chromium } = createRequire(import.meta.url)('playwright'); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 830 } });
const w = [...Array(10)].map((_, i) => ['tanczy', i + 1]), v = [...Array(5)].map((_, i) => ['radosc', i + 1]); const r = (l, f) => l.map(([n, i], k) => f.map((t) => `<div data-t="${t}">${zwierz(ZWIERZAKI[k % 10], n).replace(/class="zwierz [^"]*"/, `class="zwierz ${ruch('', n, i)}"`)}</div>`).join('')).join('');
await p.setContent(`<style>${readFileSync(new URL('../public/styl.css', import.meta.url), 'utf8')} .s{display:grid;grid-template-columns:repeat(10,1fr);gap:52px 26px;padding:44px 20px}</style><div class=s>${r(w, [0.15, 0.75])}${r(v, [0.2, 0.6])}</div>`);
await p.evaluate(() => { for (const d of document.querySelectorAll('[data-t]')) for (const a of d.getAnimations({ subtree: true })) { a.pause(); const c = a.effect.getComputedTiming(); a.currentTime = c.duration * d.dataset.t; } });
await p.screenshot({ path: process.argv[2] }); await b.close();
