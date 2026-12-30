// Nagrywa Baltazara głosem z ElevenLabs do public/glos-wlasny. Klucz: glos/klucz.txt (nie trafia do repo) albo ELEVENLABS_API_KEY.
// npm run glos -- ID_GLOSU [próba] [imiona]     próba = tylko 5 kwestii, imiona = osobne wersje z imieniem każdego zwierzaka
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { TEKSTY } from '../public/teksty.js'; import { ZWIERZAKI } from '../public/zwierzaki.js'; import { doNagrania } from '../public/glos.js';
const [glos, ...opcje] = process.argv.slice(2), KAT = new URL('../public/glos-wlasny/', import.meta.url), API = process.env.ELEVENLABS_URL || 'https://api.elevenlabs.io';
const klucz = (process.env.ELEVENLABS_API_KEY || await readFile(new URL('klucz.txt', import.meta.url), 'utf8').catch(() => '')).trim();
if (!glos || !klucz) { console.log(!klucz ? 'Brakuje klucza. Zapisz go w pliku glos/klucz.txt' : 'Podaj ID głosu: npm run glos -- ID_GLOSU próba'); process.exit(1); }
await mkdir(KAT, { recursive: true }); const jest = new Set((await readdir(KAT)).map((f) => f.split('.')[0]));
const razem = new Map([...doNagrania(TEKSTY, [undefined]), ...(opcje.includes('imiona') ? doNagrania(TEKSTY, ZWIERZAKI.map((z) => z.imie)) : [])]);
let brak = [...razem].filter(([k]) => !jest.has(k)); if (opcje.some((o) => /^pr[oó]ba$/.test(o.normalize('NFC')))) brak = brak.filter((_, i) => i % Math.ceil(brak.length / 5) === 0);
console.log(`Do nagrania: ${brak.length} kwestii, ${brak.reduce((n, [, t]) => n + t.length, 0)} znaków. Już gotowe: ${jest.size}.`);
let zrobione = 0, stop = '';
async function nagraj([k, tekst]) {
  for (let proba = 1; !stop; proba++) {
    const r = await fetch(`${API}/v1/text-to-speech/${encodeURIComponent(glos)}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': klucz, 'content-type': 'application/json' }, body: JSON.stringify({ text: tekst, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true } }) }).catch((e) => ({ status: 0, blad: e.message }));
    if (r.ok) { const plik = new URL(`${k}.mp3`, KAT), tmp = new URL(`${k}.czesc`, KAT); await writeFile(tmp, Buffer.from(await r.arrayBuffer())); await rename(tmp, plik); if (++zrobione % 20 === 0) console.log(`${zrobione} z ${brak.length}`); return; }
    if ((r.status === 429 || r.status >= 500 || !r.status) && proba < 6) { await new Promise((x) => setTimeout(x, 1500 * proba)); continue; }
    stop ||= `ElevenLabs odpowiada: ${r.status} ${r.blad || (await r.text()).slice(0, 300)}`;
  }
}
const kolejka = [...brak]; await Promise.all([1, 2].map(async () => { while (kolejka.length && !stop) await nagraj(kolejka.shift()); }));
console.log(stop ? `${stop}\nNagrane: ${zrobione}. Po poprawce uruchom to samo jeszcze raz, gotowe pliki się nie powtórzą.` : `Gotowe, nagrane: ${zrobione}. Odśwież stronę na TV.`); process.exitCode = stop ? 1 : 0;
