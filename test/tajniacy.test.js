import test from 'node:test'; import assert from 'node:assert/strict';
import { Tajniacy, inna, PAS } from '../server/tajniacy.js'; import { SLOWA, OBRAZKI } from '../data/slowa.js'; import { ZWIERZAKI } from '../public/zwierzaki.js';
const spij = (ms) => new Promise((r) => setTimeout(r, ms));
function nowa(ile = 6, o = {}) { const t = new Tajniacy({ namysl: 10, ...o }); const g = Array.from({ length: ile }, (_, i) => t.dolacz('G' + i, ZWIERZAKI[i].id).gracz); return { t, g }; }
const szef = (t, d = t.tura) => t.gracze.find((g) => g.id === t.szefowie[d]), pole = (t, rola) => t.karty.findIndex((k) => k.rola === rola && !k.odkryta);
async function strzal(t, i) { for (const g of t.zgadujacy()) t.glosuj(g.token, i); await spij(25); }
test('lista: dość słów i obrazków, krótkie, bez powtórek', () => { assert.ok(new Set(SLOWA).size >= 400); assert.equal(new Set(SLOWA).size, SLOWA.length, SLOWA.filter((x, i) => SLOWA.indexOf(x) !== i).join()); assert.ok(SLOWA.every((x) => x.length <= 12), SLOWA.filter((x) => x.length > 12).join()); assert.ok(OBRAZKI.length >= 100 && OBRAZKI.every((x) => x.trim() && x !== '\ufe0f')); });
test('rozdanie: 9, 8, 7 i zabójca, równe drużyny, klucz widzi tylko szef', () => {
  const { t, g } = nowa(); assert.equal(t.sklad('c').length, 3); t.start(); const ile = (r) => t.karty.filter((k) => k.rola === r).length; assert.deepEqual([ile(t.tura), ile(inna(t.tura)), ile('o'), ile('z')], [9, 8, 7, 1]); assert.equal(new Set(t.karty.map((k) => k.t)).size, 25);
  assert.ok(t.stan().karty.every((k) => k.rola === null)); for (const x of g) assert.equal(t.stan(x).karty.every((k) => k.rola), t.szef(x)); assert.ok(!JSON.stringify(t.stan(g.find((x) => !t.szef(x)))).includes(g[0].token));
});
test('za mało osób', () => { const { t } = nowa(3); assert.match(t.start(), /co najmniej 2/); assert.equal(t.faza, 'lobby'); });
test('hasło: tylko szef w swojej turze, jedno słowo i nie z planszy', () => {
  const { t } = nowa(); t.start(); assert.ok(t.podajHaslo(szef(t, inna(t.tura)).token, 'xyz', 2)); assert.ok(t.podajHaslo(t.zgadujacy()[0].token, 'xyz', 2)); const s = szef(t).token; assert.match(t.podajHaslo(s, 'dwa słowa', 2), /jedno słowo/); assert.match(t.podajHaslo(s, t.karty[3].t.toUpperCase(), 2), /Za blisko/); assert.match(t.podajHaslo(s, 'qwe', 11), /liczbę/);
  assert.equal(t.podajHaslo(s, 'Qwerty', 2), null); assert.equal(t.haslo.strzaly, 3); t.glosuj(s, 0); assert.deepEqual(t.glosy, {});
});
test('odkrywanie: większość przez chwilę, zmiana zdania zatrzymuje', async () => {
  const { t } = nowa(8, { namysl: 40 }); t.start(); t.podajHaslo(szef(t).token, 'qwerty', 2); const [a, b, c] = t.zgadujacy(), i = pole(t, t.tura); t.glosuj(a.token, i); assert.equal(t.cel, null); t.glosuj(b.token, i); assert.equal(t.cel.i, i); await spij(15); t.glosuj(b.token, i); await spij(50); assert.equal(t.karty[i].odkryta, false);
  t.glosuj(c.token, i); await spij(60); assert.ok(t.karty[i].odkryta); assert.equal(t.haslo.strzaly, 2); assert.deepEqual(t.glosy, {});
});
test('tura: limit strzałów, neutralna i obca kończą, pas dopiero po trafieniu', async () => {
  const { t } = nowa(); t.start(); const d = t.tura; t.podajHaslo(szef(t).token, 'qwerty', 1); await strzal(t, PAS); assert.equal(t.tura, d); await strzal(t, pole(t, d)); assert.equal(t.tura, d); await strzal(t, pole(t, d)); assert.equal(t.tura, inna(d));
  t.podajHaslo(szef(t).token, 'asdfgh', 3); await strzal(t, pole(t, 'o')); assert.equal(t.tura, d); t.podajHaslo(szef(t).token, 'zxcvb', 0); assert.equal(t.haslo.strzaly, null); await strzal(t, pole(t, d)); await strzal(t, PAS); assert.equal(t.tura, inna(d));
  t.podajHaslo(szef(t).token, 'poiuy', 2); await strzal(t, pole(t, d)); assert.equal(t.tura, d); assert.equal(t.zostalo(d), 5);
});
test('koniec: zabójca, komplet i rewanż z nowymi szefami', async () => {
  const { t } = nowa(); t.start(); let d = t.tura; t.podajHaslo(szef(t).token, 'qwerty', 1); await strzal(t, pole(t, 'z')); assert.deepEqual(t.wygrana, { druzyna: inna(d), powod: 'zabojca' }); assert.equal(t.wygrane[inna(d)], 1); assert.ok(t.stan().karty.every((k) => k.rola));
  const s = { ...t.szefowie }; assert.equal(t.start(), null); assert.notEqual(t.szefowie.c, s.c); assert.notEqual(t.szefowie.n, s.n); d = t.tura; t.podajHaslo(szef(t).token, 'qwerty', 10); while (t.faza === 'gra') await strzal(t, pole(t, d)); assert.deepEqual(t.wygrana, { druzyna: d, powod: 'komplet' });
});
test('szefowi pada telefon: zastępstwo, a stary szef już nie zgaduje', () => {
  const { t } = nowa(); t.start(); const s = szef(t), z = t.zgadujacy()[0]; t.przejmij(z.token); assert.equal(szef(t), s); t.polaczenie(s.token, false); t.przejmij(z.token); assert.equal(szef(t), z); t.polaczenie(s.token, true); assert.ok(!t.zgadujacy().includes(s)); assert.ok(t.stan(s).karty.every((k) => !k.rola));
});
test('limit czasu oddaje ruch, a obrazki i mieszane mają po 25 kartek', async () => {
  const { t } = nowa(4, { sekunda: 0.5 }); t.ustaw({ limit: 60, karty: 'mieszane' }); t.start(); const d = t.tura; assert.equal(t.karty.filter((k) => k.e).length, 12); await spij(45); assert.equal(t.tura, inna(d)); t.doLobby(); assert.equal(t.koniecTury, null); t.ustaw({ limit: 0, karty: 'obrazki' }); for (let i = 0; i < 6; i++) { t.start(); assert.ok(t.karty.every((k) => k.e?.length === 2 && k.e[0] !== k.e[1])); t.doLobby(); }
});
