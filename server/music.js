import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { norm } from './titles.js';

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

export class Muzyka {
  constructor({ atrapa = false } = {}) {
    this.katalog = JSON.parse(readFileSync(new URL('../data/katalog.json', import.meta.url)));
    this.kategorie = this.katalog.map((k) => ({ id: k.id, nazwa: k.nazwa, ikona: k.ikona, ile: k.utwory.length }));
    this.uzyte = new Set(); this.audio = new Map(); this.atrapa = atrapa;
  }
  async losuj(idKategorii) {
    for (let i = 0; i < 6; i++) {
      const id = shuffle(idKategorii)[0]; const k = this.katalog.find((x) => x.id === id);
      let wolne = k.utwory.filter((u) => !this.uzyte.has(norm(u.w + u.t)));
      if (!wolne.length) { k.utwory.forEach((u) => this.uzyte.delete(norm(u.w + u.t))); wolne = k.utwory; }
      const utwor = shuffle(wolne)[0];
      this.uzyte.add(norm(utwor.w + utwor.t));
      try {
        const { mp3, okladka } = await this.pobierz(utwor);
        const token = randomUUID(); this.audio.set(token, mp3);
        while (this.audio.size > 4) this.audio.delete(this.audio.keys().next().value);
        return { kategoria: { id: k.id, nazwa: k.nazwa, ikona: k.ikona }, utwor, okladka, audio: '/audio/' + token, ...dobierzOpcje(utwor, k.utwory) };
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
    return { mp3: Buffer.from(await a.arrayBuffer()), okladka: j.album?.cover_medium || null };
  }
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
