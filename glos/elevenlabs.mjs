// Nagrywa Baltazara głosem z ElevenLabs do public/glos-wlasny. Klucz: glos/klucz.txt (nie trafia do repo) albo ELEVENLABS_API_KEY.
// npm run glos -- ID_GLOSU [10%]     10% = nagraj tyle, żeby gotowe było 10% całości (potem 20%, 30%…); bez procentów: wszystko
// Kwestie idą w stałej, wymieszanej kolejności, więc już przy 10% jest po trochu o każdym i z każdej sytuacji.
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { TEKSTY } from '../public/teksty.js'; import { doNagrania } from '../public/glos.js'; import { TAJNIACY } from '../public/tajniacy/teksty.js';
const [glos, ...opcje] = process.argv.slice(2), KAT = new URL('../public/glos-wlasny/', import.meta.url), API = process.env.ELEVENLABS_URL || 'https://api.elevenlabs.io';
const PLIK = new URL('klucz.txt', import.meta.url), WZOR = 'TUTAJ_WKLEJ_KLUCZ';
await mkdir(KAT, { recursive: true }); await writeFile(PLIK, WZOR + '\n', { flag: 'wx', mode: 0o600 }).catch((e) => { if (e.code !== 'EEXIST') throw e; }); // „wx” nigdy nie nadpisuje wpisanego klucza
const klucz = (process.env.ELEVENLABS_API_KEY || await readFile(PLIK, 'utf8')).replace(/^\uFEFF/, '').trim();
if (!klucz || klucz.includes(WZOR)) { console.log(`Otwórz ten plik, zamień ${WZOR} na swój klucz z ElevenLabs i zapisz:\n${fileURLToPath(PLIK)}`); process.exit(1); }
if (!glos) { console.log('Klucz jest. Teraz podaj ID głosu: npm run glos -- ID_GLOSU 10%'); process.exit(1); } const jest = new Set((await readdir(KAT)).map((f) => f.split('.')[0]));
const goscie = JSON.parse(await readFile(new URL('../data/goscie.json', import.meta.url), 'utf8').catch((e) => { if (e.code !== 'ENOENT') throw e; return '{}'; }));
console.log(Object.keys(goscie).length ? `Goście: ${Object.keys(goscie).join(', ')}.` : 'Uwaga: brak pliku data/goscie.json, nagrywam tylko kwestie bez imion.');
const quiz = doNagrania(TEKSTY, goscie), razem = new Map([...quiz, ...doNagrania(TAJNIACY)]); console.log(`Kwestie: quiz ${quiz.size}, Tajniacy ${razem.size - quiz.size}.`);
const znaki = (l) => l.reduce((n, [, t]) => n + t.length, 0), liczba = (n) => n.toLocaleString('pl-PL'), wszystkie = [...razem].sort((a, b) => (a[0] < b[0] ? -1 : 1)), calosc = znaki(wszystkie);
const inne = opcje.find((o) => !/^\d{1,3}%?$/.test(o)); if (inne) { console.log(`Nie rozumiem „${inne}”. Przykład: npm run glos -- ID_GLOSU 10%`); process.exit(1); }
const procent = opcje.length ? parseInt(opcje[0], 10) : 100, cel = Math.min(100, procent) / 100 * calosc;
const gotowe = () => wszystkie.filter(([k]) => jest.has(k)), stan = () => `${Math.round(znaki(gotowe()) / calosc * 100)}% (${gotowe().length} z ${wszystkie.length} kwestii)`;
const brak = []; let suma = znaki(gotowe()); for (const w of wszystkie) if (!jest.has(w[0])) { if (suma + w[1].length > cel) break; suma += w[1].length; brak.push(w); }
console.log(`Gotowe: ${stan()}. Teraz nagrywam: ${brak.length} kwestii, ${liczba(znaki(brak))} znaków.`);
if (!brak.length) { console.log(jest.size && znaki(gotowe()) < calosc ? 'Tyle już jest. Podaj większy procent.' : 'Nie ma nic do nagrania.'); process.exit(0); }
let zrobione = 0, zuzyte = 0, stop = '';
async function nagraj([k, tekst]) {
  for (let proba = 1; !stop; proba++) {
    const r = await fetch(`${API}/v1/text-to-speech/${encodeURIComponent(glos)}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': klucz, 'content-type': 'application/json' }, body: JSON.stringify({ text: tekst, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true } }) }).catch((e) => ({ status: 0, blad: e.message }));
    if (r.ok) { const plik = new URL(`${k}.mp3`, KAT), tmp = new URL(`${k}.czesc`, KAT); await writeFile(tmp, Buffer.from(await r.arrayBuffer())); await rename(tmp, plik); jest.add(k); zuzyte += tekst.length; if (++zrobione % 20 === 0) console.log(`${zrobione} z ${brak.length}`); return; }
    if ((r.status === 429 || r.status >= 500 || !r.status) && proba < 6) { await new Promise((x) => setTimeout(x, 1500 * proba)); continue; }
    stop ||= `ElevenLabs odpowiada: ${r.status} ${r.blad || (await r.text()).slice(0, 300)}`;
  }
}
const kolejka = [...brak]; await Promise.all([1, 2].map(async () => { while (kolejka.length && !stop) await nagraj(kolejka.shift()); }));
console.log(stop ? `${stop}\nPo poprawce uruchom to samo jeszcze raz, gotowe pliki się nie powtórzą.` : 'Zrobione. Odśwież stronę na TV.');
console.log(`Wysłane teraz: ${liczba(zuzyte)} znaków. Gotowe: ${stan()}. Do końca zostało: ${liczba(calosc - znaki(gotowe()))} znaków.`); process.exitCode = stop ? 1 : 0;
