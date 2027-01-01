// Losowy wieczór: setki przypadkowych kliknięć, gasnące telefony, brak internetu, pauzy i północ. Szuka wyjątków i zastoju. node test/chaos.mjs [ile gier naraz] [sekundy]
import { Gra, DO_WYLACZENIA, RZUTY } from '../server/game.js'; import { AKCESORIA } from '../public/akcesoria.js'; import { ZWIERZAKI } from '../public/zwierzaki.js';
const ILE = Number(process.argv[2]) || 60, SEK = Number(process.argv[3]) || 25, los = (n) => Math.floor(Math.random() * n), bledy = new Map(), licz = {}; let zastoje = 0, punktyZnikly = 0;
const blad = (gdzie, e) => { const k = gdzie + ': ' + (e.stack || e).split('\n').slice(0, 4).join(' <- '); bledy.set(k, (bledy.get(k) || 0) + 1); };
process.on('uncaughtException', (e) => blad('zegar', e)); process.on('unhandledRejection', (e) => blad('obietnica', e));
const spij = (ms) => new Promise((r) => setTimeout(r, ms)), koniec = Date.now() + SEK * 1000;
async function wieczor(nr) {
  let siec = true, u = 0; const kategorie = [{ id: 'x', nazwa: 'X', ikona: 'x' }, { id: 'y', nazwa: 'Y', ikona: 'y' }];
  const muzyka = { kategorie, losuj: async () => { await spij(los(4)); if (!siec) throw new Error('brak sieci'); u++; return { kategoria: kategorie[u % 2], utwor: { w: 'W' + u, t: 'T' + u, id: u }, audio: '/audio/' + u, okladka: null, opcje: Array.from({ length: 8 }, (_, i) => ({ w: 'W' + i, t: 'T' + i })), poprawna: u % 8 }; } };
  const gra = new Gra({ muzyka, czasy: { losowanie: 6, utwor: 60, odpowiedz: 15, wynik: 8, sluchanie: 12, czekajNaTv: 10, tytul: 3, utrudnienie: 1, zapowiedz: 3, odliczanie: 3, wynikBonusu: 5, glosowanie: 12, bonusX: 0.002, gala: 3, przedPolnoca: 30, rzut: 0, plama: 1, zemsta: 4, poPudle: 5, ponow: 10 }, imiona: nr % 3 ? [] : ['A', 'B', 'C', 'D'], admini: nr % 3 ? [] : ['A'] });
  gra.ustawienia.cel = 300; gra.ustawienia.bonusy = 1 + (nr % 2); gra.ustawPolnoc(Date.now() + 1000 + los(SEK * 600)); const tyk = setInterval(() => { try { gra.tykaj(); } catch (e) { blad('tykaj', e); } }, 5);
  let slad = '', ruszylo = Date.now(), suma = 0, nrGry = 0;
  while (Date.now() < koniec) {
    await spij(los(4)); const g = gra.gracze[los(gra.gracze.length || 1)], h = gra.gracze[los(gra.gracze.length || 1)], x = los(100), t = g?.token; licz[gra.bonus ? 'bonus ' + gra.bonus.m.id : gra.faza] = 1;
    try {
      if (!g || x < 4) gra.dolacz(nr % 3 ? 'G' + los(12) : 'ABCD'[los(4)], ZWIERZAKI[los(ZWIERZAKI.length)].id);
      else if (x < 18) gra.zglos(t); else if (x < 40) gra.odpowiedz(gra.gracze.find((q) => q.id === gra.runda?.odpowiada)?.token, los(2) ? gra.runda?.poprawna : los(8));
      else if (x < 58) gra.bonusOdpowiedz(t, los(6)); else if (x < 62) gra.polaczenie(t, false); else if (x < 72) for (const q of gra.gracze.filter((q) => !q.online).slice(0, 2)) gra.polaczenie(q.token, true);
      else if (x < 74) gra.rzut(t, RZUTY[los(RZUTY.length)], los(5) ? h.id : 'baltazar'); else if (x < 77) gra.rzut(t, RZUTY[los(RZUTY.length)], gra.runda?.odpowiada || h.id); else if (x < 78) gra.usun(g.id); else if (x < 80) { gra.zapauzuj(); await spij(los(5)); if (!gra.polnoc) gra.wznow(); }
      else if (x < 83) gra.pomin(); else if (x < 86) gra.tvGotowe(gra.runda?.audio); else if (x < 88) gra.grajDalej(); else if (x < 90) gra.steruj({ gadanie: los(3), tempo: los(3), bonusy: los(3), przelacz: DO_WYLACZENIA[los(DO_WYLACZENIA.length)].id });
      else if (x < 91) { siec = false; setTimeout(() => { siec = true; }, los(60)); } else if (x < 92) gra.nagroda(t, AKCESORIA[los(AKCESORIA.length)].id); else if (x < 93 && !los(10)) gra.doLobby(); else if (x < 95 && gra.faza === 'koniec') gra.doLobby(); else if (gra.faza === 'lobby') gra.start(); else if (gra.polnoc?.etap === 'po' && !los(20)) { gra.koniecPolnocy(); gra.ustawPolnoc(Date.now() + 2000 + los(9000)); }
      JSON.stringify([gra.stan(true), gra.stan()]);
      const teraz = gra.gracze.reduce((a, q) => a + q.punkty, 0); if (gra.faza === 'lobby' && gra.blad && gra.nrRundy > 1) punktyZnikly++; suma = teraz; nrGry = gra.nrGry;
      if (gra.gracze.some((q) => !Number.isFinite(q.punkty) || q.punkty < 0)) blad('punkty', new Error('złe punkty'));
    } catch (e) { blad('klik ' + x, e); }
    const s = gra.faza + gra.nrRundy + gra.bonus?.etap + gra.nrGry + gra.gala?.nr + gra.runda?.minelo; if (s !== slad || gra.pauza || gra.polnoc || ['lobby', 'koniec'].includes(gra.faza) || !gra.polaczeni.length) { slad = s; ruszylo = Date.now(); } else if (Date.now() - ruszylo > 1500) { zastoje++; blad('zastój', new Error(`${gra.faza} ${gra.bonus?.m.id || ''} ${gra.bonus?.etap || ''} wstrzymana=${gra.wstrzymana}`)); ruszylo = Date.now(); gra.doLobby(); }
  }
  clearInterval(tyk); gra.stop(); return gra.nrGry;
}
const gry = await Promise.all(Array.from({ length: ILE }, (_, i) => wieczor(i))); console.log('gier:', gry.reduce((a, b) => a + b, 0), '| widziane stany:', Object.keys(licz).length, Object.keys(licz).join(', '));
console.log('utrata punktów przez sieć:', punktyZnikly, '| zastoje:', zastoje); for (const [k, n] of bledy) console.log(n + '×', k); if (!bledy.size && !punktyZnikly) console.log('CHAOS OK'); process.exit(bledy.size || punktyZnikly ? 1 : 0);
