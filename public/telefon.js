import { ZWIERZAKI } from './zwierzaki.js';
import { zwierz, esc } from './rysuj.js';
import { polacz } from './polacz.js';
import { AKCESORIA } from './akcesoria.js';

const $ = (q) => document.querySelector(q), app = $('#app');
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const schowek = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* tryb prywatny */ } } };
let s, ja, znam = false, nick = schowek.get('nick') || '', wybor = null, widok = '', wybrana = null, poprzFaza = '', otwarte = false, odebrano = 0, dotyk = null, wcisniety = null;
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
  const gora = `<div class="pasekja">${zwierz(z, '', g.noszone)}<span>${esc(g.nick)}</span>${lider ? '<button class="zwykly" id="pauzuj">Pauza</button>' : ''}<span>${g.punkty} pkt</span></div>`;
  const wys = (n, t, p = '', d = '') => `${gora}<div class="wys">${zwierz(z, n, g.noszone)}<h1>${t}</h1>${p && `<p class="cichy">${p}</p>`}</div>${d}`;
  if (s.faza === 'lobby') return `<div class="wys">${zwierz(z, 'tanczy', g.noszone)}<h1>${esc(g.nick)} i ${esc(z.imie)}</h1><p class="cichy">${lider ? 'Prowadzisz stolik: wystartuj, gdy wszyscy będą.' : 'Czekamy na start gry.'}</p></div>
    ${g.akcesoria.length ? `<div class="szafa"><b>Szafa</b>${g.akcesoria.map((id) => { const a = AKCESORIA.find((x) => x.id === id); return `<button class="pastylka ${g.noszone[a.miejsce] === id ? 'on' : ''}" data-zaloz="${id}">${esc(a.nazwa)}</button>`; }).join('')}</div>` : ''}
    ${s.blad ? `<p>${esc(s.blad)}</p>` : ''}
    ${lider ? `<details id="opcje" ${otwarte ? 'open' : ''}><summary>Kategorie (${s.ustawienia.kategorie.length}) i liczba punktów (${s.ustawienia.cel})</summary><div class="kats">${s.kategorie.map((k) => `<button class="pastylka ${s.ustawienia.kategorie.includes(k.id) ? 'on' : ''}" data-kat="${k.id}">${k.ikona} ${esc(k.nazwa)}</button>`).join('')}${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">do ${c} pkt</button>`).join('')}${['Bez bonusów', 'Bonusy normalnie', 'Dużo bonusów'].map((t, i) => `<button class="pastylka ${s.ustawienia.bonusy === i ? 'on' : ''}" data-bonusy="${i}">${t}</button>`).join('')}</div></details><button class="glowny pelny" id="start">Start gry (${s.gracze.length})</button>` : ''}
    <button class="zwykly pelny" id="wyjdz">Zmień zwierzaka</button>`;
  if (s.faza === 'losowanie') return r?.mod.id ? wys('radosc', `${r.mod.ikona} ${esc(r.mod.nazwa)}`, esc(r.mod.opis)) : wys('radosc', 'Losujemy piosenkę!', 'Patrz na telewizor.');
  if (s.faza === 'odliczanie') return `${gora}<div class="wys odliczanie"><b id="odl"></b><h1>Kciuk w gotowości!</h1></div>`;
  if (s.faza === 'bonus') return bonus(g, gora, wys, lider);
  if (s.faza === 'gra') return r.odpadli.includes(g.id) ? wys('smutek', 'W tej rundzie pudło', 'Wracasz przy następnej piosence.')
    : `${gora}<button id="buz">ZNAM TO!<small>${r.mod.id ? `${r.mod.ikona} ${esc(r.mod.nazwa)}` : `Muzyka stanie i masz ${Math.round(s.czasy.odpowiedz / 1000)} sekund`}</small></button>${lider ? '<button class="zwykly" id="pomin">Pomiń piosenkę</button>' : ''}`;
  if (s.faza === 'odpowiedz') {
    if (r.odpowiada === g.id) return `<h2>Co to jest? Grasz o ${r.stawka} pkt</h2><div class="czas"><i style="--od:1;animation-duration:${s.czasy.odpowiedz}ms"></i></div><div class="odp">${r.opcje.map((o, i) => `<button data-odp="${i}" class="${wybrana === i ? 'wybr' : ''}">${esc(o)}</button>`).join('')}</div>`;
    return wys(r.odpadli.includes(g.id) ? 'smutek' : 'mysli', `${esc(s.gracze.find((x) => x.id === r.odpowiada)?.nick)} odpowiada`, r.odpadli.includes(g.id) ? '' : 'Nie podpowiadaj! Jeśli to pudło, grasz dalej.');
  }
  if (s.faza === 'wynik') return wys(r.trafil === g.id ? 'radosc' : r.odpadli.includes(g.id) ? 'smutek' : 'tanczy', r.trafil === g.id ? `Brawo! +${r.stawka + (r.lup?.ile || 0)}` : esc(r.tytul), `${esc(r.wykonawca)} – ${esc(r.tytul)}`, lider ? '<button class="zwykly" id="pomin">Dalej</button>' : '');
  if (g.oferta) return `<h1>Wygrywasz! Wybierz nagrodę</h1><p class="cichy">Zostaje z Tobą na następne gry.</p><div class="nagrody">${g.oferta.map((id) => { const a = AKCESORIA.find((x) => x.id === id); return `<button data-nagroda="${id}">${zwierz(z, 'radosc', { ...g.noszone, [a.miejsce]: id })}<span><b>${esc(a.nazwa)}</b><small>${esc(a.gest)}</small></span></button>`; }).join('')}</div>`;
  const m = [...s.gracze].sort((a, b) => b.punkty - a.punkty).findIndex((x) => x.id === g.id) + 1;
  return wys(s.zwyciezca === g.id ? 'radosc' : 'tanczy', s.zwyciezca === g.id ? 'Wygrywasz!' : `Miejsce ${m}`, '', lider ? '<button class="glowny pelny" id="lobby">Zagraj jeszcze raz</button>' : '');
}
function bonus(g, gora, wys, lider) {
  const b = s.bonus, dal = b.odpowiedzieli.includes(g.id) || wybrana !== null, poza = (b.tylko && !b.tylko.includes(g.id)) || (b.bez.includes(g.id) && b.etap === 'glosowanie');
  const pomin = lider ? '<button class="zwykly" id="pomin">Pomiń bonus</button>' : '';
  if (b.etap === 'tytul') return wys('radosc', 'MINIRUNDA!', 'Spójrz na telewizor, zaraz wyjaśnię zasady.');
  if (b.etap === 'odliczanie') return `${gora}<div class="wys odliczanie"><b id="odl"></b><h1>${b.ikona} ${esc(b.nazwa)}</h1></div>`;
  if (b.etap === 'zapowiedz') return wys('radosc', `${b.ikona} ${esc(b.nazwa)}`, esc(b.opis), pomin);
  if (b.etap === 'wynik') { const n = b.wynik.punkty[g.id] || 0; return wys(n > 0 ? 'radosc' : n < 0 ? 'smutek' : 'tanczy', n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} pkt` : esc(b.wynik.podpis), n ? esc(b.wynik.podpis) : 'Tym razem bez punktów'); }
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
setInterval(() => {
  const e = $('#odl'); if (!e || s.pauza) return;
  const n = String(Math.max(0, Math.ceil((s.zostalo - (performance.now() - odebrano)) / (s.czasy.odliczanie / 4)) - 1)); if (e.textContent !== n) { e.textContent = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; drgaj(20); }
}, 50);
const klucz = () => s?.faza + (s?.bonus?.etap || '');
function rysuj() {
  if (!s || !znam) return;
  const p = $('#pauza'), lider = ja && s.lider === ja.id; document.body.classList.toggle('pauza', s.pauza);
  if (p.hidden === s.pauza || p.dataset.l !== String(lider)) { p.hidden = !s.pauza; p.dataset.l = lider; p.innerHTML = `<h1>Pauza</h1><p>${lider ? 'Dolejcie barszczu i wracajcie.' : 'Gra czeka. Wznawia osoba prowadząca stolik.'}</p>${lider ? '<button class="glowny" id="wznow">Wznów grę</button>' : ''}`; }
  // Podmiana przycisku pod palcem gubi kliknięcie, więc w obrębie tej samej fazy czekamy na puszczenie.
  // Gdy przycisk zniknął razem z fazą, puszczenie palca już do nas nie dotrze, dlatego sami kończymy dotyk.
  if (dotyk && (dotyk.faza !== klucz() || Date.now() - dotyk.od > 1500)) dotyk = null;
  if (dotyk && !$('#refleks, #petarda')) return; // światło w grze na refleks musi zmienić się natychmiast
  const h = ekran(); if (h === widok) return;
  const f = document.activeElement?.id === 'nick', y = scrollY, licz = $('#liczba')?.value; widok = h; app.innerHTML = h; scrollTo(0, y);
  if (licz && $('#liczba')) { $('#liczba').value = licz; $('#liczba').focus(); }
  if (f) { const n = $('#nick'); n?.focus(); n?.setSelectionRange(nick.length, nick.length); }
}
function odbierz(m) {
  if (m.typ === 'blad') return toast(m.tekst);
  if (m.typ === 'ja') { znam = true; ja = m.gracz; schowek.set('token', ja ? ja.token : null); return rysuj(); }
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now();
  if (klucz() !== poprzFaza) {
    wybrana = null; if (ja && s.faza === 'gra' && poprzFaza === 'odliczanie') drgaj(60); if (ja && s.faza === 'wynik') drgaj(s.runda.trafil === ja.id ? [80, 60, 80, 60, 200] : 40);
    if (ja && s.faza === 'odpowiedz' && s.runda.odpowiada === ja.id) scrollTo(0, 0);
    if (ja && s.bonus && !['tytul', 'zapowiedz', 'odliczanie'].includes(s.bonus.etap)) { scrollTo(0, 0); drgaj(40); }
    poprzFaza = klucz();
  }
  rysuj();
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
  if (d.z) { wybor = d.z; rysuj(); }
  if (b.id === 'dolacz') { if (!nick.trim()) { toast('Wpisz swoje imię.'); return $('#nick').focus(); } if (!wybor) return toast('Wybierz zwierzaka.'); schowek.set('nick', nick.trim()); wyslij('dolacz', { nick, zwierzak: wybor }); }
  // Palec puszczony po „ZNAM TO!” nie może sam zaznaczyć odpowiedzi, która pojawiła się pod nim.
  if (d.odp && wybrana === null && (b === wcisniety || e.detail === 0)) { wybrana = Number(d.odp); b.classList.add('wybr'); wyslij('odpowiedz', { nr: wybrana }); }
  if (b.id === 'pauzuj' || b.id === 'wznow') wyslij('pauza');
  if (d.bonus && wybrana === null && (b === wcisniety || e.detail === 0)) { wybrana = Number(d.bonus); b.classList.add('wybr'); wyslij('bonus', { v: wybrana }); }
  if (b.id === 'wyslijLiczbe') { const t = $('#liczba').value.trim(); if (!/^-?\d{1,9}$/.test(t)) return toast('Wpisz całą liczbę.'); wybrana = 1; wyslij('bonus', { v: Number(t) }); }
  if (d.nagroda) { drgaj([60, 40, 120]); wyslij('nagroda', { id: d.nagroda }); }
  if (d.zaloz) wyslij('zaloz', { id: d.zaloz });
  if (d.bonusy) wyslij('ustaw', { bonusy: Number(d.bonusy) });
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); if (!k.size) return toast('Zostaw przynajmniej jedną kategorię.'); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  for (const id of ['start', 'pomin', 'lobby', 'wyjdz']) if (b.id === id) wyslij(id);
});
const wyslij = polacz({ start: (w) => w('wroc', { token: schowek.get('token') }), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
