import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gala, nowyStat } from '../server/gala.js';
import { Gra, punktyPo, najblizszyNowyRok } from '../server/game.js';
import { MINIGRY, UTRUDNIENIA } from '../server/bonusy.js';
import { QUIZ, EMOJI, PRAWDA, LICZBY } from '../data/pytania.js';
import { Muzyka, dobierzOpcje, wgPoziomu } from '../server/music.js';
import { cleanTitle, norm } from '../server/titles.js';
import { TEKSTY, ZYCZENIA, Prowadzacy } from '../public/teksty.js';
import { ZWIERZAKI } from '../public/zwierzaki.js';

const spij = (ms) => new Promise((r) => setTimeout(r, ms));
const runda = (n) => ({ kategoria: { id: 'x' }, utwor: { w: 'W', t: 'T' + n }, audio: '/audio/' + n, opcje: [...'abcdefgh'], poprawna: 3 });
function nowa(ile = 2, czasy = {}) {
  let n = 0;
  const gra = new Gra({ muzyka: { kategorie: [{ id: 'x' }, { id: 'y' }], losuj: async () => runda(++n) }, czasy: { losowanie: 5, utwor: 400, odpowiedz: 60, wynik: 20, sluchanie: 20, czekajNaTv: 300, utrudnienie: 0, odliczanie: 4, gala: 5, poPudle: 0, tytul: 5, zapowiedz: 5, wynikBonusu: 20, bonusX: 0.02, glosowanie: 40, ...czasy } });
  const g = Array.from({ length: ile }, (_, i) => gra.dolacz('G' + i, ZWIERZAKI[i].id).gracz);
  return { gra, g };
}
async function doGry(gra) { while (gra.faza !== 'losowanie' || !gra.runda) await spij(2); gra.tvGotowe(gra.runda.audio); while (gra.faza !== 'gra') await spij(2); }

test('punkty maleją od 100 do 10', () => {
  assert.equal(punktyPo(0), 100); assert.equal(punktyPo(99999), 10);
  let p = 101; for (let t = 0; t <= 29000; t += 500) { const x = punktyPo(t); assert.ok(x <= p); p = x; }
});
test('najwyżej 10 graczy, zwierzaki i imiona bez powtórek', () => {
  const { gra } = nowa(1);
  assert.ok(gra.dolacz('Ola', ZWIERZAKI[0].id).blad); assert.ok(gra.dolacz('g0', ZWIERZAKI[1].id).blad); assert.ok(gra.dolacz('  ', ZWIERZAKI[1].id).blad);
  for (let i = 1; i < 10; i++) assert.ok(gra.dolacz('G' + i, ZWIERZAKI[i].id).gracz);
  assert.match(gra.dolacz('Nadmiar', ZWIERZAKI[0].id).blad, /pełna/);
});
test('pierwszy zgłoszony blokuje resztę, trafienie daje punkty', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra);
  assert.ok(gra.zglos(g[1].token)); assert.equal(gra.zglos(g[0].token), false);
  gra.odpowiedz(g[0].token, 3); assert.equal(gra.faza, 'odpowiedz');
  gra.odpowiedz(g[1].token, 3); assert.equal(gra.faza, 'wynik'); assert.ok(g[1].punkty > 0); gra.stop();
});
test('pudło: kara, odpadnięcie, reszta gra dalej, zegar stał', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra); g[0].punkty = 50;
  gra.zglos(g[0].token); const m = gra.minelo; await spij(25); assert.equal(gra.minelo, m);
  gra.odpowiedz(g[0].token, 0); assert.equal(g[0].punkty, Math.max(0, 50 - gra.runda.stawka)); assert.equal(gra.faza, 'gra'); assert.equal(gra.zglos(g[0].token), false);
  gra.zglos(g[1].token); gra.odpowiedz(g[1].token, 1); assert.equal(g[1].punkty, 0); assert.equal(gra.faza, 'wynik'); gra.stop();
});
test('brak odpowiedzi na czas liczy się jak pudło', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra); gra.zglos(g[0].token); await spij(80);
  assert.ok(gra.runda.odpadli.includes(g[0].id)); assert.equal(gra.faza, 'gra'); gra.stop();
});
test('telefon nie dostaje odpowiedzi ani muzyki przed końcem', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra);
  for (const f of [() => {}, () => gra.zglos(g[0].token)]) { f(); const s = JSON.stringify(gra.stan()); assert.doesNotMatch(s, /poprawna|\/audio\/|"T1"|token/); }
  gra.stop();
});
test('wygrana, rewanż z zachowaniem zwierzaków i wygranych', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra); g[0].punkty = 990; gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 3);
  while (gra.faza !== 'koniec') await spij(5);
  assert.equal(gra.zwyciezca, g[0].id); gra.doLobby(); assert.equal(g[0].punkty, 0); assert.equal(g[0].wygrane, 1); assert.equal(g[0].zwierzak, ZWIERZAKI[0].id);
});
test('rozłączenie: wraca z punktami; pusty pokój wstrzymuje grę', async () => {
  const { gra, g } = nowa(1); gra.start(); await doGry(gra); g[0].punkty = 70; gra.polaczenie(g[0].token, false); gra.pomin(); await spij(60);
  assert.ok(gra.wstrzymana); gra.polaczenie(g[0].token, true); assert.equal(g[0].punkty, 70); assert.equal(gra.wstrzymana, false); await spij(5); gra.stop();
});
test('usunięcie odpowiadającego nie zawiesza gry', async () => {
  const { gra, g } = nowa(); gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.usun(g[0].id); assert.equal(gra.faza, 'gra'); gra.stop();
});
test('błąd muzyki wraca do lobby z komunikatem', async () => {
  const gra = new Gra({ muzyka: { kategorie: [{ id: 'x' }], losuj: async () => { throw new Error('brak sieci'); } } });
  gra.dolacz('A', ZWIERZAKI[0].id); await gra.start(); assert.equal(gra.faza, 'lobby'); assert.equal(gra.blad, 'brak sieci');
});
test('każda piosenka z katalogu ma 8 różnych odpowiedzi', () => {
  for (const k of JSON.parse(readFileSync(new URL('../data/katalog.json', import.meta.url)))) for (const u of k.utwory) {
    const { opcje, poprawna } = dobierzOpcje(u, k.utwory);
    assert.equal(new Set(opcje.map(norm)).size, 8, u.w); assert.equal(opcje[poprawna], `${u.w} – ${u.t}`);
  }
});
test('piosenki nie powtarzają się', async () => {
  const m = new Muzyka({ atrapa: true }); const s = new Set();
  for (let i = 0; i < 60; i++) s.add((await m.losuj(['polski-rock'])).utwor.id); assert.equal(s.size, 60);
});
test('czyszczenie tytułów', () => {
  assert.equal(cleanTitle('Krakowski spleen (2011 Remaster)'), 'Krakowski spleen');
  assert.equal(cleanTitle('Umbrella (feat. JAY-Z) - Radio Edit'), 'Umbrella');
  assert.equal(cleanTitle("Don't You (Forget About Me)"), "Don't You (Forget About Me)");
});
test('każda kategoria: dość piosenek i własna scena na TV', () => {
  const zr = readFileSync(new URL('../public/sceny.js', import.meta.url), 'utf8'); for (const k of new Muzyka().kategorie) { assert.ok(k.ile >= 30, k.nazwa); assert.match(zr, new RegExp(`'?${k.id}'?: '\\w+'`), k.nazwa); }
});
test('losowanie nigdy nie zawodzi, a kategorie wypadają po równo', async () => {
  const m = new Muzyka(); m.pobierz = async () => ({}); const ile = {}; const ids = m.kategorie.map((k) => k.id);
  for (let i = 0; i < 5000; i++) { const k = (await m.losuj(ids)).kategoria.id; ile[k] = (ile[k] || 0) + 1; }
  const sr = 5000 / ids.length; for (const id of ids) assert.ok(ile[id] > sr * 0.7 && ile[id] < sr * 1.3, id + ' ' + ile[id]);
});
test('prowadzący: bez powtórek, bez pustych imion, teksty mieszczą się w dymku', () => {
  for (const [pula, l] of Object.entries(TEKSTY)) {
    const b = new Prowadzacy(), s = l.map(() => b.powiedz(pula, { ja: 'Ola', min: 10 })); assert.equal(new Set(s).size, l.length, pula);
    for (const t of s) { assert.doesNotMatch(t, /[{}]|undefined/); assert.ok(t.length <= 115, t); }
    for (let i = 0; i < 20; i++) assert.doesNotMatch(new Prowadzacy().powiedz(pula), /null|undefined|[{}]/);
  }
});
test('gra od nowa z pauzy: poczekalnia, ten sam skład, zero punktów, stroje zostają, a stary zegar nie strzela', async () => {
  const { gra, g } = nowa(3); gra.start(); await doGry(gra); g[1].punkty = 80; g[1].akcesoria = ['x']; gra.zapauzuj(); gra.doLobby(); assert.equal(gra.faza, 'lobby'); assert.equal(gra.pauza, null); await spij(120);
  assert.equal(gra.faza, 'lobby'); assert.equal(gra.gracze.length, 3); assert.equal(g[1].punkty, 0); assert.deepEqual(g[1].akcesoria, ['x']); gra.start(); await doGry(gra); assert.equal(gra.faza, 'gra'); gra.stop();
});
test('lista gości: tylko imiona z listy, każde raz, a nowy telefon przejmuje punkty', () => {
  const gra = new Gra({ muzyka: { kategorie: [{ id: 'x' }] }, imiona: ['Ala', 'Olek'] }); assert.match(gra.dolacz('Obcy', 'mokka').blad, /nie ma na liście/);
  const a = gra.dolacz('Ala', 'mokka').gracz; a.punkty = 70; assert.match(gra.dolacz('Ala', 'jacus').blad, /zajęte/);
  const token = a.token; gra.polaczenie(token, false); const w = gra.dolacz('Ala', null).gracz; assert.equal(w.id, a.id); assert.equal(w.punkty, 70); assert.ok(w.online); assert.equal(gra.gracz(token), undefined); assert.equal(gra.gracze.length, 1);
});
// ---- bonusy i nagrody ----
async function wBonusie(id, ile = 3) {
  const { gra, g } = nowa(ile, { tytul: 3, zapowiedz: 5, wynikBonusu: 15, glosowanie: 400, bonusX: 0.02 }); gra.wymus = id; gra.start(); await doGry(gra);
  g[1].punkty = 100; gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 3); g[2].punkty = 0;
  while (gra.faza !== 'bonus') await spij(1); return { gra, g };
}
test('każda minigra: startuje, przyjmuje odpowiedzi, nie zdradza wyniku i gra toczy się dalej', async () => {
  for (const m of MINIGRY) {
    const { gra, g } = await wBonusie(m.id); assert.equal(gra.bonus.m.id, m.id);
    assert.equal(gra.stan().bonus.pytanie, null, 'pytanie dopiero po zapowiedzi');
    while (['tytul', 'zapowiedz', 'odliczanie'].includes(gra.bonus.etap)) await spij(1);
    if (m.typ === 'wystep') while (gra.bonus.etap === 'trwa') await spij(1);
    if (m.typ === 'refleks') while (!gra.bonus.swiatlo) await spij(1);
    assert.equal(gra.stan().bonus.poprawna, undefined); assert.equal(gra.stan().bonus.wynik, undefined);
    const przed = g.map((x) => x.punkty); g.forEach((x, i) => gra.bonusOdpowiedz(x.token, m.typ === 'wybor' || m.typ === 'wystep' ? (i + 1) % gra.bonus.opcje.length : 5));
    while (gra.faza === 'bonus' && gra.bonus.etap !== 'wynik') await spij(1);
    const w = gra.bonus.wynik; assert.ok(w.podpis, m.id); g.forEach((x, i) => assert.equal(x.punkty, Math.max(0, przed[i] + (w.punkty[x.id] || 0)), m.id));
    while (gra.faza === 'bonus') await spij(1); assert.equal(gra.faza, 'losowanie', m.id); gra.stop(); gra.sesja++;
  }
});
test('minigra kończy się sama, gdy nikt nie odpowiada', async () => {
  for (const id of ['petarda', 'balony', 'kalambury', 'sonda', 'quiz', 'karaoke', 'refleks', 'robin', 'szampan', 'liczba', 'kto', 'taniec']) { const { gra } = await wBonusie(id); gra.czasy.glosowanie = 10; for (let i = 0; gra.faza === 'bonus' && i < 500; i++) await spij(2); assert.equal(gra.faza, 'losowanie', id); gra.stop(); gra.sesja++; }
});
test('karaoke: śpiewa ten, kto zgadł, i nie głosuje na siebie', async () => {
  const { gra, g } = await wBonusie('karaoke'); while (gra.bonus.etap !== 'glosowanie') await spij(1); assert.equal(gra.bonus.gwiazda, g[0].id);
  gra.bonusOdpowiedz(g[0].token, 0); assert.deepEqual(gra.bonus.odp, {}); const p = g[0].punkty; gra.bonusOdpowiedz(g[1].token, 0); gra.bonusOdpowiedz(g[2].token, 1); assert.equal(g[0].punkty, p + 80); gra.stop();
});
test('refleks: falstart kosztuje', async () => {
  const { gra, g } = await wBonusie('refleks'); gra.czasy.bonusX = 0.05; while (gra.bonus.etap !== 'trwa') await spij(1);
  gra.bonusOdpowiedz(g[1].token, 1); while (!gra.bonus.swiatlo) await spij(1); gra.bonusOdpowiedz(g[0].token, 1); gra.bonusOdpowiedz(g[2].token, 1); assert.equal(gra.bonus.wynik.punkty[g[1].id], -20); gra.stop();
});
test('utrudnienia: stawka, kara i kradzież', async () => {
  for (const u of UTRUDNIENIA) {
    const { gra, g } = nowa(3); gra.wymus = u.id; gra.start(); await doGry(gra); g[0].punkty = 200; g[1].punkty = 150; assert.equal(gra.stan().runda.mod.id, u.id);
    gra.zglos(g[1].token); gra.odpowiedz(g[1].token, 0); assert.equal(g[1].punkty, u.bezKary ? 150 : Math.max(0, 150 - gra.runda.stawka));
    gra.zglos(g[2].token); const st = gra.runda.stawka; gra.odpowiedz(g[2].token, 3); assert.ok(st <= 100 * u.mnoznik); assert.equal(g[2].punkty, st + (u.kradziez || 0)); assert.equal(g[0].punkty, 200 - (u.kradziez || 0)); gra.stop();
  }
});
test('częstotliwość bonusów zgodna z ustawieniem', () => {
  const { gra } = nowa(4); for (const [b, mini, utr] of [[0, 0, 0], [1, 5, 4], [2, 10, 10]]) {
    gra.ustawienia.bonusy = b; let m = 0, u = 0; for (let nr = 1; nr <= 30; nr++) { gra.nrRundy = nr; if (gra.utrudnienie(nr).id) u++; if (gra.wybierzMinigre()) m++; } assert.deepEqual([m, u], [mini, utr]);
  }
});
test('nagroda: wybór z trzech, zostaje po rewanżu, można zdjąć', async () => {
  const { gra, g } = nowa(); const koniec = () => { g[0].punkty = 1000; gra.final = true; gra.dalej(); while (gra.faza === 'gala') gra.pomin(); }; koniec(); assert.equal(gra.faza, 'koniec'); assert.equal(g[0].oferta.length, 3);
  gra.nagroda(g[1].token, g[0].oferta[0]); assert.equal(g[1].akcesoria.length, 0);
  const id = g[0].oferta[1]; gra.nagroda(g[0].token, id); gra.nagroda(g[0].token, id); gra.doLobby(); assert.deepEqual(g[0].akcesoria, [id]); assert.ok(Object.values(g[0].noszone).includes(id));
  gra.zaloz(g[0].token, id); assert.deepEqual(g[0].noszone, {}); koniec(); assert.ok(!g[0].oferta.includes(id)); gra.doLobby(); assert.equal(g[0].akcesoria.length, 2);
});
test('pytania: komplet i bez powtórzonych odpowiedzi', () => {
  for (const q of QUIZ) { assert.equal(q.length, 5); assert.equal(new Set(q).size, 5, q[0]); } assert.equal(new Set(EMOJI.map((e) => e[1])).size, EMOJI.length);
  for (const p of PRAWDA) assert.equal(typeof p[1], 'boolean'); for (const l of LICZBY) assert.ok(Number.isInteger(l[1]));
});
test('pauza zatrzymuje zegar, punkty i odpowiedzi, a potem wszystko rusza dalej', async () => {
  const { gra, g } = nowa(3); gra.start(); await doGry(gra); gra.zapauzuj(); const m = gra.minelo; await spij(450);
  assert.equal(gra.faza, 'gra'); assert.equal(gra.minelo, m); assert.equal(gra.zglos(g[0].token), false);
  g.forEach((x) => gra.polaczenie(x.token, false)); g.forEach((x) => gra.polaczenie(x.token, true)); assert.equal(gra.faza, 'gra'); assert.ok(gra.pauza);
  gra.wznow(); assert.ok(gra.zglos(g[0].token)); gra.zapauzuj(); gra.odpowiedz(g[0].token, 3); await spij(100); assert.equal(gra.faza, 'odpowiedz');
  gra.wznow(); gra.odpowiedz(g[0].token, 3); assert.equal(gra.faza, 'wynik'); gra.zapauzuj(); await spij(50); assert.equal(gra.faza, 'wynik'); gra.wznow(); while (gra.faza === 'wynik') await spij(5); gra.stop();
});
test('pauza podczas losowania nie gubi rundy', async () => {
  const { gra } = nowa(); gra.start(); while (!gra.runda) await spij(1); gra.zapauzuj(); gra.tvGotowe(gra.runda.audio); await spij(40); assert.equal(gra.faza, 'losowanie');
  gra.wznow(); for (let i = 0; gra.faza !== 'gra' && i < 50; i++) await spij(5); assert.equal(gra.faza, 'gra'); gra.stop();
});
test('petarda: podaje tylko trzymający, wybuch kosztuje', async () => {
  const { gra, g } = await wBonusie('petarda'); while (gra.bonus.etap !== 'trwa') await spij(1);
  const kto = g.find((x) => x.id === gra.bonus.trzyma), inny = g.find((x) => x !== kto); gra.bonusOdpowiedz(inny.token, 1); assert.equal(gra.bonus.trzyma, kto.id);
  gra.bonusOdpowiedz(kto.token, 1); assert.notEqual(gra.bonus.trzyma, kto.id); const t = g.find((x) => x.id === gra.bonus.trzyma); gra.polaczenie(t.token, false); assert.notEqual(gra.bonus.trzyma, t.id); gra.stop();
});
test('hasło do kalamburów i liczba balonów nie wyciekają na telefony', async () => {
  const { gra, g } = await wBonusie('kalambury'); while (gra.bonus.etap !== 'trwa') await spij(1); const b = gra.bonus;
  for (const x of g) assert.equal(gra.tajne(x.token), x.id === b.gwiazda ? b.tajne : null); assert.equal(gra.stan().bonus.tajne, undefined); gra.stop();
  const z = await wBonusie('balony'); while (z.gra.bonus.etap !== 'trwa') await spij(1); assert.equal(z.gra.stan().bonus.balony, undefined); assert.ok(z.gra.stan(true).bonus.balony); z.gra.stop();
});
test('każda runda zaczyna się od odliczania, a pudło nie odlicza od nowa', async () => {
  const fazy = []; const { gra, g } = nowa(2, { odliczanie: 30 }); gra.zmiana = () => { const f = gra.faza + (gra.bonus?.etap || ''); if (fazy.at(-1) !== f) fazy.push(f); };
  gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 0); assert.deepEqual(fazy, ['losowanie', 'odliczanie', 'gra', 'odpowiedz', 'gra']); gra.stop();
  const z = await wBonusie('quiz'); while (z.gra.bonus.etap !== 'odliczanie') await spij(1); assert.equal(z.gra.stan().bonus.pytanie, null); z.gra.stop();
});

test('gala: każdy dostaje jeden tytuł, ostatni wychodzi pierwszy', () => {
  for (const ile of [1, 2, 5, 6, 7, 10]) for (let k = 0; k < 40; k++) {
    const l = Array.from({ length: ile }, (_, i) => { const s = nowyStat(), n = (x) => Math.floor(Math.random() * x); if (k % 3) Object.assign(s, { zgloszenia: n(4), trafienia: n(4), pudla: n(4), czas: 900 + n(9000), tanio: n(90), bonus: n(90), lup: n(40), rzuty: n(9), oberwal: n(9), serca: n(5), kat: { 'Disco polo': n(4) } }); return { id: 'i' + i, nick: 'N' + i, zwierzak: 'geralt', punkty: i * 10, stat: s }; });
    const e = gala(l), t = e.flat(); assert.equal(t.length, ile); assert.equal(new Set(t.map((x) => x.id)).size, ile); assert.equal(new Set(t.map((x) => x.nazwa)).size, ile); assert.ok(e.length <= 5); assert.equal(t[0].id, 'i0'); assert.equal(t.at(-1).id, 'i' + (ile - 1));
    for (const x of t) assert.ok(x.nazwa && x.opis && !/undefined|NaN|Infinity|null/.test(x.nazwa + x.opis), x.opis);
  }
});
test('finał: po przekroczeniu mety jeszcze jedna piosenka za potrójne punkty i na niej koniec', async () => {
  const { gra, g } = nowa(2, { utwor: 29000 }); gra.ustawienia.cel = 500; gra.start(); await doGry(gra); g[0].punkty = 495; g[1].punkty = 300; gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 3); assert.ok(g[0].punkty >= 500);
  while (gra.faza !== 'losowanie') await spij(2); assert.ok(gra.stan().final); await doGry(gra); assert.equal(gra.runda.mod.id, 'final'); gra.zglos(g[1].token); assert.equal(gra.runda.stawka, 300); gra.odpowiedz(g[1].token, 3);
  while (gra.faza !== 'koniec') await spij(5); assert.equal(gra.zwyciezca, g[1].id); assert.equal(gra.nrRundy, 2); gra.doLobby(); assert.equal(gra.final, false);
  gra.start(); await doGry(gra); gra.final = true; g[0].punkty = 505; gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 1); gra.wynik(null); while (gra.faza !== 'koniec') await spij(5); // spadek pod metę w finale też kończy grę
});
test('świnia: po cichu na zgadującego, zasłania odpowiedzi, nic nie kosztuje punktów i znika z końcem piosenki', async () => {
  const { gra, g } = nowa(3, { odpowiedz: 400, plama: 60, swinka: 90, utwor: 29000, rzut: 0 }), [a, b, c] = g; gra.start(); await doGry(gra); for (const x of g) x.moce = { swinia: 1 };
  assert.equal(gra.rzut(b.token, 'swinia', a.id), null, 'dopiero gdy ktoś zgaduje'); assert.equal(b.moce.swinia, 1); a.punkty = 300; gra.zglos(a.token); assert.equal(gra.rzut(b.token, 'swinia', c.id), null);
  const z = gra.rzut(b.token, 'swinia', a.id); assert.deepEqual(z, { typ: 'rzut', w: a.id, co: 'swinia', moc: true, ile: 90 }, 'bez nadawcy'); assert.equal(gra.stan().runda.swinia, a.id); assert.ok(!JSON.stringify(gra.stan().runda).includes(b.id)); assert.equal(gra.rzut(c.token, 'swinia', a.id), null, 'jedna naraz');
  const st = gra.runda.stawka; gra.odpowiedz(a.token, 0); assert.deepEqual([a.punkty, b.punkty, b.stat.swinie], [300 - st, 0, 1]); gra.wynik(null); gra.poBonusie = true; gra.pomin(); await doGry(gra); assert.equal(gra.stan().runda.swinia, null);
  gra.steruj({ przelacz: 'swinia' }); gra.zglos(c.token); assert.equal(gra.rzut(c.token, 'swinia', c.id), null); assert.equal(gra.rzut(b.token, 'swinia', c.id), null); gra.stop();
});
test('kapelusze i pudełka: da się je wyśledzić, a telefon nic nie zdradza', async () => {
  for (const id of ['kapelusze', 'prezent']) for (let i = 0; i < 40; i++) {
    const m = MINIGRY.find((x) => x.id === id), b = m.start(), rz = [...b.pokaz.zaw]; for (const [x, y] of b.pokaz.ruchy) { assert.notEqual(x, y); [rz[x], rz[y]] = [rz[y], rz[x]]; } if (id === 'prezent') assert.deepEqual(rz, b.w); else assert.equal(rz[b.poprawna], 40); }
  const { gra, g } = nowa(3, { bonusX: 0.01, odliczanie: 10, zapowiedz: 10, utwor: 29000 }); gra.wymus = 'kapelusze'; gra.start(); await doGry(gra); gra.wynik(null); while (gra.bonus?.etap !== 'pokaz') await spij(1);
  assert.equal(gra.stan().bonus.pokaz, undefined); assert.ok(gra.stan(true).bonus.pokaz.ruchy.length); gra.bonusOdpowiedz(g[0].token, 1); assert.deepEqual(gra.bonus.odp, {}, 'przed mieszaniem nie ma wyboru'); while (gra.bonus.etap !== 'trwa') await spij(1);
  assert.equal(gra.stan().bonus.pokaz, undefined); for (const x of g) gra.bonusOdpowiedz(x.token, gra.bonus.poprawna); assert.equal(gra.bonus.etap, 'wynik'); assert.equal(gra.stan(true).bonus.wybory[gra.bonus.poprawna].length, 3); assert.equal(g[0].punkty, 40); gra.stop();
});
test('piosenki: poziom „same znane” bierze najpopularniejsze, zmiana działa od razu', async () => {
  const m = new Muzyka({ atrapa: true }); for (const k of m.katalog) { assert.ok(k.utwory.every((u) => Number.isInteger(u.p)), k.id); const z = wgPoziomu(k.utwory, 0), min = Math.min(...z.map((u) => u.p)); assert.ok(z.length >= 25 && z.length <= wgPoziomu(k.utwory, 1).length); assert.ok(k.utwory.filter((u) => u.p > min).every((u) => z.includes(u))); assert.equal(wgPoziomu(k.utwory, 2).length, k.utwory.length); }
  const id = 'polski-rock', zn = new Set(wgPoziomu(m.katalog.find((k) => k.id === id).utwory, 0)); for (let i = 0; i < 80; i++) assert.ok(zn.has((await m.losuj([id], 0)).utwor));
  const gra = new Gra({ muzyka: m }); assert.equal(gra.stan().ster.piosenki, 0); gra.przygotuj(); gra.steruj({ piosenki: 2 }); assert.equal(gra.nastepna, null); assert.equal(gra.ster.piosenki, 2);
});
test('po pudle zegar piosenki czeka na komentarz, a TV może skrócić przerwę', async () => {
  const { gra, g } = nowa(3, { utwor: 29000, poPudle: 5000 }); gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 0); const m = gra.minelo; await spij(60);
  assert.equal(gra.faza, 'gra'); assert.equal(gra.minelo, m); assert.ok(gra.stan().runda.przerwa > 4000); gra.zapauzuj(); assert.ok(gra.pauza.zostalo <= 29000); gra.wznow(); assert.equal(gra.stan().runda.przerwa, 0);
  gra.zglos(g[1].token); gra.odpowiedz(g[1].token, 0); gra.grajDalej(); await spij(40); assert.equal(gra.stan().runda.przerwa, 0); assert.ok(gra.minelo >= m + 30); assert.ok(gra.zglos(g[2].token)); gra.stop();
});
test('po odpowiedzi „Dalej” klika ten, kto zgadywał, a bez kliknięcia piosenka leci dłużej', async () => {
  const { gra, g } = nowa(3, { wynik: 1000, sluchanie: 3000 }); const ile = () => gra.koniecFazy - Date.now(); gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 0); gra.zglos(g[1].token); gra.odpowiedz(g[1].token, 3);
  assert.equal(gra.stan().runda.decyduje, g[1].id); assert.ok(ile() > 2500); assert.ok(gra.mozeDalej(g[1])); assert.ok(!gra.mozeDalej(g[0])); gra.pomin(); assert.equal(gra.faza, 'losowanie');
  await doGry(gra); gra.zglos(g[2].token); gra.odpowiedz(g[2].token, 0); gra.wynik(null); assert.ok(gra.mozeDalej(g[2])); gra.pomin(); await doGry(gra); gra.wynik(null); assert.equal(gra.stan().runda.decyduje, null); assert.ok(ile() <= 1000); gra.stop();
});
test('brak internetu w trakcie gry: punkty zostają i gra sama rusza dalej', async () => {
  const { gra, g } = nowa(2, { ponow: 10 }); const los = gra.muzyka.losuj; gra.start(); await doGry(gra); g[0].punkty = 200; gra.nastepna = null; gra.muzyka.losuj = async () => { throw new Error('brak sieci'); }; gra.wynik(null); gra.pomin();
  await spij(40); assert.equal(gra.faza, 'losowanie'); assert.equal(gra.blad, 'brak sieci'); assert.equal(g[0].punkty, 200); gra.zapauzuj(); gra.wznow(); gra.muzyka.losuj = los; await doGry(gra); assert.equal(gra.blad, null); assert.equal(g[0].punkty, 200); gra.stop();
});
test('zgłoszenie i powrót z innego telefonu nie zawiesza gry', async () => {
  const { gra } = nowa(1, { odpowiedz: 40 }); gra.imiona = ['A']; const a = gra.dolacz('A', ZWIERZAKI[5].id).gracz; gra.start(); await doGry(gra); gra.zglos(a.token); gra.polaczenie(a.token, false); assert.equal(gra.dolacz('A', ZWIERZAKI[5].id).gracz, a);
  await spij(80); assert.notEqual(gra.faza, 'odpowiedz'); gra.stop();
});
test('usunięcie zgadującego w czasie pauzy nie zawiesza gry', async () => {
  const { gra, g } = nowa(2, { odpowiedz: 30 }); gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.zapauzuj(); gra.usun(g[0].id); assert.ok(gra.pauza); gra.wznow(); await spij(60); assert.notEqual(gra.faza, 'odpowiedz'); gra.stop();
});
test('sterowanie: prowadzi admin, a wyłączone minigry i bonusy nie wypadają', async () => {
  const { gra, g } = nowa(4); gra.admini = [g[2].nick]; assert.equal(gra.lider, g[2]); assert.ok(gra.mozeStart(g[2])); assert.ok(!gra.mozeStart(g[0])); assert.ok(!gra.mozeStart(null, true)); gra.polaczenie(g[2].token, false); assert.ok(!gra.mozeStart(g[0])); assert.ok(gra.mozeStart(null, true)); assert.equal(gra.lider, g[0]); gra.polaczenie(g[2].token, true); assert.equal(gra.lider, g[2]);
  gra.steruj({ gadanie: 0, tempo: 2, glosnosc: 7, bonusy: 2, przelacz: 'nie-ma' }); assert.deepEqual(gra.ster, { gadanie: 0, glosnosc: 1, tempo: 2, piosenki: 0, wylaczone: [] }); assert.equal(gra.ustawienia.bonusy, 2);
  gra.steruj({ wszystkie: 'minigra' }); gra.nrRundy = 3; assert.equal(gra.wybierzMinigre(), null); gra.steruj({ przelacz: 'quiz' }); for (let i = 0; i < 30; i++) assert.equal(gra.wybierzMinigre().id, 'quiz');
  gra.steruj({ wszystkie: 'bonus' }); assert.equal(gra.utrudnienie(2).id, undefined); gra.steruj({ przelacz: 'turbo' }); for (let i = 0; i < 30; i++) assert.equal(gra.utrudnienie(2).id, 'turbo');
  gra.start(); await doGry(gra); gra.wynik(null); assert.ok(!gra.wolno('swinia')); gra.steruj({ wszystkie: 'bonus' }); gra.steruj({ wszystkie: 'bonus' }); assert.ok(gra.wolno('swinia')); gra.stop();
});
test('po pudle pauza w następnej piosence, ale nigdy dla wszystkich i nie w finale', async () => {
  const { gra, g } = nowa(3, { utwor: 29000 }), [a, b, c] = g, dalej = async () => { gra.wynik(null); gra.poBonusie = true; gra.pomin(); await doGry(gra); }, zle = (x) => { assert.ok(gra.zglos(x.token)); gra.odpowiedz(x.token, 0); }; gra.start(); await doGry(gra);
  a.punkty = 60; b.punkty = 500; gra.zglos(a.token); const st = gra.runda.stawka; gra.odpowiedz(a.token, 0); assert.equal(a.punkty, 0); gra.zglos(b.token); gra.odpowiedz(b.token, 0); assert.equal(b.punkty, 500 - st);
  await dalej(); assert.deepEqual(gra.stan().runda.pauzuje, [a.id, b.id]); assert.equal(gra.zglos(a.token), false); gra.zglos(c.token); gra.odpowiedz(c.token, 0); assert.equal(gra.faza, 'wynik'); gra.poBonusie = true; gra.pomin(); await doGry(gra); assert.deepEqual(gra.runda.odpadli, [c.id]);
  zle(a); zle(b); gra.poBonusie = true; gra.polaczenie(c.token, false); await dalej(); assert.deepEqual(gra.runda.odpadli, [], 'ktoś musi grać'); gra.polaczenie(c.token, true);
  zle(a); b.punkty = 1000; await dalej(); assert.ok(gra.final); assert.deepEqual(gra.runda.odpadli, []); gra.stop();
});
test('minirunda rusza od razu, gdy wszyscy klikną „Gotowe!”', async () => {
  const { gra, g } = nowa(3, { zapowiedz: 5000, odliczanie: 20 }); gra.wymus = 'quiz'; gra.start(); await doGry(gra); gra.wynik(null); while (gra.bonus?.etap !== 'zapowiedz') await spij(2);
  gra.gotowy(g[0].token); gra.gotowy(g[0].token); gra.gotowy(g[1].token); assert.equal(gra.bonus.etap, 'zapowiedz'); assert.equal(gra.stan().bonus.gotowi.length, 2); gra.polaczenie(g[2].token, false); assert.equal(gra.bonus.etap, 'odliczanie'); while (gra.bonus.etap !== 'trwa') await spij(2); gra.stop();
});
test('zemsta: ostatnie miejsce kradnie, ucisza albo podwaja', async () => {
  for (const v of [0, 1, 2]) {
    const { gra, g } = nowa(3, { zemsta: 5, wynikBonusu: 20, utwor: 29000 }); const [a, b, c] = g; gra.start(); await doGry(gra); gra.nrRundy = 5; a.punkty = 300; b.punkty = 200; c.punkty = 20; gra.wynik(null); while (gra.bonus?.etap !== 'trwa') await spij(2);
    assert.equal(gra.bonus.m.id, 'zemsta'); gra.bonusOdpowiedz(a.token, v); assert.equal(gra.bonus.etap, 'trwa'); gra.bonusOdpowiedz(c.token, v); assert.equal(gra.bonus.etap, 'wynik');
    if (v === 0) assert.deepEqual([a.punkty, c.punkty], [250, 70]); await doGry(gra); assert.equal(gra.zglos(a.token), v !== 1); if (v === 1) assert.equal(gra.runda.uciszony, a.id);
    if (v === 2) { gra.odpowiedz(a.token, 0); gra.zglos(c.token); assert.equal(gra.runda.stawka, 200); } gra.stop();
  }
});
test('gala jest między ostatnią piosenką a podium', async () => {
  const { gra, g } = nowa(2, { gala: 40 }); gra.ustawienia.cel = 10; const zacznij = gra.nowaRunda.bind(gra); gra.nowaRunda = () => { gra.final = true; return zacznij(); }; gra.start(); await doGry(gra); gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 3); while (gra.faza === 'wynik') await spij(2);
  assert.equal(gra.faza, 'gala'); assert.equal(gra.zwyciezca, null); assert.ok(!('stat' in gra.stan().gracze[0])); gra.pomin(); assert.equal(gra.gala.nr, 1); while (gra.faza === 'gala') await spij(3);
  assert.equal(gra.faza, 'koniec'); assert.equal(gra.zwyciezca, g[0].id); assert.equal(g[0].wygrane, 1); gra.doLobby(); assert.equal(gra.gala, null);
});
test('północ zatrzymuje grę, składa każdemu inne życzenia i oddaje grę w tym samym miejscu', async () => {
  const { gra, g } = nowa(3, { przedPolnoca: 60, utwor: 3000 }); gra.start(); await doGry(gra); gra.ustawPolnoc(Date.now() + 500); assert.equal(gra.polnoc, null); gra.ustawPolnoc(Date.now() + 50);
  assert.equal(gra.polnoc.etap, 'przed'); assert.ok(gra.pauza); const m = gra.minelo; gra.koniecPolnocy(); assert.ok(gra.polnoc, 'prawdziwej północy nie da się przeskoczyć'); assert.equal(gra.zglos(g[0].token), false);
  await spij(70); gra.tykaj(); const p = gra.stan().polnoc; assert.equal(p.etap, 'po'); assert.equal(new Set(Object.values(p.zyczenia)).size, 3); assert.equal(gra.minelo, m);
  gra.koniecPolnocy(); assert.equal(gra.polnoc, null); assert.equal(gra.faza, 'gra'); assert.ok(gra.minelo - m < 30); assert.ok(gra.oPolnocy > Date.now()); assert.ok(gra.zglos(g[0].token)); gra.stop();
  assert.equal(najblizszyNowyRok(new Date(2026, 11, 31, 23, 59, 59).getTime()), new Date(2027, 0, 1).getTime());
});
test('północ w poczekalni nie psuje startu gry', async () => {
  const { gra } = nowa(1, { przedPolnoca: 60 }); gra.ustawPolnoc(Date.now(), true); assert.equal(gra.polnoc.etap, 'po'); gra.start(); assert.equal(gra.faza, 'lobby'); gra.koniecPolnocy(); gra.start(); assert.equal(gra.faza, 'losowanie'); await doGry(gra); gra.stop();
});
test('moce: co 3 rundy każdy dostaje jedną, zbierają się, a wyłączone nie wypadają', async () => {
  const { gra, g } = nowa(3, { utwor: 29000 }), ile = (x) => Object.values(x.moce).reduce((a, b) => a + b, 0); gra.start(); await doGry(gra); assert.deepEqual(g.map(ile), [1, 1, 1]);
  for (const n of [1, 1, 2]) { gra.wynik(null); gra.bonus = null; gra.poBonusie = true; gra.pomin(); await doGry(gra); assert.equal(ile(g[0]), n); }
  const p = gra.dolacz('Późny', ZWIERZAKI[7].id).gracz; assert.equal(ile(p), 1); gra.steruj({ przelacz: 'rzuty' }); for (let i = 0; i < 12; i++) gra.dajMoc(p); assert.ok(p.moce.swinia >= 12); gra.steruj({ przelacz: 'swinia' }); const n = ile(p); gra.dajMoc(p); assert.equal(ile(p), n);
  gra.doLobby(); gra.start(); await doGry(gra); assert.equal(ile(g[0]), 0); gra.stop();
});
test('moce na zgadującego: pomidor, kapeć, konfetti, serce', async () => {
  const { gra, g } = nowa(4, { rzut: 0, odpowiedz: 300, plama: 60, utwor: 29000 }); gra.start(); await doGry(gra); const [a, b, c, d] = g, r = gra.runda; for (const x of g) x.moce = { pomidor: 1, kapec: 1, serce: 1 }; d.moce = { konfetti: 2 };
  assert.equal(gra.rzut(b.token, 'pomidor', a.id), null); assert.equal(gra.rzut(b.token, 'kapec', a.id).moc, false); assert.equal(b.moce.kapec, 1, 'zabawa nic nie kosztuje'); gra.zglos(a.token);
  const dobra = r.opcje[r.poprawna], bylo = r.poprawna; assert.equal(gra.rzut(b.token, 'konfetti', a.id), null, 'nie ma tej mocy'); assert.ok(gra.rzut(b.token, 'kapec', a.id).moc); assert.notEqual(r.poprawna, bylo); assert.equal(r.opcje[r.poprawna], dobra); assert.equal(new Set(r.opcje).size, 8); assert.equal(b.moce.kapec, undefined);
  assert.equal(gra.rzut(c.token, 'kapec', a.id), null, 'dwa razy to samo'); assert.ok(gra.rzut(c.token, 'serce', a.id)); assert.equal(r.zdjete.length, 2); assert.ok(!r.zdjete.includes(dobra)); assert.equal(gra.rzut(d.token, 'konfetti', a.id), null, 'limit dwóch'); assert.equal(d.moce.konfetti, 2);
  assert.ok(!('poprawna' in gra.stan().runda)); c.punkty = 0; gra.odpowiedz(a.token, r.poprawna); assert.equal(c.punkty, 20); assert.equal(a.punkty, r.stawka);
  gra.pomin(); await doGry(gra); gra.zglos(c.token); assert.deepEqual([gra.runda.efekty, gra.runda.zdjete], [[], []]); assert.ok(gra.rzut(d.token, 'konfetti', c.id)); assert.equal(d.moce.konfetti, 1); gra.koniecFazy = Date.now() + 50; assert.equal(gra.rzut(b.token, 'pomidor', c.id), null, 'za późno'); assert.equal(b.moce.pomidor, 1); gra.stop();
});
test('rzuty: limit, cele i statystyki', async () => {
  const { gra, g } = nowa(2, { rzut: 30 }); const [a, b] = g; assert.equal(gra.rzut(a.token, 'pomidor', a.id), null); assert.equal(gra.rzut(a.token, 'cegla', b.id), null); assert.equal(gra.rzut('obcy', 'serce', b.id), null); assert.equal(gra.rzut(a.token, 'serce', 'nikt'), null);
  assert.equal(gra.rzut(a.token, 'pomidor', b.id).w, b.id); assert.equal(gra.rzut(a.token, 'pomidor', b.id), null); assert.ok(gra.rzut(b.token, 'serce', a.id)); await spij(35); assert.ok(gra.rzut(a.token, 'kapec', 'baltazar'));
  assert.deepEqual([a.stat.rzuty, b.stat.oberwal, a.stat.serca], [2, 1, 1]);
});
test('własna playlista: dodanie, gra, za krótka, usunięcie', async () => {
  const m = new Muzyka({ atrapa: true }), gra = new Gra({ muzyka: m }), ile = m.kategorie.length;
  assert.equal((await m.szukajPlaylist('https://www.deezer.com/pl/playlist/11111?utm=1'))[0].id, '11111'); assert.equal((await m.szukajPlaylist('hity')).length, 2); await assert.rejects(m.szukajPlaylist('https://example.com/x'), /nie jest link/); await assert.rejects(m.dodajPlayliste('22222'), /Za mało/); await assert.rejects(m.dodajPlayliste('../x'), /rozpoznaję/);
  const k = await gra.playlista('11111'); assert.equal(k.ile, 36); assert.deepEqual(gra.ustawienia.kategorie, ['pl11111']); await gra.playlista('11111'); assert.equal(m.kategorie.length, ile + 1);
  const r = await m.losuj(['pl11111']); assert.equal(r.opcje.length, 8); assert.equal(new Set(r.opcje).size, 8); gra.usunPlayliste('pl11111'); assert.equal(m.kategorie.length, ile); assert.equal(gra.ustawienia.kategorie.length, ile); gra.usunPlayliste(m.kategorie[0].id); assert.equal(m.kategorie.length, ile);
});
test('życzenia: starczy dla wszystkich, bez powtórek', () => { assert.ok(new Set(ZYCZENIA).size >= 10); assert.ok(ZYCZENIA.every((z) => z.length <= 90)); });
