// Głos Baltazara: gotowe nagrania z katalogu public/glos. Nazwa pliku to skrót wypowiadanego tekstu (nagrywanie: glos/README.md).
// Imion gości nie da się nagrać z góry, więc na ekranie jest imię gracza, a Baltazar mówi imię zwierzaka.
const SLOWNIE = { 10: 'dziesięć', 30: 'trzydzieści' };
export function mowiony(pula, szablon, d = {}) {
  const dwoje = (szablon.match(/\{(ja|ktos|lider|ogon)\}/g) || []).length > 1; let glowny = szablon.match(/\{(ja|lider|ktos|ogon)\}/)?.[1]; if (dwoje && szablon.includes('{ja}')) glowny = 'ja'; else if (dwoje && szablon.includes('{lider}')) glowny = 'lider';
  const t = szablon.replace('{pkt} punktów', 'mnóstwo punktów').replace(/\{(\w+)\}/g, (_, k) => (k === 'pkt' ? 'sporo' : k === 'min' ? SLOWNIE[d.min] || d.min : pula.startsWith('dolacza_') ? 'Nasz gość' : k === glowny ? d[k] || 'nasz zwierzak' : k === 'ogon' ? 'reszta' : 'ktoś'));
  return t.replace(/(^|[.!?…] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
}
export function skrot(t) { let a = 0x811c9dc5, b = 0x1000193; for (const c of t) { a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0; b = Math.imul(b ^ c.codePointAt(0), 2246822519) >>> 0; } return a.toString(36) + b.toString(36); }
// Wszystkie teksty do nagrania, bez powtórek
export function doNagrania(TEKSTY, imiona) { // imiona: [undefined] = tylko wersje ogólne
  const l = new Map(); for (const [pula, teksty] of Object.entries(TEKSTY)) for (const s of teksty) for (const min of s.includes('{min}') ? [10, 30] : [0]) for (const i of imiona) { const t = mowiony(pula, s, { ja: i, ktos: i, lider: i, ogon: i, min }); l.set(skrot(t), t); } return l;
}

let c, wyj, analiza, dane, zrodlo = null, nr = 0, spis = null; const pamiec = new Map();
export const glos = {
  wlaczony: (() => { try { return localStorage.getItem('glos') !== 'nie'; } catch { return true; } })(),
  przelacz() { this.wlaczony = !this.wlaczony; try { localStorage.setItem('glos', this.wlaczony ? 'tak' : 'nie'); } catch { /* tryb prywatny */ } if (!this.wlaczony) this.stop(); },
  async start(ctx) {
    c = ctx; wyj = c.createGain(); wyj.gain.value = 1.5; analiza = c.createAnalyser(); analiza.fftSize = 512; dane = new Uint8Array(512); wyj.connect(analiza).connect(c.destination);
    spis = []; try { for (const [kat, pliki] of Object.entries(await (await fetch('/nagrania')).json())) spis.push(new Map(pliki.map((f) => [f.split('.')[0], `/${kat}/${f}`]))); } catch { /* bez głosu też się gra */ }
  },
  // Teksty od najlepszego: z imieniem zwierzaka, potem ogólny. Zwraca długość nagrania w ms albo 0, gdy go nie ma. „koniec” wywołuje się, gdy Baltazar skończy.
  async powiedz(teksty, koniec) {
    this.stop(); const moj = nr; let k; if (!this.wlaczony) return 0;
    for (const s of spis || []) { for (const t of teksty) if ((k = s.get(skrot(t)))) break; if (k) break; }
    if (!k) return 0;
    try {
      let b = pamiec.get(k); if (!b) { b = await c.decodeAudioData(await (await fetch(k)).arrayBuffer()); pamiec.set(k, b); if (pamiec.size > 40) pamiec.delete(pamiec.keys().next().value); }
      if (moj !== nr) return 0; zrodlo = c.createBufferSource(); zrodlo.buffer = b; const z = zrodlo; z.koniec = koniec; z.connect(wyj); z.onended = () => { if (zrodlo === z) { zrodlo = null; koniec?.(); } }; z.start(); return b.duration * 1000;
    } catch (e) { console.warn('Głos:', e.message); return 0; }
  },
  stop() { nr++; const z = zrodlo; zrodlo = null; if (z) { try { z.stop(); } catch { /* już skończył */ } z.koniec?.(); } },
  get mowi() { return !!zrodlo; },
  // głośność chwilowa 0–1: do ruchu pyszczka
  get poziom() { if (!zrodlo) return 0; analiza.getByteTimeDomainData(dane); let m = 0; for (const x of dane) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 70); },
};
