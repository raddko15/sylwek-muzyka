import { SWINIA } from './swinia.js';
import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
import { zwierz, esc } from './rysuj.js';
import { otworzPlayliste, wynikPlaylisty } from './playlista.js';
import { polacz } from './polacz.js';
import { AKCESORIA } from './akcesoria.js';

const $ = (q) => document.querySelector(q), app = $('#app');
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const schowek = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* tryb prywatny */ } } };
let s, ja, znam = false, nick = schowek.get('nick') || '', wybor = null, widok = '', wybrana = null, poprzFaza = '', otwarte = false, odebrano = 0, dotyk = null, wcisniety = null;
const drgaj = (w) => navigator.vibrate?.(w);
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 3000); }

// Rzutnia: wybierz pocisk, stuknij w zwierzaka. Jest na ekranach czekania, nigdy przy odpowiadaniu.
const POCISKI = { pomidor: '🍅', swinia: '🐷', kapec: '🩴', serce: '❤️', konfetti: '🎉' }; let pocisk = 'pomidor';
// Moce: losowa co 3 rundy, niewykorzystane się zbierają. Działają tylko na osobę, która właśnie zgaduje.
const MOCE = { pomidor: ['Pomidor', 'Zasłania odpowiedzi'], kapec: ['Kapeć', 'Miesza odpowiedzi'], konfetti: ['Konfetti', 'Odpowiedzi do góry nogami'], serce: ['Serce', 'Usuwa dwie złe. Trafi: masz 20'], swinia: ['Świnia', 'Tańczy po odpowiedziach'] };
const wPiosence = () => !s.polnoc && ['losowanie', 'odliczanie', 'gra', 'odpowiedz', 'wynik'].includes(s.faza);
const doMocy = () => { const n = 3 - ((s.nrRundy - 1) % 3); return n === 1 ? 'Nowa moc już w następnej rundzie.' : `Nowa moc za ${n} rundy.`; };
function rzutnia(g) {
  if (s.faza !== 'odpowiedz' || s.polnoc) return zwyklaRzutnia(g);
  const e = s.runda.efekty, pelno = e.length >= 2, mam = Object.keys(MOCE).filter((k) => g.moce[k] && !s.ster.wylaczone.includes(k === 'swinia' ? 'swinia' : 'rzuty'));
  if (!mam.length) return ['rzuty', 'swinia'].every((x) => s.ster.wylaczone.includes(x)) ? '' : `<p class="podp">Nie masz mocy na tę chwilę. ${doMocy()}</p>`;
  return `<p class="podp">${pelno ? 'Dość na jedną głowę! Twoje moce zostają na później.' : `Użyj mocy: ${esc(s.gracze.find((x) => x.id === s.runda.odpowiada)?.nick)} właśnie zgaduje!`}</p><div class="moce">${mam.map((k) => `<button data-moc="${k}" class="${k === 'serce' ? 'dobra' : ''}" ${pelno || e.includes(k) ? 'disabled' : ''}><i>${POCISKI[k]}</i><span>${MOCE[k][0]}${g.moce[k] > 1 ? ` ×${g.moce[k]}` : ''}<small>${MOCE[k][1]}</small></span></button>`).join('')}</div>`;
}
// Poza zgadywaniem rzuty są tylko dla zabawy.
const zwyklaRzutnia = (g) => {
  const gra = wPiosence(), mam = gra ? Object.keys(MOCE).filter((k) => g.moce[k]) : []; if (gra && pocisk === 'pomidor') pocisk = 'kapec';
  return `${mam.length ? `<p class="podp">Twoje moce: ${mam.map((k) => `${POCISKI[k]}${g.moce[k] > 1 ? `×${g.moce[k]}` : ''}`).join(' ')}</p>` : ''}<div class="rzutnia"><div class="pociski" role="group" aria-label="Czym rzucasz">${Object.entries(POCISKI).filter(([k]) => k !== 'swinia' && (k !== 'pomidor' || !gra)).map(([k, e]) => `<button data-pocisk="${k}" aria-label="${k}" aria-pressed="${k === pocisk}">${e}</button>`).join('')}</div><div class="cele">${[...s.gracze.filter((x) => x.id !== g.id), { id: 'baltazar', nick: 'Baltazar' }].map((x) => `<button data-cel-rzutu="${x.id}">${zwierz(x.id === 'baltazar' ? PROWADZACY : Z[x.zwierzak], '', x.noszone)}<span>${esc(x.nick)}</span></button>`).join('')}</div></div>`; };
function ekran() {
  const g = ja && s.gracze.find((x) => x.id === ja.id);
  if (!g) {
    const zajete = new Set(s.gracze.map((x) => x.zwierzak)); if (zajete.has(wybor)) wybor = null;
    if (s.gracze.length >= 10) return '<div class="wys"><h1>Komplet!</h1><p>W grze jest już 10 zwierzaków. Kibicuj głośno.</p></div>';
    const kto = Object.fromEntries(s.gracze.map((x) => [x.nick, x])); if (s.imiona.length && (!s.imiona.includes(nick) || kto[nick]?.online)) nick = '';
    const wraca = s.imiona.length && kto[nick], pole = s.imiona.length ? `<h1>Kim jesteś?</h1><div class="imiona">${s.imiona.map((n) => `<button data-imie="${esc(n)}" aria-pressed="${n === nick}" ${kto[n]?.online ? 'disabled' : ''}>${esc(n)}${kto[n] ? `<small>${kto[n].online ? 'już gra' : 'wróć do gry'}</small>` : ''}</button>`).join('')}</div>` : `<h1>Kim dziś jesteś?</h1><input id="nick" maxlength="12" placeholder="Twoje imię" aria-label="Twoje imię" autocomplete="off" value="${esc(nick)}">`;
    if (wraca) return `${pole}<p class="cichy">Twoja postać i punkty czekają.</p><div class="dol"><button class="glowny pelny" id="dolacz">Wracam do gry</button></div>`;
    return `${pole}${s.imiona.length ? '<h2>Twoja postać</h2>' : ''}
      <div class="siatka">${ZWIERZAKI.map((z) => `<button data-z="${z.id}" style="--k:${z.kolor}" class="${wybor === z.id ? 'on' : ''}" ${zajete.has(z.id) ? 'disabled' : ''}>${zwierz(z, wybor === z.id ? 'tanczy' : '')}${esc(z.imie)}<small>${zajete.has(z.id) ? 'zajęty' : esc(z.gatunek)}</small></button>`).join('')}</div>
      <div class="dol"><button class="glowny pelny" id="dolacz">Wchodzę do gry</button></div>`;
  }
  const z = Z[g.zwierzak], r = s.runda, lider = s.lider === g.id;
  const gora = `<div class="pasekja">${zwierz(z, '', g.noszone)}<span>${esc(g.nick)}</span>${lider && !s.polnoc && s.faza !== 'koniec' ? '<button class="zwykly" id="pauzuj">Pauza</button><button class="zwykly" data-panel="1" aria-label="Ustawienia">⚙️</button>' : ''}<span>${g.punkty} pkt</span></div>`;
  const wys = (n, t, p = '', d = '') => `${gora}<div class="wys">${zwierz(z, n, g.noszone)}<h1>${t}</h1>${p && `<p class="cichy">${p}</p>`}</div>${s.pauza && !s.polnoc ? '' : rzutnia(g)}${d}`;
  if (s.polnoc) return s.polnoc.etap === 'przed' ? `${gora}<div class="wys odliczanie"><h1>Szampan w dłoń!</h1><b id="zegar"></b></div>` : wys('radosc', `Szczęśliwego ${s.polnoc.rok}!`, '', lider ? '<button class="glowny pelny" id="koniecPolnocy">Wracamy do gry</button>' : '').replace('</h1>', `</h1><p class="zyczenie">${esc(s.polnoc.zyczenia[g.id] || '')}</p>`);
  if (s.faza === 'gala') { const t = s.gala.ekrany[s.gala.nr].find((x) => x.id === g.id); return wys(t ? 'radosc' : 'tanczy', t ? `${t.ikona} ${esc(t.nazwa)}` : 'Wielka gala', t ? esc(t.opis) : 'Patrz na telewizor, tytuł czeka na każdego.', lider ? '<button class="zwykly" id="pomin">Dalej</button>' : ''); }
  if (s.faza === 'lobby') return `<div class="wys">${zwierz(z, 'tanczy', g.noszone)}<h1>${esc(g.nick)} i ${esc(z.imie)}</h1><p class="cichy">${s.startuje && s.startuje.kto !== g.nick ? `Grę zaczyna ${esc(s.startuje.kto)}.` : lider ? 'Prowadzisz stolik: wystartuj, gdy wszyscy będą.' : 'Czekamy na start gry.'}</p></div>${rzutnia(g)}
    ${g.akcesoria.length ? `<div class="szafa"><b>Szafa</b>${g.akcesoria.map((id) => { const a = AKCESORIA.find((x) => x.id === id); return `<button class="pastylka ${g.noszone[a.miejsce] === id ? 'on' : ''}" data-zaloz="${id}">${esc(a.nazwa)}</button>`; }).join('')}</div>` : ''}
    ${s.blad ? `<p>${esc(s.blad)}</p>` : ''}
    ${lider ? `<details id="opcje" ${otwarte ? 'open' : ''}><summary>Kategorie (${s.ustawienia.kategorie.length}) i liczba punktów (${s.ustawienia.cel})</summary><div class="kats">${s.kategorie.map((k) => `<button class="pastylka ${s.ustawienia.kategorie.includes(k.id) ? 'on' : ''}" data-kat="${k.id}">${k.ikona} ${esc(k.nazwa)}</button>${k.wlasna ? `<button class="iks" data-usunpl="${k.id}" aria-label="Usuń playlistę ${esc(k.nazwa)}">×</button>` : ''}`).join('')}<button class="pastylka dodaj" id="dodajPl">+ Własna playlista</button>${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">do ${c} pkt</button>`).join('')}${['Bez bonusów', 'Bonusy normalnie', 'Dużo bonusów'].map((t, i) => `<button class="pastylka ${s.ustawienia.bonusy === i ? 'on' : ''}" data-bonusy="${i}">${t}</button>`).join('')}</div></details>${s.startuje && s.startuje.kto !== g.nick ? '' : `<button class="glowny pelny" id="start">Start gry (${s.gracze.length})</button>`}` : ''}
    ${lider ? '<button class="zwykly pelny" data-panel="1">⚙️ Ustawienia i minigry</button>' : ''}
    <button class="zwykly pelny" id="wyjdz">Zmień zwierzaka</button>`;
  if (['losowanie', 'odliczanie'].includes(s.faza) && r?.pauzuje.includes(g.id)) return wys('smutek', '⏸️ Pauzujesz', 'To za pudło w poprzedniej piosence. W następnej już grasz.');
  if (s.faza === 'losowanie') return r?.mod.id ? wys('radosc', `${r.mod.ikona} ${esc(r.mod.nazwa)}`, esc(r.mod.opis)) : wys('radosc', 'Losujemy piosenkę!', 'Patrz na telewizor.');
  if (s.faza === 'odliczanie') return `${gora}<div class="wys odliczanie"><b id="odl"></b><h1>Kciuk w gotowości!</h1></div>`;
  if (s.faza === 'bonus') return bonus(g, gora, wys, lider);
  if (s.faza === 'gra') return r.odpadli.includes(g.id) ? wys('smutek', r.uciszony === g.id ? '🤐 Cisza!' : r.pauzuje.includes(g.id) ? '⏸️ Pauzujesz' : 'Pudło!', r.uciszony === g.id ? 'Tak smakuje zemsta. Wracasz przy następnej piosence.' : s.pauzuja.includes(g.id) ? 'Następną piosenkę też pauzujesz.' : 'Wracasz przy następnej piosence.')
    : `${gora}<button id="buz">ZNAM TO!<small>${r.podwojnie === g.id ? '✌️ Grasz za podwójne punkty' : r.mod.id ? `${r.mod.ikona} ${esc(r.mod.nazwa)}` : `Muzyka stanie i masz ${Math.round(s.czasy.odpowiedz / 1000)} sekund`}</small></button>${lider ? '<button class="zwykly" id="pomin">Pomiń piosenkę</button>' : ''}`;
  if (s.faza === 'odpowiedz') {
    if (r.odpowiada === g.id) return `<h2>Trafisz: +${r.stawka}, pudło: ${r.mod.bezKary ? '0' : `−${r.stawka}`}</h2><div class="czas"><i style="--od:1;animation-duration:${s.czasy.odpowiedz}ms"></i></div><div class="odp">${r.opcje.map((o, i) => `<button data-odp="${i}" class="${wybrana === i ? 'wybr' : ''}" ${r.zdjete.includes(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
    return wys(r.odpadli.includes(g.id) ? 'smutek' : 'mysli', `${esc(s.gracze.find((x) => x.id === r.odpowiada)?.nick)} odpowiada`, r.odpadli.includes(g.id) ? '' : 'Nie podpowiadaj! Jeśli to pudło, grasz dalej.');
  }
  if (s.faza === 'wynik') return wys(r.trafil === g.id || (r.trafil && r.pomocnik === g.id) ? 'radosc' : r.odpadli.includes(g.id) ? 'smutek' : 'tanczy', r.trafil === g.id ? `Brawo! +${r.stawka + (r.lup?.ile || 0)}` : esc(r.tytul), `${esc(r.wykonawca)} – ${esc(r.tytul)}${r.trafil && r.pomocnik === g.id ? '<br>❤️ Serce pomogło: +20 dla Ciebie!' : ''}`, r.decyduje === g.id ? '<button class="glowny pelny" id="pomin">Dalej!</button>' : lider ? '<button class="zwykly" id="pomin">Dalej</button>' : '');
  if (g.oferta) return `<h1>Wygrywasz! Wybierz nagrodę</h1><p class="cichy">Zostaje z Tobą na następne gry.</p><div class="nagrody">${g.oferta.map((id) => { const a = AKCESORIA.find((x) => x.id === id); return `<button data-nagroda="${id}">${zwierz(z, 'radosc', { ...g.noszone, [a.miejsce]: id })}<span><b>${esc(a.nazwa)}</b><small>${esc(a.gest)}</small></span></button>`; }).join('')}</div>`;
  const tyt = s.gala?.ekrany.flat().find((x) => x.id === g.id), m = [...s.gracze].sort((a, b) => b.punkty - a.punkty).findIndex((x) => x.id === g.id) + 1;
  return wys(s.zwyciezca === g.id ? 'radosc' : 'tanczy', s.zwyciezca === g.id ? 'Wygrywasz!' : `Miejsce ${m}`, tyt ? `Tytuł: ${tyt.ikona} ${esc(tyt.nazwa)}` : '', lider ? '<button class="glowny pelny" id="lobby">Zagraj jeszcze raz</button>' : '');
}
function bonus(g, gora, wys, lider) {
  const b = s.bonus, dal = b.odpowiedzieli.includes(g.id) || wybrana !== null, poza = (b.tylko && !b.tylko.includes(g.id)) || (b.bez.includes(g.id) && b.etap === 'glosowanie');
  const pomin = lider ? '<button class="zwykly" id="pomin">Pomiń bonus</button>' : '';
  if (b.etap === 'tytul') return wys('radosc', 'MINIRUNDA!', 'Spójrz na telewizor, zaraz wyjaśnię zasady.');
  if (b.etap === 'pokaz') return wys('mysli', '👀 Patrz na telewizor!', 'Zapamiętaj, gdzie są punkty. Zaraz wybierasz.');
  if (b.etap === 'odliczanie') return `${gora}<div class="wys odliczanie"><b id="odl"></b><h1>${b.ikona} ${esc(b.nazwa)}</h1></div>`;
  if (b.etap === 'zapowiedz') return `${gora}<div class="wys">${zwierz(Z[g.zwierzak], 'radosc', g.noszone)}<h1>${b.ikona} ${esc(b.nazwa)}</h1><p>${esc(b.opis)}</p></div>${b.krotka ? '' : `<button class="glowny pelny" id="gotowy" ${b.gotowi.includes(g.id) ? 'disabled' : ''}>${b.gotowi.includes(g.id) ? 'Czekamy na resztę…' : 'Gotowe!'}</button>`}${pomin}`;
  if (b.etap === 'wynik') { const n = b.wynik.punkty[g.id] || 0; return wys(n > 0 ? 'radosc' : n < 0 ? 'smutek' : 'tanczy', n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} pkt` : esc(b.wynik.podpis), n ? esc(b.wynik.podpis) : 'Tym razem bez punktów', lider ? '<button class="zwykly" id="pomin">Dalej</button>' : ''); }
  if (b.typ === 'wystep' && b.etap === 'trwa') return wys('tanczy', b.gwiazda === g.id ? '🎤 Śpiewasz!' : b.gwiazda ? 'Słuchaj uważnie' : esc(b.pytanie), b.gwiazda === g.id ? 'Głośno i z uczuciem. Sala zaraz Cię oceni.' : b.gwiazda ? 'Za chwilę oceniasz ten występ.' : 'Do roboty! Odłóż telefon i pokaż klasę.', pomin);
  if (s.tajne) return wys('radosc', esc(s.tajne), 'Pokaż ten tytuł bez słów i dźwięków. Nikomu nie pokazuj telefonu!', pomin);
  if (b.typ === 'petarda') return b.trzyma === g.id ? `${gora}<button id="petarda" class="wielki parzy">🧨<small>PODAJ DALEJ!</small></button>` : wys('mysli', `Petardę trzyma ${esc(s.gracze.find((x) => x.id === b.trzyma)?.nick)}`, 'Bądź w gotowości, zaraz może być u Ciebie.');
  if (poza) return wys('mysli', b.tylko ? 'Trzymaj się za portfel' : 'Sala głosuje', b.tylko ? esc(b.pytanie) : 'Zachowaj kamienną twarz.', pomin);
  if (b.typ === 'stuk') return `${gora}<button id="stukaj" class="wielki">🍾<small>Stukaj jak najszybciej!</small></button>`;
  if (dal) return wys('tanczy', 'Przyjęte!', 'Czekamy na resztę.', pomin);
  if (b.typ === 'refleks') return `${gora}<button id="refleks" class="wielki ${b.swiatlo ? 'teraz' : ''}">${b.swiatlo ? 'TERAZ!' : 'Czekaj…'}</button>`;
  if (b.typ === 'liczba') return `${gora}<h1>${esc(b.pytanie)}</h1><input id="liczba" type="number" inputmode="numeric" placeholder="Twoja liczba" aria-label="Twoja liczba" autocomplete="off"><button class="glowny pelny" id="wyslijLiczbe">Zatwierdź</button>`;
  return `<h2>${esc(b.etap === 'glosowanie' ? b.glosPytanie : b.pytanie)}</h2><div class="odp ${b.opcje.length < 5 ? 'duze' : ''}">${b.opcje.map((o, i) => (b.nieSiebie && o.id === g.id ? '' : `<button data-bonus="${i}">${esc(o.t)}</button>`)).join('')}</div>`;
}
setInterval(() => { const e = $('#zegar'); if (!e || !s.polnoc) return; const n = Math.ceil(Math.max(0, s.polnoc.zostalo - (performance.now() - odebrano)) / 1000), t = n > 10 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : String(n); if (e.textContent !== t) { e.textContent = t; e.classList.toggle('dlugi', n > 10); if (n <= 10) drgaj(n ? 40 : 400); } }, 50);
setInterval(() => {
  const e = $('#odl'); if (!e || s.pauza) return;
  const n = String(Math.max(0, Math.ceil((s.zostalo - (performance.now() - odebrano)) / (s.czasy.odliczanie / 4)) - 1)); if (e.textContent !== n) { e.textContent = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; drgaj(20); }
}, 50);
// Rozbryzgany pomidor na ekranie zgadującego: na chwilę zasłania odpowiedzi i blokuje klikanie w ciemno.
function zaslon({ kto, ile: zaslania }) {
  $('#plama')?.remove(); const e = document.createElement('div'); e.id = 'plama'; e.style.setProperty('--ile', zaslania + 'ms');
  e.innerHTML = `${[[50, 34, 125, 0], [24, 66, 95, 50], [76, 70, 100, 140], [48, 92, 90, 220], [14, 16, 60, 90], [88, 12, 62, 200]].map(([x, y, w, o]) => `<i style="left:${x}%;top:${y}%;width:${w}vmin;--o:${o}deg"><svg viewBox="-50 -50 100 100"><path d="M0-38Q9-22 24-34Q22-16 42-12Q26 0 36 18Q18 14 14 40Q4 24-10 36Q-10 20-32 24Q-22 8-44-2Q-24-10-28-30Q-10-22 0-38Z" fill="#e23b2e"/><circle cx="-8" cy="-6" r="4" fill="#ffd98a"/><circle cx="10" cy="4" r="4" fill="#ffd98a"/><circle cx="4" cy="-16" r="3" fill="#ffd98a"/></svg></i>`).join('')}<b>Pomidor od: ${esc(kto)}</b>`;
  document.body.append(e); setTimeout(() => e.remove(), zaslania);
}
// Podłożona świnia tańczy po odpowiedziach, zasłania je i co chwilę przeskakuje. Dotknięta ucieka gdzie indziej.
function wpuscSwinie(ile) {
  $('#swinka')?.remove(); const e = document.createElement('div'); e.id = 'swinka'; e.className = 'tanczaca'; e.innerHTML = SWINIA; document.body.append(e); toast('🐷 Ktoś podłożył Ci świnię! Dotknij jej, to ucieknie.'); let bylo = -1, t;
  const skok = () => { clearTimeout(t); if (!e.isConnected) return; const l = [...document.querySelectorAll('[data-odp]')]; if (l.length) { let i; do i = Math.floor(Math.random() * l.length); while (i === bylo && l.length > 1); bylo = i; const q = l[i].getBoundingClientRect(); e.style.left = q.left + q.width * (0.35 + Math.random() * 0.3) + 'px'; e.style.top = q.top + q.height / 2 + 'px'; } t = setTimeout(skok, 1300); };
  e.addEventListener('pointerdown', (z) => { z.stopPropagation(); drgaj(30); skok(); }); skok(); setTimeout(() => e.remove(), ile);
}
const klucz = () => (s?.polnoc?.etap || '') + s?.faza + (s?.bonus?.etap || '');
function rysuj() {
  if (!s || !znam) return;
  const p = $('#pauza'), lider = ja && s.lider === ja.id, pauza = s.pauza && !s.polnoc; document.body.classList.toggle('pauza', pauza);
  if (p.hidden === pauza || p.dataset.l !== String(lider)) { p.hidden = !pauza; p.dataset.l = lider; p.innerHTML = `<h1>Pauza</h1><p>${lider ? 'Dolejcie barszczu i wracajcie.' : 'Gra czeka. Wznawia osoba prowadząca stolik.'}</p>${lider ? '<button class="glowny" id="wznow">Wznów grę</button><button class="zwykly" data-panel="1">Ustawienia</button><button class="zwykly" id="odNowa">Zacznij od nowa</button>' : ''}`; }
  // Podmiana przycisku pod palcem gubi kliknięcie, więc w obrębie tej samej fazy czekamy na puszczenie.
  // Gdy przycisk zniknął razem z fazą, puszczenie palca już do nas nie dotrze, dlatego sami kończymy dotyk.
  if (dotyk && (dotyk.faza !== klucz() || Date.now() - dotyk.od > 1500)) dotyk = null;
  if (dotyk && !$('#refleks, #petarda')) return; // światło w grze na refleks musi zmienić się natychmiast
  if (s.faza !== 'odpowiedz' || s.runda.odpowiada !== ja?.id) { $('#plama')?.remove(); $('#swinka')?.remove(); document.body.classList.remove('dogory', 'miesza'); }
  const h = ekran(); if (h === widok) return;
  const f = document.activeElement?.id === 'nick', y = scrollY, licz = $('#liczba')?.value; widok = h; app.innerHTML = h; scrollTo(0, y);
  if (licz && $('#liczba')) { $('#liczba').value = licz; $('#liczba').focus(); }
  if (f) { const n = $('#nick'); n?.focus(); n?.setSelectionRange(nick.length, nick.length); }
}
// ---- ustawienia osoby prowadzącej: działają od razu, także w trakcie gry ----
let panel = false, spis = [], widokPanelu = ''; fetch('/spis').then((r) => r.json()).then((l) => { spis = l; if (s) rysujPanel(); }).catch(() => {});
function rysujPanel() {
  const e = $('#panel'), wolno = panel && ja && s.lider === ja.id; if (!wolno) panel = false; e.hidden = !wolno; if (!wolno) { widokPanelu = ''; return; }
  const z = s.ster, rzad = (tyt, klucz, teraz, nazwy) => `<h2>${tyt}</h2><div class="wybor">${nazwy.map((n, i) => `<button data-ster="${klucz}" data-ile="${i}" aria-pressed="${teraz === i}">${n}</button>`).join('')}</div>`;
  const grupa = (tyt, rodzaj) => { const l = spis.filter((x) => x.rodzaj === rodzaj), ile = l.filter((x) => !z.wylaczone.includes(x.id)).length; return `<h2>${tyt} <small>włączone ${ile} z ${l.length}</small></h2><div class="kats">${l.map((x) => `<button class="pastylka ${z.wylaczone.includes(x.id) ? '' : 'on'}" data-przelacz="${x.id}" aria-pressed="${!z.wylaczone.includes(x.id)}">${x.ikona} ${esc(x.nazwa)}</button>`).join('')}<button class="pastylka dodaj" data-wszystkie="${rodzaj}">${ile ? 'Wyłącz wszystkie' : 'Włącz wszystkie'}</button></div>`; };
  const h = `<div class="gorap"><h1>Ustawienia</h1><button class="glowny" data-panel="0">Gotowe</button></div>${!['lobby', 'koniec'].includes(s.faza) && !s.polnoc ? `<button class="zwykly pelny" id="${s.pauza ? 'wznow' : 'pauzuj'}">${s.pauza ? '▶️ Wznów grę' : '⏸️ Pauza'}</button>` : ''}
    ${rzad('Baltazar mówi', 'gadanie', z.gadanie, ['Mało', 'Normalnie', 'Dużo'])}${rzad('Głośność Baltazara', 'glosnosc', z.glosnosc, ['Ciszej', 'Normalnie', 'Głośniej'])}${rzad('Przerwy między piosenkami', 'tempo', z.tempo, ['Krótkie', 'Normalne', 'Długie'])}${rzad('Piosenki', 'piosenki', z.piosenki, ['Same znane', 'Mieszane', 'Wszystkie'])}${rzad('Jak często minigry i bonusy', 'bonusy', s.ustawienia.bonusy, ['Wcale', 'Normalnie', 'Często'])}${grupa('Minigry', 'minigra')}${grupa('Bonusy', 'bonus')}`;
  if (h !== widokPanelu) { const y = e.scrollTop; widokPanelu = h; e.innerHTML = h; e.scrollTop = y; }
}
let mojaMoc = schowek.get('moc');
function odbierz(m) {
  if (m.typ === 'blad') return toast(m.tekst); if (m.typ === 'playlisty') return wynikPlaylisty(m);
  if (m.typ === 'info') return toast(m.tekst);
  if (m.typ === 'rzut' && m.moc) {
    drgaj(m.co === 'serce' ? [30, 40, 30] : [80, 40, 200]); if (m.co === 'pomidor') return zaslon(m); if (m.co === 'swinia') return wpuscSwinie(m.ile);
    const kl = { kapec: 'miesza', konfetti: 'dogory' }[m.co]; if (kl) { document.body.classList.add(kl); setTimeout(() => document.body.classList.remove(kl), kl === 'miesza' ? 700 : m.ile); }
    return toast(`${POCISKI[m.co]} ${m.kto}: ${{ kapec: 'miesza Ci odpowiedzi!', konfetti: 'stawia wszystko na głowie!', serce: 'usuwa dwie złe odpowiedzi!' }[m.co]}`);
  }
  if (m.typ === 'rzut') { drgaj(m.co === 'serce' || m.co === 'konfetti' ? [30, 40, 30] : 200); return toast(`${m.kto} → Ty: ${POCISKI[m.co]}`); }
  if (m.typ === 'ja') { znam = true; ja = m.gracz; schowek.set('token', ja ? ja.token : null); return rysuj(); }
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now();
  const nm = ja && s.gracze.find((x) => x.id === ja.id)?.nowaMoc; const tm = nm && [ja.id, s.nrGry, nm.nr].join(':'); if (nm && tm !== mojaMoc) { mojaMoc = tm; schowek.set('moc', tm); drgaj([40, 40, 40]); toast(`Nowa moc: ${POCISKI[nm.co]} ${MOCE[nm.co][0]}. ${MOCE[nm.co][1]}.`); }
  if (klucz() !== poprzFaza) {
    wybrana = null; if (ja && s.faza === 'gra' && poprzFaza === 'odliczanie') drgaj(60); if (ja && s.faza === 'wynik') drgaj(s.runda.trafil === ja.id ? [80, 60, 80, 60, 200] : 40);
    if (ja && s.faza === 'odpowiedz' && s.runda.odpowiada === ja.id) scrollTo(0, 0);
    if (ja && s.bonus && !['tytul', 'zapowiedz', 'odliczanie'].includes(s.bonus.etap)) { scrollTo(0, 0); drgaj(40); }
    poprzFaza = klucz();
  }
  rysuj(); rysujPanel();
}
app.addEventListener('input', (e) => { if (e.target.id === 'nick') { nick = e.target.value; } });
app.addEventListener('toggle', (e) => { if (e.target.id === 'opcje') otwarte = e.target.open; }, true);
// Zgłoszenie na samo dotknięcie, a nie po puszczeniu palca: liczy się każdy ułamek sekundy.
app.addEventListener('pointerdown', (e) => {
  dotyk = { faza: klucz(), od: Date.now() }; setTimeout(() => rysuj(), 1600); wcisniety = e.target.closest('button');
  if (e.target.closest('#buz')) { drgaj(100); wyslij('zglos'); }
  if (e.target.closest('#petarda')) wyslij('bonus', { v: 1 });
  if (e.target.closest('#stukaj')) { stuki++; drgaj(15); }
  if (e.target.closest('#refleks') && wybrana === null) { wybrana = 1; drgaj(60); wyslij('bonus', { v: 1 }); setTimeout(rysuj, 80); }
});
// Puknięcia wysyłamy paczkami, żeby nie zalać serwera.
let stuki = 0; setInterval(() => { if (stuki) { wyslij('bonus', { v: Math.min(20, stuki) }); stuki = 0; } }, 250);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { setTimeout(() => { dotyk = null; rysuj(); }, 60); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'buz') wyslij('zglos');
  if (d.pocisk) { pocisk = d.pocisk; for (const x of document.querySelectorAll('[data-pocisk]')) x.setAttribute('aria-pressed', x.dataset.pocisk === pocisk); if (document.querySelector('.podp')) setTimeout(rysuj, 30); }
  if (d.moc) { if (s.zostalo - (performance.now() - odebrano) < s.czasy.plama * 1.6) toast('Za późno! Moc zostaje na później.'); else { drgaj(30); wyslij('rzut', { co: d.moc, w: s.runda?.odpowiada }); } }
  if (d.celRzutu && !document.body.classList.contains('stygnie')) { drgaj(30); wyslij('rzut', { co: pocisk, w: d.celRzutu }); document.body.classList.add('stygnie'); setTimeout(() => document.body.classList.remove('stygnie'), (s.czasy.rzut || 1800) + 80); }
  if (b.id === 'dodajPl') otworzPlayliste(wyslij); if (d.usunpl) wyslij('usunPlayliste', { id: d.usunpl }); if (b.id === 'koniecPolnocy') wyslij('koniecPolnocy');
  if (d.z) { wybor = d.z; rysuj(); }
  if (b.dataset.imie) { nick = b.dataset.imie; rysuj(); }
  if (b.id === 'dolacz') { if (!nick.trim()) { toast(s.imiona.length ? 'Wybierz swoje imię.' : 'Wpisz swoje imię.'); return $('#nick')?.focus(); } if (!wybor && !(s.imiona.length && s.gracze.some((x) => x.nick === nick))) return toast('Wybierz zwierzaka.'); schowek.set('nick', nick.trim()); wyslij('dolacz', { nick, zwierzak: wybor }); }
  // Palec puszczony po „ZNAM TO!” nie może sam zaznaczyć odpowiedzi, która pojawiła się pod nim.
  if (d.odp && wybrana === null && (b === wcisniety || e.detail === 0)) { wybrana = Number(d.odp); b.classList.add('wybr'); wyslij('odpowiedz', { nr: wybrana, op: b.textContent }); }
  if (b.id === 'odNowa') { if (b.dataset.pewne) wyslij('lobby'); else { b.dataset.pewne = '1'; b.textContent = 'Na pewno? Punkty przepadną'; setTimeout(() => { delete b.dataset.pewne; b.textContent = 'Zacznij od nowa'; }, 4000); } }
  if (d.panel) { panel = d.panel === '1'; rysujPanel(); $('#panel').scrollTop = 0; }
  if (d.ster) wyslij('steruj', { [d.ster]: Number(d.ile) }); if (d.przelacz) wyslij('steruj', { przelacz: d.przelacz }); if (d.wszystkie) wyslij('steruj', { wszystkie: d.wszystkie });
  if (b.id === 'pauzuj' || b.id === 'wznow') wyslij('pauza');
  if (d.bonus && wybrana === null && (b === wcisniety || e.detail === 0)) { wybrana = Number(d.bonus); b.classList.add('wybr'); wyslij('bonus', { v: wybrana }); }
  if (b.id === 'wyslijLiczbe') { const t = $('#liczba').value.trim(); if (!/^-?\d{1,9}$/.test(t)) return toast('Wpisz całą liczbę.'); wybrana = 1; wyslij('bonus', { v: Number(t) }); }
  if (d.nagroda) { drgaj([60, 40, 120]); wyslij('nagroda', { id: d.nagroda }); }
  if (d.zaloz) wyslij('zaloz', { id: d.zaloz });
  if (d.bonusy) wyslij('ustaw', { bonusy: Number(d.bonusy) });
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); if (!k.size) return toast('Zostaw przynajmniej jedną kategorię.'); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  if (b.id === 'pomin' && s.faza === 'wynik' && b !== wcisniety && e.detail) return; // palec wciśnięty jeszcze na odpowiedzi
  for (const id of ['start', 'gotowy', 'pomin', 'lobby', 'wyjdz']) if (b.id === id) wyslij(id);
});
const wyslij = polacz({ start: (w) => w('wroc', { token: schowek.get('token') }), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
