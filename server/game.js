import { randomUUID } from 'node:crypto';
import { ZWIERZAKI } from '../public/zwierzaki.js';

export const MAX_GRACZY = 10;
export const KARA = 20;
export const CZASY = { losowanie: 4500, utwor: 29000, odpowiedz: 10000, wynik: 7000, czekajNaTv: 15000 };
// 100 punktów na starcie, potem coraz mniej, na końcu fragmentu 10.
export const punktyPo = (ms, calosc = CZASY.utwor) => {
  const x = Math.min(1, Math.max(0, (ms - 1000) / (calosc - 1000)));
  return Math.round((100 - 90 * x) / 5) * 5;
};

export class Gra {
  constructor({ muzyka, zmiana = () => {}, czasy = {} }) {
    this.muzyka = muzyka; this.zmiana = zmiana; this.czasy = { ...CZASY, ...czasy };
    this.gracze = []; this.faza = 'lobby'; this.runda = null; this.nrRundy = 0; this.nrGry = 0;
    this.ustawienia = { kategorie: muzyka.kategorie.map((k) => k.id), cel: 1000 };
    this.blad = null; this.zwyciezca = null; this.nastepna = null; this.tv = 0; this.sesja = 0;
  }
  // ---- gracze ----
  gracz(token) { return this.gracze.find((g) => g.token === token); }
  get polaczeni() { return this.gracze.filter((g) => g.online); }
  get lider() { return this.polaczeni[0] || null; }
  dolacz(nick, zwierzak) {
    nick = String(nick || '').replace(/[\p{C}<>]/gu, '').trim().slice(0, 12);
    if (!nick) return { blad: 'Wpisz imię.' };
    if (!ZWIERZAKI.some((z) => z.id === zwierzak)) return { blad: 'Wybierz zwierzaka.' };
    if (this.gracze.length >= MAX_GRACZY) return { blad: 'Gra jest pełna (10 graczy).' };
    if (this.gracze.some((g) => g.zwierzak === zwierzak)) return { blad: 'Ktoś był szybszy! Wybierz innego zwierzaka.' };
    if (this.gracze.some((g) => g.nick.toLowerCase() === nick.toLowerCase())) return { blad: 'To imię jest już zajęte.' };
    const g = { id: randomUUID().slice(0, 8), token: randomUUID(), nick, zwierzak, punkty: 0, wygrane: 0, akcesoria: [], online: true };
    this.gracze.push(g); this.zmiana(); return { gracz: g };
  }
  polaczenie(token, online) {
    const g = this.gracz(token); if (!g) return null;
    g.online = online; if (!online) this.sprawdzCzyWszyscyOdpadli();
    if (online && this.faza === 'wynik' && this.wstrzymana) this.dalej();
    this.zmiana(); return g;
  }
  usun(id) {
    const g = this.gracze.find((x) => x.id === id); if (!g) return;
    if (this.faza === 'odpowiedz' && this.runda.odpowiada === id) this.odpowiedz(g.token, -1);
    this.gracze = this.gracze.filter((x) => x !== g);
    this.sprawdzCzyWszyscyOdpadli(); this.zmiana();
  }
  // ---- przebieg ----
  zegar(ms, fn) { clearTimeout(this.timer); this.koniecFazy = Date.now() + ms; this.timer = setTimeout(fn, ms); }
  stop() { clearTimeout(this.timer); this.koniecFazy = null; }
  ustaw({ kategorie, cel }) {
    if (this.faza !== 'lobby') return;
    if (Array.isArray(kategorie)) {
      const ok = this.muzyka.kategorie.map((k) => k.id).filter((id) => kategorie.includes(id));
      if (ok.length) { this.ustawienia.kategorie = ok; this.nastepna = null; }
    }
    if ([500, 1000].includes(cel)) this.ustawienia.cel = cel;
    this.zmiana();
  }
  start() {
    if (this.faza !== 'lobby' || !this.polaczeni.length) return;
    this.gracze.forEach((g) => { g.punkty = 0; }); this.nrRundy = 0; this.nrGry++; this.zwyciezca = null;
    return this.nowaRunda();
  }
  przygotuj() {
    if (!this.nastepna) { this.nastepna = this.muzyka.losuj(this.ustawienia.kategorie); this.nastepna.catch(() => {}); }
    return this.nastepna;
  }
  async nowaRunda() {
    const sesja = ++this.sesja; this.stop();
    this.faza = 'losowanie'; this.blad = null; this.wstrzymana = false; this.runda = null; this.zmiana();
    try {
      const p = await this.przygotuj(); if (sesja !== this.sesja) return;
      this.nastepna = null; this.nrRundy++;
      this.runda = { ...p, nr: this.nrRundy, minelo: 0, odpadli: [], odpowiada: null, tvGotowe: false, bebenGotowy: false };
      this.zegar(this.czasy.losowanie, () => { this.runda.bebenGotowy = true; this.zegar(this.czasy.czekajNaTv, () => this.graj(true)); this.graj(); });
      this.zmiana();
    } catch (e) {
      if (sesja !== this.sesja) return;
      this.nastepna = null; this.blad = e.message; this.faza = 'lobby'; this.zmiana();
    }
  }
  // Zegar punktów rusza dopiero, gdy TV ma wczytaną muzykę.
  tvGotowe(audio) { if (this.runda?.audio === audio && this.faza === 'losowanie') { this.runda.tvGotowe = true; this.graj(); } }
  graj(mimoTv = false) {
    const r = this.runda; if (this.faza === 'odpowiedz' || (r.bebenGotowy && (r.tvGotowe || mimoTv) && this.faza === 'losowanie')) {
      this.faza = 'gra'; r.odpowiada = null; r.start = Date.now();
      this.zegar(this.czasy.utwor - r.minelo, () => this.wynik(null)); this.przygotuj(); this.zmiana();
    }
  }
  get minelo() { const r = this.runda; return !r ? 0 : this.faza === 'gra' ? r.minelo + Date.now() - r.start : r.minelo; }
  zglos(token) {
    const g = this.gracz(token);
    if (!g || this.faza !== 'gra' || this.runda.odpadli.includes(g.id)) return false;
    const r = this.runda; r.minelo = this.minelo; r.stawka = punktyPo(r.minelo, this.czasy.utwor); r.odpowiada = g.id;
    this.faza = 'odpowiedz'; this.zegar(this.czasy.odpowiedz, () => this.odpowiedz(token, -1)); this.zmiana(); return true;
  }
  odpowiedz(token, nr) {
    const g = this.gracz(token); const r = this.runda;
    if (!g || this.faza !== 'odpowiedz' || r.odpowiada !== g.id) return;
    if (nr === r.poprawna) { g.punkty += r.stawka; return this.wynik(g); }
    g.punkty = Math.max(0, g.punkty - KARA); r.odpadli.push(g.id);
    r.pudlo = { id: g.id, nr, licznik: (r.pudlo?.licznik || 0) + 1 };
    if (this.ktosMozeGrac()) this.graj(); else this.wynik(null);
  }
  ktosMozeGrac() { return this.polaczeni.some((g) => !this.runda.odpadli.includes(g.id)); }
  // Gdy ktoś wyjdzie, a cała reszta już spudłowała, nie ma na co czekać.
  sprawdzCzyWszyscyOdpadli() { if (this.faza === 'gra' && this.polaczeni.length && !this.ktosMozeGrac()) this.wynik(null); }
  wynik(g) {
    this.runda.minelo = this.minelo; this.runda.trafil = g?.id || null; this.runda.odpowiada = null; this.faza = 'wynik';
    this.zegar(this.czasy.wynik, () => this.dalej()); this.zmiana();
  }
  dalej() {
    const naj = [...this.gracze].sort((a, b) => b.punkty - a.punkty)[0];
    if (naj && naj.punkty >= this.ustawienia.cel) {
      this.stop(); this.faza = 'koniec'; naj.wygrane++; this.zwyciezca = naj.id; return this.zmiana();
    }
    if (!this.polaczeni.length) { this.stop(); this.wstrzymana = true; return this.zmiana(); }
    return this.nowaRunda();
  }
  pomin() { if (this.faza === 'gra') this.wynik(null); }
  doLobby() { this.sesja++; this.stop(); this.faza = 'lobby'; this.runda = null; this.gracze.forEach((g) => { g.punkty = 0; }); this.zmiana(); }
  // ---- widok: telefony nigdy nie dostają poprawnej odpowiedzi ani muzyki przed końcem rundy ----
  stan(dlaTv = false) {
    const r = this.runda; const jawne = this.faza === 'wynik' || this.faza === 'koniec';
    return {
      typ: 'stan', faza: this.faza, nrGry: this.nrGry, blad: this.blad, ustawienia: this.ustawienia, kategorie: this.muzyka.kategorie,
      lider: this.lider?.id || null, zwyciezca: this.zwyciezca, wstrzymana: !!this.wstrzymana,
      zostalo: this.koniecFazy ? Math.max(0, this.koniecFazy - Date.now()) : null, czasy: this.czasy, kara: KARA,
      gracze: this.gracze.map(({ token, ...g }) => g),
      runda: r && {
        nr: r.nr, kategoria: r.kategoria, minelo: this.minelo, odpadli: r.odpadli, odpowiada: r.odpowiada, stawka: r.stawka, pudlo: r.pudlo,
        opcje: this.faza === 'odpowiedz' || jawne ? r.opcje : null,
        ...(dlaTv ? { audio: r.audio } : {}),
        ...(jawne ? { poprawna: r.poprawna, trafil: r.trafil, wykonawca: r.utwor.w, tytul: r.utwor.t, okladka: r.okladka } : {}),
      },
    };
  }
}
