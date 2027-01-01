// Buduje data/katalog.json z Deezera. Uruchom ponownie po zmianie data/kategorie.js: npm run katalog
// Szybko, bez ponownego szukania znanych utworów: npm run katalog -- --nowe
// Tylko wybrane kategorie, reszta bez zmian: npm run katalog -- latino swiat-rap
import { readFile, writeFile } from 'node:fs/promises';
import { KATEGORIE } from '../data/kategorie.js';
import { cleanTitle, isBadVersion, norm } from '../server/titles.js';

const NA_WYKONAWCE = 6; // tylko najpopularniejsze, żeby było co zgadywać
const SWIETA = /christmas|xmas|silent night|holy night|sleigh|snowman/i;
let chain = Promise.resolve();
async function get(path) { // limit Deezera to 50 zapytań na 5 s
  const slot = chain; chain = chain.then(() => new Promise((r) => setTimeout(r, 115))); await slot;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch('https://api.deezer.com' + path, { signal: AbortSignal.timeout(12000) });
      const j = await r.json();
      if (!j.error) return j;
      if (j.error.code !== 4) throw new Error(j.error.message);
    } catch (e) { if (i === 3) throw e; }
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error('limit Deezera: ' + path);
}
const uwagi = [];
const memo = new Map();
const wpis = (t, k) => ({ id: t.id, w: t.artist.name, t: cleanTitle(t.title), k, p: Math.round((t.rank || 0) / 1000) });

async function artysta(raw) {
  const [name, id] = raw.split('#');
  if (memo.has(name)) return memo.get(name);
  const p = (async () => {
    let art = id && { id, name };
    if (!art) {
      const c = (await get('/search/artist?limit=25&q=' + encodeURIComponent(name))).data.filter((x) => norm(x.name) === norm(name));
      c.sort((x, y) => y.nb_fan - x.nb_fan);
      if (!c.length) { uwagi.push('brak wykonawcy: ' + name); return []; }
      art = c[0];
    }
    const top = (await get(`/artist/${art.id}/top?limit=50`)).data;
    const seen = new Set(); const out = [];
    for (const t of top) {
      const c = cleanTitle(t.title); const n = norm(c);
      if (!t.preview || isBadVersion(t.title) || SWIETA.test(t.title) || String(t.artist.id) !== String(art.id) || !n || seen.has(n)) continue;
      seen.add(n); out.push(t);
      if (out.length >= NA_WYKONAWCE) break;
    }
    if (out.length < 3) uwagi.push(`mało utworów (${out.length}): ${name}`);
    return out;
  })();
  memo.set(name, p); return p;
}
// Dokładne dopasowanie: ten sam wykonawca i tytuł zaczynający się tak samo.
async function hit({ w: wpisany, t, k }) {
  const [w, alias = w] = wpisany.split('@');
  const jest = nowe && znane.get(norm(w) + '|' + norm(t)); if (jest) return [{ ...jest, k }];
  const r = (await get('/search?limit=25&q=' + encodeURIComponent(`${alias} ${t}`))).data;
  const nt = norm(t);
  const x = r.find((d) => d.preview && !isBadVersion(d.title) && norm(d.artist.name) === norm(alias) && (nt.length > 3 ? norm(d.title).startsWith(nt) : norm(cleanTitle(d.title)) === nt));
  if (!x) { uwagi.push(`${wpisany}: ${t}`); return []; }
  return [{ id: x.id, w, t: /[a-z]/.test(t[0]) ? t : t[0].toUpperCase() + t.slice(1), k, p: Math.round((x.rank || 0) / 1000) }];
}
async function utwor(q) {
  const r = (await get('/search?limit=15&q=' + encodeURIComponent(q))).data;
  const nq = norm(q);
  const hit = r.find((t) => t.preview && !isBadVersion(t.title) && nq.includes(norm(t.artist.name)))
  if (!hit) { uwagi.push(`brak utworu: ${q} (było: ${r[0] ? r[0].artist.name + ' – ' + r[0].title : 'nic'})`); return []; }
  return [hit];
}
const PLIK = new URL('../data/katalog.json', import.meta.url), nowe = process.argv.includes('--nowe'), tylko = process.argv.slice(2).filter((x) => x !== '--nowe');
const stare = tylko.length || nowe ? JSON.parse(await readFile(PLIK)) : [];
const znane = new Map(stare.flatMap((k) => k.utwory.map((u) => [norm(u.w) + '|' + norm(u.t), u])));
const kat = await Promise.all(KATEGORIE.map(async (k) => {
  if (tylko.length && !tylko.includes(k.id)) return stare.find((x) => x.id === k.id);
  // Najpierw wskazane hity, potem najpopularniejsze utwory wykonawców.
  const lista = [
    ...(await Promise.all((k.utwory || []).map(async (q) => q.w ? hit(q) : (await utwor(q)).map((t) => wpis(t, false))))).flat(),
    ...(await Promise.all((k.wykonawcy || []).map(async (r) => { const f = r.startsWith('*'); return (await artysta(r.replace('*', ''))).map((t) => wpis(t, f)); }))).flat(),
  ];
  const ids = new Set(); const ok = lista.filter((u) => { const n = norm(u.w + u.t); return !ids.has(n) && ids.add(n); });
  return { id: k.id, nazwa: k.nazwa, ikona: k.ikona, utwory: ok };
}));
await writeFile(PLIK, JSON.stringify(kat, null, 0).replaceAll('{"id":', '\n{"id":'));
for (const k of kat) console.log(k.nazwa, k.utwory.length);
console.log('Pominięte:', uwagi.join(' | '));
