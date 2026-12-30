// Nagrywa Baltazara głosem z ElevenLabs do public/glos-wlasny. Klucz: glos/klucz.txt (nie trafia do repo) albo ELEVENLABS_API_KEY.
// npm run glos -- ID_GLOSU [próba]     próba = tylko 5 kwestii
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { TEKSTY } from '../public/teksty.js'; import { doNagrania } from '../public/glos.js';
const [glos, ...opcje] = process.argv.slice(2), KAT = new URL('../public/glos-wlasny/', import.meta.url), API = process.env.ELEVENLABS_URL || 'https://api.elevenlabs.io';
const PLIK = new URL('klucz.txt', import.meta.url), WZOR = 'TUTAJ_WKLEJ_KLUCZ';
await mkdir(KAT, { recursive: true }); await writeFile(PLIK, WZOR + '\n', { flag: 'wx', mode: 0o600 }).catch((e) => { if (e.code !== 'EEXIST') throw e; }); // „wx” nigdy nie nadpisuje wpisanego klucza
const klucz = (process.env.ELEVENLABS_API_KEY || await readFile(PLIK, 'utf8')).replace(/^\uFEFF/, '').trim();
if (!klucz || klucz.includes(WZOR)) { console.log(`Otwórz ten plik, zamień ${WZOR} na swój klucz z ElevenLabs i zapisz:\n${fileURLToPath(PLIK)}`); process.exit(1); }
if (!glos) { console.log('Klucz jest. Teraz podaj ID głosu: npm run glos -- ID_GLOSU próba'); process.exit(1); } const jest = new Set((await readdir(KAT)).map((f) => f.split('.')[0]));
const goscie = JSON.parse(await readFile(new URL('../data/goscie.json', import.meta.url), 'utf8').catch((e) => { if (e.code !== 'ENOENT') throw e; return '{}'; }));
console.log(Object.keys(goscie).length ? `Goście: ${Object.keys(goscie).join(', ')}.` : 'Uwaga: brak pliku data/goscie.json, nagrywam tylko kwestie bez imion.');
const razem = doNagrania(TEKSTY, goscie);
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
