// Gala na koniec gry: każdy dostaje dokładnie jeden tytuł, z prawdziwych statystyk albo (gdy ich brak) honorowy.
// Płci graczy nie znamy, więc tytuły są rzeczami, a nie osobami.
export const nowyStat = () => ({ zgloszenia: 0, trafienia: 0, pudla: 0, czas: Infinity, tanio: Infinity, kat: {}, bonus: 0, lup: 0, rzuty: 0, oberwal: 0, serca: 0, swinie: 0 });
const naj = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || ['', 0];
const TYTULY = [ // wart = im więcej, tym lepiej; od = próg
  { ikona: '⚡', nazwa: 'Najszybszy palec', wart: (s) => -s.czas, od: -9000, opis: (s) => `Trafienie już po ${(s.czas / 1000).toFixed(1).replace('.', ',')} s. Palec do ubezpieczenia.` },
  { ikona: '📦', nazwa: 'Złote pudło', wart: (s) => s.pudla, od: 2, opis: (s) => `Pudła: ${s.pudla}. Wstyd: zero.` },
  { ikona: '👑', nazwa: (s) => `Korona: ${naj(s.kat)[0]}`, wart: (s) => naj(s.kat)[1], od: 2, opis: (s) => `Trafienia w tej kategorii: ${naj(s.kat)[1]}. Sąsiedzi już wiedzą dlaczego.` },
  { ikona: '🥷', nazwa: 'Lepkie łapki', wart: (s) => s.lup, od: 5, opis: (s) => `Skradzione punkty: ${s.lup}. Policzcie sztućce.` },
  { ikona: '🐷', nazwa: 'Złoty chlewik', wart: (s) => s.swinie || 0, od: 1, opis: (s) => `Pudła przez podłożoną świnię: ${s.swinie}. Chrum.` },
  { ikona: '🎯', nazwa: 'Tarcza strzelnicza', wart: (s) => s.oberwal, od: 3, opis: (s) => `Przyjęte pomidory i kapcie: ${s.oberwal}. Pralnia dziękuje.` },
  { ikona: '🍅', nazwa: 'Ręka miotacza', wart: (s) => s.rzuty, od: 4, opis: (s) => `Rzuty: ${s.rzuty}. Olimpiada dzwoni.` },
  { ikona: '❤️', nazwa: 'Serce sali', wart: (s) => s.serca, od: 2, opis: (s) => `Otrzymane serca: ${s.serca}. Reszta udaje, że nie zazdrości.` },
  { ikona: '🎪', nazwa: 'Dusza minirundy', wart: (s) => s.bonus, od: 20, opis: (s) => `Punkty z minirund: ${s.bonus}. Godność: do odbioru w szatni.` },
  { ikona: '🦇', nazwa: 'Ucho nietoperza', wart: (s) => s.trafienia, od: 2, opis: (s) => `Trafienia: ${s.trafienia}. Słyszy nawet lodówkę.` },
  { ikona: '🐢', nazwa: 'Refleks żółwia', wart: (s) => -s.tanio, od: -40, opis: (s) => `Trafienie za ${s.tanio} pkt. Bez pośpiechu, bigos też dochodzi powoli.` },
  { ikona: '💎', nazwa: 'Ani jednego pudła', wart: (s) => (s.zgloszenia && !s.pudla ? s.zgloszenia : 0), od: 1, opis: () => 'Pudła: 0. Pewność siebie: podejrzana.' },
  { ikona: '🧘', nazwa: 'Strategiczna cisza', wart: (s) => (s.zgloszenia ? 0 : 1), od: 1, opis: () => 'Zgłoszenia: 0. Nerwy ze stali albo telefon w kurtce.' },
];
const HONOROWE = [
  ['🥗', 'Order sałatki jarzynowej', 'Za wybitne zasługi przy misce.'], ['🛋️', 'Złota kanapa', 'Za utrzymanie najlepszego miejsca do końca.'], ['😎', 'Puchar za klimat', 'Punktów mogło być więcej. Klimatu nie.'],
  ['🕺', 'Medal za biodra', 'Muzyka grała, biodra odpowiadały.'], ['🎩', 'Dyplom za elegancję', 'Nawet skarpetki prawie do pary.'], ['🥂', 'Kielich wsparcia', 'Za kibicowanie z pełnymi ustami.'],
  ['📣', 'Złote gardło', 'Sąsiedzi potwierdzają.'], ['🍢', 'Zakąska roku', 'Za odwagę przy śledziu.'], ['🧦', 'Laur ciepłych skarpet', 'Za komfort ponad wszystko.'], ['🐾', 'Łapa Baltazara', 'Przyznaję osobiście. Bez uzasadnienia.'],
];
export function gala(gracze, los = Math.random) {
  const wolni = new Set(gracze), wynik = new Map(), honorowe = [...HONOROWE].sort(() => los() - 0.5);
  for (const t of TYTULY) {
    const n = [...wolni].filter((g) => t.wart(g.stat) >= t.od).sort((a, b) => t.wart(b.stat) - t.wart(a.stat) || a.punkty - b.punkty)[0]; if (!n) continue;
    wolni.delete(n); wynik.set(n, { ikona: t.ikona, nazwa: typeof t.nazwa === 'function' ? t.nazwa(n.stat) : t.nazwa, opis: t.opis(n.stat) });
  }
  for (const g of wolni) { const [ikona, nazwa, opis] = honorowe.pop(); wynik.set(g, { ikona, nazwa, opis }); }
  // Od ostatniego miejsca do pierwszego; przy większej grupie po dwie osoby na ekran.
  const l = [...gracze].sort((a, b) => a.punkty - b.punkty).map((g) => ({ id: g.id, nick: g.nick, zwierzak: g.zwierzak, noszone: g.noszone, ...wynik.get(g) })), po = l.length > 5 ? 2 : 1, ekrany = [];
  while (l.length) ekrany.push(l.splice(0, l.length % 2 && po === 2 ? 1 : po)); return ekrany;
}
