// Dopisuje do data/katalog.json popularność piosenek z Deezera (p: 0–1000), po niej działa ustawienie „Piosenki: łatwe”.
// npm run popularnosc     (około 5 minut, bo Deezer pozwala na 50 zapytań na 5 s; -- --brak pyta tylko o utwory bez popularności)
import { readFile, writeFile } from 'node:fs/promises';
const PLIK = new URL('../data/katalog.json', import.meta.url), kat = JSON.parse(await readFile(PLIK)), brak = process.argv.includes('--brak'), spij = (ms) => new Promise((r) => setTimeout(r, ms));
const wg = new Map(); for (const k of kat) for (const u of k.utwory) if (!brak || u.p === undefined) wg.set(u.id, [...(wg.get(u.id) || []), u]);
let n = 0, bez = 0; const wszystkie = [...wg.keys()], w = new Set();
async function jeden(id) {
  for (let i = 0; i < 6; i++) {
    try { const j = await (await fetch('https://api.deezer.com/track/' + id, { signal: AbortSignal.timeout(12000) })).json(); if (!j.error) { for (const u of wg.get(id)) u.p = Math.round((j.rank || 0) / 1000); break; } if (j.error.code !== 4) { bez++; break; } } catch { /* spróbuje jeszcze raz */ }
    await spij(1500 * (i + 1));
  }
  if (++n % 250 === 0) console.log(`${n} z ${wszystkie.length}`);
}
for (const id of wszystkie) { const p = jeden(id).finally(() => w.delete(p)); w.add(p); await spij(112); } await Promise.all(w);
await writeFile(PLIK, JSON.stringify(kat, null, 0).replaceAll('{"id":', '\n{"id":')); console.log(`Gotowe: ${n}, bez danych: ${bez}.`);
