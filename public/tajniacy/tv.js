import { ZWIERZAKI, PROWADZACY } from '/zwierzaki.js'; import { zwierz, esc } from '/rysuj.js'; import { graj, audio } from '/dzwieki.js'; import { polacz } from '/polacz.js'; import { glos } from '/glos.js'; import { TAJNIACY } from './teksty.js';
import { DRUZYNY, MINA, karta, liczba } from './karta.js';
const $ = (q) => document.querySelector(q), Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z])), los = (a) => a[Math.floor(Math.random() * a.length)];
let s = null, odebrano = 0, wlaczone = false, adresy = [], nrA = 0, zdarz = null, widok = '', kwestia = 'Szefowie w jednym rogu, reszta z telefonami. Bez podglądania!', nowa = -1;
const DZWIEK = { haslo: graj.zgloszenie, dobrze: graj.dobrze, dobrzeKoniec: graj.dobrze, neutral: graj.nikt, wrogi: graj.zle, pas: graj.pik, czas: graj.gong };
// Każda pula to talia: kwestia wraca dopiero, gdy padną wszystkie inne. Bez nagrania jest sam dymek.
const talie = {}; let kwestiaOd = 0;
function mow(pula) { const t = (talie[pula] ||= []); if (!t.length) t.push(...TAJNIACY[pula].map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1])); kwestia = t.pop(); kwestiaOd = performance.now(); glos.powiedz(kwestia); }
function coMowi(z) {
  if (z.typ === 'start') return s.nrGry > 1 && Math.random() < 0.6 ? 'rewanz' : 'start'; if (z.typ === 'koniec') return z.powod === 'zabojca' ? 'zabojca' : 'koniec';
  if (z.typ === 'dobrze') return s.zostalo[z.druzyna] === 1 ? 'koncowka' : s.haslo?.trafione > 2 ? 'seria' : 'dobrze'; return z.typ;
}
function odbierz(m) {
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now(); const z = m.zdarzenie; if (s.faza === 'lobby') glos.stop();
  if (zdarz !== null && z.nr !== zdarz) { nowa = z.i ?? -1; if (wlaczone && TAJNIACY[coMowi(z)]) { if (z.typ === 'start') graj.werble(1); else if (z.typ === 'koniec') (z.powod === 'zabojca' ? graj.kwik : graj.wygrana)(); else DZWIEK[z.typ]?.(); mow(coMowi(z)); } }
  zdarz = z.nr; rysuj();
}
// Gdy szef za długo myśli albo drużyna się waha, Baltazar pogania.
setInterval(() => {
  $('.dol .zwierz')?.classList.toggle('mowi', glos.mowi); if (!s || !wlaczone || s.faza !== 'gra' || glos.mowi || s.doPolnocy - (performance.now() - odebrano) < 60000) return;
  if (performance.now() - kwestiaOd > 40000 && !s.cel) { mow(s.etap === 'haslo' ? 'mysli' : 'wahanie'); rysuj(); }
}, 200);
const osoba = (g, x = '') => `<div class="${g.online ? '' : 'off'}">${zwierz(Z[g.zwierzak])}<span>${esc(g.nick)}${s.szefowie[g.druzyna] === g.id ? '<small>🕶️ szef</small>' : x}</span></div>`;
const wybor = (nazwa, l) => `<div class="wybor">${l.map(([v, t]) => `<button data-ustaw="${nazwa}" data-v="${v}" aria-pressed="${String(s.ustawienia[nazwa]) === String(v)}">${t}</button>`).join('')}</div>`;
const kodQr = () => (adresy.length ? `<button class="qr" id="qr" aria-label="Kod QR, kliknij po inny adres">${adresy[nrA].qr}</button><div class="adres">${esc(adresy[nrA].url.replace('http://', ''))}</div>` : '');
function lobby() {
  const dr = (d) => `<section class="druzyna dr-${d}"><h2>${DRUZYNY[d]}${s.wygrane[d] ? ` 🏆${s.wygrane[d]}` : ''}</h2><ul>${s.gracze.filter((g) => g.druzyna === d).map((g) => `<li class="${g.online ? '' : 'off'}">${zwierz(Z[g.zwierzak])}<span>${esc(g.nick)}${s.szefowie[d] === g.id ? '<small>🕶️ szef</small>' : ''}</span><button data-usun="${g.id}" aria-label="Usuń: ${esc(g.nick)}">×</button></li>`).join('')}</ul></section>`;
  return `<main id="scena" class="lobby">${dr('c')}<div class="srodek"><h1>Tajniacy</h1>${kodQr()}<p class="cichy" style="margin:0">Zeskanuj kod i wybierz drużynę</p>
    ${wybor('karty', [['slowa', 'Słowa'], ['obrazki', 'Obrazki'], ['mieszane', 'Pół na pół']])}${wybor('limit', [[0, 'Bez limitu'], [60, '1 min'], [120, '2 min']])}<button class="zwykly" id="losuj">Wylosuj drużyny</button>
    ${s.brakuje ? `<p>${esc(s.brakuje)}</p>` : s.adminJest ? `<p>Grę zaczyna ${esc(s.admin)} na telefonie.</p>` : `<button class="glowny" id="start">${s.admin ? 'Start bez admina' : 'Start gry'}</button>`}</div>${dr('n')}</main>`;
}
function plansza() {
  const h = s.haslo, d = s.tura, kon = s.faza === 'koniec', szef = s.gracze.find((g) => g.id === s.szefowie[d]);
  const panel = (x) => `<aside class="panel dr-${x}"><div class="osoby">${s.gracze.filter((g) => g.druzyna === x).map((g) => osoba(g, s.glosy[g.id] === -1 ? '<small>✋ kończymy</small>' : '')).join('')}</div><div class="historia">${s.historia.filter((q) => q.druzyna === x).slice(-6).map((q) => `<p>${esc(q.slowo)} ${liczba(q.ile)}${q.wynik.map((r) => `<i class="r-${r}"></i>`).join('')}</p>`).join('')}</div></aside>`;
  const wynik = (x) => `<div class="wynik dr-${x} ${!kon && d === x ? 'teraz' : ''}"><b>${s.zostalo[x]}</b><span>${DRUZYNY[x]}</span></div>`;
  const srodek = kon ? '' : h ? `<span>${DRUZYNY[d]} zgadują${h.strzaly === null ? '' : `, strzały: ${h.strzaly}`}</span><b>${esc(h.slowo)} ${liczba(h.ile)}</b>` : `<span>Hasło wymyśla</span><b>${esc(szef?.nick)}${szef?.online ? '' : ' 📵'}</b>`;
  const POW = { zabojca: 'Przeciwnicy trafili na zabójcę!', komplet: 'Wszyscy agenci odnalezieni!', prezent: 'Ostatniego agenta odkryli im przeciwnicy!' };
  return `<main id="scena" class="gra"><div class="pasek">${wynik('c')}<div class="haslo dr-${d}">${srodek}${s.czas !== null && !kon ? '<i class="pasekczasu"></i>' : ''}</div>${wynik('n')}</div>${panel('c')}
    <div class="plansza">${s.karty.map((k, i) => { const g = s.gracze.filter((x) => s.glosy[x.id] === i), cel = s.cel?.i === i; return karta(k, `${k.odkryta ? (i === nowa ? 'odk' : 'stara') : ''} ${cel ? 'cel' : ''}`, `${k.odkryta ? `<span class="ck">${MINA[k.rola]}</span>` : ''}${cel ? `<i class="lad" style="--ile:${s.namysl}ms;animation-delay:-${s.cel.minelo}ms"></i>` : ''}${g.length ? `<span class="g">${g.map((x) => zwierz(Z[x.zwierzak])).join('')}</span>` : ''}`); }).join('')}</div>${panel('n')}
    <div class="dol"><div class="dymek ${performance.now() - kwestiaOd < 300 ? 'nowy' : ''}">${esc(kwestia)}</div>${zwierz(PROWADZACY, kon ? 'radosc' : '')}</div><div class="guziki"><button class="zwykly" id="pokazKod">Kod QR</button><button class="zwykly" id="guzikGlosu">Głos: ${glos.wlaczony ? 'tak' : 'nie'}</button><button class="zwykly" id="lobby">${kon ? 'Poczekalnia' : 'Przerwij grę'}</button>${kon && !s.adminJest && !s.brakuje ? '<button class="glowny" id="start">Rewanż</button>' : ''}</div>
    ${kon ? `<div class="koniec dr-${s.wygrana.druzyna}"><h1>Wygrywają ${DRUZYNY[s.wygrana.druzyna]}!</h1><p>${POW[s.wygrana.powod]} Mecze: ${s.wygrane.c}:${s.wygrane.n}</p></div>` : ''}</main>`;
}
function rysuj() { if (!s || !wlaczone) return; const h = s.faza === 'lobby' ? lobby() : plansza(); if (h === widok) return; widok = h; $('#scena').outerHTML = h; }
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ustaw) wyslij('ustaw', { [d.ustaw]: d.ustaw === 'limit' ? Number(d.v) : d.v }); if (d.usun) wyslij('usun', { id: d.usun }); if (['losuj', 'start'].includes(b.id)) wyslij(b.id);
  if (b.id === 'lobby') { if (s.faza === 'koniec' || d.pewne) wyslij('lobby'); else { d.pewne = '1'; b.textContent = 'Na pewno?'; setTimeout(() => { delete d.pewne; b.textContent = 'Przerwij grę'; }, 3000); } }
  if (b.id === 'qr') { nrA = (nrA + 1) % adresy.length; rysuj(); if (!$('#kod').hidden) kod(true); } if (b.id === 'pokazKod') kod($('#kod').hidden); if (b.id === 'zamknij') kod(false); if (b.id === 'guzikGlosu') { glos.przelacz(); rysuj(); }
});
function kod(tak) { $('#kod').hidden = !tak; $('#kod').innerHTML = tak ? `<h2>Dołącz albo wróć do gry</h2>${kodQr()}<button class="zwykly" id="zamknij">Zamknij</button>` : ''; }
// Czas ruchu i północ. Pełne odliczanie z życzeniami jest w quizie, tu tylko przypominamy i liczymy ostatnie sekundy.
let ost = null;
setInterval(() => {
  if (!s || !wlaczone) return; const min = performance.now() - odebrano, p = $('.pasekczasu'); if (p) p.style.transform = `scaleX(${Math.max(0, s.czas - min) / (s.ustawienia.limit * 1000)})`;
  const dp = s.doPolnocy - min, n = Math.ceil(dp / 1000), e = $('#polnoc'), r = $('#nowyrok'); e.hidden = !(dp > 10000 && dp < 600000); if (!e.hidden) e.textContent = `Północ za ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}. Przejdź do odliczania z Baltazarem`;
  r.hidden = !(dp <= 10000 && dp > -15000); if (!r.hidden && n !== ost) { ost = n; r.innerHTML = n > 0 ? `<b>${n}</b>` : 'Szczęśliwego Nowego Roku!'; if (n > 0) graj.pik(); else if (n === 0) { graj.korek(); graj.fanfara(); } }
}, 100);
const nieGas = () => { if (wlaczone && !document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; document.addEventListener('visibilitychange', nieGas);
$('#wlacz').onclick = async () => { await audio().resume(); await glos.start(audio()); window.glosBaltazara = glos; wlaczone = true; kwestiaOd = performance.now(); nieGas(); $('#wejscie').remove(); rysuj(); document.documentElement.requestFullscreen?.().catch(() => {}); };
const wyslij = polacz({ sciezka: '/ws-tajniacy', start: (w) => w('tv'), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
fetch('/adresy?tajniacy').then((r) => r.json()).then((l) => { adresy = l; rysuj(); });
