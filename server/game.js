import { randomUUID } from 'node:crypto';
import { ZWIERZAKI } from '../public/zwierzaki.js';
import { AKCESORIA } from '../public/akcesoria.js';
import { MINIGRY, UTRUDNIENIA, FINAL, ZEMSTA } from './bonusy.js';
import { shuffle } from './music.js';
import { gala, nowyStat } from './gala.js';
import { ZYCZENIA } from '../public/teksty.js';

export const MAX_GRACZY = 10;
export const CZASY = { losowanie: 7000, utwor: 29000, odpowiedz: 12000, wynik: 12000, sluchanie: 30000, czekajNaTv: 15000, tytul: 3000, utrudnienie: 4000, zapowiedz: 8000, odliczanie: 4000, wynikBonusu: 8000, glosowanie: 15000, bonusX: 1, gala: 7500, przedPolnoca: 300000, rzut: 1800, plama: 2500, dogory: 4500, zemsta: 6000, poPudle: 6000, ponow: 5000 };
export const DO_WYLACZENIA = [...[...MINIGRY, ZEMSTA].map((m) => ({ ...m, rodzaj: 'minigra' })), ...UTRUDNIENIA.map((u) => ({ ...u, rodzaj: 'bonus' })), { id: 'swinia', nazwa: 'Podkładanie świni', ikona: '🐷', rodzaj: 'bonus' }, { id: 'rzuty', nazwa: 'Moce na zgadującego', ikona: '🍅', rodzaj: 'bonus' }].map(({ id, nazwa, ikona, rodzaj }) => ({ id, nazwa, ikona, rodzaj }));
export const RZUTY = ['pomidor', 'kapec', 'serce', 'konfetti'];
// Co 3 rundy każdy dostaje losową moc. Niewykorzystane się zbierają. W jednego zgadującego trafią najwyżej dwie, każda inna.
// Pomidor zasłania odpowiedzi, kapeć je miesza, konfetti stawia do góry nogami, a serce usuwa dwie złe (za trafienie nadawca dostaje punkty).
export const MOCE = { coIle: 3, naOdpowiedz: 2, serce: 20 };
export const SWINIA = { punkty: 30, zyje: 3 }; // stawka i ile piosenek czeka na odpowiedź ofiary
export const najblizszyNowyRok = (t = Date.now()) => new Date(new Date(t).getFullYear() + 1, 0, 1).getTime();
// 100 punktów na starcie, potem coraz mniej, na końcu fragmentu 10.
export const punktyPo = (ms, calosc = CZASY.utwor) => {
  const x = Math.min(1, Math.max(0, (ms - 1000) / (calosc - 1000)));
  return Math.round((100 - 90 * x) / 5) * 5;
};

export class Gra {
  constructor({ muzyka, zmiana = () => {}, czasy = {}, wymus = null, komplet = false, imiona = [], zyczenia = {}, admini = [] }) {
    this.admini = admini; // te osoby prowadzą stolik, gdy są w grze; bez nich prowadzi pierwszy gracz
    this.ster = { gadanie: 1, glosnosc: 1, tempo: 1, wylaczone: [] }; // do zmiany w każdej chwili z telefonu osoby prowadzącej
    this.zyczenia = zyczenia; // osobiste życzenia na północ: imię → tekst
    this.imiona = imiona; // pusta lista = każdy wpisuje imię sam
    this.muzyka = muzyka; this.zmiana = zmiana; this.czasy = { ...CZASY, ...czasy };
    this.gracze = []; this.faza = 'lobby'; this.runda = null; this.nrRundy = 0; this.nrGry = 0;
    this.ustawienia = { kategorie: muzyka.kategorie.map((k) => k.id), cel: 1000, bonusy: 1 };
    this.komplet = komplet; this.wymus = wymus; this.bonus = null; this.talie = {};
    this.blad = null; this.zwyciezca = null; this.nastepna = null; this.tv = 0; this.sesja = 0;
    this.czysc(); this.gala = null; this.polnoc = null; this.oPolnocy = null; this.proba = false;
  }
  czysc() { this.swinia = null; this.swinskie = null; this.uciszony = null; this.podwojnie = null; this.pauzuja = []; this.final = false; }
  // ---- gracze ----
  gracz(token) { return this.gracze.find((g) => g.token === token); }
  get polaczeni() { return this.gracze.filter((g) => g.online); }
  // Gdy jest admin, tylko on zaczyna grę. Gdyby go nie było (padł telefon), awaryjnie zaczyna ekran TV.
  get startuje() { return this.admini.length ? { kto: this.admini[0], jest: this.polaczeni.some((g) => this.admini.includes(g.nick)) } : null; }
  mozeStart(g, tv) { const a = this.startuje; return !a || (g ? this.admini.includes(g.nick) : !!tv && !a.jest); }
  get lider() { return this.polaczeni.find((g) => this.admini.includes(g.nick)) || this.polaczeni[0] || null; }
  get tempo() { return [0.65, 1, 1.5][this.ster.tempo]; }
  wolno(id) { return !this.ster.wylaczone.includes(id); }
  dolacz(nick, zwierzak) {
    nick = String(nick || '').replace(/[\p{C}<>]/gu, '').trim().slice(0, 12);
    if (!nick) return { blad: this.imiona.length ? 'Wybierz imię.' : 'Wpisz imię.' };
    if (this.imiona.length) {
      if (!this.imiona.includes(nick)) return { blad: 'Tego imienia nie ma na liście gości.' };
      const stary = this.gracze.find((g) => g.nick === nick && !g.online); // ta sama osoba z nowego telefonu: wraca z punktami
      if (stary) { stary.token = randomUUID(); return { gracz: this.polaczenie(stary.token, true) }; }
    }
    if (!ZWIERZAKI.some((z) => z.id === zwierzak)) return { blad: 'Wybierz zwierzaka.' };
    if (this.gracze.length >= MAX_GRACZY) return { blad: 'Gra jest pełna (10 graczy).' };
    if (this.gracze.some((g) => g.zwierzak === zwierzak)) return { blad: 'Ktoś był szybszy! Wybierz innego zwierzaka.' };
    if (this.gracze.some((g) => g.nick.toLowerCase() === nick.toLowerCase())) return { blad: 'To imię jest już zajęte.' };
    const g = { id: randomUUID().slice(0, 8), token: randomUUID(), nick, zwierzak, punkty: 0, wygrane: 0, akcesoria: [], noszone: {}, oferta: null, online: true, moce: {}, nowaMoc: null, stat: nowyStat() };
    this.gracze.push(g); if (this.runda) this.dajMoc(g); this.zmiana(); return { gracz: g };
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
    if (!this.pauza && this.faza === 'odpowiedz' && this.runda.odpowiada === id) this.odpowiedz(g.token, -1);
    this.gracze = this.gracze.filter((x) => x !== g); if (this.swinia && [this.swinia.u, this.swinia.od].includes(id)) this.swinia = null;
    this.sprawdzCzyWszyscyOdpadli(); this.sprawdzCzyWszyscyOddali(); this.zmiana();
  }
  // ---- przebieg ----
  // Nieprzewidziany błąd w środku gry nie może jej zatrzymać: zapisujemy go i gramy następną piosenkę.
  zegar(ms, krok) {
    const fn = () => { try { krok(); } catch (e) { console.error('Błąd w grze, lecę dalej:', e); if (!['lobby', 'koniec'].includes(this.faza)) this.nowaRunda(); } };
    clearTimeout(this.timer); this.pauza = null; this.poCzasie = fn; this.koniecFazy = Date.now() + ms; this.timer = setTimeout(fn, ms);
  }
  stop() { clearTimeout(this.timer); this.pauza = null; this.poCzasie = null; this.koniecFazy = null; }
  // Pauza zatrzymuje wszystko: zegar, punkty, odpowiedzi i muzykę na TV.
  zapauzuj() {
    if (this.pauza || !this.koniecFazy || ['lobby', 'koniec'].includes(this.faza)) return;
    let przerwa = 0; if (this.faza === 'gra') { przerwa = Math.max(0, this.runda.start - Date.now()); this.runda.minelo = this.minelo; }
    clearTimeout(this.timer); this.pauza = { zostalo: Math.max(0, this.koniecFazy - Date.now() - przerwa), od: Date.now() }; this.zmiana();
  }
  wznow() {
    const p = this.pauza; if (!p) return;
    if (this.faza === 'gra') this.runda.start = Date.now();
    if (this.bonus?.od) { const d = Date.now() - p.od; this.bonus.od += d; for (const o of Object.values(this.bonus.odp)) o.kiedy += d; }
    this.zegar(p.zostalo, this.poCzasie);
    if (this.faza === 'losowanie') this.graj();
    this.sprawdzCzyWszyscyOdpadli(); this.sprawdzCzyWszyscyOddali(); this.zmiana();
  }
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
  steruj({ gadanie, glosnosc, tempo, bonusy, przelacz, wszystkie }) {
    const z = this.ster, ok = (x) => [0, 1, 2].includes(x);
    if (ok(gadanie)) z.gadanie = gadanie; if (ok(glosnosc)) z.glosnosc = glosnosc; if (ok(tempo)) z.tempo = tempo; if (ok(bonusy)) this.ustawienia.bonusy = bonusy;
    if (DO_WYLACZENIA.some((x) => x.id === przelacz)) z.wylaczone = this.wolno(przelacz) ? [...z.wylaczone, przelacz] : z.wylaczone.filter((x) => x !== przelacz);
    if (['minigra', 'bonus'].includes(wszystkie)) { const ids = DO_WYLACZENIA.filter((x) => x.rodzaj === wszystkie).map((x) => x.id), sa = ids.some((x) => this.wolno(x)); z.wylaczone = [...z.wylaczone.filter((x) => !ids.includes(x)), ...(sa ? ids : [])]; }
    this.zmiana();
  }
  start() {
    if (this.faza !== 'lobby' || this.polnoc || !this.polaczeni.length) return;
    this.czysc(); this.gala = null; this.gracze.forEach((g) => { g.punkty = 0; g.moce = this.komplet ? { pomidor: 2, kapec: 2, serce: 2, konfetti: 2, swinia: 2 } : {}; g.nowaMoc = null; g.stat = nowyStat(); }); this.nrRundy = 0; this.nrGry++; this.zwyciezca = null; this.bonus = null; this.poBonusie = false;
    return this.nowaRunda();
  }
  przygotuj() {
    if (!this.nastepna) { this.nastepna = this.muzyka.losuj(this.ustawienia.kategorie); this.nastepna.catch(() => {}); }
    return this.nastepna;
  }
  async nowaRunda() {
    const sesja = ++this.sesja; this.stop();
    this.faza = 'losowanie'; if (!this.nrRundy) this.blad = null; this.wstrzymana = false; this.runda = null; this.bonus = null; this.poBonusie = false; this.zmiana();
    try {
      const p = await this.przygotuj(); if (sesja !== this.sesja) return;
      this.nastepna = null; this.blad = null; this.nrRundy++;
      this.runda = { ...p, nr: this.nrRundy, mod: this.final ? FINAL : this.utrudnienie(this.nrRundy), minelo: 0, ...this.skutkiZemsty(), efekty: [], zdjete: [], pomocnik: null, odpowiada: null, tvGotowe: false, bebenGotowy: false };
      if (this.nrRundy % MOCE.coIle === 1) for (const g of this.gracze) this.dajMoc(g);
      if (this.swinia && this.nrRundy - this.swinia.nr >= SWINIA.zyje) this.zdarzenieSwini('uciekla');
      this.zegar(this.czasy.losowanie * this.tempo + (this.runda.mod.id ? this.czasy.utrudnienie : 0), () => { this.runda.bebenGotowy = true; this.zegar(this.czasy.czekajNaTv, () => this.graj(true)); this.graj(); });
      this.zmiana();
    } catch (e) {
      if (sesja !== this.sesja) return;
      this.nastepna = null; this.blad = e.message;
      if (this.nrRundy) this.zegar(this.czasy.ponow, () => this.nowaRunda()); else this.faza = 'lobby'; // w trakcie gry próbujemy do skutku, żeby nikt nie stracił punktów
      this.zmiana();
    }
  }
  dajMoc(g) {
    const ok = (m) => this.wolno(m === 'swinia' ? 'swinia' : 'rzuty'), lista = [...RZUTY, 'swinia']; if (!lista.some(ok)) return;
    let m; do m = this.los('moce' + g.id, lista); while (!ok(m));
    g.moce[m] = (g.moce[m] || 0) + 1; g.nowaMoc = { co: m, nr: (g.nowaMoc?.nr || 0) + 1 };
  }
  zuzyj(g, m) { if (!--g.moce[m]) delete g.moce[m]; }
  skutkiZemsty() {
    const u = this.polaczeni.length > 1 && this.uciszony, d = this.podwojnie; this.uciszony = null; this.podwojnie = null;
    // Kto spudłował, pauzuje następną piosenkę. Nie dotyczy finału ani sytuacji, gdy nie miałby kto grać.
    let p = this.final ? [] : this.pauzuja; this.pauzuja = []; if (!this.polaczeni.some((g) => g.id !== u && !p.includes(g.id))) p = [];
    return { odpadli: [...new Set([...p, ...(u ? [u] : [])])], pauzuje: p, uciszony: u || null, podwojnie: d };
  }
  // ---- świnia: podkłada się ją po cichu przed piosenką; pudło ofiary daje punkty podkładającemu, trafienie mu je zabiera ----
  podloz(token, w) {
    const g = this.gracz(token), cel = this.polaczeni.find((x) => x.id === w); if (!g || !cel || cel === g || this.pauza || this.polnoc) return 'Tak się nie da.';
    if (!['losowanie', 'odliczanie', 'wynik'].includes(this.faza) || (this.final && this.faza === 'wynik')) return 'Za późno! Świnię podkłada się przed piosenką.';
    if (!this.wolno('swinia')) return 'Świnie mają dziś wolne.';
    if (this.swinia) return 'Jedna świnia już biega po scenie!'; if (!g.moce.swinia) return 'Nie masz teraz świni.';
    this.swinia = { u: cel.id, od: g.id, nr: this.nrRundy + (this.faza === 'wynik' ? 1 : 0) }; this.zuzyj(g, 'swinia'); this.zmiana(); return `Świnia podłożona: ${cel.nick}. Cicho sza!`;
  }
  zdarzenieSwini(co) {
    const { u, od } = this.swinia, a = this.gracze.find((x) => x.id === u), b = this.gracze.find((x) => x.id === od), n = SWINIA.punkty, strata = Math.min(n, a.punkty); this.swinia = null;
    if (co === 'pudlo') { a.punkty = Math.max(0, a.punkty - n); b.punkty += n; b.stat.swinie++; } else if (co === 'trafil') b.punkty = Math.max(0, b.punkty - n);
    this.swinskie = { licznik: (this.swinskie?.licznik || 0) + 1, co, u, od, ofiara: a.nick, nadawca: co === 'uciekla' ? null : b.nick, ile: n, strata };
  }
  // Zegar punktów rusza dopiero, gdy TV ma wczytaną muzykę.
  tvGotowe(audio) { if (this.runda && this.runda.audio === audio && this.faza === 'losowanie') { this.runda.tvGotowe = true; this.graj(); } }
  graj(mimoTv = false) {
    const r = this.runda; if (this.pauza || !r) return;
    if (this.faza === 'losowanie') { // muzyka wczytana i bęben stoi: 3, 2, 1, 0…
      if (r.bebenGotowy && (r.tvGotowe || mimoTv)) { this.faza = 'odliczanie'; this.zegar(this.czasy.odliczanie, () => this.graj()); this.zmiana(); }
      return;
    }
    if (this.faza === 'odpowiedz' || this.faza === 'odliczanie') {
      // po pudle zegar piosenki czeka, aż prowadzący skomentuje (TV kończy przerwę wcześniej przez grajDalej)
      const przerwa = this.faza === 'odpowiedz' ? this.czasy.poPudle : 0; if (this.faza === 'odliczanie' && this.polaczeni.length && !this.ktosMozeGrac()) { r.odpadli = []; r.pauzuje = []; r.uciszony = null; } this.faza = 'gra'; r.odpowiada = null; r.start = Date.now() + przerwa;
      this.zegar(this.czasy.utwor - r.minelo + przerwa, () => this.wynik(null)); this.przygotuj(); this.zmiana();
    }
  }
  get minelo() { const r = this.runda; return !r ? 0 : this.faza === 'gra' && !this.pauza ? r.minelo + Math.max(0, Date.now() - r.start) : r.minelo; }
  grajDalej() {
    const r = this.runda; if (this.faza !== 'gra' || this.pauza || r.start <= Date.now()) return;
    r.start = Date.now(); this.zegar(this.czasy.utwor - r.minelo, () => this.wynik(null)); this.zmiana();
  }
  zglos(token) {
    const g = this.gracz(token);
    if (!g || this.pauza || this.faza !== 'gra' || this.runda.odpadli.includes(g.id)) return false;
    const r = this.runda; r.minelo = this.minelo; r.stawka = Math.round(punktyPo(r.minelo, this.czasy.utwor) * r.mod.mnoznik * (r.podwojnie === g.id ? 2 : 1) / 5) * 5; r.odpowiada = g.id; r.efekty = []; r.zdjete = []; r.pomocnik = null; g.stat.zgloszenia++;
    this.faza = 'odpowiedz'; this.zegar(this.czasy.odpowiedz, () => { if (this.gracz(g.token)) this.odpowiedz(g.token, -1); else if (this.ktosMozeGrac()) this.graj(); else this.wynik(null); }); /* g.token, bo osoba może w tym czasie wrócić z innego telefonu */ this.zmiana(); return true;
  }
  odpowiedz(token, nr) {
    const g = this.gracz(token); const r = this.runda;
    if (!g || (this.pauza && nr >= 0) || this.faza !== 'odpowiedz' || r.odpowiada !== g.id) return;
    if (this.swinia?.u === g.id) this.zdarzenieSwini(nr === r.poprawna ? 'trafil' : 'pudlo');
    if (nr === r.poprawna) {
      const p = this.gracze.find((x) => x.id === r.pomocnik); if (p) p.punkty += MOCE.serce;
      g.punkty += r.stawka; const s = g.stat, k = r.kategoria.nazwa; s.trafienia++; s.czas = Math.min(s.czas, r.minelo); s.tanio = Math.min(s.tanio, r.stawka); s.kat[k] = (s.kat[k] || 0) + 1;
      const ofiara = r.mod.kradziez && this.gracze.filter((x) => x !== g && x.punkty > 0).sort((a, b) => b.punkty - a.punkty)[0];
      if (ofiara) { const n = Math.min(r.mod.kradziez, ofiara.punkty); ofiara.punkty -= n; g.punkty += n; s.lup += n; r.lup = { nick: ofiara.nick, ile: n }; }
      return this.wynik(g);
    }
    // Pudło zabiera tyle, ile dałoby trafienie (nigdy poniżej zera), i kosztuje pauzę w następnej piosence.
    if (!r.mod.bezKary) { g.punkty = Math.max(0, g.punkty - r.stawka); if (!this.final) this.pauzuja.push(g.id); }
    r.odpadli.push(g.id); if (nr >= 0) g.stat.pudla++;
    r.pudlo = { id: g.id, nr, licznik: (r.pudlo?.licznik || 0) + 1 };
    if (this.ktosMozeGrac()) this.graj(); else this.wynik(null);
  }
  ktosMozeGrac() { return this.polaczeni.some((g) => !this.runda.odpadli.includes(g.id)); }
  // Gdy ktoś wyjdzie, a cała reszta już spudłowała, nie ma na co czekać.
  sprawdzCzyWszyscyOdpadli() { if (!this.pauza && this.faza === 'gra' && this.polaczeni.length && !this.ktosMozeGrac()) this.wynik(null); }
  wynik(g) {
    this.runda.minelo = this.minelo; this.runda.trafil = g?.id || null; this.runda.odpowiada = null; this.faza = 'wynik';
    // Kto zgadywał (ostatnio), ten klika „Dalej”. Bez kliknięcia piosenka leci do końca fragmentu.
    this.runda.decyduje = g?.id || this.runda.pudlo?.id || null;
    this.zegar((this.runda.decyduje ? this.czasy.sluchanie : this.czasy.wynik) * this.tempo, () => this.dalej()); this.zmiana();
  }
  mozeDalej(g) { return this.faza === 'wynik' && this.runda.decyduje === g.id; }
  dalej() {
    const naj = [...this.gracze].sort((a, b) => b.punkty - a.punkty)[0];
    // Pierwsze przekroczenie mety: jeszcze jedna piosenka za potrójne punkty. Po niej koniec, cokolwiek się stanie.
    if (!this.final && naj && naj.punkty >= this.ustawienia.cel && this.polaczeni.length) { this.final = true; return this.nowaRunda(); }
    if (naj && this.final) {
      if (!this.gala) { this.gala = { nr: 0, ekrany: gala(this.gracze) }; this.bonus = null; this.faza = 'gala'; this.zegar(this.czasy.gala, () => this.dalejGala()); return this.zmiana(); }
      this.stop(); this.faza = 'koniec'; naj.wygrane++; this.zwyciezca = naj.id;
      const wolne = AKCESORIA.filter((a) => !naj.akcesoria.includes(a.id)); naj.oferta = wolne.length ? shuffle(wolne).slice(0, 3).map((a) => a.id) : null;
      return this.zmiana();
    }
    if (!this.polaczeni.length) { this.stop(); this.wstrzymana = true; return this.zmiana(); }
    const m = !this.poBonusie && this.wybierzMinigre(); if (m) return this.startBonusu(m);
    return this.nowaRunda();
  }
  dalejGala() { if (++this.gala.nr < this.gala.ekrany.length) { this.zegar(this.czasy.gala, () => this.dalejGala()); this.zmiana(); } else this.dalej(); }
  pomin() {
    if (this.pauza) return;
    if (this.faza === 'gala') return this.dalejGala();
    if (this.faza === 'gra') return this.wynik(null);
    if (this.faza === 'wynik') return this.dalej();
    if (this.faza === 'bonus' && this.bonus.etap === 'tytul') return;
    if (this.faza === 'bonus') { this.poBonusie = true; this.dalej(); }
  }
  // ---- bonusy ----
  // Normalnie coś specjalnego dzieje się co trzecią piosenkę (na zmianę minigra i utrudnienie), w trybie „dużo” dwa razy częściej.
  los(klucz, lista) { const t = (this.talie[klucz] ||= []); if (!t.length) t.push(...shuffle(lista)); return t.pop(); }
  utrudnienie(nr) {
    const wym = UTRUDNIENIA.find((u) => u.id === this.wymus), b = this.ustawienia.bonusy;
    if (wym) return wym;
    if ((b === 1 && nr > 1 && nr % 6 === 1) || (b === 2 && nr % 3 === 2)) for (let i = 0; i < 60 && UTRUDNIENIA.some((u) => this.wolno(u.id)); i++) { const u = this.los('utrudnienia', UTRUDNIENIA); if (this.wolno(u.id)) return u; }
    return { mnoznik: 1, efekt: null };
  }
  wybierzMinigre() {
    const wym = [...MINIGRY, ZEMSTA].find((m) => m.id === this.wymus), b = this.ustawienia.bonusy, nr = this.nrRundy;
    if (wym) return wym.moze(this) ? wym : null;
    if (b && nr % 6 === 5 && this.wolno('zemsta') && ZEMSTA.moze(this)) return ZEMSTA;
    if (!((b === 1 && nr % 6 === 3) || (b === 2 && nr % 3 === 0))) return null;
    const moze = (m) => this.wolno(m.id) && m.moze(this); if (!MINIGRY.some(moze)) return null;
    const t = (this.talie.minigry ||= []); if (!t.some(moze)) t.push(...shuffle(MINIGRY));
    // Karaoke można zrobić tylko tuż po trafieniu, więc gdy jest okazja, często z niej korzystamy.
    let i = t.findIndex((m) => m.id === 'karaoke' && moze(m) && Math.random() < 0.5); if (i < 0) i = t.findIndex(moze);
    return i < 0 ? null : t.splice(i, 1)[0];
  }
  startBonusu(m) {
    this.faza = 'bonus'; this.wstrzymana = false; this.poBonusie = true;
    this.bonus = { m, odp: {}, etap: 'tytul', gotowi: [], bez: [], tylko: null, ...m.start(this) };
    if (m.krotka) { this.bonus.etap = 'zapowiedz'; this.zegar(this.czasy.zemsta, () => this.trwaj()); this.przygotuj(); return this.zmiana(); }
    // napis MINIRUNDA → zasady z odliczaniem → gra
    this.zegar(this.czasy.tytul, () => { this.bonus.etap = 'zapowiedz'; this.zegar(this.czasy.zapowiedz, () => this.odliczBonus()); this.zmiana(); }); this.przygotuj(); this.zmiana();
  }
  odliczBonus() { this.bonus.etap = 'odliczanie'; this.zegar(this.czasy.odliczanie, () => this.trwaj()); this.zmiana(); }
  // Zasady przeczytane: gdy wszyscy klikną „Gotowe!”, minigra rusza od razu.
  gotowy(token) { const g = this.gracz(token), b = this.bonus; if (!g || this.pauza || this.faza !== 'bonus' || b.etap !== 'zapowiedz' || b.m.krotka || b.gotowi.includes(g.id)) return; b.gotowi.push(g.id); this.sprawdzCzyWszyscyOddali(); this.zmiana(); }
  trwaj() {
    const b = this.bonus, x = this.czasy.bonusX; b.etap = 'trwa'; b.od = Date.now();
    if (b.m.typ === 'refleks') this.zegar((2000 + Math.random() * 4500) * x, () => { b.swiatlo = true; b.od = Date.now(); this.zegar(b.m.czas * x, () => this.wynikBonusu()); this.zmiana(); });
    else this.zegar((b.czas || b.m.czas) * x, () => (b.m.typ === 'wystep' ? this.glosowanie() : this.wynikBonusu()));
    this.zmiana();
  }
  glosowanie() { this.bonus.etap = 'glosowanie'; this.bonus.od = Date.now(); this.zegar(this.czasy.glosowanie, () => this.wynikBonusu()); this.zmiana(); }
  uprawnieni() { const b = this.bonus; return this.polaczeni.filter((g) => !b.bez.includes(g.id) && (!b.tylko || b.tylko.includes(g.id))); }
  bonusOdpowiedz(token, v) {
    const g = this.gracz(token), b = this.bonus;
    if (!g || this.pauza || this.faza !== 'bonus' || !Number.isInteger(v) || !this.uprawnieni().includes(g)) return;
    const typ = b.m.typ, kiedy = Date.now();
    if (typ === 'stuk') {
      if (b.etap !== 'trwa' || v < 1) return;
      const o = (b.odp[g.id] ||= { v: 0, kiedy }); o.v = Math.min(o.v + Math.min(v, 20), 5 + Math.ceil((kiedy - b.od) / 1000 * 16)); // palec ma swoje granice
      return this.zmiana();
    }
    if (typ === 'petarda') { if (b.etap === 'trwa' && b.trzyma === g.id) { this.podajPetarde(); this.zmiana(); } return; }
    if (b.odp[g.id]) return;
    if (typ === 'refleks') { if (b.etap !== 'trwa') return; v = b.swiatlo ? kiedy - b.od : -1; }
    else if (typ === 'liczba') { if (b.etap !== 'trwa' || Math.abs(v) > 1e9) return; }
    else {
      if (b.etap !== (typ === 'wystep' ? 'glosowanie' : 'trwa') || !b.opcje[v]) return;
      if (b.nieSiebie && b.opcje[v].id === g.id) return;
    }
    b.odp[g.id] = { v, kiedy }; this.sprawdzCzyWszyscyOddali(); this.zmiana();
  }
  podajPetarde() { const b = this.bonus, inni = this.polaczeni.filter((g) => g.id !== b.trzyma); if (inni.length) b.trzyma = shuffle(inni)[0].id; }
  sprawdzCzyWszyscyOddali() {
    const b = this.bonus; if (this.pauza || this.faza !== 'bonus') return;
    if (b.etap === 'zapowiedz') { if (!b.m.krotka && this.polaczeni.length && this.polaczeni.every((g) => b.gotowi.includes(g.id))) this.odliczBonus(); return; }
    if (b.m.typ === 'petarda') { if (b.etap !== 'wynik' && !this.polaczeni.some((g) => g.id === b.trzyma)) this.podajPetarde(); return; }
    if (b.m.typ === 'stuk' || !(b.etap === 'glosowanie' || (b.etap === 'trwa' && b.m.typ !== 'wystep'))) return;
    const u = this.uprawnieni(); if (u.every((g) => b.odp[g.id])) this.wynikBonusu();
  }
  wynikBonusu() {
    const b = this.bonus; b.etap = 'wynik'; b.wynik = b.m.licz(this, b);
    for (const g of this.gracze) if (b.wynik.punkty[g.id]) { g.punkty = Math.max(0, g.punkty + b.wynik.punkty[g.id]); g.stat.bonus += Math.max(0, b.wynik.punkty[g.id]); }
    this.zegar(this.czasy.wynikBonusu * (b.m.krotka ? 0.6 : 1), () => this.dalej()); this.zmiana();
  }
  // Hasło do kalamburów widzi tylko osoba, która pokazuje.
  tajne(token) { const b = this.bonus; return this.faza === 'bonus' && b.tajne && b.etap === 'trwa' && this.gracz(token)?.id === b.gwiazda ? b.tajne : null; }
  widokBonusu(dlaTv) {
    const b = this.bonus; if (!b || this.faza !== 'bonus') return null;
    const { id, nazwa, ikona, opis, typ, duze, duzeOpcje, muzyka } = b.m, zap = ['tytul', 'zapowiedz', 'odliczanie'].includes(b.etap), koniec = b.etap === 'wynik';
    return { ...(dlaTv && !zap ? { balony: b.balony } : {}), trzyma: zap ? undefined : b.trzyma, id, nazwa, ikona, opis, typ, duze, duzeOpcje, muzyka, krotka: !!b.m.krotka, gotowi: b.gotowi, etap: b.etap, pytanie: zap ? null : b.pytanie, glosPytanie: b.glosPytanie, opcje: zap ? null : b.opcje, gwiazda: b.gwiazda, tylko: b.tylko, bez: b.bez, nieSiebie: b.nieSiebie, swiatlo: b.swiatlo,
      odpowiedzieli: Object.keys(b.odp), stuki: typ === 'stuk' ? Object.values(b.odp).reduce((x, o) => x + o.v, 0) : undefined, ...(koniec ? { wynik: b.wynik, poprawna: b.poprawna } : {}) };
  }
  // ---- rzucanie z telefonu: zwraca zdarzenie dla TV albo null ----
  rzut(token, co, w) {
    const g = this.gracz(token), cel = this.gracze.find((x) => x.id === w), teraz = Date.now();
    if (!g || g.id === w || !RZUTY.includes(co) || !(cel || w === 'baltazar') || (this.pauza && !this.polnoc)) return null;
    const r = this.runda, moc = this.faza === 'odpowiedz' && !this.polnoc && r.odpowiada === w;
    // Rzut w zgadującego zużywa moc. Nie w ostatniej chwili, a odrzucony niczego nie zabiera.
    if (moc) {
      if (!g.moce[co] || !this.wolno('rzuty') || r.efekty.includes(co) || r.efekty.length >= MOCE.naOdpowiedz || this.koniecFazy - teraz < this.czasy.plama * 1.6) return null;
      this.zuzyj(g, co); r.efekty.push(co); const dobra = r.opcje[r.poprawna];
      if (co === 'kapec') { const bylo = r.poprawna; do r.opcje = shuffle(r.opcje); while (r.opcje.indexOf(dobra) === bylo); r.poprawna = r.opcje.indexOf(dobra); }
      if (co === 'serce') { r.zdjete = shuffle(r.opcje.filter((o) => o !== dobra)).slice(0, 2); r.pomocnik = g.id; }
      this.zmiana();
    } else if (teraz - (g.stat.rzucone || 0) < this.czasy.rzut || (co === 'pomidor' && !this.polnoc && ['losowanie', 'odliczanie', 'gra', 'odpowiedz', 'wynik'].includes(this.faza))) return null;
    g.stat.rzucone = teraz; g.stat.rzuty++; if (cel) { if (co === 'serce') cel.stat.serca++; else if (co !== 'konfetti') cel.stat.oberwal++; }
    return { typ: 'rzut', od: g.id, kto: g.nick, w, co, moc, ile: co === 'pomidor' ? this.czasy.plama : this.czasy.dogory };
  }
  // ---- północ: na pięć minut przed Nowym Rokiem gra staje, potem fajerwerki i życzenia ----
  ustawPolnoc(kiedy, proba = false) { this.oPolnocy = kiedy; this.proba = proba; this.tykaj(); }
  tykaj(teraz = Date.now()) {
    if (!this.oPolnocy) return; const ile = this.oPolnocy - teraz;
    if (!this.polnoc && ile <= this.czasy.przedPolnoca) { this.polnoc = { etap: 'przed', rok: new Date(this.proba ? najblizszyNowyRok(teraz) : this.oPolnocy).getFullYear(), zyczenia: {} }; this.karty = shuffle(ZYCZENIA); this.zapauzuj(); this.zmiana(); }
    if (!this.polnoc) return;
    if (!this.pauza && this.koniecFazy) this.zapauzuj(); // piosenka mogła się właśnie dogrywać
    if (this.polnoc.etap === 'przed' && ile <= 0) { this.polnoc.etap = 'po'; this.zmiana(); }
  }
  koniecPolnocy() {
    if (!this.polnoc || (this.polnoc.etap === 'przed' && !this.proba)) return;
    this.polnoc = null; this.proba = false; this.oPolnocy = najblizszyNowyRok(); this.wznow(); this.zmiana();
  }
  widokPolnocy() {
    const p = this.polnoc; if (!p) return null;
    if (p.etap === 'po') for (const g of this.gracze) p.zyczenia[g.id] ||= this.zyczenia[g.nick] || this.karty.pop() || ZYCZENIA[0];
    return { ...p, proba: this.proba, zostalo: Math.max(0, this.oPolnocy - Date.now()) };
  }
  // ---- własne playlisty ----
  async playlista(id) {
    if (this.faza !== 'lobby') return { blad: 'Playlistę dodasz w poczekalni, przed startem gry.' };
    const k = await this.muzyka.dodajPlayliste(id); if (this.faza === 'lobby') { this.ustawienia.kategorie = [k.id]; this.nastepna = null; } this.zmiana(); return k;
  }
  usunPlayliste(id) {
    if (this.faza !== 'lobby' || !this.muzyka.usunPlayliste(id)) return; const l = this.ustawienia.kategorie.filter((x) => x !== id);
    this.ustawienia.kategorie = l.length ? l : this.muzyka.kategorie.map((k) => k.id); this.nastepna = null; this.zmiana();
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
    this.czysc(); this.blad = null; this.bonus = null; this.gala = null; this.sesja++; this.stop(); this.faza = 'lobby'; this.runda = null; this.gracze.forEach((g) => { g.punkty = 0; }); this.zmiana(); }
  // ---- widok: telefony nigdy nie dostają poprawnej odpowiedzi ani muzyki przed końcem rundy ----
  stan(dlaTv = false) {
    const r = this.runda; const jawne = ['wynik', 'koniec', 'bonus', 'gala'].includes(this.faza);
    return {
      typ: 'stan', imiona: this.imiona, faza: this.faza, nrRundy: this.nrRundy, nrGry: this.nrGry, blad: this.blad, ustawienia: this.ustawienia, kategorie: this.muzyka.kategorie,
      lider: this.lider?.id || null, startuje: this.startuje, ster: this.ster, zwyciezca: this.zwyciezca, wstrzymana: !!this.wstrzymana, bonus: this.widokBonusu(dlaTv), pauza: !!this.pauza, gala: this.gala, final: this.final, swinia: this.swinia && { u: this.swinia.u }, swinskie: this.swinskie, polnoc: this.widokPolnocy(), doPolnocy: this.oPolnocy && !this.proba ? this.oPolnocy - Date.now() : null,
      zostalo: this.pauza ? this.pauza.zostalo : this.koniecFazy ? Math.max(0, this.koniecFazy - Date.now()) : null, czasy: this.czasy, pauzuja: this.pauzuja,
      gracze: this.gracze.map(({ token, stat, ...g }) => g),
      runda: r && {
        nr: r.nr, kategoria: r.kategoria, minelo: this.minelo, przerwa: this.faza === 'gra' && !this.pauza ? Math.max(0, r.start - Date.now()) : 0, odpadli: r.odpadli, pauzuje: r.pauzuje, uciszony: r.uciszony, podwojnie: r.podwojnie, efekty: r.efekty, zdjete: r.zdjete, pomocnik: r.pomocnik, odpowiada: r.odpowiada, stawka: r.stawka, pudlo: r.pudlo, decyduje: this.faza === 'wynik' ? r.decyduje : null, mod: r.mod, lup: r.lup,
        opcje: this.faza === 'odpowiedz' || jawne ? r.opcje : null,
        ...(dlaTv ? { audio: r.audio } : {}),
        ...(jawne ? { poprawna: r.poprawna, trafil: r.trafil, wykonawca: r.utwor.w, tytul: r.utwor.t, okladka: r.okladka } : {}),
      },
    };
  }
}
