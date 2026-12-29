import { ZWIERZAKI } from './zwierzaki.js';
import { zwierz, esc } from './rysuj.js';
import { polacz } from './polacz.js';

const $ = (q) => document.querySelector(q), app = $('#app');
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const schowek = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* tryb prywatny */ } } };
let s, ja, znam = false, nick = schowek.get('nick') || '', wybor = null, widok = '', wybrana = null, poprzFaza = '', otwarte = false, dotyk = null, wcisniety = null;
const drgaj = (w) => navigator.vibrate?.(w);
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 3000); }

function ekran() {
  const g = ja && s.gracze.find((x) => x.id === ja.id);
  if (!g) {
    const zajete = new Set(s.gracze.map((x) => x.zwierzak)); if (zajete.has(wybor)) wybor = null;
    if (s.gracze.length >= 10) return '<div class="wys"><h1>Komplet!</h1><p>W grze jest już 10 zwierzaków. Kibicuj głośno.</p></div>';
    return `<h1>Kim dziś jesteś?</h1><input id="nick" maxlength="12" placeholder="Twoje imię" aria-label="Twoje imię" autocomplete="off" value="${esc(nick)}">
      <div class="siatka">${ZWIERZAKI.map((z) => `<button data-z="${z.id}" style="--k:${z.kolor}" class="${wybor === z.id ? 'on' : ''}" ${zajete.has(z.id) ? 'disabled' : ''}>${zwierz(z, wybor === z.id ? 'tanczy' : '')}${esc(z.imie)}<small>${zajete.has(z.id) ? 'zajęty' : esc(z.gatunek)}</small></button>`).join('')}</div>
      <div class="dol"><button class="glowny pelny" id="dolacz">Wchodzę do gry</button></div>`;
  }
  const z = Z[g.zwierzak], r = s.runda, lider = s.lider === g.id;
  const gora = `<div class="pasekja">${zwierz(z)}<span>${esc(g.nick)}</span><span>${g.punkty} pkt</span></div>`;
  const wys = (n, t, p = '', d = '') => `${gora}<div class="wys">${zwierz(z, n)}<h1>${t}</h1>${p && `<p class="cichy">${p}</p>`}</div>${d}`;
  if (s.faza === 'lobby') return `<div class="wys">${zwierz(z, 'tanczy')}<h1>${esc(g.nick)} i ${esc(z.imie)}</h1><p class="cichy">${lider ? 'Prowadzisz stolik: wystartuj, gdy wszyscy będą.' : 'Czekamy na start gry.'}</p></div>
    ${s.blad ? `<p>${esc(s.blad)}</p>` : ''}
    ${lider ? `<details id="opcje" ${otwarte ? 'open' : ''}><summary>Kategorie (${s.ustawienia.kategorie.length}) i liczba punktów (${s.ustawienia.cel})</summary><div class="kats">${s.kategorie.map((k) => `<button class="pastylka ${s.ustawienia.kategorie.includes(k.id) ? 'on' : ''}" data-kat="${k.id}">${k.ikona} ${esc(k.nazwa)}</button>`).join('')}${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">do ${c} pkt</button>`).join('')}</div></details><button class="glowny pelny" id="start">Start gry (${s.gracze.length})</button>` : ''}
    <button class="zwykly pelny" id="wyjdz">Zmień zwierzaka</button>`;
  if (s.faza === 'losowanie') return wys('radosc', 'Losujemy piosenkę!', 'Patrz na telewizor.');
  if (s.faza === 'gra') return r.odpadli.includes(g.id) ? wys('smutek', 'W tej rundzie pudło', 'Wracasz przy następnej piosence.')
    : `${gora}<button id="buz">ZNAM TO!<small>Muzyka stanie i masz 10 sekund</small></button>${lider ? '<button class="zwykly" id="pomin">Pomiń piosenkę</button>' : ''}`;
  if (s.faza === 'odpowiedz') {
    if (r.odpowiada === g.id) return `<h2>Co to jest? Grasz o ${r.stawka} pkt</h2><div class="czas"><i style="--od:1;animation-duration:${s.czasy.odpowiedz}ms"></i></div><div class="odp">${r.opcje.map((o, i) => `<button data-odp="${i}" class="${wybrana === i ? 'wybr' : ''}">${esc(o)}</button>`).join('')}</div>`;
    return wys(r.odpadli.includes(g.id) ? 'smutek' : 'mysli', `${esc(s.gracze.find((x) => x.id === r.odpowiada)?.nick)} odpowiada`, r.odpadli.includes(g.id) ? '' : 'Nie podpowiadaj! Jeśli to pudło, grasz dalej.');
  }
  if (s.faza === 'wynik') return wys(r.trafil === g.id ? 'radosc' : r.odpadli.includes(g.id) ? 'smutek' : 'tanczy', r.trafil === g.id ? `Brawo! +${r.stawka}` : esc(r.tytul), `${esc(r.wykonawca)} – ${esc(r.tytul)}`);
  const m = [...s.gracze].sort((a, b) => b.punkty - a.punkty).findIndex((x) => x.id === g.id) + 1;
  return wys(s.zwyciezca === g.id ? 'radosc' : 'tanczy', s.zwyciezca === g.id ? 'Wygrywasz!' : `Miejsce ${m}`, '', lider ? '<button class="glowny pelny" id="lobby">Zagraj jeszcze raz</button>' : '');
}
function rysuj() {
  if (!s || !znam) return;
  // Podmiana przycisku pod palcem gubi kliknięcie, więc w obrębie tej samej fazy czekamy na puszczenie.
  // Gdy przycisk zniknął razem z fazą, puszczenie palca już do nas nie dotrze, dlatego sami kończymy dotyk.
  if (dotyk && (dotyk.faza !== s.faza || Date.now() - dotyk.od > 1500)) dotyk = null;
  if (dotyk) return;
  const h = ekran(); if (h === widok) return;
  const f = document.activeElement?.id === 'nick', y = scrollY; widok = h; app.innerHTML = h; scrollTo(0, y);
  if (f) { const n = $('#nick'); n?.focus(); n?.setSelectionRange(nick.length, nick.length); }
}
function odbierz(m) {
  if (m.typ === 'blad') return toast(m.tekst);
  if (m.typ === 'ja') { znam = true; ja = m.gracz; schowek.set('token', ja ? ja.token : null); return rysuj(); }
  if (m.typ !== 'stan') return; s = m;
  if (s.faza !== poprzFaza) {
    wybrana = null; if (ja && s.faza === 'gra' && poprzFaza === 'losowanie') drgaj(60); if (ja && s.faza === 'wynik') drgaj(s.runda.trafil === ja.id ? [80, 60, 80, 60, 200] : 40);
    if (ja && s.faza === 'odpowiedz' && s.runda.odpowiada === ja.id) scrollTo(0, 0);
    poprzFaza = s.faza;
  }
  rysuj();
}
app.addEventListener('input', (e) => { if (e.target.id === 'nick') { nick = e.target.value; } });
app.addEventListener('toggle', (e) => { if (e.target.id === 'opcje') otwarte = e.target.open; }, true);
// Zgłoszenie na samo dotknięcie, a nie po puszczeniu palca: liczy się każdy ułamek sekundy.
app.addEventListener('pointerdown', (e) => {
  dotyk = { faza: s?.faza, od: Date.now() }; setTimeout(() => rysuj(), 1600); wcisniety = e.target.closest('button');
  if (e.target.closest('#buz')) { drgaj(100); wyslij('zglos'); }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { setTimeout(() => { dotyk = null; rysuj(); }, 60); });
app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'buz') wyslij('zglos');
  if (d.z) { wybor = d.z; rysuj(); }
  if (b.id === 'dolacz') { if (!nick.trim()) { toast('Wpisz swoje imię.'); return $('#nick').focus(); } if (!wybor) return toast('Wybierz zwierzaka.'); schowek.set('nick', nick.trim()); wyslij('dolacz', { nick, zwierzak: wybor }); }
  // Palec puszczony po „ZNAM TO!” nie może sam zaznaczyć odpowiedzi, która pojawiła się pod nim.
  if (d.odp && wybrana === null && (b === wcisniety || e.detail === 0)) { wybrana = Number(d.odp); b.classList.add('wybr'); wyslij('odpowiedz', { nr: wybrana }); }
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); if (!k.size) return toast('Zostaw przynajmniej jedną kategorię.'); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  for (const id of ['start', 'pomin', 'lobby', 'wyjdz']) if (b.id === id) wyslij(id);
});
const wyslij = polacz({ start: (w) => w('wroc', { token: schowek.get('token') }), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
