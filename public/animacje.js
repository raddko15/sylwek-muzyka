// Podgląd wszystkich ruchów 2D bez uruchamiania gry: http://localhost:3000/animacje
import { zwierz, ruch, NAZWY } from './rysuj.js';
import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
import { AKCESORIA } from './akcesoria.js';
const $ = (q) => document.querySelector(q), postacie = [...ZWIERZAKI, PROWADZACY];
const ruchy = [...['tanczy', 'radosc'].flatMap((k) => NAZWY[k].map((nazwa, i) => ({ nazwa, klasa: ruch('', k, i + 1), nastroj: k }))), ...[['Smutek', 'smutek'], ['Ogłuszenie', 'oszol'], ['Myśli', 'mysli'], ['Mówi', 'mowi'], ['Stoi', '']].map(([nazwa, k]) => ({ nazwa, klasa: k, nastroj: k }))];
const w = { widok: 'Wszystkie ruchy', ruchy: ruchy[0].nazwa, kto: postacie[0].imie, stroj: 'Bez', tempo: '100%' };
const listy = { widok: ['Wszystkie ruchy', 'Wszystkie zwierzaki'], ruchy: ruchy.map((r) => r.nazwa), kto: postacie.map((z) => z.imie), stroj: ['Bez', ...AKCESORIA.map((a) => a.nazwa)], tempo: ['100%', '50%', '25%', 'Stop'] };
function rysuj() {
  for (const [k, l] of Object.entries(listy)) { [...$('#' + k).querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', l[i] === w[k])); }
  const wszystkie = w.widok === 'Wszystkie ruchy'; $('#ruchy').hidden = wszystkie; $('#kto').hidden = !wszystkie; $('#ruchy').style.display = wszystkie ? 'none' : ''; $('#kto').style.display = wszystkie ? '' : 'none';
  const a = AKCESORIA.find((x) => x.nazwa === w.stroj), noszone = a ? { [a.miejsce]: a.id } : {}, z = postacie.find((x) => x.imie === w.kto), r = ruchy.find((x) => x.nazwa === w.ruchy);
  $('#tablica').innerHTML = (wszystkie ? ruchy.map((x) => [z, x, x.nazwa]) : postacie.map((x) => [x, r, x.imie])).map(([p, x, podpis]) => `<figure data-klasa="${x.klasa}">${x.klasa === 'oszol' ? '<div class="gwiazdki"><i>⭐</i><i>💫</i><i>⭐</i></div>' : ''}${zwierz(p, x.nastroj, noszone)}<figcaption>${podpis}</figcaption></figure>`).join('');
  for (const f of document.querySelectorAll('figure')) f.querySelector('svg').setAttribute('class', 'zwierz ' + f.dataset.klasa);
  tempo();
}
const tempo = () => { const v = w.tempo === 'Stop' ? 0 : parseInt(w.tempo) / 100; for (const x of $('#tablica').getAnimations({ subtree: true })) x.playbackRate = v; };
for (const [k, l] of Object.entries(listy)) for (const n of l) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { w[k] = n; if (k === 'tempo') { for (const x of $('#tempo').querySelectorAll('button')) x.setAttribute('aria-pressed', x.textContent === n); tempo(); } else rysuj(); }; $('#' + k).append(b); }
rysuj();
