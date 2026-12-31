import { ZWIERZAKI } from '/zwierzaki.js'; import { zwierz, esc } from '/rysuj.js'; import { polacz } from '/polacz.js'; import { DRUZYNY, karta, liczba } from './karta.js';
const $ = (q) => document.querySelector(q), app = $('#app'), Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z])), drgaj = (w) => navigator.userActivation?.hasBeenActive && navigator.vibrate?.(w);
const schowek = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* tryb prywatny */ } } };
let s, ja, znam = false, nick = schowek.get('nick') || '', wybor = schowek.get('zwierzak'), slowo = '', ile = 2, widok = '', poprz = '';
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 3500); }
const nacisk = (nazwa, l) => `<div class="wybor">${l.map(([v, t]) => `<button data-ustaw="${nazwa}" data-v="${v}" aria-pressed="${String(s.ustawienia[nazwa]) === String(v)}">${t}</button>`).join('')}</div>`;
function wejscie() {
  const kto = Object.fromEntries(s.gracze.map((g) => [g.nick, g])), zajete = new Set(s.gracze.map((g) => g.zwierzak)); if (zajete.has(wybor)) wybor = null; if (s.imiona.length && (!s.imiona.includes(nick) || kto[nick]?.online)) nick = '';
  const wraca = s.imiona.length && kto[nick];
  return `<h1>Tajniacy: kim jesteś?</h1>${s.imiona.length ? `<div class="imiona">${s.imiona.map((n) => `<button data-imie="${esc(n)}" aria-pressed="${n === nick}" ${kto[n]?.online ? 'disabled' : ''}>${esc(n)}${kto[n] ? `<small>${kto[n].online ? 'już gra' : 'wróć do gry'}</small>` : ''}</button>`).join('')}</div>` : `<input id="nick" maxlength="12" placeholder="Twoje imię" aria-label="Twoje imię" autocomplete="off" value="${esc(nick)}">`}
    ${wraca ? '' : `<div class="siatka">${ZWIERZAKI.map((z) => `<button data-z="${z.id}" style="--k:${z.kolor}" class="${wybor === z.id ? 'on' : ''}" ${zajete.has(z.id) ? 'disabled' : ''}>${zwierz(z)}${esc(z.imie)}</button>`).join('')}</div>`}<div class="dol"><button class="glowny pelny" id="dolacz">${wraca ? 'Wracam do gry' : 'Wchodzę do gry'}</button></div>`;
}
function ekran() {
  const g = ja && s.gracze.find((x) => x.id === ja.id); if (!g) return wejscie();
  const d = g.druzyna, szef = s.szefowie[d] === g.id, lider = s.lider === g.id, gora = `<div class="gorat dr-${d}">${zwierz(Z[g.zwierzak])}<span>${esc(g.nick)}${szef ? ' 🕶️' : ''}</span>${s.faza === 'lobby' ? `<b>${DRUZYNY[d]}</b>` : `<b>zostało ${s.zostalo[d]}</b>`}</div>`;
  const starter = s.admin && !s.adminJest ? '<p class="info"><small>Start jest na telewizorze.</small></p>' : `<p class="info"><small>Grę zaczyna ${esc(s.gracze.find((x) => x.id === s.lider)?.nick || 'osoba prowadząca')}.</small></p>`;
  const guzikStart = (t) => (s.brakuje ? `<p class="info"><small>${esc(s.brakuje)}</small></p>` : lider ? `<button class="glowny pelny" id="start">${t}</button>` : starter);
  const druzyny = `<div class="druzyny">${['c', 'n'].map((x) => `<button data-druzyna="${x}" class="dr-${x} ${x === d ? 'on' : ''}">${DRUZYNY[x]}${x === d ? ' ✓' : ''}${s.gracze.filter((y) => y.druzyna === x).map((y) => `<small>${s.szefowie[x] === y.id ? '🕶️ ' : ''}${esc(y.nick)}</small>`).join('')}</button>`).join('')}</div>`;
  if (s.faza === 'lobby') return `${gora}<h2>Wybierz drużynę</h2>${druzyny}<button class="zwykly pelny" id="szef">${szef ? 'Jednak nie chcę być szefem' : '🕶️ Chcę być szefem'}</button><p class="legenda">Szef widzi kolory kartek i podaje jedno słowo z liczbą. Reszta zgaduje. Bez chętnych szefa wylosujemy.</p>
    ${lider ? `<h2>Kartki i czas na ruch</h2>${nacisk('karty', [['slowa', 'Słowa'], ['obrazki', 'Obrazki'], ['mieszane', 'Pół na pół']])}${nacisk('limit', [[0, 'Bez limitu'], [60, '1 min'], [120, '2 min']])}<button class="zwykly pelny" id="losuj">Wylosuj drużyny</button>` : ''}${guzikStart('Zaczynamy!')}<button class="zwykly pelny" id="wyjdz">Zmień zwierzaka</button>`;
  const moja = s.tura === d && s.faza === 'gra', moge = moja && s.etap === 'zgaduj' && !szef && !g.widzial, h = s.haslo, moj = s.glosy[g.id];
  const pl = `<div class="plansza">${s.karty.map((k, i) => { const n = Object.values(s.glosy).filter((x) => x === i).length; return karta(k, `${k.odkryta && s.faza !== 'koniec' ? 'stara' : ''} ${moj === i ? 'moj' : ''} ${s.cel?.i === i ? 'cel' : ''}`, n ? `<span class="ile">${n}</span>` : '', `data-karta="${i}" ${moge && !k.odkryta ? '' : 'disabled'}`, 'button'); }).join('')}</div>`;
  if (s.faza === 'koniec') return `${gora}<h1 style="text-align:center">${s.wygrana.druzyna === d ? '🏆 Wygrywacie!' : 'Tym razem przegrana'}</h1>${pl}${guzikStart('Rewanż (nowi szefowie)')}${lider ? '<button class="zwykly pelny" id="lobby">Zmień drużyny</button>' : ''}`;
  const hs = h ? `<b>${esc(h.slowo)} ${liczba(h.ile)}</b>` : '', szefT = s.gracze.find((x) => x.id === s.szefowie[s.tura]), nasz = s.gracze.find((x) => x.id === s.szefowie[d]), prow = lider ? '<button class="zwykly pelny" id="pomin">Zakończ tę turę</button>' : '';
  const zast = !szef && nasz && !nasz.online ? `<button class="zwykly pelny" id="przejmij">Szef zniknął: zastępuję szefa</button>` : '';
  if (szef && moja && s.etap === 'haslo') return `${gora}${pl}<input id="slowo" maxlength="24" placeholder="Hasło: jedno słowo" aria-label="Hasło" autocomplete="off" autocapitalize="off" value="${esc(slowo)}"><div class="liczby" role="group" aria-label="Ile kartek">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 10].map((n) => `<button data-ile="${n}" aria-pressed="${n === ile}">${liczba(n)}</button>`).join('')}</div><button class="glowny pelny" id="daj">Daję hasło</button><p class="legenda">Liczba mówi, ile kartek pasuje. Czarna to zabójca!</p>`;
  if (moge) return `${gora}<p class="info">${hs}<small>${h.strzaly === null ? 'Strzelacie, ile chcecie' : `Zostało strzałów: ${h.strzaly}`}. Kartkę odkrywa ${s.potrzeba === 1 ? 'jeden głos' : `${s.potrzeba} zgodne głosy`} przez 3 sekundy.</small></p>${pl}<button class="${moj === -1 ? 'glowny' : 'zwykly'} pelny" id="pas" ${h.trafione ? '' : 'disabled'}>${h.trafione ? 'Kończymy turę' : 'Kończyć można po trafieniu'}</button>${zast}${prow}`;
  const opis = h ? `${hs}<small>${moja ? (szef ? 'Kamienna twarz! Twoi zgadują.' : 'Znasz już klucz, więc teraz tylko patrzysz.') : `Zgadują ${DRUZYNY[s.tura]}. Nie podpowiadać!`}</small>` : `${esc(szefT?.nick)} wymyśla hasło<small>${moja ? 'Zaraz zgadujecie.' : szef ? 'Już szykuj swoje następne.' : 'Teraz ruch przeciwników.'}</small>`;
  return `${gora}<p class="info">${opis}</p>${pl}${szef ? '<p class="legenda">Nie pokazuj nikomu telefonu.</p>' : ''}${zast}${prow}`;
}
function rysuj() {
  if (!s || !znam) return; const h = ekran(); if (h === widok) return; const f = document.activeElement?.id, y = scrollY; widok = h; app.innerHTML = h; scrollTo(0, y);
  if (['nick', 'slowo'].includes(f)) { const e = $('#' + f); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); }
}
function odbierz(m) {
  if (m.typ === 'blad') return toast(m.tekst); if (m.typ === 'ja') { znam = true; ja = m.gracz; schowek.set('tajniacy', ja ? ja.token : null); return rysuj(); } if (m.typ !== 'stan') return; s = m;
  const g = ja && s.gracze.find((x) => x.id === ja.id), k = s.faza + s.tura + s.etap; if (k !== poprz) { poprz = k; if (g && s.faza === 'gra' && s.tura === g.druzyna && (s.etap === 'haslo') === (s.szefowie[g.druzyna] === g.id)) drgaj([80, 60, 80]); if (s.etap !== 'haslo') { slowo = ''; ile = 2; } }
  rysuj();
}
app.addEventListener('input', (e) => { if (e.target.id === 'nick') nick = e.target.value; if (e.target.id === 'slowo') slowo = e.target.value; });
const daj = () => wyslij('haslo', { slowo, ile });
app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'slowo') e.target.blur(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.imie) { nick = d.imie; rysuj(); } if (d.z) { wybor = d.z; rysuj(); }
  if (b.id === 'dolacz') { if (!nick.trim()) return toast('Podaj swoje imię.'); if (!wybor && !(s.imiona.length && s.gracze.some((x) => x.nick === nick))) return toast('Wybierz zwierzaka.'); schowek.set('nick', nick.trim()); schowek.set('zwierzak', wybor); wyslij('dolacz', { nick, zwierzak: wybor }); }
  if (d.druzyna) wyslij('druzyna', { d: d.druzyna }); if (d.ustaw) wyslij('ustaw', { [d.ustaw]: d.ustaw === 'limit' ? Number(d.v) : d.v });
  if (d.karta) { drgaj(30); wyslij('glos', { i: Number(d.karta) }); } if (b.id === 'pas') wyslij('glos', { i: -1 }); if (d.ile) { ile = Number(d.ile); rysuj(); } if (b.id === 'daj') daj();
  if (b.id === 'pomin') { if (!d.pewne) { d.pewne = '1'; b.textContent = 'Na pewno? Kliknij jeszcze raz'; return setTimeout(() => { delete d.pewne; b.textContent = 'Zakończ tę turę'; }, 3000); } wyslij('pomin'); }
  for (const id of ['szef', 'start', 'losuj', 'lobby', 'wyjdz', 'przejmij']) if (b.id === id) wyslij(id);
});
const wyslij = polacz({ sciezka: '/ws-tajniacy', start: (w) => w('wroc', { token: schowek.get('tajniacy') }), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
