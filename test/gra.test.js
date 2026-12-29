import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Gra, punktyPo, KARA } from '../server/game.js';
import { MINIGRY, UTRUDNIENIA } from '../server/bonusy.js';
import { QUIZ, EMOJI, PRAWDA, LICZBY } from '../data/pytania.js';
import { Muzyka, dobierzOpcje } from '../server/music.js';
import { cleanTitle, norm } from '../server/titles.js';
import { TEKSTY, Prowadzacy } from '../public/teksty.js';
import { ZWIERZAKI } from '../public/zwierzaki.js';

const spij = (ms) => new Promise((r) => setTimeout(r, ms));
const runda = (n) => ({ kategoria: { id: 'x' }, utwor: { w: 'W', t: 'T' + n }, audio: '/audio/' + n, opcje: [...'abcdefgh'], poprawna: 3 });
function nowa(ile = 2, czasy = {}) {
  let n = 0;
  const gra = new Gra({ muzyka: { kategorie: [{ id: 'x' }, { id: 'y' }], losuj: async () => runda(++n) }, czasy: { losowanie: 5, utwor: 400, odpowiedz: 60, wynik: 20, czekajNaTv: 300, ...czasy } });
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
  gra.odpowiedz(g[0].token, 0); assert.equal(g[0].punkty, 50 - KARA); assert.equal(gra.faza, 'gra'); assert.equal(gra.zglos(g[0].token), false);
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
test('losowanie nigdy nie zawodzi, a kategorie wypadają po równo', async () => {
  const m = new Muzyka(); m.pobierz = async () => ({}); const ile = {}; const ids = m.kategorie.map((k) => k.id);
  for (let i = 0; i < 5000; i++) { const k = (await m.losuj(ids)).kategoria.id; ile[k] = (ile[k] || 0) + 1; }
  for (const id of ids) assert.ok(ile[id] > 380 && ile[id] < 620, id + ' ' + ile[id]);
});
test('prowadzący: bez powtórek, bez pustych imion, teksty mieszczą się w dymku', () => {
  const b = new Prowadzacy(); const d = { ja: 'Ola', ktos: 'Kuba', lider: 'Ewa', ogon: 'Jan', pkt: 90 };
  for (const [pula, l] of Object.entries(TEKSTY)) {
    const s = l.map(() => b.powiedz(pula, d)); assert.equal(new Set(s).size, l.length, pula);
    for (const t of s) { assert.doesNotMatch(t, /[{}]|undefined/); assert.ok(t.length <= 115, t); }
  }
  for (let i = 0; i < 200; i++) for (const pula of ['zaczepka', 'losowanie', 'nikt', 'gra', 'graDlugo']) assert.doesNotMatch(new Prowadzacy().powiedz(pula, { lider: null, ogon: null }), /null|undefined|[{}]/);
});
// ---- bonusy i nagrody ----
async function wBonusie(id, ile = 3) {
  const { gra, g } = nowa(ile, { zapowiedz: 5, wynikBonusu: 15, glosowanie: 400, bonusX: 0.02 }); gra.wymus = id; gra.start(); await doGry(gra);
  g[1].punkty = 100; gra.zglos(g[0].token); gra.odpowiedz(g[0].token, 3); g[2].punkty = 0;
  while (gra.faza !== 'bonus') await spij(1); return { gra, g };
}
test('każda minigra: startuje, przyjmuje odpowiedzi, nie zdradza wyniku i gra toczy się dalej', async () => {
  for (const m of MINIGRY) {
    const { gra, g } = await wBonusie(m.id); assert.equal(gra.bonus.m.id, m.id);
    assert.equal(gra.stan().bonus.pytanie, null, 'pytanie dopiero po zapowiedzi');
    while (gra.bonus.etap === 'zapowiedz') await spij(1);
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
  for (const id of ['quiz', 'karaoke', 'refleks', 'robin', 'szampan', 'liczba', 'kto', 'taniec']) { const { gra } = await wBonusie(id); gra.czasy.glosowanie = 10; for (let i = 0; gra.faza === 'bonus' && i < 500; i++) await spij(2); assert.equal(gra.faza, 'losowanie', id); gra.stop(); gra.sesja++; }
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
    gra.zglos(g[1].token); gra.odpowiedz(g[1].token, 0); assert.equal(g[1].punkty, 150 - u.kara);
    gra.zglos(g[2].token); const st = gra.runda.stawka; gra.odpowiedz(g[2].token, 3); assert.ok(st <= 100 * u.mnoznik); assert.equal(g[2].punkty, st + (u.kradziez || 0)); assert.equal(g[0].punkty, 200 - (u.kradziez || 0)); gra.stop();
  }
});
test('częstotliwość bonusów zgodna z ustawieniem', () => {
  const { gra } = nowa(4); for (const [b, mini, utr] of [[0, 0, 0], [1, 5, 4], [2, 10, 10]]) {
    gra.ustawienia.bonusy = b; let m = 0, u = 0; for (let nr = 1; nr <= 30; nr++) { gra.nrRundy = nr; if (gra.utrudnienie(nr).id) u++; if (gra.wybierzMinigre()) m++; } assert.deepEqual([m, u], [mini, utr]);
  }
});
test('nagroda: wybór z trzech, zostaje po rewanżu, można zdjąć', async () => {
  const { gra, g } = nowa(); g[0].punkty = 1000; gra.dalej(); assert.equal(gra.faza, 'koniec'); assert.equal(g[0].oferta.length, 3);
  gra.nagroda(g[1].token, g[0].oferta[0]); assert.equal(g[1].akcesoria.length, 0);
  const id = g[0].oferta[1]; gra.nagroda(g[0].token, id); gra.nagroda(g[0].token, id); gra.doLobby(); assert.deepEqual(g[0].akcesoria, [id]); assert.ok(Object.values(g[0].noszone).includes(id));
  gra.zaloz(g[0].token, id); assert.deepEqual(g[0].noszone, {}); g[0].punkty = 1000; gra.dalej(); assert.ok(!g[0].oferta.includes(id)); gra.doLobby(); assert.equal(g[0].akcesoria.length, 2);
});
test('pytania: komplet i bez powtórzonych odpowiedzi', () => {
  for (const q of QUIZ) { assert.equal(q.length, 5); assert.equal(new Set(q).size, 5, q[0]); } assert.equal(new Set(EMOJI.map((e) => e[1])).size, EMOJI.length);
  for (const p of PRAWDA) assert.equal(typeof p[1], 'boolean'); for (const l of LICZBY) assert.ok(Number.isInteger(l[1]));
});
