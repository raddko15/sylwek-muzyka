// Tajniacy: osobna gra na tym samym serwerze. Nie dotyka quizu: ma swoich graczy, swój stan i swoje gniazdo.
import { randomUUID } from 'node:crypto';
import { ZWIERZAKI } from '../public/zwierzaki.js';
import { SLOWA, OBRAZKI } from '../data/slowa.js';
import { shuffle } from './music.js';

export const DRUZYNY = { c: 'Czerwoni', n: 'Niebiescy' };
export const inna = (d) => (d === 'c' ? 'n' : 'c');
export const PAS = -1; // głos „kończymy turę”
const NAMYSL = 3000; // tyle trzeba wytrzymać przy jednej kartce, zanim się odkryje
export const MAX = 10, LIMITY = [0, 60, 120];
const prosto = (t) => t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '');

export class Tajniacy {
  constructor({ zmiana = () => {}, imiona = [], admini = [], namysl = NAMYSL, sekunda = 1000 } = {}) {
    Object.assign(this, { zmiana, imiona, admini, namysl, sekunda });
    this.gracze = []; this.faza = 'lobby'; this.szefowie = { c: null, n: null }; this.wygrane = { c: 0, n: 0 }; this.ustawienia = { karty: 'slowa', limit: 0 };
    this.uzyte = new Set(); this.zdarzenie = { nr: 0 }; this.widzieli = new Set(); this.nrGry = 0; this.czysc();
  }
  czysc() { clearTimeout(this.tCel); clearTimeout(this.tLimit); this.karty = []; this.tura = null; this.etap = null; this.haslo = null; this.glosy = {}; this.cel = null; this.koniecTury = null; this.historia = []; this.wygrana = null; this.widzieli = new Set(); }
  // ---- gracze ----
  gracz(token) { return token ? this.gracze.find((g) => g.token === token) : undefined; }
  get polaczeni() { return this.gracze.filter((g) => g.online); }
  get lider() { return this.polaczeni.find((g) => this.admini.includes(g.nick)) || this.polaczeni[0] || null; }
  sklad(d) { return this.gracze.filter((g) => g.druzyna === d); }
  szef(g) { return this.szefowie[g.druzyna] === g.id; }
  mniejsza() { const [c, n] = ['c', 'n'].map((d) => this.sklad(d).length); return c === n ? (Math.random() < 0.5 ? 'c' : 'n') : c < n ? 'c' : 'n'; }
  dolacz(nick, zwierzak) {
    nick = String(nick || '').replace(/[\p{C}<>]/gu, '').trim().slice(0, 12);
    if (!nick) return { blad: 'Podaj imię.' };
    if (this.imiona.length && !this.imiona.includes(nick)) return { blad: 'Tego imienia nie ma na liście gości.' };
    const stary = this.gracze.find((g) => g.nick.toLowerCase() === nick.toLowerCase());
    if (stary && stary.online) return { blad: 'To imię jest już zajęte.' };
    if (stary && this.imiona.length) { stary.token = randomUUID(); return { gracz: this.polaczenie(stary.token, true) }; }
    if (stary) return { blad: 'To imię jest już zajęte.' };
    if (this.gracze.length >= MAX) return { blad: 'Komplet: 10 graczy.' };
    if (!ZWIERZAKI.some((z) => z.id === zwierzak)) return { blad: 'Wybierz zwierzaka.' };
    if (this.gracze.some((g) => g.zwierzak === zwierzak)) return { blad: 'Ktoś był szybszy! Wybierz innego zwierzaka.' };
    const g = { id: randomUUID().slice(0, 8), token: randomUUID(), nick, zwierzak, druzyna: this.mniejsza(), online: true };
    this.gracze.push(g); this.zmiana(); return { gracz: g };
  }
  polaczenie(token, online) { const g = this.gracz(token); if (!g) return null; g.online = online; if (!online) delete this.glosy[g.id]; this.policz(); this.zmiana(); return g; }
  usun(id) {
    const g = this.gracze.find((x) => x.id === id); if (!g) return null;
    this.gracze = this.gracze.filter((x) => x !== g); delete this.glosy[id]; for (const d of ['c', 'n']) if (this.szefowie[d] === id) this.szefowie[d] = null;
    this.policz(); this.zmiana(); return g;
  }
  // ---- poczekalnia ----
  zmienDruzyne(token, d) { const g = this.gracz(token); if (!g || this.faza === 'gra' || !DRUZYNY[d] || g.druzyna === d) return; if (this.szef(g)) this.szefowie[g.druzyna] = null; g.druzyna = d; this.zmiana(); }
  chceSzefem(token) { const g = this.gracz(token); if (!g || this.faza === 'gra') return; this.szefowie[g.druzyna] = this.szef(g) ? null : g.id; this.zmiana(); }
  // Gdy szefowi padnie telefon, ktoś z drużyny może go zastąpić. Kto widział klucz, ten do końca partii nie zgaduje.
  przejmij(token) {
    const g = this.gracz(token); if (!g || this.faza !== 'gra' || this.szef(g)) return; const s = this.gracze.find((x) => x.id === this.szefowie[g.druzyna]); if (s?.online) return;
    this.szefowie[g.druzyna] = g.id; this.widzieli.add(g.id); delete this.glosy[g.id]; this.policz(); this.zmiana();
  }
  losujDruzyny() { if (this.faza === 'gra') return; this.szefowie = { c: null, n: null }; shuffle(this.gracze).forEach((g, i) => { g.druzyna = i % 2 ? 'c' : 'n'; }); this.zmiana(); }
  ustaw({ karty, limit }) { if (this.faza === 'gra') return; if (['slowa', 'obrazki', 'mieszane'].includes(karty)) this.ustawienia.karty = karty; if (LIMITY.includes(limit)) this.ustawienia.limit = limit; this.zmiana(); }
  // Dlaczego nie można jeszcze zacząć (albo null)
  brakuje() { for (const d of ['c', 'n']) { const ile = this.sklad(d).filter((g) => g.online).length; if (ile < 2) return `${DRUZYNY[d]}: potrzeba co najmniej 2 osób (jest ${ile}).`; } return null; }
  // ---- partia ----
  rozdaj() {
    const tryb = this.ustawienia.karty, wez = (lista, n) => { let wolne = lista.filter((x) => !this.uzyte.has(x)); if (wolne.length < n) { lista.forEach((x) => this.uzyte.delete(x)); wolne = lista; } return shuffle(wolne).slice(0, n).map((x) => { this.uzyte.add(x); return x; }); };
    const obr = tryb === 'slowa' ? 0 : tryb === 'obrazki' ? 25 : 12, e = wez(OBRAZKI, obr * 2);
    return shuffle([...wez([...new Set(SLOWA)], 25 - obr).map((t) => ({ t })), ...Array.from({ length: obr }, (_, i) => ({ e: [e[i * 2], e[i * 2 + 1]] }))]);
  }
  start() {
    if (this.faza === 'gra') return null; const b = this.brakuje(); if (b) return b;
    const rewanz = this.faza === 'koniec', poprz = { ...this.szefowie }; this.czysc();
    for (const d of ['c', 'n']) { // w rewanżu szefem jest następna osoba z drużyny
      const l = this.sklad(d).filter((g) => g.online), i = l.findIndex((g) => g.id === poprz[d]);
      this.szefowie[d] = (i < 0 ? shuffle(l)[0] : rewanz ? l[(i + 1) % l.length] : l[i]).id; this.widzieli.add(this.szefowie[d]);
    }
    this.tura = Math.random() < 0.5 ? 'c' : 'n'; this.nrGry++;
    const role = shuffle([...Array(9).fill(this.tura), ...Array(8).fill(inna(this.tura)), ...Array(7).fill('o'), 'z']);
    this.karty = this.rozdaj().map((k, i) => ({ ...k, rola: role[i], odkryta: false })); this.faza = 'gra'; this.etap = 'haslo'; this.zegar(); this.zdarz('start'); return null;
  }
  zdarz(typ, x = {}) { this.zdarzenie = { nr: this.zdarzenie.nr + 1, typ, druzyna: this.tura, ...x }; this.zmiana(); }
  zostalo(d) { return this.karty.filter((k) => k.rola === d && !k.odkryta).length; }
  zegar() {
    clearTimeout(this.tLimit); this.koniecTury = null; const l = this.ustawienia.limit; if (!l || this.faza !== 'gra') return;
    this.koniecTury = Date.now() + l * this.sekunda; this.tLimit = setTimeout(() => this.koniecRuchu('czas'), l * this.sekunda);
  }
  podajHaslo(token, slowo, ile) {
    const g = this.gracz(token); if (!g || this.faza !== 'gra' || this.etap !== 'haslo' || g.druzyna !== this.tura || !this.szef(g)) return 'Teraz nie Twoja kolej.';
    slowo = String(slowo || '').trim().slice(0, 24); if (!/^[\p{L}\p{N}-]+$/u.test(slowo)) return 'Hasło to jedno słowo, bez spacji.';
    if (!Number.isInteger(ile) || ile < 0 || ile > 10) return 'Wybierz liczbę.';
    const h = prosto(slowo), kolizja = this.karty.find((k) => k.t && !k.odkryta && (h.includes(prosto(k.t)) || (h.length > 2 && prosto(k.t).includes(h)))); if (kolizja) return `Za blisko słowa z planszy: ${kolizja.t}.`;
    // 0 i ∞ (10) dają dowolną liczbę strzałów, reszta: tyle ile w haśle i jeden dodatkowy
    this.haslo = { slowo, ile, strzaly: ile === 0 || ile === 10 ? null : ile + 1, trafione: 0 }; this.historia.push({ druzyna: this.tura, slowo, ile, wynik: [] }); this.etap = 'zgaduj'; this.glosy = {}; this.zegar(); this.zdarz('haslo'); return null;
  }
  zgadujacy() { return this.sklad(this.tura).filter((g) => g.online && !this.szef(g) && !this.widzieli.has(g.id)); }
  potrzeba() { return Math.floor(this.zgadujacy().length / 2) + 1; }
  glosuj(token, i) {
    const g = this.gracz(token); if (!g || this.faza !== 'gra' || this.etap !== 'zgaduj' || !this.zgadujacy().includes(g)) return;
    if (i === PAS ? !this.haslo.trafione : !this.karty[i] || this.karty[i].odkryta) return;
    if (this.glosy[g.id] === i) delete this.glosy[g.id]; else this.glosy[g.id] = i; this.policz(); this.zmiana();
  }
  // Kartka odkrywa się, gdy ponad połowa zgadujących wskazuje to samo przez 3 sekundy.
  policz() {
    if (this.faza !== 'gra' || this.etap !== 'zgaduj') { clearTimeout(this.tCel); this.cel = null; return; }
    const kto = this.zgadujacy().map((g) => g.id), u = new Map(); for (const id of kto) if (this.glosy[id] !== undefined) u.set(this.glosy[id], (u.get(this.glosy[id]) || 0) + 1);
    const i = [...u].find(([, n]) => n >= this.potrzeba())?.[0]; if (i === undefined) { clearTimeout(this.tCel); this.cel = null; return; } if (this.cel?.i === i) return;
    clearTimeout(this.tCel); this.cel = { i, od: Date.now() }; this.tCel = setTimeout(() => (i === PAS ? this.koniecRuchu('pas') : this.odkryj(i)), this.namysl);
  }
  odkryj(i) {
    const k = this.karty[i]; if (this.faza !== 'gra' || this.etap !== 'zgaduj' || !k || k.odkryta) return; k.odkryta = true; this.glosy = {}; this.policz(); const kto = this.tura; this.historia.at(-1).wynik.push(k.rola);
    if (k.rola === 'z') return this.zakoncz(inna(kto), 'zabojca', i);
    for (const d of [kto, inna(kto)]) if (!this.zostalo(d)) return this.zakoncz(d, d === kto ? 'komplet' : 'prezent', i);
    if (k.rola !== kto) { const typ = k.rola === 'o' ? 'neutral' : 'wrogi'; this.nastepnaTura(); return this.zdarz(typ, { i, druzyna: kto }); }
    this.haslo.trafione++; if (this.haslo.strzaly !== null && --this.haslo.strzaly <= 0) { this.nastepnaTura(); return this.zdarz('dobrzeKoniec', { i, druzyna: kto }); }
    this.zdarz('dobrze', { i });
  }
  nastepnaTura() { this.tura = inna(this.tura); this.etap = 'haslo'; this.haslo = null; this.glosy = {}; this.policz(); this.zegar(); }
  koniecRuchu(typ) { if (this.faza !== 'gra') return; const kto = this.tura; this.nastepnaTura(); this.zdarz(typ, { druzyna: kto }); }
  zakoncz(d, powod, i) { this.faza = 'koniec'; this.wygrana = { druzyna: d, powod }; this.wygrane[d]++; this.etap = null; this.policz(); this.zegar(); this.zdarz('koniec', { i, druzyna: d, powod }); }
  doLobby() { this.czysc(); this.faza = 'lobby'; this.szefowie = { c: null, n: null }; this.zmiana(); }
  // ---- widok: kolory zakrytych kartek dostaje tylko telefon szefa ----
  stan(g = null) {
    const klucz = this.faza === 'koniec' || (this.faza === 'gra' && g && this.szef(g));
    return { typ: 'stan', faza: this.faza, imiona: this.imiona, ustawienia: this.ustawienia, szefowie: this.szefowie, wygrane: this.wygrane, brakuje: this.faza === 'gra' ? null : this.brakuje(), lider: this.lider?.id || null, admin: this.admini[0] || null, adminJest: this.polaczeni.some((x) => this.admini.includes(x.nick)),
      gracze: this.gracze.map(({ token, ...x }) => ({ ...x, widzial: this.widzieli.has(x.id) })), nrGry: this.nrGry, tura: this.tura, etap: this.etap, haslo: this.haslo, historia: this.historia, wygrana: this.wygrana, zdarzenie: this.zdarzenie, glosy: this.glosy, potrzeba: this.tura ? this.potrzeba() : 0, namysl: this.namysl,
      cel: this.cel && { i: this.cel.i, minelo: Date.now() - this.cel.od }, czas: this.koniecTury && Math.max(0, this.koniecTury - Date.now()), zostalo: { c: this.zostalo('c'), n: this.zostalo('n') },
      karty: this.karty.map(({ rola, ...k }) => ({ ...k, rola: k.odkryta || klucz ? rola : null })) };
  }
}

// Podłączenie do gniazda WebSocket. Zwraca funkcję wołaną dla każdego nowego połączenia.
export function obsluga({ imiona, admini, doPolnocy }) {
  const klienci = new Set(), wyslij = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const widok = (ws) => ({ ...gra.stan(ws.tv ? null : gra.gracz(ws.token)), doPolnocy: ws.tv ? doPolnocy() : undefined });
  const gra = new Tajniacy({ imiona, admini, zmiana: () => { for (const c of klienci) wyslij(c, widok(c)); } });
  setInterval(() => { for (const c of klienci) { wyslij(c, { typ: 'puls' }); if (Date.now() - c.zyje > 16000) c.terminate(); else c.ping(); } }, 4000).unref();
  return Object.assign((ws) => {
    klienci.add(ws); ws.zyje = Date.now(); ws.on('pong', () => { ws.zyje = Date.now(); }); ws.on('error', () => {});
    ws.on('close', () => { klienci.delete(ws); if (ws.token && ![...klienci].some((c) => c.token === ws.token)) gra.polaczenie(ws.token, false); });
    ws.on('message', (d) => {
      let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return;
      const blad = (t) => t && wyslij(ws, { typ: 'blad', tekst: t });
      if (m.typ === 'tv') { ws.tv = true; return wyslij(ws, widok(ws)); }
      if (m.typ === 'wroc') { const g = gra.gracz(m.token); ws.token = g ? m.token : null; wyslij(ws, { typ: 'ja', gracz: g || null }); if (g) gra.polaczenie(m.token, true); return wyslij(ws, widok(ws)); }
      if (m.typ === 'dolacz' && !ws.tv && !gra.gracz(ws.token)) { const w = gra.dolacz(m.nick, m.zwierzak); if (w.blad) return blad(w.blad); ws.token = w.gracz.token; wyslij(ws, { typ: 'ja', gracz: w.gracz }); return wyslij(ws, widok(ws)); }
      const ja = gra.gracz(ws.token), t = ws.token;
      if (m.typ === 'druzyna') return gra.zmienDruzyne(t, m.d); if (m.typ === 'szef') return gra.chceSzefem(t); if (m.typ === 'przejmij') return gra.przejmij(t);
      if (m.typ === 'haslo') return blad(gra.podajHaslo(t, m.slowo, m.ile)); if (m.typ === 'glos') return Number.isInteger(m.i) && gra.glosuj(t, m.i);
      if (m.typ === 'wyjdz' && ja && gra.faza !== 'gra') { gra.usun(ja.id); ws.token = null; return wyslij(ws, { typ: 'ja', gracz: null }); }
      const prowadzi = ja && gra.lider === ja; if (!ws.tv && !prowadzi) return;
      if (m.typ === 'start') { if (ws.tv && gra.admini.length && gra.polaczeni.some((g) => gra.admini.includes(g.nick))) return; return blad(gra.start()); }
      if (m.typ === 'ustaw') gra.ustaw(m); if (m.typ === 'losuj') gra.losujDruzyny(); if (m.typ === 'lobby') gra.doLobby(); if (m.typ === 'pomin') gra.koniecRuchu('pas');
      if (m.typ === 'usun' && ws.tv) { const g = gra.usun(m.id); if (g) for (const c of klienci) if (c.token === g.token) { c.token = null; wyslij(c, { typ: 'ja', gracz: null }); } }
    });
  }, { gra });
}
