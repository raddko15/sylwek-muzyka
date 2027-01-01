import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
import { zwierz, esc, ruch, taniec, RADOSCI } from './rysuj.js';
import { graj, audio, auld } from './dzwieki.js';
import { glos, mowiony } from './glos.js';
import { otworzPlayliste, wynikPlaylisty } from './playlista.js';
import { polacz } from './polacz.js';
import { Prowadzacy, TEKSTY } from './teksty.js';
import { AKCESORIA } from './akcesoria.js';
import { SWINIA, biegSwini } from './swinia.js';
import { ustawScene, oswietl, uderz, KATEGORIA_SCENY } from './sceny.js';

const $ = (s) => document.querySelector(s);
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const los = (a) => a[Math.floor(Math.random() * a.length)];
let s = null, adresy = [], nrAdresu = 0, poprz = {}, kwestia = '', muzyka = null, ladowane = null, widok = '', wlaczone = false;
const baltazar = new Prowadzacy(); let pudla = {}, seria = { id: null, ile: 0 }, mowaOd = 0, mowaMs = 1;
fetch('/goscie').then((r) => r.json()).then((g) => { baltazar.goscie = g; }).catch(() => {});
// Po pudle piosenka chwilę czeka, żeby prowadzący mógł skomentować w ciszy.
const przerwa = () => s.faza === 'gra' && (s.runda.przerwa || 0) > performance.now() - odebrano;
// Gdy leci zagadka albo występ, Baltazar milczy: bez głosu i bez napisów.
const muzykaGra = () => !s.polnoc && !s.pauza && ((s.faza === 'gra' && !przerwa()) || (s.bonus?.muzyka && s.bonus.etap === 'trwa'));
// Zwykłe wtręty nie przerywają świeżej kwestii, żeby był czas ją przeczytać.
const WTRETY = ['losowanie', 'zaczepka', 'lider', 'ogon', 'ciekawostka', 'odpowiedz', 'bonusTrwa', 'lobby', 'oberwal', 'oberwalMilo', 'swinia'];
// Osoba prowadząca stolik ustawia, jak często Baltazar gada. Przy „Mało” te kwestie padają tylko czasem, a ważne chwile zawsze.
const MALO = { losowanie: 0.35, zaczepka: 0.35, lider: 0.35, ogon: 0.35, ciekawostka: 0.35, odpowiedz: 0, bonusTrwa: 0, bonus: 0.5, trafil: 0.5, trafilSzybko: 0.5, trafilPozno: 0.5, seria: 0.5, pudlo: 0.5, seriaPudel: 0.5, nikt: 0.4, wystep: 0.4, bonusDobrze: 0.4, bonusZle: 0.4, oberwal: 0.5, oberwalMilo: 0.5 };
const chwila = () => s.faza.replace(/losowanie|odliczanie/, 'start') + (s.runda?.nr || 0) + (s.bonus?.id || '') + (s.bonus?.etap === 'wynik');
let czeka = null, dopowiedz = 0, fakt = null; // ciekawostka czeka, aż wybrzmi jej zapowiedź
function mow(pula, ja, min) {
  if (muzykaGra()) return;
  // Zaczętego nagrania nie ucinamy: ważna kwestia czeka, aż Baltazar skończy, a zwykły wtręt przepada.
  if (glos.mowi && !WTRETY.includes(pula)) { czeka = { pula, ja, min, chwila: chwila() }; fakt = null; return; }
  if (kwestia && WTRETY.includes(pula) && (glos.mowi || performance.now() - mowaOd < (glos.wlaczony ? Math.min(7000, mowaMs + 2500) : 7000))) return;
  if (s.ster.gadanie === 0 && Math.random() >= (MALO[pula] ?? 1)) { if (!glos.mowi) { kwestia = ''; ostatnie = -1; } return; }
  // Powitanie: zwykle o osobie, czasem o jej postaci
  if (pula === 'dolacza' && Math.random() < 0.3) { pula = 'dolacza_' + ja.zwierzak; ja = null; }
  const o = { min, ja: ja?.nick }, t = baltazar.powiedz(pula === 'ciekawostka' && Math.random() < 0.8 ? 'niemeCiekawostki' : pula, o);
  if (!t) return; const naGlos = mowiony(baltazar.szablon, o);
  if (pula === 'ciekawostka') { const z = baltazar.powiedz('zapowiedzFaktu', {}); wypowiedz(z); fakt = { z, t, naGlos }; } else wypowiedz(t, naGlos);
}
function wypowiedz(t, naGlos = t) {
  kwestia = t; mowaOd = performance.now(); mowaMs = t.length * 32;
  scisz(true); glos.powiedz(naGlos, () => scisz(false)).then((ms) => { if (ms) { mowaOd = performance.now(); mowaMs = Math.max(600, ms - 250); ostatnie = -1; } else if (!glos.mowi) scisz(false); });
  const d = $('.dymek'); ostatnie = -1;
  if (d) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
}
// Zaczepka między piosenkami: o prowadzącym, o ostatnim albo o kimkolwiek
function zaczep() {
  const G = s.gracze.filter((g) => g.online), rank = [...G].sort((a, b) => b.punkty - a.punkty), x = Math.random();
  if (rank.length > 1 && x < 0.35 && rank[0].punkty > rank[1].punkty) return mow('lider', rank[0]);
  if (rank.length > 1 && x < 0.65 && rank.at(-1).punkty < rank.at(-2).punkty) return mow('ogon', rank.at(-1));
  mow('zaczepka', los(G));
}
let doZyczen = [], komu = '';
// W dłuższych momentach Baltazar sam zagaduje.
setInterval(() => {
  if (!s || !wlaczone || document.hidden) return; const cisza = performance.now() - mowaOd;
  if (s.polnoc?.etap === 'przed') { if (cisza > 20000 && doPolnocy() > 20000) mow('polnocPrzed'); return; }
  if (s.polnoc) { // najpierw życzenia dla każdego po kolei (także gdy telefon już śpi w kieszeni), potem toasty
    if (glos.mowi || cisza < Math.max(mowaMs + 2500, kwestia.length * 70)) return; const g = doZyczen.shift(), z = g && s.polnoc.zyczenia[g.id];
    if (z) { komu = g.nick; wypowiedz(z); } else if (cisza > 13000) { komu = ''; mow('polnocPo'); } return;
  }
  if (s.pauza) return;
  if (s.faza === 'lobby' && cisza > [60000, 24000, 12000][s.ster.gadanie]) mow(Math.random() < 0.45 ? 'ciekawostka' : 'lobby');
  if (s.faza === 'wynik' && s.ster.gadanie === 2 && dopowiedz !== s.runda.nr && cisza > mowaMs + 2700 && zostalo() > 4500) { dopowiedz = s.runda.nr; zaczep(); }
}, 500);

// ---- muzyka: dekodujemy fragment w pamięci, żeby pauza i wznowienie były co do ułamka sekundy ----
const M = { gra: null, analiza: null, glosnosc: null };
function scisz(tak) { melodia?.scisz(tak); M.glosnosc?.gain.setTargetAtTime(tak ? 0.25 : 1, audio().currentTime, 0.12); } // muzyka przycicha, gdy Baltazar mówi
let efektTeraz = null;
const TEMPO = { turbo: 1.45, zolw: 0.72 };
function stopMuzyki() { if (M.gra) { try { M.gra.stop(); } catch { /* już zatrzymana */ } M.gra = null; } }
// sek = ile czasu gra już trwa; efekt = utrudnienie z bonusu (od tyłu, turbo, przez ścianę…)
let odwrocona = null, czekaMuzyka = false;
function wspak(b) {
  if (odwrocona?.z === b) return odwrocona.b; const n = audio().createBuffer(b.numberOfChannels, b.length, b.sampleRate);
  for (let i = 0; i < b.numberOfChannels; i++) n.copyToChannel(b.getChannelData(i).slice().reverse(), i); odwrocona = { z: b, b: n }; return n;
}
function grajOd(sek, efekt = null) {
  stopMuzyki(); efektTeraz = efekt; czekaMuzyka = przerwa(); if (czekaMuzyka) return; if (!muzyka || (efekt === 'chwila' && sek >= 3)) return;
  const c = audio(); if (!M.analiza) { M.analiza = c.createAnalyser(); M.analiza.fftSize = 256; M.glosnosc = c.createGain(); M.analiza.connect(M.glosnosc).connect(c.destination); if (glos.mowi) scisz(true); }
  M.gra = c.createBufferSource(); M.gra.buffer = efekt === 'wspak' ? wspak(muzyka) : muzyka; M.gra.loop = true; M.gra.playbackRate.value = TEMPO[efekt] || 1;
  const filtr = (typ, f, q) => { const x = c.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q; return x; };
  if (efekt === 'lazienka') { const d = c.createDelay(1), v = c.createGain(); d.delayTime.value = 0.17; v.gain.value = 0.62; M.gra.connect(M.analiza); M.gra.connect(d); d.connect(v).connect(d); v.connect(M.analiza); setTimeout(() => v.gain.setTargetAtTime(0, c.currentTime, 0.2), 60000); }
  else if (efekt === 'zacina') { const v = c.createGain(); for (let t = 0; t < 40; t += 0.9) { v.gain.setValueAtTime(1, c.currentTime + t); v.gain.setValueAtTime(0, c.currentTime + t + 0.35 + 0.25 * Math.abs(Math.sin(t * 7))); } M.gra.connect(v).connect(M.analiza); }
  else if (efekt === 'radio') { const v = c.createGain(); v.gain.value = 2.2; M.gra.connect(filtr('highpass', 900, 1)).connect(filtr('lowpass', 2200, 1)).connect(v).connect(M.analiza); }
  else if (efekt === 'poszampanie') { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = 0.45; v.gain.value = 0.13; o.connect(v).connect(M.gra.playbackRate); o.start(); M.gra.onended = () => o.stop(); M.gra.connect(M.analiza); }
  else if (efekt === 'sciana') { const f = c.createBiquadFilter(), v = c.createGain(); f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 2; v.gain.value = 2; M.gra.connect(f).connect(v).connect(M.analiza); } else M.gra.connect(M.analiza);
  M.gra.start(0, (Math.max(0, sek) * (TEMPO[efekt] || 1)) % muzyka.duration); if (efekt === 'chwila') M.gra.stop(c.currentTime + 3 - sek);
}
let proby = 0;
async function wczytaj(url) {
  if (ladowane === url) return; ladowane = url; muzyka = null; stopMuzyki();
  try {
    const b = await audio().decodeAudioData(await (await fetch(url)).arrayBuffer());
    if (ladowane !== url) return; muzyka = b; proby = 0; wyslij('gotowe', { audio: url });
    if (s.polnoc) return; if (s.faza === 'gra') grajOd(minelo() / 1000, s.runda.mod.efekt); else if (s.faza === 'wynik') grajOd(0);
  } catch (e) { console.error('Muzyka:', e); if (ladowane === url && proby++ < 3) { ladowane = null; setTimeout(() => { if (!ladowane && s.runda?.audio === url) wczytaj(url); }, 1000); } }
}
let odebrano = 0, mysz = false;
const minelo = () => (s.runda ? s.runda.minelo + (s.faza === 'gra' && !s.pauza ? Math.max(0, performance.now() - odebrano - (s.runda.przerwa || 0)) : 0) : 0);
const doPolnocy = () => Math.max(0, (s.polnoc ? s.polnoc.zostalo : s.doPolnocy ?? Infinity) - (performance.now() - odebrano)), zegar = (ms) => `${Math.floor(Math.ceil(ms / 1000) / 60)}:${String(Math.ceil(ms / 1000) % 60).padStart(2, '0')}`;
const zostalo = () => Math.max(0, (s.zostalo || 0) - (s.pauza ? 0 : performance.now() - odebrano));

// ---- rysowanie ----
const prow = () => `<div class="dymek"><span></span><s></s></div><div class="prow">${zwierz(PROWADZACY)}</div>`;
// Baltazar tańczy tylko wtedy, gdy słychać piosenkę. Cieszy się i smuci krótko, a poza tym stoi i mówi.
let chwilaOd = 0, minaB = '';
function nastrojB() {
  const swieze = performance.now() - chwilaOd < 2600, b = s.bonus, r = s.runda; if (s.polnoc) return s.polnoc.etap === 'po' ? 'radosc' : '';
  if (s.faza === 'koniec' || s.faza === 'gala') return swieze ? 'radosc' : ''; if (s.faza === 'odpowiedz' || (b && b.etap === 'trwa' && !b.muzyka && b.typ !== 'wystep')) return 'mysli';
  if (swieze && s.faza === 'wynik') return r.trafil ? 'radosc' : 'smutek'; if (swieze && b?.etap === 'wynik') return Object.values(b.wynik.punkty).some((n) => n > 0) ? 'radosc' : 'smutek';
  return M.gra && !s.pauza ? 'tanczy' : '';
}
function ruszBaltazara() {
  const e = $('.prow svg.zwierz'); if (!e) return; const n = nastrojB(), k = n + (n === 'tanczy' ? (kroki.baltazar ||= Math.random()) : ''); if (k === minaB && e.dataset.n === k) return; minaB = e.dataset.n = k;
  const byl = ['oszol', 'mowi'].filter((x) => e.classList.contains(x)); e.setAttribute('class', 'zwierz ' + ruch('baltazar', n, n === 'tanczy' ? krok('baltazar', n) : 0)); e.classList.add(...byl);
}
const mod = (m) => `<div class="mod"><i>${m.ikona}</i><div><b>${esc(m.nazwa)}</b><span>${esc(m.opis)}</span></div></div>`;
// Kto spudłował w poprzedniej piosence, tę przesiedzi.
const punktyB = (b) => Object.entries(b.wynik.punkty).sort((x, y) => y[1] - x[1]).map(([id, n]) => `<span class="${n < 0 ? 'minus' : ''}">${esc(s.gracze.find((g) => g.id === id)?.nick)} ${n > 0 ? '+' : '−'}${Math.abs(n)}</span>`).join('') || '<h2>Tym razem nikt nie dostaje punktów.</h2>';
const pauzuja = (r) => { const l = s.gracze.filter((g) => r?.pauzuje.includes(g.id)).map((g) => esc(g.nick)); return l.length ? `<p class="cichy"><b>⏸️ ${l.length > 1 ? 'Pauzują' : 'Pauzuje'} za pudło: ${l.join(', ')}</b></p>` : ''; };
// Trzy kapelusze i pudełka Mikołaja: najpierw widać zawartość, potem zmieniają się miejscami. Położenie liczy się z zegara serwera, więc pauza nic nie psuje.
const KAPELUSZ = '<svg viewBox="0 0 120 110"><path d="M26 14h68l-7 74H33z" fill="#3a2f66"/><path d="M31 66h58l-2 22H33z" fill="#ff6b57"/><ellipse cx="60" cy="14" rx="34" ry="8" fill="#5b4a96"/><ellipse cx="60" cy="92" rx="56" ry="13" fill="#4a3d80"/><path d="M36 24l5 56" stroke="#7b69b8" stroke-width="5" stroke-linecap="round"/></svg>';
const PUDELKO = '<svg viewBox="0 0 120 110"><rect x="14" y="36" width="92" height="68" rx="6" fill="#d8283f"/><rect x="6" y="20" width="108" height="24" rx="6" fill="#ef4056"/><path d="M50 20h20v84H50z" fill="#f2c14e"/><path d="M60 20C42-4 20 2 30 16c5 6 20 5 30 4 10 1 25 2 30-4C100 2 78-4 60 20z" fill="#f2c14e" stroke="#b17f17" stroke-width="2"/></svg>';
const ZAW = { 80: '<b class="duzo">80</b>', 40: '<b class="duzo">40</b>', 0: '', '-40': '<b class="strata">−40</b><i>🧦</i>' };
const rysujKubki = (b) => `<div class="kubki ${b.id} ${b.etap}" id="kubki">${b.pokaz.zaw.map((z) => `<div class="kubek"><div class="zaw">${ZAW[z] || '<b>0</b>'}</div><div class="klosz">${b.id === 'prezent' ? PUDELKO : KAPELUSZ}</div></div>`).join('')}</div>${b.etap === 'pokaz' ? '' : `<div class="kubkiPodpisy">${b.opcje.map((o, i) => `<div><b>${esc(o.t.replace(/^\S+ /, ''))}</b>${b.etap === 'wynik' ? esc(b.wybory[i].join(', ')) : ''}</div>`).join('')}</div>`}`;
let zamiana = -1;
function ustawKubki() {
  const b = s.bonus, e = $('#kubki'); if (!b?.pokaz || !e) return; const { zaw, ruchy, krok: kr, odkryte, ms, x } = b.pokaz, n = zaw.length, t = b.etap === 'pokaz' ? ms - zostalo() / x : Infinity, gladko = (k) => k * k * (3 - 2 * k), ile = (t - odkryte - 500) / kr;
  const gdzie = zaw.map((_, i) => i), y = zaw.map(() => 0); ruchy.forEach(([p, q], nr) => { const k = gladko(Math.min(1, Math.max(0, (ile - nr) / 0.92))); if (!k) return; for (let i = 0; i < n; i++) { const od = gdzie[i]; if (od !== p && od !== q) continue; const d = od === p ? q : p; gdzie[i] = k === 1 ? d : od + (d - od) * k; if (k < 1) y[i] = (od === p ? 1 : -1) * Math.sin(k * Math.PI); } });
  const nr = Math.floor(ile); if (b.etap === 'pokaz' && nr !== zamiana) { zamiana = nr; if (nr >= 0 && nr < ruchy.length) graj.tik(); const p = $('#kubkiNapis'); if (p) p.textContent = nr < 0 ? 'Zapamiętajcie!' : 'Nie spuszczajcie z oczu!'; }
  const wgore = b.etap === 'wynik' ? Math.min(1, (performance.now() - chwilaOd) / 700) : 1 - gladko(Math.min(1, Math.max(0, (t - odkryte) / 400)));
  [...e.children].forEach((k, i) => { k.style.left = (gdzie[i] + 0.5) / n * 100 + '%'; k.style.transform = `translate(-50%,${y[i] * 2.2}rem) scale(${1 + y[i] * 0.16})`; k.style.zIndex = y[i] > 0 ? 3 : y[i] < 0 ? 1 : 2; k.lastChild.style.transform = `translateY(${-wgore * 82}%) rotate(${wgore * -10}deg)`; if (b.etap === 'wynik') k.lastChild.style.opacity = 1 - wgore; k.firstChild.style.opacity = wgore > 0.15 ? 1 : 0; });
}
// Łup leci od okradanej osoby do tej, która kradnie.
function lecaPunkty(b) {
  const p = Object.entries(b.wynik.punkty), z = p.find(([, n]) => n < 0)?.[0], d = p.find(([, n]) => n > 0)?.[0], A = $(`#sala [data-id="${z}"] .post`), C = $(`#sala [data-id="${d}"] .post`); if (!A || !C) return; const sr = (e) => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * 0.4]; }, [x1, y1] = sr(A), [x2, y2] = sr(C);
  for (let i = 0; i < 6; i++) { const e = document.createElement('div'); e.className = 'pocisk'; e.textContent = i ? '🪙' : '💰'; document.body.append(e); const t = (x, y, k) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${k})` }); e.animate([{ ...t(x1, y1, 0.3), easing: 'ease-out' }, { ...t((x1 + x2) / 2, Math.min(y1, y2) - innerHeight * (0.2 + i * 0.02), 1.3), easing: 'ease-in' }, t(x2, y2, 0.7)], { duration: 1000, delay: i * 110, fill: 'backwards' }).onfinish = () => { e.remove(); graj.tik(); }; }
}
// Pasek pod zasadami i wynikiem minirundy: od razu widać, że coś zaraz się zacznie.
const ZARAZ = '<div class="zaraz"><i></i><span id="zaraz"></span></div>';
function rysuj() {
  if (s.faza !== 'odpowiedz') document.body.classList.remove('dogory');
  const r = s.runda, G = s.gracze, kto = r && G.find((g) => g.id === r.odpowiada);
  let h = '';
  if (s.polnoc) {
    const koniec = `<button class="${s.polnoc.etap === 'po' ? 'glowny' : 'zwykly'}" id="koniecPolnocy">${s.polnoc.etap === 'przed' ? 'Przerwij próbę' : s.polnoc.proba ? 'Koniec próby' : 'Wracamy do gry'}</button>`;
    h = s.polnoc.etap === 'przed' ? prow() + `<div class="srodek"><h1 id="toast">Szampan w dłoń!</h1><div class="zegar" id="zegar"></div>${s.polnoc.proba ? koniec : ''}</div>`
      : prow() + `<div class="srodek"><div class="rok">${s.polnoc.rok}</div><h1>Szczęśliwego Nowego Roku!</h1><h2 id="zyczenie" class="zasady"></h2>${koniec}</div>`;
  } else if (s.faza === 'gala') {
    h = prow() + `<div class="srodek"><div class="gala">${s.gala.ekrany[s.gala.nr].map((t) => `<div><div class="gwiazda">${zwierz(Z[t.zwierzak], 'radosc', t.noszone)}</div><b class="tytul">${t.ikona} ${esc(t.nazwa)}</b><h1>${esc(t.nick)}</h1><p>${esc(t.opis)}</p></div>`).join('')}</div></div>`;
  } else if (s.faza === 'lobby') {
    const a = adresy[nrAdresu];
    h = prow() + `<div class="srodek"><div class="lobby">
      <button class="qr" id="qr">${a ? a.qr + `<small>${esc(a.url.replace('http://', ''))}</small>` : 'Ładuję kod…'}${adresy.length > 1 ? `<br><small>Nie łączy? Kliknij: inny adres (${nrAdresu + 1}/${adresy.length})</small>` : ''}</button>
      <div><h1>Zeskanuj kod telefonem</h1><p class="cichy" style="margin:.6rem 0 1.2rem">Telefon i ten ekran muszą być w tym samym Wi-Fi. Graczy: ${G.length} z 10</p>
      ${s.blad ? `<p class="blad">${esc(s.blad)}</p>` : ''}
      <b>Kategorie</b><div class="kats ${s.kategorie.length > 17 ? 'duzo' : ''}">${s.kategorie.map((k) => `<button class="pastylka ${s.ustawienia.kategorie.includes(k.id) ? 'on' : ''}" data-kat="${k.id}">${k.ikona} ${esc(k.nazwa)}</button>${k.wlasna ? `<button class="iks" data-usunpl="${k.id}" aria-label="Usuń playlistę ${esc(k.nazwa)}">×</button>` : ''}`).join('')}<button class="pastylka dodaj" id="dodajPl">+ Własna playlista</button></div>
      <div class="rzad"><b>Gramy do</b>${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">${c} pkt</button>`).join('')}</div><div class="rzad" style="margin-top:.8rem"><b>Bonusy</b>${['Bez', 'Normalnie', 'Dużo'].map((t, i) => `<button class="pastylka ${s.ustawienia.bonusy === i ? 'on' : ''}" data-bonusy="${i}">${t}</button>`).join('')}
      ${s.startuje ? `<b class="startuje">${s.startuje.jest ? `Grę zaczyna ${esc(s.startuje.kto)} na telefonie` : `Czekamy, aż dołączy ${esc(s.startuje.kto)}`}</b>` : ''}${s.startuje?.jest ? '' : `<button class="${s.startuje ? 'zwykly' : 'glowny'}" id="start" ${G.some((g) => g.online) ? '' : 'disabled'}>${s.startuje ? 'Start bez admina' : 'Start gry'}</button>`}</div></div></div></div>`;
  } else if (s.faza === 'losowanie') {
    h = prow() + `<div class="srodek"><h2>${r ? 'Runda ' + r.nr : s.blad ? 'Internet się zaciął. Próbuję dalej, punkty są bezpieczne.' : 'Szukam piosenki…'}</h2><div class="beben"><div class="tasma"></div></div>${r?.mod.id ? mod(r.mod) : ''}${pauzuja(r)}</div>`;
  } else if (s.faza === 'odliczanie') {
    h = prow() + `<div class="srodek"><h2>${r.kategoria.ikona} ${esc(r.kategoria.nazwa)}</h2>${r.mod.id ? mod(r.mod) : ''}` + '<div class="odliczanie"><b id="odl"></b></div>' + '</div>';
  } else if (s.faza === 'gra') {
    h = prow() + `<div class="srodek"><h2>${r.kategoria.ikona} ${esc(r.kategoria.nazwa)}</h2>${r.mod.id ? mod(r.mod) : ''}<div class="plyta"><div><span id="pkt">${100 * r.mod.mnoznik}</span><small>punktów</small></div></div><div class="pasek"><i id="pas"></i></div></div>`;
  } else if (s.faza === 'odpowiedz') {
    h = prow() + `<div class="srodek"><div class="rzad"><h2>${esc(kto?.nick)} gra o ${r.stawka} pkt</h2><span class="sekundy" id="sek"></span></div><div class="odp">${r.opcje.map((o, i) => `<div class="${r.zdjete.includes(o) ? 'zdjeta' : ''}" style="animation-delay:${i * 50}ms">${esc(o)}</div>`).join('')}</div></div>`;
  } else if (s.faza === 'wynik') {
    const t = G.find((g) => g.id === r.trafil);
    h = prow() + `<div class="srodek"><h1>${t ? `${esc(t.nick)}: +${r.stawka}!` : 'Nikt nie zgadł'}</h1><div class="karta">${r.okladka ? `<img src="${esc(r.okladka)}" alt="" onerror="this.remove()">` : ''}<div><h2>${esc(r.tytul)}</h2><p>${esc(r.wykonawca)}</p></div></div>${r.lup ? `<h2>I kradnie ${r.lup.ile} pkt! Okradziony portfel: ${esc(r.lup.nick)}</h2>` : ''}${r.decyduje && !s.wstrzymana ? `<p class="cichy">Słuchamy dalej. Piosenkę kończy na telefonie: ${esc(s.gracze.find((g) => g.id === r.decyduje)?.nick)}</p>` : ''}${s.wstrzymana ? '<p>Czekam, aż ktoś wróci do gry.</p>' : ''}</div>`;
  } else if (s.faza === 'bonus') {
    const b = s.bonus; let w;
    if (b.etap === 'tytul') w = '<div class="minirunda"><span>Mini</span><span>runda</span></div>' + `<h2>${b.ikona} ${esc(b.nazwa)}</h2>`;
    else if (b.etap === 'zapowiedz') w = `<div class="bikona">${b.ikona}</div><h1>${esc(b.nazwa)}</h1><h2 class="zasady">${esc(b.opis)}</h2>${ZARAZ}`;
    else if (b.etap === 'odliczanie') w = `<h2>${b.ikona} ${esc(b.nazwa)}</h2>` + '<div class="odliczanie"><b id="odl"></b></div>';
    else if (b.pokaz) w = `<h1 class="${b.etap === 'wynik' ? 'pyt bwynik' : 'pyt'}">${b.etap === 'pokaz' ? '<span id="kubkiNapis">Patrzcie uważnie!</span>' : b.etap === 'wynik' ? esc(b.wynik.podpis) : esc(b.pytanie)}</h1>${b.etap === 'trwa' ? '<div class="rzad"><span class="sekundy" id="sek"></span><h2 class="cichy" id="ilu"></h2></div>' : ''}${rysujKubki(b)}${b.etap === 'wynik' ? `<div class="lista">${punktyB(b)}</div>${ZARAZ}` : ''}`;
    else if (b.etap === 'wynik') w = `<h2 class="cichy bwynik">${b.ikona} ${b.poprawna !== undefined ? 'Dobra odpowiedź' : 'Wynik'}</h2><h1>${esc(b.wynik.podpis)}</h1>${b.wynik.komentarz ? `<h2 class="cichy">${esc(b.wynik.komentarz)}</h2>` : ''}${['sonda', 'unikat'].includes(b.id) ? `<div class="glosy">${b.wybory.map((l, i) => `<div class="${l.length ? '' : 'pusty'}"><b>${esc(b.opcje[i].t)}</b>${esc(l.join(', ') || 'nikt')}</div>`).join('')}</div>` : ''}<div class="lista">${punktyB(b)}</div>${ZARAZ}`;
    else if (b.typ === 'refleks') w = `<div class="swiatlo ${b.swiatlo ? 'teraz' : ''}">${b.swiatlo ? 'TERAZ!' : 'Czekaj…'}</div>`;
    else if (b.typ === 'petarda') { const g = G.find((x) => x.id === b.trzyma); w = `<h2>Petardę trzyma</h2><h1>${esc(g?.nick)}</h1><div class="gwiazda petarda">${g ? zwierz(Z[g.zwierzak], 'smutek', g.noszone) : ''}<i>🧨</i></div>`; }
    else if (b.typ === 'stuk') w = `<h2>${esc(b.pytanie)}</h2><div class="butelka" id="butelka">🍾</div><h1 id="stuki">0</h1>`;
    else {
      const glos = b.etap === 'glosowanie';
      w = `<h1 class="${b.duze && !glos ? 'emoji' : 'pyt'}">${esc(glos ? b.glosPytanie : b.pytanie)}</h1><div class="rzad"><span class="sekundy" id="sek"></span><h2 class="cichy" id="ilu"></h2></div>`;
      if (b.balony) w += `<div class="balony">${Array.from({ length: b.balony }, (_, i) => { const l = (x) => { const v = Math.sin(x * 127.1 + b.balony) * 43758.5; return v - Math.floor(v); }; return `<i style="left:${((i * 7) % b.balony) / b.balony * 94}%;top:${l(i) * 72}%;animation-delay:-${(l(i + 99) * 4).toFixed(1)}s">🎈</i>`; }).join('')}</div>`;
      else if (b.typ === 'wystep' && !glos) { const g = G.find((x) => x.id === b.gwiazda); w += g ? `<div class="gwiazda">${zwierz(Z[g.zwierzak], 'radosc', g.noszone)}</div>` : '<h2 class="cichy">Wszyscy przed telewizor!</h2>'; }
      else if (b.opcje && !(glos && !b.gwiazda) && b.id !== 'kto') w += `<div class="odp">${b.opcje.map((o) => `<div>${esc(o.t)}</div>`).join('')}</div>`;
      else w += `<h2 class="cichy">${b.typ === 'liczba' ? 'Wpisz odpowiedź na telefonie' : 'Głosujcie na telefonach'}</h2>`;
    }
    h = prow() + `<div class="srodek">${w}</div>`;
  } else {
    const p = [...G].sort((a, b) => b.punkty - a.punkty).slice(0, 3); const kol = [p[1], p[0], p[2]].filter(Boolean);
    h = prow() + `<div class="srodek"><h1>Wygrywa ${esc(p[0]?.nick)}!</h1><div class="podium">${kol.map((g) => `<div class="${g === p[0] ? 'p1' : ''}">${zwierz(Z[g.zwierzak], g === p[0] ? 'radosc' : 'tanczy', g.noszone)}<b>${esc(g.nick)}: ${g.punkty}</b></div>`).join('')}</div>${p[0]?.oferta ? '<h2 class="cichy">Zwycięski telefon wybiera nagrodę…</h2>' : p[0]?.nowe ? `<h2>Nagroda: ${esc(AKCESORIA.find((a) => a.id === p[0].nowe).nazwa)}!</h2>` : ''}<button class="glowny" id="lobby">Zagraj jeszcze raz</button></div>`;
  }
  const klucz = s.faza + (r?.nr || '');
  if (h !== widok && !(mysz && s.faza === 'lobby')) { document.body.classList.toggle('mini', s.faza === 'bonus' && !s.polnoc); document.body.classList.toggle('polnoc', !!s.polnoc); $('#scena').innerHTML = h; widok = h; ostatnie = -1; mowienie(); if (s.faza === 'losowanie' && r && !s.polnoc) krecBebnem(r.kategoria, klucz); }
  if (s.faza === 'bonus' && !s.polnoc) {
    const b = s.bonus, ma = b.odpowiedzieli.length, ilu = b.tylko ? b.tylko.length : G.filter((g) => g.online && !b.bez.includes(g.id)).length;
    if ($('#ilu')) $('#ilu').textContent = b.typ === 'wystep' && b.etap === 'trwa' ? '' : `Odpowiedzi: ${ma} z ${ilu}`;
    if ($('#stuki')) { $('#stuki').textContent = b.stuki; $('#butelka').style.scale = 1 + Math.min(0.9, b.stuki / 350); }
  }
  rysujSale();
}
// Litery pojawiają się po kolei, w tempie nagrania, a Baltazar rusza pyszczkiem.
let ostatnie = -1;
function mowienie() {
  const d = $('.dymek'); if (!d) return;
  const n = Math.min(kwestia.length, Math.floor((performance.now() - mowaOd) / mowaMs * kwestia.length)); if (n === ostatnie) return;
  d.firstChild.textContent = kwestia.slice(0, n); d.lastChild.textContent = kwestia.slice(n); // niewidoczna reszta trzyma rozmiar okna
  $('.prow svg').classList.toggle('mowi', n < kwestia.length);
  ostatnie = n;
}
// Kod do dołączenia w trakcie gry: zasłania tylko Baltazara, więc gra może iść dalej.
let kodTimer = 0;
function pokazKod(tak) {
  const e = $('#kod'), a = adresy[nrAdresu]; clearTimeout(kodTimer); e.hidden = !tak || !a; $('#guzikKodu').textContent = e.hidden ? 'Kod QR' : 'Schowaj kod'; if (e.hidden) return;
  e.innerHTML = `<b>Wskakuj do gry!</b><button class="qr" id="qrGra">${a.qr}<small>${esc(a.url.replace('http://', ''))}</small>${adresy.length > 1 ? `<br><small>Nie łączy? Kliknij: inny adres (${nrAdresu + 1}/${adresy.length})</small>` : ''}</button>`;
  kodTimer = setTimeout(() => pokazKod(false), 60000);
}
function rysujPauze() {
  const pauza = s.pauza && !s.polnoc; $('#pauza').hidden = !pauza; $('#guzikPauzy').hidden = !!s.polnoc || ['lobby', 'koniec'].includes(s.faza); $('#guzikKodu').hidden = s.faza === 'lobby'; if (s.faza === 'lobby') pokazKod(false); $('#proba').hidden = $('#guzikGlosu').hidden = s.faza !== 'lobby' || !!s.polnoc; $('#guzikPauzy').textContent = s.pauza ? 'Wznów' : 'Pauza';
  if (pauza && !poprz.pauza) { audio().suspend(); $('#pauza').innerHTML = `<div class="pbors">${zwierz(PROWADZACY)}</div><div><h1>Pauza</h1><h2>${esc(baltazar.powiedz('pauza'))}</h2><div class="pguziki"><button class="glowny" id="wznow">Wznów</button><button class="zwykly" id="odNowa">Zacznij od nowa</button></div></div>`; }
  if (!pauza && poprz.pauza) audio().resume();
}
// Każdy tańczy co innego, co kilka sekund następuje zmiana, a czasem cała sala rusza tym samym krokiem.
const kroki = {}; const krok = (id, n) => { const x = (kroki[id] ||= Math.random()); return n === 'radosc' ? Math.floor(x * RADOSCI) + 1 : taniec(x, document.body.dataset.scena); };
setInterval(() => {
  if (!s || !wlaczone || (s.pauza && !s.polnoc)) return; const razem = Math.random() < 0.25 ? Math.random() || 0.5 : 0;
  for (const g of [...s.gracze, { id: 'baltazar' }]) kroki[g.id] = razem || Math.random() || 0.5;
  for (const e of $('#sala').children) if (e.dataset.ruch === 'tanczy') e.querySelector('svg').setAttribute('class', 'zwierz ' + ruch('', 'tanczy', krok(e.dataset.id, 'tanczy')));
}, 8000);
function rysujSale() {
  const r = s.runda, sala = $('#sala'); sala.hidden = s.faza === 'koniec' && !s.polnoc;
  const ids = new Set(s.gracze.map((g) => g.id)); [...sala.children].forEach((e) => ids.has(e.dataset.id) || e.remove());
  for (const g of s.gracze) {
    let e = sala.querySelector(`[data-id="${g.id}"]`);
    if (!e) {
      e = document.createElement('div'); e.dataset.id = g.id; e.style.setProperty('--k', Z[g.zwierzak].kolor);
      e.innerHTML = `<div class="post"></div><div class="swinka tanczaca">${SWINIA}</div><div class="tab"><span class="nick">${esc(g.nick)}</span><span class="pkt">0</span></div><button class="x" data-usun="${g.id}" title="Usuń gracza" aria-label="Usuń gracza ${esc(g.nick)}">×</button>`; sala.append(e);
    }
    const ubior = JSON.stringify(g.noszone); if (e.dataset.ubior !== ubior) { e.dataset.ubior = ubior; e.querySelector('.post').innerHTML = zwierz(Z[g.zwierzak], '', g.noszone); }
    const b = s.bonus, dostal = b?.wynik?.punkty[g.id] || 0;
    const odpadl = r?.odpadli.includes(g.id) && ['gra', 'odpowiedz', 'wynik'].includes(s.faza), akt = r?.odpowiada === g.id || ((b?.gwiazda === g.id || b?.trzyma === g.id) && b.etap !== 'wynik');
    const tr = trafienia[g.id]?.do > performance.now() ? trafienia[g.id] : null; e.className = `g ${g.online ? '' : 'off'} ${odpadl && !s.polnoc ? 'odpadl' : ''} ${akt && !s.polnoc ? 'akt' : ''} ${solo === g.id && ['gra', 'wynik'].includes(s.faza) && !s.polnoc ? 'solo' : ''} ${tr ? 'traf-' + tr.co : ''} ${swinka(g.id) ? 'ze-swinia' : ''} ${r && !s.polnoc && r.uciszony === g.id && s.faza !== 'bonus' ? 'uciszony' : ''} ${r && !s.polnoc && r.podwojnie === g.id && s.faza !== 'bonus' ? 'podwojny' : ''}`; document.body.classList.toggle('final', !!s.final && ['losowanie', 'odliczanie', 'gra', 'odpowiedz', 'wynik'].includes(s.faza));
    let n = '';
    if (b?.etap === 'wynik') n = dostal > 0 ? 'radosc' : dostal < 0 ? 'smutek' : ''; else if (b) n = b.typ === 'wystep' && b.etap === 'trwa' ? 'tanczy' : ['tytul', 'zapowiedz', 'odliczanie', 'pokaz'].includes(b.etap) || b.odpowiedzieli.includes(g.id) ? '' : 'mysli';
    else if (akt) n = 'mysli'; else if (s.faza === 'wynik' && r.trafil === g.id) n = 'radosc'; else if (odpadl) n = 'smutek'; else if (['gra', 'wynik', 'lobby'].includes(s.faza)) n = 'tanczy';
    if (s.polnoc) n = s.polnoc.etap === 'po' ? 'radosc' : 'tanczy'; else if (s.faza === 'gala') n = s.gala.ekrany[s.gala.nr].some((t) => t.id === g.id) ? 'radosc' : 'tanczy'; if (tr) n = tr.co === 'pomidor' || tr.co === 'kapec' ? 'oszol' : 'radosc';
    if (e.dataset.ruch !== n || !e.querySelector('svg').classList.contains(n || 'zwierz')) {
      if (n === 'radosc') kroki[g.id] = Math.random() || 0.5; e.dataset.ruch = n;
      e.querySelector('svg').setAttribute('class', 'zwierz ' + ruch('', n, krok(g.id, n)));
    }
    e.querySelector('.pkt').textContent = g.punkty; e.querySelector('.nick').textContent = (g.wygrane ? '👑'.repeat(Math.min(3, g.wygrane)) + ' ' : '') + g.nick;
    const st = poprz.punkty?.[g.id];
    if (st !== undefined && st !== g.punkty && s.faza !== 'lobby' && poprz.faza !== 'lobby') { const d = document.createElement('span'); d.className = 'zmiana ' + (g.punkty < st ? 'minus' : ''); d.textContent = (g.punkty > st ? '+' : '−') + Math.abs(g.punkty - st); e.append(d); setTimeout(() => d.remove(), 2200); }
  }
}
// ---- rzuty z telefonów: rzuca zwierzak rzucającego, a trafiony reaguje ----
const swinka = (id) => s.runda?.swinia === id && ['gra', 'odpowiedz', 'wynik'].includes(s.faza) && !s.polnoc;
const OGLUSZENIE = 3200, trafienia = {}, POCISK = { pomidor: '🍅', kapec: '🩴', serce: '❤️', konfetti: '🎉' };
const MOC = { pomidor: 'zasłania odpowiedzi!', kapec: 'miesza odpowiedzi!', konfetti: 'stawia odpowiedzi na głowie!', serce: 'usuwa dwie złe odpowiedzi!' };
function rzut({ od, w, co, kto, moc, ile }) {
  // Świnia przychodzi po cichu: nie wiadomo, od kogo. Tańczy przy zgadującej osobie do końca piosenki.
  if (co === 'swinia') { if (!wlaczone) return; graj.kwik(); ogloszenie('🐷 <b>Ktoś podłożył świnię!</b> Tańczy po odpowiedziach.', true); return mow('swinia'); }
  if (wlaczone && moc) { ogloszenie(`${POCISK[co]} <b>${esc(kto)}</b> ${MOC[co]}`, true); if (co === 'konfetti') { document.body.classList.add('dogory'); clearTimeout(rzut.t); rzut.t = setTimeout(() => document.body.classList.remove('dogory'), ile); } }
  if (!wlaczone || (s.pauza && !s.polnoc)) return; const skad = $(`#sala [data-id="${od}"] .post`), cel = w === 'baltazar' ? $('.prow') : $(`#sala [data-id="${w}"] .post`); if (!skad || !cel || $('#sala').hidden || !POCISK[co]) return;
  const srodek = (e, k) => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * k]; }, [x1, y1] = srodek(skad, 0.3), [x2, y2] = srodek(cel, w === 'baltazar' ? 0.42 : 0.4);
  const p = document.createElement('div'); p.className = 'pocisk'; p.textContent = POCISK[co]; document.body.append(p); const luk = Math.min(y1, y2) - innerHeight * 0.13, poz = (x, y, o, k) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${o}deg) scale(${k})` });
  p.animate([{ ...poz(x1, y1, 0, 0.5), easing: 'ease-out' }, { ...poz((x1 + x2) / 2, luk, 300, 1.25), easing: 'ease-in' }, poz(x2, y2, 640, 1)], { duration: 750 }).onfinish = () => {
    p.remove(); const ok = co === 'serce' || co === 'konfetti'; ({ pomidor: graj.plask, kapec: graj.kapec, serce: graj.cmok, konfetti: graj.puf })[co]();
    const e = document.createElement('div'); e.className = 'slad ' + co; e.style.left = x2 + 'px'; e.style.top = y2 + 'px';
    e.innerHTML = co === 'pomidor' ? '<svg viewBox="-50 -50 100 100"><path d="M0-38Q9-22 24-34Q22-16 42-12Q26 0 36 18Q18 14 14 40Q4 24-10 36Q-10 20-32 24Q-22 8-44-2Q-24-10-28-30Q-10-22 0-38Z" fill="#e23b2e"/><path d="M-18 12Q-16 34-14 44M12 14Q14 36 13 50" stroke="#e23b2e" stroke-width="7" stroke-linecap="round"/><circle cx="-8" cy="-6" r="4" fill="#ffd98a"/><circle cx="10" cy="4" r="4" fill="#ffd98a"/><circle cx="4" cy="-16" r="3" fill="#ffd98a"/></svg>' : co === 'kapec' ? '<b>🩴</b>' : co === 'serce' ? '<i>❤️</i><i>💕</i><i>❤️</i>' : '';
    if (co === 'konfetti') konfetti(60, x2, y2); else { document.body.append(e); setTimeout(() => e.remove(), 1900); }
    const cialo = w === 'baltazar' ? $('.prow') : $(`#sala [data-id="${w}"]`), dlugo = ok ? 1900 : OGLUSZENIE;
    if (!ok && cialo) { cialo.querySelector('.gwiazdki')?.remove(); const o = document.createElement('div'); o.className = 'gwiazdki'; o.innerHTML = '<i>⭐</i><i>💫</i><i>⭐</i>'; cialo.append(o); setTimeout(() => o.remove(), dlugo); }
    if (w === 'baltazar') { if (!ok) { const z = $('.prow svg.zwierz'); z?.classList.add('oszol'); setTimeout(() => z?.classList.remove('oszol'), dlugo); } $('.prow')?.classList.add('traf-' + co); setTimeout(() => $('.prow')?.classList.remove('traf-' + co), 700); if (Math.random() < 0.6) mow(ok ? 'oberwalMilo' : 'oberwal'); }
    else { trafienia[w] = { co, do: performance.now() + dlugo }; rysujSale(); setTimeout(() => s && rysujSale(), dlugo + 50); }
  };
}
function krecBebnem(kat, klucz) {
  const b = $('.beben'), t = b.firstElementChild, N = 26, wys = 11.8;
  const lista = Array.from({ length: N }, () => los(s.kategorie)); lista[N - 1] = kat;
  t.innerHTML = lista.map((k) => `<div class="poz"><i>${k.ikona}</i>${esc(k.nazwa)}</div>`).join('');
  const czas = Math.max(400, zostalo() - 1200), t0 = performance.now(); let ost = 0; graj.werble(czas / 1000);
  (function krok() {
    if (!b.isConnected || s.faza + s.runda?.nr !== klucz) return;
    const x = Math.min(1, (performance.now() - t0) / czas), p = (1 - (1 - x) ** 3) * (N - 1);
    t.style.transform = `translateY(${-p * wys}rem)`;
    if (Math.floor(p + 0.5) !== ost) { ost = Math.floor(p + 0.5); graj.tik(); }
    if (x < 1) requestAnimationFrame(krok); else { b.classList.add('stop'); graj.cel(); konfetti(40); }
  })();
}

// ---- co się zmieniło: dźwięki, muzyka, prowadzący ----
let melodia = null, melodiaOd = 0;
function zdarzeniaPolnocy() {
  const e = s.polnoc?.etap || null, r = s.runda; if (e === (poprz.polnoc || null)) return;
  if (e === 'przed') { stopMuzyki(); graj.gong(); graj.werble(1.5); glos.wczytaj([...TEKSTY.odliczanie, TEKSTY.polnocPo[0]]); if (doPolnocy() > 20000) mow('polnocPrzed'); }
  else if (e === 'po') { stopMuzyki(); graj.korek(); graj.fanfara(); konfetti(400); for (let i = 0; i < 6; i++) setTimeout(fajerwerk, i * 180); komu = ''; doZyczen = [...s.gracze].sort((a, b) => s.imiona.indexOf(a.nick) - s.imiona.indexOf(b.nick)); wypowiedz(TEKSTY.polnocPo[0]); melodiaOd = Infinity; setTimeout(() => { if (s.polnoc) melodiaOd = -1e9; }, 2600); }
  else { glos.stop(); melodia?.stop(); melodia = null; papierki = []; kx.clearRect(0, 0, K.width, K.height); if (s.faza === 'gra') grajOd(minelo() / 1000, r.mod.efekt); else if (s.faza === 'wynik' || (s.bonus?.muzyka && s.bonus.etap === 'trwa')) grajOd(0); }
}
// Tło pasuje do kategorii, a na czas odpowiedzi (albo karaoke) światło pada na jedną osobę.
let naScenie = null, solo = null;
function scenografia() {
  ustawScene(s.runda && !s.polnoc && ['odliczanie', 'gra', 'odpowiedz', 'wynik'].includes(s.faza) ? KATEGORIA_SCENY(s.runda.kategoria.id) : null);
  const id = s.polnoc ? null : s.faza === 'odpowiedz' ? s.runda.odpowiada : s.faza === 'bonus' && s.bonus.etap !== 'wynik' ? s.bonus.gwiazda : null;
  const cel = () => (id ? $(`#sala [data-id="${id}"]`) : null); oswietl(cel()); if (id !== naScenie) { naScenie = id; if (id) setTimeout(() => naScenie === id && oswietl(cel()), 340); }
}
addEventListener('resize', () => s && wlaczone && scenografia());
// Co kilka sekund ktoś z tańczących wychodzi krok do przodu na krótkie solo.
setInterval(() => {
  const G = s && wlaczone && !s.pauza && !s.polnoc && ['gra', 'wynik'].includes(s.faza) ? s.gracze.filter((g) => g.online && g.id !== solo && !s.runda.odpadli.includes(g.id)) : []; solo = G.length ? los(G).id : null; if (s && wlaczone) rysujSale();
}, 4000);
function zdarzenia() {
  const r = s.runda, b = s.bonus, etap = etapTeraz(), nowa = poprz.faza !== s.faza || poprz.nr !== r?.nr || poprz.etap !== etap;
  if (s.faza === 'lobby' && poprz.gracze !== undefined && s.gracze.length > poprz.gracze) { graj.dolaczyl(); mow('dolacza', s.gracze.at(-1)); }
  const pudlo = r?.pudlo && r.pudlo.licznik !== poprz.pudlo && poprz.nr === r.nr;
  if (pudlo) { graj.zle(); uderz('lup'); const n = (pudla[r.pudlo.id] = (pudla[r.pudlo.id] || 0) + 1); mow(r.swinia === r.pudlo.id ? 'swiniaPudlo' : n > 1 && Math.random() < 0.4 ? 'seriaPudel' : 'pudlo', s.gracze.find((g) => g.id === r.pudlo.id)); }
  if (nowa) {
    chwilaOd = performance.now(); if (s.faza === 'losowanie') kroki.baltazar = Math.random() || 0.5;
    if (s.faza === 'lobby') { if (s.gracze.length === (poprz.gracze ?? s.gracze.length)) mow('lobby'); stopMuzyki(); }
    if (s.faza === 'losowanie') { if (poprz.faza !== 'losowanie') { const x = Math.random(); if (r?.nr === 1 || !poprz.nr) pudla = {}; if (s.final) { graj.gong(); mow('final'); } else if (poprz.nr && x < 0.65) zaczep(); else mow(x < 0.8 ? 'ciekawostka' : 'losowanie'); stopMuzyki(); } }
    if (muzykaGra() && !pudlo) glos.stop();
    if (s.faza === 'gra') { grajOd(minelo() / 1000, r.mod.efekt); }
    if (s.faza === 'odpowiedz') { stopMuzyki(); graj.zgloszenie(); if (Math.random() < 0.6 || s.ster.gadanie === 2) mow('odpowiedz', s.gracze.find((g) => g.id === r.odpowiada)); }
    if (s.faza === 'wynik') { if (r.trafil) { graj.dobrze(); uderz('bum'); konfetti(140); const t = s.gracze.find((g) => g.id === r.trafil); pudla[r.trafil] = 0;
        seria = { id: r.trafil, ile: seria.id === r.trafil ? seria.ile + 1 : 1 };
        mow(r.swinia === r.trafil ? 'swiniaTrafil' : s.final && poprz.szczyt && szczyt() !== poprz.szczyt ? 'finalZwrot' : r.lup ? 'kradziez' : seria.ile > 1 && Math.random() < 0.6 ? 'seria' : r.stawka >= 90 ? 'trafilSzybko' : r.stawka <= 40 ? 'trafilPozno' : 'trafil', t); } else { if (!pudlo) graj.nikt(); seria = { id: null, ile: 0 }; mow('nikt'); } stopMuzyki(); setTimeout(() => s.faza === 'wynik' && !M.gra && !s.pauza && grajOd(0), 900); /* od początku: cały fragment do posłuchania */ }
    if (b) {
      if (b.etap === 'tytul') { stopMuzyki(); graj.bonus(); graj.werble(1.2); konfetti(120); mow('bonus'); }
      if (b.etap === 'zapowiedz') { graj.cel(); if (b.id === 'zemsta') { stopMuzyki(); graj.werble(1.2); mow('zemsta'); } }
      if (b.etap === 'trwa') { if (b.swiatlo) graj.gong(); else if (b.typ === 'petarda') graj.syk(); else if (b.id !== 'zemsta') mow(b.typ === 'wystep' ? 'wystep' : 'bonusTrwa'); if (b.muzyka) grajOd(0); }
      if (b.etap === 'pokaz') { zamiana = -2; graj.cel(); }
      if (b.etap === 'glosowanie') { stopMuzyki(); graj.cel(); if (b.muzyka) mow('wystep'); }
      if (b.etap === 'wynik') { stopMuzyki(); if (['robin', 'zemsta'].includes(b.id)) setTimeout(() => s.bonus?.etap === 'wynik' && lecaPunkty(s.bonus), 500); const ok = Object.values(b.wynik.punkty).some((n) => n > 0); if (b.typ === 'stuk' || b.typ === 'petarda') graj.korek(); if (ok) { graj.dobrze(); konfetti(b.typ === 'stuk' ? 300 : 120); } else graj.nikt(); mow(b.id === 'zemsta' && b.odpowiedzieli.length ? 'zemstaWynik' : ok ? 'bonusDobrze' : 'bonusZle'); }
    }
    if (s.faza === 'gala') { if (!s.gala.nr) stopMuzyki(); graj.cel(); graj.dobrze(); konfetti(100); mow('gala'); }
    if (s.faza === 'koniec') { stopMuzyki(); graj.wygrana(); konfetti(400); seria = { id: null, ile: 0 }; mow('koniec', s.gracze.find((g) => g.id === s.zwyciezca)); }
  }
  const zw = s.gracze.find((g) => g.id === s.zwyciezca); if (s.faza === 'koniec' && zw?.nowe && !poprz.nowe) { graj.dobrze(); konfetti(200); mow('nagroda', zw); }
  if (r?.audio) wczytaj(r.audio);
}
const szczyt = () => { const [a, b] = [...s.gracze].sort((x, y) => y.punkty - x.punkty); return a && a.punkty > (b?.punkty ?? -1) ? a.id : null; };
// Po piosence świnia zbiega ze sceny.
const srodekGracza = (id) => { const q = $(`#sala [data-id="${id}"]`)?.getBoundingClientRect(); return q ? q.left + q.width / 2 : innerWidth / 2; };
function ogloszenie(t, gora = false) { const e = $('#ogloszenie'); e.classList.toggle('gora', gora); e.innerHTML = t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(ogloszenie.t); ogloszenie.t = setTimeout(() => { e.hidden = true; }, 4500); }
const etapTeraz = () => (s.bonus ? s.bonus.etap + !!s.bonus.swiatlo + (s.bonus.trzyma || '') : s.faza === 'gala' ? 'gala' + s.gala.nr : null);
function odbierz(m) {
  if (m.typ === 'rzut' && s) return rzut(m); if (m.typ === 'playlisty') return wynikPlaylisty(m);
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now(); glos.glosnosc(s.ster.glosnosc); if (!wlaczone) return;
  zdarzeniaPolnocy(); if (!s.polnoc) zdarzenia(); rysuj(); rysujPauze(); scenografia();
  if (s.polnoc) { poprz = { ...poprz, polnoc: s.polnoc.etap, pauza: false, gracze: s.gracze.length }; return; } // gra stoi, więc pamiętamy, gdzie stanęła
  if (poprz.swinia && !s.runda?.swinia) { graj.kwik(); biegSwini(srodekGracza(poprz.swinia), innerWidth * 1.15, innerHeight * 0.97, 2200); }
  poprz = { swinia: s.runda?.swinia, szczyt: szczyt(), pauza: s.pauza, etap: etapTeraz(), nowe: s.gracze.find((g) => g.id === s.zwyciezca)?.nowe, faza: s.faza, nr: s.runda?.nr, gracze: s.gracze.length, pudlo: s.runda?.pudlo?.licznik, punkty: Object.fromEntries(s.gracze.map((g) => [g.id, g.punkty])) };
}

// ---- pętla: liczniki i bas ----
const K = $('#konfetti'), kx = K.getContext('2d'); let papierki = [], sekunda = null, dane;
// Fajerwerk: iskry lecą równo na boki, powoli opadają i gasną.
function fajerwerk() {
  if (!s?.polnoc) return; if (K.width !== innerWidth) { K.width = innerWidth; K.height = innerHeight; } const x = innerWidth * (0.15 + Math.random() * 0.75), y = innerHeight * (0.12 + Math.random() * 0.38), k = los(['#f2c14e', '#ff6b57', '#5fe0a8', '#fff6e3', '#8fb8ff', '#ff9ecb']), v = innerHeight / 110 * (0.7 + Math.random() * 0.6);
  if (!glos.mowi && Math.random() < 0.5) graj.huk(); for (let i = 0; i < 70; i++) { const a = i / 70 * 2 * Math.PI, r = v * (i % 3 ? 1 : 0.55) * (0.9 + Math.random() * 0.2); papierki.push({ x, y, vx: Math.cos(a) * r, vy: Math.sin(a) * r, g: 0.05, iskra: true, k: i % 3 ? k : '#fff6e3', o: 0, z: 70 + Math.random() * 25 }); }
}
function konfetti(n, x0, y0) { K.width = innerWidth; K.height = innerHeight; for (let i = 0; i < n; i++) papierki.push({ x: x0 ?? innerWidth * (0.2 + Math.random() * 0.6), y: y0 ?? innerHeight * 0.45, vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 20 - 4, o: Math.random() * 6, k: los(['#f2c14e', '#ff6b57', '#5fe0a8', '#fff6e3', '#8fb8ff']), z: 150 }); }
let poprzDp = 0, zaMinut = 0, cicho = false, wyslanoDalej = null;
function pilnujCiszy() {
  const teraz = performance.now(), gra = !!muzykaGra(), skonczyl = !glos.mowi && teraz - mowaOd > Math.max(900, mowaMs + 350);
  if (gra !== cicho) { cicho = gra; document.body.classList.toggle('cicho', gra); if (gra) { fakt = czeka = null; kwestia = ''; ostatnie = -1; glos.stop(); } }
  document.body.classList.toggle('pusto', !kwestia);
  if (czeka && !glos.mowi) { const c = czeka; czeka = null; if (c.chwila === chwila()) mow(c.pula, c.ja, c.min); }
  if (fakt) { if (kwestia !== fakt.z) fakt = null; else if (skonczyl) { const f = fakt; fakt = null; wypowiedz(f.t, f.naGlos); } }
  if (przerwa()) { const k = s.runda.nr + ':' + s.runda.pudlo?.licznik; if ((!kwestia || skonczyl) && teraz - mowaOd > Math.max(1800, kwestia.length * 55) && wyslanoDalej !== k) { wyslanoDalej = k; wyslij('grajDalej'); } }
  else if (czekaMuzyka && s.faza === 'gra' && !s.pauza && !s.polnoc) grajOd(minelo() / 1000, s.runda.mod.efekt);
}
function petlaPolnocy(dp) {
  const e = $('#zegar'), z = $('#zyczenie');
  if (e) { const n = Math.ceil(dp / 1000), t = n > 10 ? zegar(dp) : String(n); if (e.textContent !== t) { e.textContent = t; e.classList.toggle('wielkie', n <= 10); $('#toast').hidden = n <= 10; if (n <= 10) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (n === 0) graj.gong(); else { graj.pik(); wypowiedz(TEKSTY.odliczanie[n - 1]); } } else if (n === 13) wypowiedz(TEKSTY.odliczanie[10]); } }
  if (z) {
    if (Math.random() < 0.028) fajerwerk(); if (performance.now() - melodiaOd > (melodia?.dlugosc || 0) + 5000) { melodia = auld(); if (glos.mowi) melodia.scisz(true); melodiaOd = performance.now(); }
    const t = komu ? `Życzenia dla: ${komu}` : ''; if (z.textContent !== t) { z.textContent = t; z.style.animation = 'none'; void z.offsetWidth; z.style.animation = ''; }
  }
}
(function petla() {
  requestAnimationFrame(petla); if (!s) return;
  if (M.gra && M.analiza) { dane ||= new Uint8Array(M.analiza.frequencyBinCount); M.analiza.getByteFrequencyData(dane); document.documentElement.style.setProperty('--bas', ((dane[1] + dane[2] + dane[3]) / 765).toFixed(2)); } else document.documentElement.style.setProperty('--bas', 0);
  if (wlaczone) { pilnujCiszy(); ruszBaltazara(); if ($('#kubki')) ustawKubki(); }
  const dp = doPolnocy(), zn = $('#doPolnocy'), pokaz = !s.polnoc && dp < 3600000 && wlaczone; if (zn.hidden === pokaz) zn.hidden = !pokaz; if (pokaz) zn.lastChild.textContent = zegar(dp);
  if (wlaczone && !s.polnoc && !s.pauza) { const min = [10, 30].find((x) => dp <= x * 60000 && poprzDp > x * 60000); if (min) zaMinut = min; if (zaMinut && !muzykaGra() && s.faza !== 'odpowiedz') { kwestia = ''; mow('polnocMinuty', null, zaMinut); zaMinut = 0; } } poprzDp = dp;
  if (s.polnoc && wlaczone) petlaPolnocy(dp); else if (s.pauza) return;
  mowienie();
  if ($('#odl')) { const n = String(Math.max(0, Math.ceil(zostalo() / (s.czasy.odliczanie / 4)) - 1)), e = $('#odl'); if (e.textContent !== n) { e.textContent = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; n === '0' ? graj.gong() : graj.pik(); } }
  if ($('#zaraz') && s.faza === 'bonus') {
    const b = s.bonus, w = b.etap === 'wynik', z = zostalo(), n = Math.max(1, Math.ceil(z / 1000)), x = `${w ? 'Wracamy do piosenek za' : 'Zaczynamy za'} ${n}${!w && !b.krotka ? ` · Gotowe: ${b.gotowi.length} z ${s.gracze.filter((g) => g.online).length}` : ''}`; if ($('#zaraz').textContent !== x) $('#zaraz').textContent = x;
    $('.zaraz i').style.transform = `scaleX(${Math.min(1, z / ((w ? s.czasy.wynikBonusu : b.krotka ? s.czasy.zemsta : s.czasy.zapowiedz) * (w && b.krotka ? 0.6 : 1)))})`;
  }
  if (s.faza === 'gra' && $('#pkt')) { const x = Math.min(1, Math.max(0, (minelo() - 1000) / (s.czasy.utwor - 1000))); $('#pkt').textContent = Math.round(Math.round((100 - 90 * x) / 5) * 5 * s.runda.mod.mnoznik / 5) * 5; $('#pas').style.transform = `scaleX(${1 - minelo() / s.czasy.utwor})`; }
  if ((s.faza === 'odpowiedz' || s.faza === 'bonus') && $('#sek')) { const n = Math.ceil(zostalo() / 1000); if (n !== sekunda || !$('#sek').textContent) { sekunda = n; $('#sek').textContent = n; $('#sek').classList.toggle('malo', n <= 3); if (s.faza === 'odpowiedz' || n <= 5) graj.tik(); } }
  if (papierki.length) {
    kx.clearRect(0, 0, K.width, K.height);
    papierki = papierki.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += p.g ?? 0.5; p.vx *= p.iskra ? 0.96 : 0.98; if (p.iskra) p.vy *= 0.97; p.o += 0.15; kx.fillStyle = p.k; if (p.iskra) { kx.globalAlpha = Math.min(1, p.z / 40); kx.beginPath(); kx.arc(p.x, p.y, innerHeight / 170, 0, 7); kx.fill(); kx.globalAlpha *= 0.35; kx.lineWidth = innerHeight / 260; kx.strokeStyle = p.k; kx.beginPath(); kx.moveTo(p.x, p.y); kx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); kx.stroke(); kx.globalAlpha = 1; return p.z-- > 0; } kx.save(); kx.translate(p.x, p.y); kx.rotate(p.o); kx.fillRect(-6, -4, 12, 8 * Math.abs(Math.cos(p.o)) + 1); kx.restore(); return p.z-- > 0 && p.y < K.height + 20; });
  }
})();

// ---- widok 2D / 3D: ta sama gra, zmienia się tylko rysowanie postaci. Biblioteka 3D wczytuje się dopiero, gdy jest potrzebna. ----
let trojka = null, zmieniam = false;
async function widok3d(tak) {
  if (zmieniam) return; zmieniam = true; const g = $('#guzik3d');
  try { if (tak) { g.textContent = 'Wczytuję…'; trojka = await import('./gra3d.js'); await trojka.wlacz3d(); window.stan3d = trojka.stan3d; } else trojka?.wylacz3d(); history.replaceState(null, '', tak ? '/3d' : '/'); g.textContent = tak ? 'Widok 2D' : 'Widok 3D'; }
  catch (e) { console.warn('Widok 3D:', e); trojka?.wylacz3d(); history.replaceState(null, '', '/'); g.textContent = '3D nie działa'; setTimeout(() => { g.textContent = 'Widok 3D'; }, 4000); }
  zmieniam = false;
}
$('#guzik3d').onclick = (e) => { widok3d(!document.body.classList.contains('d3')); e.currentTarget.blur(); };
if (location.pathname === '/3d') widok3d(true);

addEventListener('pointerdown', () => { mysz = true; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { mysz = false; if (s && wlaczone) rysuj(); }, 60));
addEventListener('keydown', (e) => { if (e.code === 'Space' && s && wlaczone && !s.polnoc && !['lobby', 'koniec'].includes(s.faza)) { e.preventDefault(); if (!e.repeat) wyslij('pauza'); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !s) return; const d = b.dataset;
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  if (d.bonusy) wyslij('ustaw', { bonusy: Number(d.bonusy) });
  if (d.usun) wyslij('usun', { id: d.usun });
  if (d.usunpl) wyslij('usunPlayliste', { id: d.usunpl }); if (b.id === 'dodajPl') otworzPlayliste(wyslij);
  if (b.id === 'guzikGlosu') { glos.przelacz(); napisGlosu(); b.blur(); }
  if (b.id === 'proba') { wyslij('probaPolnocy'); b.blur(); } if (b.id === 'koniecPolnocy') wyslij('koniecPolnocy');
  if (b.id === 'odNowa') { if (b.dataset.pewne) wyslij('lobby'); else { b.dataset.pewne = '1'; b.textContent = 'Na pewno? Punkty przepadną'; setTimeout(() => { delete b.dataset.pewne; b.textContent = 'Zacznij od nowa'; }, 4000); } }
  if (b.id === 'guzikPauzy' || b.id === 'wznow') { wyslij('pauza'); b.blur(); }
  if (b.id === 'start') wyslij('start'); if (b.id === 'lobby') wyslij('lobby');
  if (b.id === 'guzikKodu') { pokazKod($('#kod').hidden); b.blur(); }
  if (b.id === 'qrGra' && adresy.length > 1) { nrAdresu = (nrAdresu + 1) % adresy.length; pokazKod(true); }
  if (b.id === 'qr' && adresy.length > 1) { nrAdresu = (nrAdresu + 1) % adresy.length; rysuj(); }
});
const napisGlosu = () => { $('#guzikGlosu').textContent = `Głos: ${glos.wlaczony ? 'tak' : 'nie'}`; }; napisGlosu();
// Ekran komputera nie może zgasnąć w trakcie imprezy.
const nieGas = () => { if (wlaczone && !document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
document.addEventListener('visibilitychange', nieGas);
$('#wlacz').onclick = async () => { await audio().resume(); await glos.start(audio()); window.glosBaltazara = glos; wlaczone = true; nieGas(); $('#wejscie').remove(); if (s) odbierz(s); document.documentElement.requestFullscreen?.().catch(() => {}); };
const wyslij = polacz({ start: (w) => w('tv'), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
fetch('/adresy').then((r) => r.json()).then((l) => { adresy = l; if (s && wlaczone) rysuj(); });
