import { QUIZ, EMOJI, PRAWDA, LICZBY, KTO, WYSTEPY, SONDA, TLUMACZ, PRZYSLOWIA, KALAMBURY } from '../data/pytania.js';
import { shuffle } from './music.js';

// ---- piosenki z utrudnieniem ----
// mnoznik: ile razy stawka, bezKary: pudło nic nie kosztuje (zwykle zabiera tyle, o ile się grało), efekt: co TV robi z dźwiękiem
export const UTRUDNIENIA = [
  { id: 'x2', nazwa: 'Podwójna stawka', ikona: '💰', opis: 'Trafienie jest warte dwa razy więcej.', mnoznik: 2 },
  { id: 'vabank', nazwa: 'Va banque', ikona: '🎲', opis: 'Trafienie: trzy razy więcej. Ale pudło też boli trzy razy bardziej!', mnoznik: 3 },
  { id: 'zlodziej', nazwa: 'Złodziej', ikona: '🦝', opis: 'Kto trafi, kradnie jeszcze 50 punktów najbogatszemu rywalowi.', kradziez: 50 },
  { id: 'wspak', nazwa: 'Od tyłu', ikona: '⏪', opis: 'Piosenka leci od końca do początku.', mnoznik: 1.5, efekt: 'wspak' },
  { id: 'turbo', nazwa: 'Turbo', ikona: '🐿️', opis: 'Wszyscy śpiewają jak wiewiórki.', efekt: 'turbo' },
  { id: 'zolw', nazwa: 'Żółwie tempo', ikona: '🐢', opis: 'Magnetofonowi siadają baterie.', efekt: 'zolw' },
  { id: 'sciana', nazwa: 'Impreza u sąsiada', ikona: '🧱', opis: 'Słyszysz to przez ścianę.', mnoznik: 1.5, efekt: 'sciana' },
  { id: 'chwila', nazwa: 'Trzy sekundy', ikona: '⚡', opis: 'Muzyka gra tylko przez trzy sekundy!', mnoznik: 1.5, efekt: 'chwila' },
  { id: 'lazienka', nazwa: 'Koncert w łazience', ikona: '🛁', opis: 'Echo jak pod prysznicem.', efekt: 'lazienka' },
  { id: 'zacina', nazwa: 'Porysowana płyta', ikona: '💿', opis: 'Muzyka co chwilę się urywa.', mnoznik: 1.5, efekt: 'zacina' },
  { id: 'radio', nazwa: 'Radio dziadka', ikona: '📻', opis: 'Fale krótkie, dźwięk jeszcze krótszy.', efekt: 'radio' },
  { id: 'poszampanie', nazwa: 'Po szampanie', ikona: '🥴', opis: 'Melodia trochę się chwieje.', mnoznik: 1.5, efekt: 'poszampanie' },
  { id: 'happyhour', nazwa: 'Happy hour', ikona: '🍹', opis: 'Pudło nic nie kosztuje. Strzelajcie!', bezKary: true },
].map((u) => ({ mnoznik: 1, efekt: null, ...u }));

// Ostatnia piosenka gry, gdy ktoś przekroczy metę
export const FINAL = { id: 'final', nazwa: 'Finałowa piosenka', ikona: '🏁', opis: 'Potrójne punkty! Jeszcze wszystko może się zmienić.', mnoznik: 3, efekt: null };

// ---- minigry między piosenkami ----
const bierz = (gra, klucz, lista) => { const t = (gra.talie[klucz] ||= []); if (!t.length) t.push(...shuffle(lista)); return t.pop(); };
const nazwa = (gra, id) => gra.gracze.find((g) => g.id === id)?.nick || 'Ktoś';
const wpisy = (b) => Object.entries(b.odp).map(([id, o]) => ({ id, ...o })).sort((x, y) => x.kiedy - y.kiedy);
const zPoprawna = (p, w) => { const m = shuffle(w); return { opcje: m.map((t) => ({ t: String(t) })), poprawna: m.indexOf(p) }; };
const trafieni = (pkt, premia = 0) => (gra, b) => {
  const ok = wpisy(b).filter((o) => o.v === b.poprawna);
  return { podpis: b.opcje[b.poprawna].t, komentarz: b.komentarz, punkty: Object.fromEntries(ok.map((o, i) => [o.id, pkt + (i ? 0 : premia)])) };
};
const podium = (lista) => Object.fromEntries(lista.slice(0, 3).map((x, i) => [x.id, [60, 40, 20][i]]));
// Głosy na graczy: ile kto dostał.
const urna = (b) => { const u = {}; for (const o of wpisy(b)) { const id = b.opcje[o.v]?.id; if (id) u[id] = (u[id] || 0) + 1; } return u; };
const naGraczy = (gra) => ({ opcje: gra.polaczeni.map((g) => ({ t: g.nick, id: g.id })) });
const wystep = (id, nazwaW, ikona, muzyka) => ({
  id, nazwa: nazwaW, ikona, opis: 'Wszyscy naraz, przed telewizorem! Potem głosujecie, kto był najlepszy.', typ: 'wystep', muzyka, czas: 20000, moze: (g) => g.polaczeni.length > 2,
  start: (g) => ({ pytanie: bierz(g, id, WYSTEPY[id]), ...naGraczy(g), nieSiebie: true, glosPytanie: 'Kto był najlepszy?' }),
  licz: (g, b) => { const u = urna(b), max = Math.max(0, ...Object.values(u)); const w = Object.keys(u).filter((x) => u[x] === max); return { podpis: w.length ? w.map((x) => nazwa(g, x)).join(' i ') : 'Nikt nie głosował', komentarz: max ? `Głosów: ${max}` : '', punkty: Object.fromEntries(w.map((x) => [x, 60])) }; },
});

// Kubki: n przedmiotów z zawartością, na początku odkrytych, potem kilka zamian miejscami. gdzie[i] = gdzie na końcu stoi przedmiot i.
const kubki = (zaw, zamian, krok) => {
  const n = zaw.length, gdzie = zaw.map((_, i) => i), ruchy = []; let bylo = '';
  while (ruchy.length < zamian) { const [a, b] = shuffle([...Array(n).keys()]), k = [a, b].sort().join(); if (k === bylo) continue; bylo = k; ruchy.push([a, b]); for (let i = 0; i < n; i++) gdzie[i] = gdzie[i] === a ? b : gdzie[i] === b ? a : gdzie[i]; }
  return { gdzie, pokaz: { zaw, ruchy, krok, odkryte: 2400, ms: 2400 + 500 + zamian * krok + 300 } };
};

export const MINIGRY = [
  { id: 'quiz', nazwa: 'Szybki quiz', ikona: '🧠', opis: 'Odpowiadają wszyscy. 40 punktów, a pierwsza dobra odpowiedź 60.', typ: 'wybor', czas: 15000, start: (g) => { const [p, ...w] = bierz(g, 'quiz', QUIZ); return { pytanie: p, ...zPoprawna(w[0], w) }; }, licz: trafieni(40, 20) },
  { id: 'emoji', nazwa: 'Piosenka z emoji', ikona: '🤔', opis: 'Jaki tytuł kryją obrazki?', typ: 'wybor', duze: true, czas: 15000, start: (g) => { const [e, t, pl] = bierz(g, 'emoji', EMOJI); return { pytanie: e, ...zPoprawna(t, [t, ...shuffle(EMOJI.filter((x) => x[2] === pl && x[1] !== t)).slice(0, 3).map((x) => x[1])]) }; }, licz: trafieni(40, 20) },
  { id: 'prawda', nazwa: 'Prawda czy ściema', ikona: '🤥', opis: 'Wierzycie borsukowi w garniturze? 30 punktów.', typ: 'wybor', czas: 12000, start: (g) => { const [p, ok, komentarz] = bierz(g, 'prawda', PRAWDA); return { pytanie: p, komentarz, opcje: [{ t: 'Prawda' }, { t: 'Ściema' }], poprawna: ok ? 0 : 1 }; }, licz: trafieni(30) },
  { id: 'kapelusze', nazwa: 'Trzy kapelusze', ikona: '🎩', opis: 'Pod jednym jest 40 punktów. Patrz na telewizor i nie spuszczaj go z oczu, bo zaraz je pomieszam!', typ: 'wybor', duzeOpcje: true, czas: 9000, start: () => { const zaw = shuffle([40, 0, 0]), { gdzie, pokaz } = kubki(zaw, 7, 620); return { pytanie: 'Pod którym kapeluszem są punkty?', opcje: [{ t: '🎩 Lewy' }, { t: '🎩 Środkowy' }, { t: '🎩 Prawy' }], poprawna: gdzie[zaw.indexOf(40)], pokaz }; }, licz: trafieni(40) },
  { id: 'liczba', nazwa: 'Kto bliżej?', ikona: '🔢', opis: 'Wpisz liczbę. Najbliższa wygrywa 60, druga 40, trzecia 20.', typ: 'liczba', czas: 25000, start: (g) => { const [p, n, j] = bierz(g, 'liczby', LICZBY); return { pytanie: p, liczba: n, jednostka: j }; }, licz: (g, b) => { const l = wpisy(b).sort((x, y) => Math.abs(x.v - b.liczba) - Math.abs(y.v - b.liczba) || x.kiedy - y.kiedy); return { podpis: b.liczba + b.jednostka, komentarz: l[0] ? `Najbliżej: ${nazwa(g, l[0].id)} (${l[0].v}${b.jednostka})` : 'Nikt nie odpowiedział', punkty: podium(l) }; } },
  { id: 'kto', nazwa: 'Kto z nas najpewniej…', ikona: '👉', opis: 'Głosujcie zgodnie z tłumem: kto wskaże zwycięzcę, dostaje 30 punktów.', typ: 'wybor', czas: 15000, moze: (g) => g.polaczeni.length > 2, start: (g) => ({ pytanie: `Kto z nas najpewniej ${bierz(g, 'kto', KTO)}?`, ...naGraczy(g) }),
    licz: (g, b) => { const u = urna(b), max = Math.max(0, ...Object.values(u)), w = Object.keys(u).filter((x) => u[x] === max), punkty = {}; for (const o of wpisy(b)) if (w.includes(b.opcje[o.v].id)) punkty[o.id] = 30; for (const x of w) punkty[x] = (punkty[x] || 0) + 20; return { podpis: w.length ? w.map((x) => nazwa(g, x)).join(' i ') : 'Tajemnica', komentarz: w.length ? 'I jeszcze 20 punktów za sławę!' : 'Nikt nie głosował', punkty }; } },
  { id: 'refleks', nazwa: 'Refleks borsuka', ikona: '🚦', opis: 'Wciśnij, gdy na ekranie pojawi się TERAZ! Falstart: minus 20.', typ: 'refleks', czas: 4000, moze: (g) => g.polaczeni.length > 1, start: () => ({ pytanie: 'Czekaj na sygnał…', swiatlo: false }),
    licz: (g, b) => { const l = wpisy(b), ok = l.filter((o) => o.v >= 0); return { podpis: ok[0] ? nazwa(g, ok[0].id) : 'Wszyscy śpią', komentarz: ok[0] ? `Czas: ${(ok[0].v / 1000).toFixed(2).replace('.', ',')} s` : '', punkty: { ...podium(ok), ...Object.fromEntries(l.filter((o) => o.v < 0).map((o) => [o.id, -20])) } }; } },
  { id: 'szampan', nazwa: 'Wystrzel szampana', ikona: '🍾', opis: 'Stukaj w telefon jak szalony! Liczy się każde puknięcie.', typ: 'stuk', czas: 8000, start: () => ({ pytanie: 'Stukaj, stukaj, stukaj!' }), licz: (g, b) => { const l = wpisy(b).sort((x, y) => y.v - x.v); return { podpis: l[0] ? nazwa(g, l[0].id) : 'Korek ani drgnął', komentarz: l[0] ? `Puknięć: ${l[0].v}` : '', punkty: podium(l) }; } },
  { id: 'robin', nazwa: 'Robin Hood', ikona: '🏹', opis: 'Ostatni w tabeli wybiera, komu zabiera 50 punktów.', typ: 'wybor', czas: 15000,
    moze: (g) => { const l = [...g.polaczeni].sort((a, b) => a.punkty - b.punkty); return l.length > 1 && l[0].punkty < l.at(-1).punkty; },
    start: (g) => { const kto = [...g.polaczeni].sort((a, b) => a.punkty - b.punkty)[0]; return { tylko: [kto.id], pytanie: `${kto.nick}, komu zabierasz 50 punktów?`, opcje: g.polaczeni.filter((x) => x !== kto && x.punkty > 0).map((x) => ({ t: `${x.nick} (${x.punkty})`, id: x.id })) }; },
    licz: (g, b) => { const o = wpisy(b)[0], c = o && g.gracze.find((x) => x.id === b.opcje[o.v].id); if (!c) return { podpis: 'Litość!', komentarz: 'Nikt nie stracił ani punktu.', punkty: {} }; const n = Math.min(50, c.punkty); return { podpis: `${nazwa(g, o.id)} okrada: ${c.nick}`, komentarz: `Łup: ${n} punktów`, punkty: { [o.id]: n, [c.id]: -n } }; } },
  { id: 'karaoke', nazwa: 'Karaoke', ikona: '🎤', opis: 'Kto zgadł, ten śpiewa! Jeśli sala uzna występ, jest 80 punktów.', typ: 'wystep', muzyka: true, czas: 25000, moze: (g) => { const t = g.runda?.trafil; return g.polaczeni.length > 1 && g.polaczeni.some((x) => x.id === t); },
    start: (g) => { const id = g.runda.trafil; return { gwiazda: id, pytanie: `${nazwa(g, id)} śpiewa: ${g.runda.utwor.t}`, glosPytanie: 'Zaliczamy ten występ?', opcje: [{ t: '👏 Tak, brawo!' }, { t: '🙉 Moje uszy…' }], bez: [id] }; },
    licz: (g, b) => { const l = wpisy(b), tak = l.filter((o) => o.v === 0).length, ok = tak > 0 && tak * 2 >= l.length; return { podpis: ok ? 'Zaliczone!' : 'Sala mówi: nie', komentarz: `Za: ${tak}, przeciw: ${l.length - tak}`, punkty: ok ? { [b.gwiazda]: 80 } : {} }; } },
  { id: 'sonda', nazwa: 'Mniejszość ma rację', ikona: '🐑', opis: 'Wybierz tak, jak mniej osób. Mniejszość dostaje po 40.', typ: 'wybor', czas: 10000, moze: (g) => g.polaczeni.length > 2, start: (g) => ({ pytanie: 'Co wybierze mniejszość?', opcje: shuffle(bierz(g, 'sonda', SONDA)).map((t) => ({ t })) }),
    licz: (g, b) => { const ile = [0, 1].map((i) => wpisy(b).filter((o) => o.v === i).length), w = ile[0] === ile[1] || !ile[0] || !ile[1] ? -1 : ile[0] < ile[1] ? 0 : 1; return { podpis: w < 0 ? 'Nie ma mniejszości!' : b.opcje[w].t, komentarz: b.opcje.map((o, i) => `${o.t}: ${ile[i]}`).join(', '), punkty: w < 0 ? {} : Object.fromEntries(wpisy(b).filter((o) => o.v === w).map((o) => [o.id, 40])) }; } },
  { id: 'unikat', nazwa: 'Samotny wilk', ikona: '🐺', opis: 'Wybierz numer, którego nikt inny nie wybierze. Za unikat 50 punktów.', typ: 'wybor', czas: 12000, moze: (g) => g.polaczeni.length > 1, start: (g) => ({ pytanie: 'Który numer będzie tylko Twój?', opcje: Array.from({ length: Math.min(8, g.polaczeni.length + 1) }, (_, i) => ({ t: String(i + 1) })) }),
    licz: (g, b) => { const l = wpisy(b), ok = l.filter((o) => l.filter((x) => x.v === o.v).length === 1); return { podpis: ok.length ? ok.map((o) => nazwa(g, o.id)).join(', ') : 'Same stada!', komentarz: ok.length ? 'Nikt inny nie wybrał tego numeru' : 'Każdy numer się powtórzył', punkty: Object.fromEntries(ok.map((o) => [o.id, 50])) }; } },
  { id: 'prezent', nazwa: 'Spóźniony Mikołaj', ikona: '🎁', opis: 'Zaglądam na chwilę do czterech pudełek, a potem je mieszam. Jest 80, 40, zero i skarpety za minus 40!', typ: 'wybor', czas: 10000, start: () => { const zaw = shuffle([80, 40, 0, -40]), { gdzie, pokaz } = kubki(zaw, 5, 700), w = []; zaw.forEach((x, i) => { w[gdzie[i]] = x; }); return { pytanie: 'Które pudełko otwierasz?', opcje: [1, 2, 3, 4].map((x) => ({ t: `🎁 Numer ${x}` })), w, pokaz }; },
    licz: (g, b) => ({ podpis: `80 punktów było w pudełku ${b.w.indexOf(80) + 1}`, komentarz: `Skarpety za minus 40: pudełko ${b.w.indexOf(-40) + 1}`, punkty: Object.fromEntries(wpisy(b).filter((o) => b.w[o.v]).map((o) => [o.id, b.w[o.v]])) }) },
  { id: 'petarda', nazwa: 'Gorąca petarda', ikona: '🧨', opis: 'Podawaj dalej, zanim wybuchnie! Kto ją trzyma na końcu, traci 50, a reszta dostaje po 15.', typ: 'petarda', moze: (g) => g.polaczeni.length > 2, start: (g) => ({ trzyma: shuffle(g.polaczeni)[0].id, czas: 9000 + Math.random() * 11000 }),
    licz: (g, b) => ({ podpis: `BUM! ${nazwa(g, b.trzyma)}`, komentarz: 'Wąsy odrosną do Wielkanocy.', punkty: Object.fromEntries(g.polaczeni.map((x) => [x.id, x.id === b.trzyma ? -50 : 15])) }) },
  { id: 'tlumacz', nazwa: 'Tłumacz przysięgły', ikona: '📖', opis: 'Jaki hit przełożyłem słowo w słowo?', typ: 'wybor', czas: 15000, start: (g) => { const [p, t] = bierz(g, 'tlumacz', TLUMACZ); return { pytanie: `„${p}”`, ...zPoprawna(t, [t, ...shuffle(TLUMACZ.filter((x) => x[1] !== t)).slice(0, 3).map((x) => x[1])]) }; }, licz: trafieni(40, 20) },
  { id: 'przyslowie', nazwa: 'Mądrości babci', ikona: '👵', opis: 'Dokończ przysłowie. Prawdziwe, nie takie, jak u Was w domu.', typ: 'wybor', czas: 12000, start: (g) => { const [p, ...w] = bierz(g, 'przyslowia', PRZYSLOWIA); return { pytanie: p, ...zPoprawna(w[0], w) }; }, licz: trafieni(30, 10) },
  { id: 'balony', nazwa: 'Ile balonów?', ikona: '🎈', opis: 'Policz balony na ekranie. Najbliższy wynik wygrywa.', typ: 'liczba', czas: 14000, start: () => { const n = 17 + Math.floor(Math.random() * 25); return { pytanie: 'Ile balonów jest na telewizorze?', liczba: n, jednostka: '', balony: n }; }, licz: (g, b) => MINIGRY.find((m) => m.id === 'liczba').licz(g, b) },
  { id: 'kalambury', nazwa: 'Kalambury', ikona: '🤐', opis: 'Jedna osoba pokazuje tytuł bez słów, reszta zgaduje na telefonach.', typ: 'wybor', czas: 45000, moze: (g) => g.polaczeni.length > 2, start: (g) => { const id = shuffle(g.polaczeni)[0].id, t = bierz(g, 'kalambury', KALAMBURY); return { gwiazda: id, bez: [id], tajne: t, pytanie: `${nazwa(g, id)} pokazuje tytuł!`, ...zPoprawna(t, [t, ...shuffle(KALAMBURY.filter((x) => x !== t)).slice(0, 5)]) }; },
    licz: (g, b) => { const w = trafieni(40)(g, b), n = Object.keys(w.punkty).length; if (n) w.punkty[b.gwiazda] = Math.min(60, 20 * n); w.komentarz = `Zgadło osób: ${n}`; return w; } },
  wystep('taniec', 'Bitwa taneczna', '🕺', true), wystep('zwierzak', 'Teatr zwierzaków', '🎭', false), wystep('mina', 'Mistrz miny', '😬', false), wystep('toast', 'Toast wieczoru', '🥂', false),
].map((m) => ({ moze: () => true, ...m }));

// Zemsta ostatniego miejsca: osobno od minigier, krótka, bez napisu MINIRUNDA i odliczania.
const skrajni = (gra) => { const l = shuffle(gra.polaczeni).sort((a, b) => a.punkty - b.punkty); return [l[0], l.at(-1)]; };
export const ZEMSTA = {
  id: 'zemsta', nazwa: 'Zemsta ostatniego miejsca', ikona: '😈', opis: 'Dno tabeli wybiera karę dla szczytu.', typ: 'wybor', czas: 15000, krotka: true, duzeOpcje: true,
  moze: (g) => { if (g.polaczeni.length < 3) return false; const [o, l] = skrajni(g); return l.punkty - o.punkty >= 100; },
  start: (g) => { const [o, l] = skrajni(g); return { tylko: [o.id], ofiara: l.id, pytanie: `${o.nick}, jak smakuje zemsta?`, opcje: [{ t: `💰 Zabieram 50 punktów: ${l.nick}` }, { t: `🤐 Milczy jedną piosenkę: ${l.nick}` }, { t: '✌️ Mam podwójne punkty w następnej piosence' }] }; },
  licz: (g, b) => {
    const o = wpisy(b)[0], l = g.gracze.find((x) => x.id === b.ofiara); if (!o || !l) return { podpis: 'Litość!', komentarz: 'Zemsty nie będzie. Co za klasa.', punkty: {} };
    if (o.v === 0) { const n = Math.min(50, l.punkty), kto = g.gracze.find((x) => x.id === o.id); if (kto) kto.stat.lup += n; return { podpis: `${nazwa(g, o.id)} okrada: ${l.nick}`, komentarz: `Łup: ${n} punktów`, punkty: { [o.id]: n, [l.id]: -n } }; }
    if (o.v === 1) { g.uciszony = l.id; return { podpis: `🤐 ${l.nick}`, komentarz: 'Cisza przez całą następną piosenkę!', punkty: {} }; }
    g.podwojnie = o.id; return { podpis: `✌️ ${nazwa(g, o.id)}`, komentarz: 'Podwójne punkty w następnej piosence!', punkty: {} };
  },
};
