// Głos Baltazara: gotowe nagrania z katalogu public/glos-wlasny. Kwestia bez nagrania jest tylko na ekranie. Nazwa pliku to skrót wypowiadanego tekstu (nagrywanie: glos/README.md).
const SLOWNIE = { 10: 'dziesięć', 30: 'trzydzieści' };
export const mowiony = (szablon, { ja, min } = {}) => szablon.replaceAll('{ja}', ja).replaceAll('{min}', SLOWNIE[min] || min);
export function skrot(t) { let a = 0x811c9dc5, b = 0x1000193; for (const c of t) { a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0; b = Math.imul(b ^ c.codePointAt(0), 2246822519) >>> 0; } return a.toString(36) + b.toString(36); }
// Wszystkie teksty do nagrania. goscie = zawartość data/goscie.json; bez niej tylko kwestie bez imion.
export function doNagrania(TEKSTY, goscie = {}) {
  const l = new Map(), dodaj = (t) => l.set(skrot(t), t), imiona = Object.keys(goscie);
  for (const g of imiona) for (const x of Object.values(goscie[g])) if (Array.isArray(x)) x.forEach(dodaj);
  for (const [pula, teksty] of Object.entries(TEKSTY)) if (!pula.startsWith('nieme')) for (const s of teksty) { if (!s.includes('{ja}')) for (const min of s.includes('{min}') ? [10, 30] : [0]) dodaj(mowiony(s, { min })); else if (pula !== 'dolacza') for (const ja of imiona) dodaj(mowiony(s, { ja })); }
  return l;
}

let c, wyj, analiza, dane, zrodlo = null, nr = 0, spis = null; const pamiec = new Map();
export const glos = {
  wlaczony: (() => { try { return localStorage.getItem('glos') !== 'nie'; } catch { return true; } })(),
  przelacz() { this.wlaczony = !this.wlaczony; try { localStorage.setItem('glos', this.wlaczony ? 'tak' : 'nie'); } catch { /* tryb prywatny */ } if (!this.wlaczony) this.stop(); },
  moc: 1.25, glosnosc(n) { this.moc = [0.7, 1.25, 1.8][n] ?? 1.25; if (wyj) wyj.gain.value = this.moc; },
  async start(ctx) {
    c = ctx; wyj = c.createGain(); wyj.gain.value = this.moc; analiza = c.createAnalyser(); analiza.fftSize = 512; dane = new Uint8Array(512); wyj.connect(analiza).connect(c.destination);
    try { spis = new Set((await (await fetch('/nagrania')).json()).map((f) => f.split('.')[0])); } catch { /* bez głosu też się gra */ }
  },
  // Zwraca długość nagrania w ms albo 0, gdy go nie ma. „koniec” wywołuje się, gdy Baltazar skończy.
  async powiedz(tekst, koniec) {
    this.stop(); const moj = nr, k = skrot(tekst); if (!this.wlaczony || !spis?.has(k)) return 0;
    try {
      let b = pamiec.get(k); if (!b) { b = await c.decodeAudioData(await (await fetch(`/glos-wlasny/${k}.mp3`)).arrayBuffer()); pamiec.set(k, b); if (pamiec.size > 40) pamiec.delete(pamiec.keys().next().value); }
      if (moj !== nr) return 0; zrodlo = c.createBufferSource(); zrodlo.buffer = b; const z = zrodlo; z.koniec = koniec; z.connect(wyj); z.onended = () => { if (zrodlo === z) { zrodlo = null; koniec?.(); } }; z.start(); return b.duration * 1000;
    } catch (e) { console.warn('Głos:', e.message); return 0; }
  },
  // Odliczanie musi trafić w sekundę, więc te nagrania pobieramy wcześniej
  async wczytaj(teksty) { for (const t of teksty) { const k = skrot(t); if (spis?.has(k) && !pamiec.has(k)) try { pamiec.set(k, await c.decodeAudioData(await (await fetch(`/glos-wlasny/${k}.mp3`)).arrayBuffer())); } catch { /* spróbuje jeszcze raz przy odtwarzaniu */ } } },
  stop() { nr++; const z = zrodlo; zrodlo = null; if (z) { try { z.stop(); } catch { /* już skończył */ } z.koniec?.(); } },
  get mowi() { return !!zrodlo; },
  // głośność chwilowa 0–1: do ruchu pyszczka
  get poziom() { if (!zrodlo) return 0; analiza.getByteTimeDomainData(dane); let m = 0; for (const x of dane) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 70); },
};
