import { randomUUID } from 'node:crypto';
import { ZWIERZAKI } from '../public/zwierzaki.js';
import { AKCESORIA } from '../public/akcesoria.js';
import { MINIGRY, UTRUDNIENIA } from './bonusy.js';
import { shuffle } from './music.js';

export const MAX_GRACZY = 10;
export const KARA = 20;
export const CZASY = { losowanie: 4500, utwor: 29000, odpowiedz: 10000, wynik: 7000, czekajNaTv: 15000, zapowiedz: 6000, wynikBonusu: 7000, glosowanie: 15000, bonusX: 1 };
// 100 punktów na starcie, potem coraz mniej, na końcu fragmentu 10.
export const punktyPo = (ms, calosc = CZASY.utwor) => {
  const x = Math.min(1, Math.max(0, (ms - 1000) / (calosc - 1000)));
  return Math.round((100 - 90 * x) / 5) * 5;
};

export class Gra {
  constructor({ muzyka, zmiana = () => {}, czasy = {}, wymus = null }) {
    this.muzyka = muzyka; this.zmiana = zmiana; this.czasy = { ...CZASY, ...czasy };
    this.gracze = []; this.faza = 'lobby'; this.runda = null; this.nrRundy = 0; this.nrGry = 0;
    this.ustawienia = { kategorie: muzyka.kategorie.map((k) => k.id), cel: 1000, bonusy: 1 };
    this.wymus = wymus; this.bonus = null; this.talie = {};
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
    const g = { id: randomUUID().slice(0, 8), token: randomUUID(), nick, zwierzak, punkty: 0, wygrane: 0, akcesoria: [], noszone: {}, oferta: null, online: true };
    this.gracze.push(g); this.zmiana(); return { gracz: g };
  }
  polaczenie(token, online) {
    const g = this.gracz(token); if (!g) return null;
    g.online = online; if (!online) this.sprawdzCzyWszyscyOdpadli();
    if (online && this.wstrzymana) this.dalej();
    else if (!online) this.sprawdzCzyWszyscyOddali();
    this.zmiana(); return g;
  }
  usun(id) {
    const g = this.gracze.find((x) => x.id === id); if (!g) return;
    if (this.faza === 'odpowiedz' && this.runda.odpowiada === id) this.odpowiedz(g.token, -1);
    this.gracze = this.gracze.filter((x) => x !== g);
    this.sprawdzCzyWszyscyOdpadli(); this.sprawdzCzyWszyscyOddali(); this.zmiana();
  }
  // ---- przebieg ----
  zegar(ms, fn) { clearTimeout(this.timer); this.koniecFazy = Date.now() + ms; this.timer = setTimeout(fn, ms); }
  stop() { clearTimeout(this.timer); this.koniecFazy = null; }
  ustaw({ kategorie, cel, bonusy }) {
    if (this.faza !== 'lobby') return;
    if (Array.isArray(kategorie)) {
      const ok = this.muzyka.kategorie.map((k) => k.id).filter((id) => kategorie.includes(id));
      if (ok.length) { this.ustawienia.kategorie = ok; this.nastepna = null; }
    }
    if ([500, 1000].includes(cel)) this.ustawienia.cel = cel;
    if ([0, 1, 2].includes(bonusy)) this.ustawienia.bonusy = bonusy;
    this.zmiana();
  }
  start() {
    if (this.faza !== 'lobby' || !this.polaczeni.length) return;
    this.gracze.forEach((g) => { g.punkty = 0; }); this.nrRundy = 0; this.nrGry++; this.zwyciezca = null; this.bonus = null; this.poBonusie = false;
    return this.nowaRunda();
  }
  przygotuj() {
    if (!this.nastepna) { this.nastepna = this.muzyka.losuj(this.ustawienia.kategorie); this.nastepna.catch(() => {}); }
    return this.nastepna;
  }
  async nowaRunda() {
    const sesja = ++this.sesja; this.stop();
    this.faza = 'losowanie'; this.blad = null; this.wstrzymana = false; this.runda = null; this.bonus = null; this.poBonusie = false; this.zmiana();
    try {
      const p = await this.przygotuj(); if (sesja !== this.sesja) return;
      this.nastepna = null; this.nrRundy++;
      this.runda = { ...p, nr: this.nrRundy, mod: this.utrudnienie(this.nrRundy), minelo: 0, odpadli: [], odpowiada: null, tvGotowe: false, bebenGotowy: false };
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
    const r = this.runda; r.minelo = this.minelo; r.stawka = Math.round(punktyPo(r.minelo, this.czasy.utwor) * r.mod.mnoznik / 5) * 5; r.odpowiada = g.id;
    this.faza = 'odpowiedz'; this.zegar(this.czasy.odpowiedz, () => this.odpowiedz(token, -1)); this.zmiana(); return true;
  }
  odpowiedz(token, nr) {
    const g = this.gracz(token); const r = this.runda;
    if (!g || this.faza !== 'odpowiedz' || r.odpowiada !== g.id) return;
    if (nr === r.poprawna) {
      g.punkty += r.stawka;
      const ofiara = r.mod.kradziez && this.gracze.filter((x) => x !== g && x.punkty > 0).sort((a, b) => b.punkty - a.punkty)[0];
      if (ofiara) { const n = Math.min(r.mod.kradziez, ofiara.punkty); ofiara.punkty -= n; g.punkty += n; r.lup = { nick: ofiara.nick, ile: n }; }
      return this.wynik(g);
    }
    g.punkty = Math.max(0, g.punkty - r.mod.kara); r.odpadli.push(g.id);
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
      this.stop(); this.faza = 'koniec'; naj.wygrane++; this.zwyciezca = naj.id;
      const wolne = AKCESORIA.filter((a) => !naj.akcesoria.includes(a.id)); naj.oferta = wolne.length ? shuffle(wolne).slice(0, 3).map((a) => a.id) : null;
      return this.zmiana();
    }
    if (!this.polaczeni.length) { this.stop(); this.wstrzymana = true; return this.zmiana(); }
    const m = !this.poBonusie && this.wybierzMinigre(); if (m) return this.startBonusu(m);
    return this.nowaRunda();
  }
  pomin() {
    if (this.faza === 'gra') this.wynik(null);
    if (this.faza === 'bonus') { this.poBonusie = true; this.dalej(); }
  }
  // ---- bonusy ----
  // Normalnie coś specjalnego dzieje się co trzecią piosenkę (na zmianę minigra i utrudnienie), w trybie „dużo” dwa razy częściej.
  los(klucz, lista) { const t = (this.talie[klucz] ||= []); if (!t.length) t.push(...shuffle(lista)); return t.pop(); }
  utrudnienie(nr) {
    const wym = UTRUDNIENIA.find((u) => u.id === this.wymus), b = this.ustawienia.bonusy;
    if (wym) return wym;
    if ((b === 1 && nr > 1 && nr % 6 === 1) || (b === 2 && nr % 3 === 2)) return this.los('utrudnienia', UTRUDNIENIA);
    return { mnoznik: 1, kara: KARA, efekt: null };
  }
  wybierzMinigre() {
    const wym = MINIGRY.find((m) => m.id === this.wymus), b = this.ustawienia.bonusy, nr = this.nrRundy;
    if (wym) return wym.moze(this) ? wym : null;
    if (!((b === 1 && nr % 6 === 3) || (b === 2 && nr % 3 === 0))) return null;
    const t = (this.talie.minigry ||= []); if (!t.some((m) => m.moze(this))) t.push(...shuffle(MINIGRY));
    // Karaoke można zrobić tylko tuż po trafieniu, więc gdy jest okazja, często z niej korzystamy.
    let i = t.findIndex((m) => m.id === 'karaoke' && m.moze(this) && Math.random() < 0.5); if (i < 0) i = t.findIndex((m) => m.moze(this));
    return i < 0 ? null : t.splice(i, 1)[0];
  }
  startBonusu(m) {
    this.faza = 'bonus'; this.wstrzymana = false; this.poBonusie = true;
    this.bonus = { m, odp: {}, etap: 'zapowiedz', bez: [], tylko: null, ...m.start(this) };
    this.zegar(this.czasy.zapowiedz, () => this.trwaj()); this.przygotuj(); this.zmiana();
  }
  trwaj() {
    const b = this.bonus, x = this.czasy.bonusX; b.etap = 'trwa'; b.od = Date.now();
    if (b.m.typ === 'refleks') this.zegar((2000 + Math.random() * 4500) * x, () => { b.swiatlo = true; b.od = Date.now(); this.zegar(b.m.czas * x, () => this.wynikBonusu()); this.zmiana(); });
    else this.zegar(b.m.czas * x, () => (b.m.typ === 'wystep' ? this.glosowanie() : this.wynikBonusu()));
    this.zmiana();
  }
  glosowanie() { this.bonus.etap = 'glosowanie'; this.bonus.od = Date.now(); this.zegar(this.czasy.glosowanie, () => this.wynikBonusu()); this.zmiana(); }
  uprawnieni() { const b = this.bonus; return this.polaczeni.filter((g) => !b.bez.includes(g.id) && (!b.tylko || b.tylko.includes(g.id))); }
  bonusOdpowiedz(token, v) {
    const g = this.gracz(token), b = this.bonus;
    if (!g || this.faza !== 'bonus' || !Number.isInteger(v) || !this.uprawnieni().includes(g)) return;
    const typ = b.m.typ, kiedy = Date.now();
    if (typ === 'stuk') {
      if (b.etap !== 'trwa' || v < 1) return;
      const o = (b.odp[g.id] ||= { v: 0, kiedy }); o.v = Math.min(o.v + Math.min(v, 20), 5 + Math.ceil((kiedy - b.od) / 1000 * 16)); // palec ma swoje granice
      return this.zmiana();
    }
    if (b.odp[g.id]) return;
    if (typ === 'refleks') { if (b.etap !== 'trwa') return; v = b.swiatlo ? kiedy - b.od : -1; }
    else if (typ === 'liczba') { if (b.etap !== 'trwa' || Math.abs(v) > 1e9) return; }
    else {
      if (b.etap !== (typ === 'wystep' ? 'glosowanie' : 'trwa') || !b.opcje[v]) return;
      if (b.nieSiebie && b.opcje[v].id === g.id) return;
    }
    b.odp[g.id] = { v, kiedy }; this.sprawdzCzyWszyscyOddali(); this.zmiana();
  }
  sprawdzCzyWszyscyOddali() {
    const b = this.bonus; if (this.faza !== 'bonus' || b.m.typ === 'stuk' || !(b.etap === 'glosowanie' || (b.etap === 'trwa' && b.m.typ !== 'wystep'))) return;
    const u = this.uprawnieni(); if (u.every((g) => b.odp[g.id])) this.wynikBonusu();
  }
  wynikBonusu() {
    const b = this.bonus; b.etap = 'wynik'; b.wynik = b.m.licz(this, b);
    for (const g of this.gracze) if (b.wynik.punkty[g.id]) g.punkty = Math.max(0, g.punkty + b.wynik.punkty[g.id]);
    this.zegar(this.czasy.wynikBonusu, () => this.dalej()); this.zmiana();
  }
  widokBonusu() {
    const b = this.bonus; if (!b || this.faza !== 'bonus') return null;
    const { id, nazwa, ikona, opis, typ, duze, duzeOpcje, muzyka } = b.m, zap = b.etap === 'zapowiedz', koniec = b.etap === 'wynik';
    return { id, nazwa, ikona, opis, typ, duze, duzeOpcje, muzyka, etap: b.etap, pytanie: zap ? null : b.pytanie, glosPytanie: b.glosPytanie, opcje: zap ? null : b.opcje, gwiazda: b.gwiazda, tylko: b.tylko, bez: b.bez, nieSiebie: b.nieSiebie, swiatlo: b.swiatlo,
      odpowiedzieli: Object.keys(b.odp), stuki: typ === 'stuk' ? Object.values(b.odp).reduce((x, o) => x + o.v, 0) : undefined, ...(koniec ? { wynik: b.wynik, poprawna: b.poprawna } : {}) };
  }
  // ---- nagrody ----
  nagroda(token, id) {
    const g = this.gracz(token); if (!g?.oferta?.includes(id)) return;
    g.oferta = null; g.akcesoria.push(id); g.noszone[AKCESORIA.find((a) => a.id === id).miejsce] = id; g.nowe = id; this.zmiana();
  }
  zaloz(token, id) {
    const g = this.gracz(token), a = AKCESORIA.find((x) => x.id === id); if (!g || !g.akcesoria.includes(id)) return;
    if (g.noszone[a.miejsce] === id) delete g.noszone[a.miejsce]; else g.noszone[a.miejsce] = id; this.zmiana();
  }
  doLobby() {
    // Kto nie wybrał nagrody na czas, dostaje pierwszą z brzegu.
    for (const g of this.gracze) { if (g.oferta) this.nagroda(g.token, g.oferta[0]); delete g.nowe; }
    this.bonus = null; this.sesja++; this.stop(); this.faza = 'lobby'; this.runda = null; this.gracze.forEach((g) => { g.punkty = 0; }); this.zmiana(); }
  // ---- widok: telefony nigdy nie dostają poprawnej odpowiedzi ani muzyki przed końcem rundy ----
  stan(dlaTv = false) {
    const r = this.runda; const jawne = ['wynik', 'koniec', 'bonus'].includes(this.faza);
    return {
      typ: 'stan', faza: this.faza, nrGry: this.nrGry, blad: this.blad, ustawienia: this.ustawienia, kategorie: this.muzyka.kategorie,
      lider: this.lider?.id || null, zwyciezca: this.zwyciezca, wstrzymana: !!this.wstrzymana, bonus: this.widokBonusu(),
      zostalo: this.koniecFazy ? Math.max(0, this.koniecFazy - Date.now()) : null, czasy: this.czasy, kara: KARA,
      gracze: this.gracze.map(({ token, ...g }) => g),
      runda: r && {
        nr: r.nr, kategoria: r.kategoria, minelo: this.minelo, odpadli: r.odpadli, odpowiada: r.odpowiada, stawka: r.stawka, pudlo: r.pudlo, mod: r.mod, lup: r.lup,
        opcje: this.faza === 'odpowiedz' || jawne ? r.opcje : null,
        ...(dlaTv ? { audio: r.audio } : {}),
        ...(jawne ? { poprawna: r.poprawna, trafil: r.trafil, wykonawca: r.utwor.w, tytul: r.utwor.t, okladka: r.okladka } : {}),
      },
    };
  }
}
