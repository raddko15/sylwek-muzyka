import { readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { norm, cleanTitle } from './titles.js';

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 7 błędnych odpowiedzi z tej samej kategorii: podobny głos, najwyżej 2 utwory jednego wykonawcy.
export function dobierzOpcje(utwor, pula, ile = 8) {
  const wybrane = [utwor]; const tytuly = new Set([norm(utwor.t)]);
  const licz = (w) => wybrane.filter((u) => norm(u.w) === norm(w)).length;
  const bierz = (lista, limit, max) => {
    for (const u of shuffle(lista)) {
      if (wybrane.length >= limit) return;
      if (tytuly.has(norm(u.t)) || licz(u.w) >= max) continue;
      tytuly.add(norm(u.t)); wybrane.push(u);
    }
  };
  // Czasem wrzucamy inny utwór tego samego wykonawcy, żeby sam wykonawca nie zdradzał odpowiedzi.
  if (Math.random() < 0.5) bierz(pula.filter((u) => norm(u.w) === norm(utwor.w)), 2, 2);
  bierz(pula.filter((u) => u.k === utwor.k), ile, wybrane.length > 1 ? 2 : 1);
  bierz(pula, ile, 2); bierz(pula, ile, 99);
  const opcje = shuffle(wybrane);
  return { opcje: opcje.map((u) => `${u.w} – ${u.t}`), poprawna: opcje.indexOf(utwor) };
}

// Piosenki od najpopularniejszych (p z Deezera). Poziom 0: same znane, 1: większość, 2: wszystkie. Zawsze zostaje co najmniej 25 do wyboru.
export function wgPoziomu(utwory, poziom = 2) {
  const u = poziom > 1 ? utwory : [...utwory].sort((a, b) => (b.p ?? 1000) - (a.p ?? 1000)).slice(0, Math.max(25, Math.ceil(utwory.length * [0.35, 0.65][poziom])));
  return u;
}

export class Muzyka {
  constructor({ atrapa = false, plik = null } = {}) {
    this.katalog = JSON.parse(readFileSync(new URL('../data/katalog.json', import.meta.url)));
    this.plik = plik; this.wbudowane = this.katalog.length;
    if (plik) try { this.katalog.push(...JSON.parse(readFileSync(plik))); } catch { /* jeszcze nie ma własnych playlist */ }
    this.uzyte = new Set(); this.audio = new Map(); this.atrapa = atrapa;
  }
  get kategorie() { return this.katalog.map((k) => ({ id: k.id, nazwa: k.nazwa, ikona: k.ikona, ile: k.utwory.length, wlasna: !!k.wlasna })); }
  // ---- własne playlisty z Deezera: link, krótki link z telefonu albo nazwa do wyszukania ----
  async json(sciezka) {
    if (this.atrapa) return atrapaDeezera(sciezka);
    const r = await fetch('https://api.deezer.com' + sciezka, { signal: AbortSignal.timeout(10000) }), j = await r.json(); if (j.error) throw new Error(j.error.message || 'błąd Deezera'); return j;
  }
  async szukajPlaylist(tekst) {
    tekst = String(tekst || '').trim().slice(0, 300); if (!tekst) return [];
    const nr = (x) => x.match(/playlist\/(\d+)/)?.[1] || x.match(/^\d{5,}$/)?.[0]; let id = nr(tekst);
    const krotki = tekst.match(/https:\/\/(?:link\.deezer\.com|deezer\.page\.link)\/[\w/-]+/)?.[0];
    if (!id && krotki) { const r = await fetch(krotki, { signal: AbortSignal.timeout(10000) }); id = nr(r.url) || nr(decodeURIComponent((await r.text()).replace(/%(?![0-9a-f]{2})/gi, '')).slice(0, 500000)); }
    if (id) { const p = await this.json('/playlist/' + id + '?limit=1'); return [{ id: String(p.id), nazwa: p.title, ile: p.nb_tracks }]; }
    if (/^https?:/i.test(tekst)) throw new Error('To nie jest link do playlisty z Deezera.');
    return (await this.json('/search/playlist?limit=8&q=' + encodeURIComponent(tekst))).data.filter((p) => p.nb_tracks >= 8).slice(0, 6).map((p) => ({ id: String(p.id), nazwa: p.title, ile: p.nb_tracks }));
  }
  async dodajPlayliste(id) {
    if (!/^\d{1,15}$/.test(id)) throw new Error('Nie rozpoznaję tej playlisty.'); const kid = 'pl' + id, stara = this.katalog.find((k) => k.id === kid); if (stara) return { id: kid, nazwa: stara.nazwa, ile: stara.utwory.length };
    if (this.katalog.length - this.wbudowane >= 6) throw new Error('Zmieści się 6 playlist. Usuń którąś krzyżykiem.');
    const { title } = await this.json(`/playlist/${id}?limit=1`), utwory = new Map();
    for (let i = 0; i < 400; i += 100) { const { data = [], next } = await this.json(`/playlist/${id}/tracks?limit=100&index=${i}`); for (const u of data) if (u.preview && u.artist?.name) { const t = cleanTitle(u.title_short || u.title), n = norm(u.artist.name + t); if (t && !utwory.has(n)) utwory.set(n, { id: u.id, w: u.artist.name, t, k: 'x', p: Math.round((u.rank || 0) / 1000) }); } if (!next) break; }
    if (utwory.size < 8) throw new Error(`Za mało piosenek z fragmentem do odsłuchu (${utwory.size}). Potrzeba co najmniej 8.`);
    const k = { id: kid, nazwa: String(title).replace(/[<>]/g, '').slice(0, 26), ikona: '🎧', wlasna: true, utwory: [...utwory.values()] }; this.katalog.push(k); this.zapisz(); return { id: kid, nazwa: k.nazwa, ile: k.utwory.length };
  }
  usunPlayliste(id) { const i = this.katalog.findIndex((k) => k.wlasna && k.id === id); if (i < 0) return false; this.katalog.splice(i, 1); this.zapisz(); return true; }
  zapisz() { if (this.plik) try { writeFileSync(this.plik, JSON.stringify(this.katalog.filter((k) => k.wlasna))); } catch (e) { console.warn('Nie zapisałem playlist:', e.message); } }
  async losuj(idKategorii, poziom = 2) {
    for (let i = 0; i < 6; i++) {
      const id = shuffle(idKategorii)[0]; const k = this.katalog.find((x) => x.id === id), znane = wgPoziomu(k.utwory, poziom);
      let wolne = znane.filter((u) => !this.uzyte.has(norm(u.w + u.t)));
      if (!wolne.length) { znane.forEach((u) => this.uzyte.delete(norm(u.w + u.t))); wolne = znane; }
      const utwor = shuffle(wolne)[0];
      this.uzyte.add(norm(utwor.w + utwor.t));
      try {
        const { mp3, okladka } = await this.pobierz(utwor);
        const token = randomUUID(); this.audio.set(token, mp3);
        while (this.audio.size > 4) this.audio.delete(this.audio.keys().next().value);
        return { kategoria: { id: k.id, nazwa: k.nazwa, ikona: k.ikona }, utwor, okladka, audio: '/audio/' + token, ...dobierzOpcje(utwor, znane) };
      } catch (e) { console.warn(`Pomijam ${utwor.w} – ${utwor.t}: ${e.message}`); }
    }
    throw new Error('Nie udało się pobrać muzyki. Sprawdź internet na komputerze z grą.');
  }
  async pobierz(u) {
    if (this.atrapa) return { mp3: sygnalTestowy(u.id), okladka: null };
    // Link do fragmentu wygasa, dlatego pytamy o świeży tuż przed rundą.
    const r = await fetch(`https://api.deezer.com/track/${u.id}`, { signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    if (!j.preview) throw new Error('brak fragmentu');
    const a = await fetch(j.preview, { signal: AbortSignal.timeout(10000) });
    if (!a.ok) throw new Error('audio HTTP ' + a.status);
    const mp3 = Buffer.from(await a.arrayBuffer()); if (mp3.length < 20000) throw new Error('pusty fragment');
    return { mp3, okladka: j.album?.cover_medium || null };
  }
}

function atrapaDeezera(s) {
  if (s.startsWith('/search')) return { data: [{ id: 11111, title: 'Hity cioci', nb_tracks: 40 }, { id: 22222, title: 'Za krótka', nb_tracks: 9 }] };
  const id = Number(s.match(/playlist\/(\d+)/)[1]), ile = id === 22222 ? 3 : 40; if (!s.includes('/tracks')) return { id, title: id === 22222 ? 'Za krótka' : 'Hity cioci', nb_tracks: ile };
  return { data: Array.from({ length: ile }, (_, i) => ({ id: 900 + i, title_short: 'Piosenka ' + i, artist: { name: 'Zespół ' + (i % 15) }, preview: i % 10 ? 'x' : '' })) };
}
// Prosta melodia WAV do testów bez internetu (ATRAPA=1).
function sygnalTestowy(seed) {
  const sr = 8000, n = sr * 30, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  const skala = [0, 3, 5, 7, 10, 12];
  for (let i = 0; i < n; i++) {
    const krok = Math.floor(i / (sr / 4)), f = 220 * 2 ** (skala[(krok * 7 + seed) % 6] / 12), t = (i % (sr / 4)) / sr;
    b.writeInt16LE(Math.sin(2 * Math.PI * f * i / sr) * Math.exp(-t * 8) * 12000, 44 + i * 2);
  }
  return b;
}
