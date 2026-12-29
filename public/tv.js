import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
import { zwierz, esc, ruch, TANCE, RADOSCI } from './rysuj.js';
import { graj, audio } from './dzwieki.js';
import { polacz } from './polacz.js';
import { Prowadzacy } from './teksty.js';
import { AKCESORIA } from './akcesoria.js';

const $ = (s) => document.querySelector(s);
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const los = (a) => a[Math.floor(Math.random() * a.length)];
let s = null, adresy = [], nrAdresu = 0, poprz = {}, kwestia = '', muzyka = null, ladowane = null, widok = '', wlaczone = false;
const baltazar = new Prowadzacy(); let seria = { id: null, ile: 0 }, mowaOd = 0;
// Zwykłe wtręty nie przerywają świeżej kwestii, żeby był czas ją przeczytać.
const WTRETY = ['losowanie', 'zaczepka', 'ciekawostka', 'odpowiedz', 'bonusTrwa', 'gra', 'graDlugo', 'lobby'];
function mow(pula, ja) {
  if (kwestia && WTRETY.includes(pula) && performance.now() - mowaOd < 7000) return;
  const G = s.gracze.filter((g) => g.online), rank = [...G].sort((a, b) => b.punkty - a.punkty), r = s.runda;
  const roznica = rank.length > 1 && rank[0].punkty > rank.at(-1).punkty, inni = G.filter((g) => g !== ja);
  const osobista = pula === 'dolacza' && Math.random() < 0.6 ? 'dolacza_' + ja.zwierzak : pula;
  const t = baltazar.powiedz(osobista, { ja: ja?.nick, ktos: los(inni)?.nick, pkt: r?.stawka, lider: roznica ? rank[0].nick : null, ogon: roznica && rank.at(-1) !== ja ? rank.at(-1).nick : null });
  if (!t) return;
  kwestia = t; mowaOd = performance.now(); const d = $('.dymek'); ostatnie = -1;
  if (d) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
}
// W dłuższych momentach Baltazar sam zagaduje.
setInterval(() => {
  if (!s || !wlaczone || s.pauza || document.hidden) return; const cisza = performance.now() - mowaOd;
  if (s.faza === 'lobby' && cisza > 24000) mow(Math.random() < 0.45 ? 'ciekawostka' : 'lobby');
  if (s.faza === 'gra' && cisza > 13000) mow(minelo() > 14000 ? 'graDlugo' : 'gra');
}, 500);

// ---- muzyka: dekodujemy fragment w pamięci, żeby pauza i wznowienie były co do ułamka sekundy ----
const M = { gra: null, analiza: null };
let efektTeraz = null;
const TEMPO = { turbo: 1.45, zolw: 0.72 };
function stopMuzyki() { if (M.gra) { try { M.gra.stop(); } catch { /* już zatrzymana */ } M.gra = null; } }
// sek = ile czasu gra już trwa; efekt = utrudnienie z bonusu (od tyłu, turbo, przez ścianę…)
let odwrocona = null;
function wspak(b) {
  if (odwrocona?.z === b) return odwrocona.b; const n = audio().createBuffer(b.numberOfChannels, b.length, b.sampleRate);
  for (let i = 0; i < b.numberOfChannels; i++) n.copyToChannel(b.getChannelData(i).slice().reverse(), i); odwrocona = { z: b, b: n }; return n;
}
function grajOd(sek, efekt = null) {
  stopMuzyki(); efektTeraz = efekt; if (!muzyka || (efekt === 'chwila' && sek >= 3)) return;
  const c = audio(); if (!M.analiza) { M.analiza = c.createAnalyser(); M.analiza.fftSize = 256; M.analiza.connect(c.destination); }
  M.gra = c.createBufferSource(); M.gra.buffer = efekt === 'wspak' ? wspak(muzyka) : muzyka; M.gra.loop = true; M.gra.playbackRate.value = TEMPO[efekt] || 1;
  const filtr = (typ, f, q) => { const x = c.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q; return x; };
  if (efekt === 'lazienka') { const d = c.createDelay(1), v = c.createGain(); d.delayTime.value = 0.17; v.gain.value = 0.62; M.gra.connect(M.analiza); M.gra.connect(d); d.connect(v).connect(d); v.connect(M.analiza); setTimeout(() => v.gain.setTargetAtTime(0, c.currentTime, 0.2), 60000); }
  else if (efekt === 'zacina') { const v = c.createGain(); for (let t = 0; t < 40; t += 0.9) { v.gain.setValueAtTime(1, c.currentTime + t); v.gain.setValueAtTime(0, c.currentTime + t + 0.35 + 0.25 * Math.abs(Math.sin(t * 7))); } M.gra.connect(v).connect(M.analiza); }
  else if (efekt === 'radio') { const v = c.createGain(); v.gain.value = 2.2; M.gra.connect(filtr('highpass', 900, 1)).connect(filtr('lowpass', 2200, 1)).connect(v).connect(M.analiza); }
  else if (efekt === 'poszampanie') { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = 0.45; v.gain.value = 0.13; o.connect(v).connect(M.gra.playbackRate); o.start(); M.gra.onended = () => o.stop(); M.gra.connect(M.analiza); }
  else if (efekt === 'sciana') { const f = c.createBiquadFilter(), v = c.createGain(); f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 2; v.gain.value = 2; M.gra.connect(f).connect(v).connect(M.analiza); } else M.gra.connect(M.analiza);
  M.gra.start(0, (Math.max(0, sek) * (TEMPO[efekt] || 1)) % muzyka.duration); if (efekt === 'chwila') M.gra.stop(c.currentTime + 3 - sek);
}
async function wczytaj(url) {
  if (ladowane === url) return; ladowane = url; muzyka = null; stopMuzyki();
  try {
    const b = await audio().decodeAudioData(await (await fetch(url)).arrayBuffer());
    if (ladowane !== url) return; muzyka = b; wyslij('gotowe', { audio: url });
    if (s.faza === 'gra') grajOd(minelo() / 1000, s.runda.mod.efekt); else if (s.faza === 'wynik') grajOd(0);
  } catch (e) { console.error('Muzyka:', e); }
}
let odebrano = 0, mysz = false;
const minelo = () => (s.runda ? s.runda.minelo + (s.faza === 'gra' && !s.pauza ? performance.now() - odebrano : 0) : 0);
const zostalo = () => Math.max(0, (s.zostalo || 0) - (s.pauza ? 0 : performance.now() - odebrano));

// ---- rysowanie ----
const prow = (n) => `<div class="dymek"><span></span><s></s></div><div class="prow">${zwierz(PROWADZACY, n)}</div>`;
const mod = (m) => `<div class="mod"><i>${m.ikona}</i><div><b>${esc(m.nazwa)}</b><span>${esc(m.opis)}</span></div></div>`;
function rysuj() {
  const r = s.runda, G = s.gracze, kto = r && G.find((g) => g.id === r.odpowiada);
  let h = '';
  if (s.faza === 'lobby') {
    const a = adresy[nrAdresu];
    h = prow('') + `<div class="srodek"><div class="lobby">
      <button class="qr" id="qr">${a ? a.qr + `<small>${esc(a.url.replace('http://', ''))}</small>` : 'Ładuję kod…'}${adresy.length > 1 ? `<br><small>Nie łączy? Kliknij: inny adres (${nrAdresu + 1}/${adresy.length})</small>` : ''}</button>
      <div><h1>Zeskanuj kod telefonem</h1><p class="cichy" style="margin:.6rem 0 1.2rem">Telefon i ten ekran muszą być w tym samym Wi-Fi. Graczy: ${G.length} z 10</p>
      ${s.blad ? `<p class="blad">${esc(s.blad)}</p>` : ''}
      <b>Kategorie</b><div class="kats">${s.kategorie.map((k) => `<button class="pastylka ${s.ustawienia.kategorie.includes(k.id) ? 'on' : ''}" data-kat="${k.id}">${k.ikona} ${esc(k.nazwa)}</button>`).join('')}</div>
      <div class="rzad"><b>Gramy do</b>${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">${c} pkt</button>`).join('')}</div><div class="rzad" style="margin-top:.8rem"><b>Bonusy</b>${['Bez', 'Normalnie', 'Dużo'].map((t, i) => `<button class="pastylka ${s.ustawienia.bonusy === i ? 'on' : ''}" data-bonusy="${i}">${t}</button>`).join('')}
      <button class="glowny" id="start" ${G.some((g) => g.online) ? '' : 'disabled'}>Start gry</button></div></div></div></div>`;
  } else if (s.faza === 'losowanie') {
    h = prow('radosc') + `<div class="srodek"><h2>${r ? 'Runda ' + r.nr : 'Szukam piosenki…'}</h2><div class="beben"><div class="tasma"></div></div>${r?.mod.id ? mod(r.mod) : ''}</div>`;
  } else if (s.faza === 'odliczanie') {
    h = prow('radosc') + `<div class="srodek"><h2>${r.kategoria.ikona} ${esc(r.kategoria.nazwa)}</h2>${r.mod.id ? mod(r.mod) : ''}` + '<div class="odliczanie"><b id="odl"></b></div>' + '</div>';
  } else if (s.faza === 'gra') {
    h = prow('tanczy') + `<div class="srodek"><h2>${r.kategoria.ikona} ${esc(r.kategoria.nazwa)}</h2>${r.mod.id ? mod(r.mod) : ''}<div class="plyta"><div><span id="pkt">${100 * r.mod.mnoznik}</span><small>punktów</small></div></div><div class="pasek"><i id="pas"></i></div></div>`;
  } else if (s.faza === 'odpowiedz') {
    h = prow('mysli') + `<div class="srodek"><div class="rzad"><h2>${esc(kto?.nick)} gra o ${r.stawka} pkt</h2><span class="sekundy" id="sek"></span></div><div class="odp">${r.opcje.map((o, i) => `<div style="animation-delay:${i * 50}ms">${esc(o)}</div>`).join('')}</div></div>`;
  } else if (s.faza === 'wynik') {
    const t = G.find((g) => g.id === r.trafil);
    h = prow(t ? 'radosc' : 'smutek') + `<div class="srodek"><h1>${t ? `${esc(t.nick)}: +${r.stawka}!` : 'Nikt nie zgadł'}</h1><div class="karta">${r.okladka ? `<img src="${esc(r.okladka)}" alt="" onerror="this.remove()">` : ''}<div><h2>${esc(r.tytul)}</h2><p>${esc(r.wykonawca)}</p></div></div>${r.lup ? `<h2>I kradnie ${r.lup.ile} pkt! Okradziony portfel: ${esc(r.lup.nick)}</h2>` : ''}${s.wstrzymana ? '<p>Czekam, aż ktoś wróci do gry.</p>' : ''}</div>`;
  } else if (s.faza === 'bonus') {
    const b = s.bonus; let w;
    if (b.etap === 'tytul') w = '<div class="minirunda"><span>Mini</span><span>runda</span></div>';
    else if (b.etap === 'zapowiedz') w = `<div class="bikona">${b.ikona}</div><h1>${esc(b.nazwa)}</h1><h2 class="zasady">${esc(b.opis)}</h2>`;
    else if (b.etap === 'odliczanie') w = `<h2>${b.ikona} ${esc(b.nazwa)}</h2>` + '<div class="odliczanie"><b id="odl"></b></div>';
    else if (b.etap === 'wynik') w = `<div class="bikona mala">${b.ikona}</div><h1>${esc(b.wynik.podpis)}</h1>${b.wynik.komentarz ? `<h2 class="cichy">${esc(b.wynik.komentarz)}</h2>` : ''}<div class="lista">${Object.entries(b.wynik.punkty).sort((x, y) => y[1] - x[1]).map(([id, n]) => `<span class="${n < 0 ? 'minus' : ''}">${esc(G.find((g) => g.id === id)?.nick)} ${n > 0 ? '+' : '−'}${Math.abs(n)}</span>`).join('')}</div>`;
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
    h = prow(b.etap === 'wynik' ? (Object.values(b.wynik.punkty).some((n) => n > 0) ? 'radosc' : 'smutek') : ['tytul', 'zapowiedz', 'odliczanie'].includes(b.etap) ? 'radosc' : b.typ === 'wystep' && b.etap === 'trwa' ? 'tanczy' : 'mysli') + `<div class="srodek">${w}</div>`;
  } else {
    const p = [...G].sort((a, b) => b.punkty - a.punkty).slice(0, 3); const kol = [p[1], p[0], p[2]].filter(Boolean);
    h = prow('radosc') + `<div class="srodek"><h1>Wygrywa ${esc(p[0]?.nick)}!</h1><div class="podium">${kol.map((g) => `<div class="${g === p[0] ? 'p1' : ''}">${zwierz(Z[g.zwierzak], g === p[0] ? 'radosc' : 'tanczy', g.noszone)}<b>${esc(g.nick)}: ${g.punkty}</b></div>`).join('')}</div>${p[0]?.oferta ? '<h2 class="cichy">Zwycięski telefon wybiera nagrodę…</h2>' : p[0]?.nowe ? `<h2>Nagroda: ${esc(AKCESORIA.find((a) => a.id === p[0].nowe).nazwa)}!</h2>` : ''}<button class="glowny" id="lobby">Zagraj jeszcze raz</button></div>`;
  }
  const klucz = s.faza + (r?.nr || '');
  if (h !== widok && !(mysz && s.faza === 'lobby')) { document.body.classList.toggle('mini', s.faza === 'bonus'); $('#scena').innerHTML = h; widok = h; ostatnie = -1; mowienie(); if (s.faza === 'losowanie' && r) krecBebnem(r.kategoria, klucz); }
  if (s.faza === 'bonus') {
    const b = s.bonus, ma = b.odpowiedzieli.length, ilu = b.tylko ? b.tylko.length : G.filter((g) => g.online && !b.bez.includes(g.id)).length;
    if ($('#ilu')) $('#ilu').textContent = b.typ === 'wystep' && b.etap === 'trwa' ? '' : `Odpowiedzi: ${ma} z ${ilu}`;
    if ($('#stuki')) { $('#stuki').textContent = b.stuki; $('#butelka').style.scale = 1 + Math.min(0.9, b.stuki / 350); }
  }
  rysujSale();
}
// Litery pojawiają się po kolei, a Baltazar rusza pyszczkiem i mamrocze (cicho, i nigdy w trakcie piosenki).
let ostatnie = -1;
function mowienie() {
  const d = $('.dymek'); if (!d) return;
  const n = Math.min(kwestia.length, Math.floor((performance.now() - mowaOd) / 32)); if (n === ostatnie) return;
  d.firstChild.textContent = kwestia.slice(0, n); d.lastChild.textContent = kwestia.slice(n); // niewidoczna reszta trzyma rozmiar okna
  $('.prow svg').classList.toggle('mowi', n < kwestia.length);
  if (n < kwestia.length && ostatnie >= 0 && !M.gra && n % 4 === 0 && /\p{L}/u.test(kwestia[n])) graj.mamrot();
  ostatnie = n;
}
function rysujPauze() {
  $('#pauza').hidden = !s.pauza; $('#guzikPauzy').hidden = ['lobby', 'koniec'].includes(s.faza); $('#guzikPauzy').textContent = s.pauza ? 'Wznów' : 'Pauza';
  if (s.pauza && !poprz.pauza) { audio().suspend(); $('#pauza').innerHTML = `<div class="pbors">${zwierz(PROWADZACY)}</div><div><h1>Pauza</h1><h2>${esc(baltazar.powiedz('pauza'))}</h2></div>`; }
  if (!s.pauza && poprz.pauza) audio().resume();
}
// Każdy tańczy co innego, co kilka sekund następuje zmiana, a czasem cała sala rusza tym samym krokiem.
const kroki = {}; const krok = (id, ile) => (kroki[id] ||= Math.random()) && Math.floor(kroki[id] * ile) + 1;
setInterval(() => {
  if (!s || !wlaczone || s.pauza) return; const razem = Math.random() < 0.25 ? Math.random() || 0.5 : 0;
  for (const g of s.gracze) kroki[g.id] = razem || Math.random() || 0.5;
  for (const e of $('#sala').children) if (e.dataset.ruch === 'tanczy') e.querySelector('svg').setAttribute('class', 'zwierz ' + ruch('', 'tanczy', krok(e.dataset.id, TANCE)));
}, 6000);
function rysujSale() {
  const r = s.runda, sala = $('#sala'); sala.hidden = s.faza === 'koniec';
  const ids = new Set(s.gracze.map((g) => g.id)); [...sala.children].forEach((e) => ids.has(e.dataset.id) || e.remove());
  for (const g of s.gracze) {
    let e = sala.querySelector(`[data-id="${g.id}"]`);
    if (!e) {
      e = document.createElement('div'); e.dataset.id = g.id; e.style.setProperty('--k', Z[g.zwierzak].kolor);
      e.innerHTML = `<div class="post"></div><div class="tab"><span class="nick">${esc(g.nick)}</span><span class="pkt">0</span></div><button class="x" data-usun="${g.id}" title="Usuń gracza" aria-label="Usuń gracza ${esc(g.nick)}">×</button>`; sala.append(e);
    }
    const ubior = JSON.stringify(g.noszone); if (e.dataset.ubior !== ubior) { e.dataset.ubior = ubior; e.querySelector('.post').innerHTML = zwierz(Z[g.zwierzak], '', g.noszone); }
    const b = s.bonus, dostal = b?.wynik?.punkty[g.id] || 0;
    const odpadl = r?.odpadli.includes(g.id) && ['gra', 'odpowiedz', 'wynik'].includes(s.faza), akt = r?.odpowiada === g.id || ((b?.gwiazda === g.id || b?.trzyma === g.id) && b.etap !== 'wynik');
    e.className = `g ${g.online ? '' : 'off'} ${odpadl ? 'odpadl' : ''} ${akt ? 'akt' : ''}`;
    let n = '';
    if (b?.etap === 'wynik') n = dostal > 0 ? 'radosc' : dostal < 0 ? 'smutek' : ''; else if (b) n = b.typ === 'wystep' && b.etap === 'trwa' ? 'tanczy' : ['tytul', 'zapowiedz', 'odliczanie'].includes(b.etap) || b.odpowiedzieli.includes(g.id) ? '' : 'mysli';
    else if (akt) n = 'mysli'; else if (s.faza === 'wynik' && r.trafil === g.id) n = 'radosc'; else if (odpadl) n = 'smutek'; else if (['gra', 'wynik', 'lobby'].includes(s.faza)) n = 'tanczy';
    if (e.dataset.ruch !== n || !e.querySelector('svg').classList.contains(n || 'zwierz')) {
      if (n === 'radosc') kroki[g.id] = Math.random() || 0.5; e.dataset.ruch = n;
      e.querySelector('svg').setAttribute('class', 'zwierz ' + ruch('', n, krok(g.id, n === 'radosc' ? RADOSCI : TANCE)));
    }
    e.querySelector('.pkt').textContent = g.punkty; e.querySelector('.nick').textContent = (g.wygrane ? '👑'.repeat(Math.min(3, g.wygrane)) + ' ' : '') + g.nick;
    const st = poprz.punkty?.[g.id];
    if (st !== undefined && st !== g.punkty && s.faza !== 'lobby' && poprz.faza !== 'lobby') { const d = document.createElement('span'); d.className = 'zmiana ' + (g.punkty < st ? 'minus' : ''); d.textContent = (g.punkty > st ? '+' : '−') + Math.abs(g.punkty - st); e.append(d); setTimeout(() => d.remove(), 2200); }
  }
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
function zdarzenia() {
  const r = s.runda, b = s.bonus, etap = b ? b.etap + !!b.swiatlo + (b.trzyma || '') : null, nowa = poprz.faza !== s.faza || poprz.nr !== r?.nr || poprz.etap !== etap;
  if (s.faza === 'lobby' && poprz.gracze !== undefined && s.gracze.length > poprz.gracze) { graj.dolaczyl(); mow('dolacza', s.gracze.at(-1)); }
  const pudlo = r?.pudlo && r.pudlo.licznik !== poprz.pudlo && poprz.nr === r.nr;
  if (pudlo) { graj.zle(); mow('pudlo', s.gracze.find((g) => g.id === r.pudlo.id)); }
  if (nowa) {
    if (s.faza === 'lobby') { if (s.gracze.length === (poprz.gracze ?? s.gracze.length)) mow('lobby'); stopMuzyki(); }
    if (s.faza === 'losowanie') { if (poprz.faza !== 'losowanie') { const x = Math.random(); mow(poprz.nr > 1 && x < 0.45 && s.gracze.length > 1 ? 'zaczepka' : x < 0.6 ? 'ciekawostka' : 'losowanie'); stopMuzyki(); } }
    if (s.faza === 'gra') { if (pudlo) setTimeout(() => s.faza === 'gra' && grajOd(minelo() / 1000, r.mod.efekt), 900); else grajOd(minelo() / 1000, r.mod.efekt); }
    if (s.faza === 'odpowiedz') { stopMuzyki(); graj.zgloszenie(); mow('odpowiedz', s.gracze.find((g) => g.id === r.odpowiada)); }
    if (s.faza === 'wynik') { if (r.trafil) { graj.dobrze(); konfetti(140); const t = s.gracze.find((g) => g.id === r.trafil);
        seria = { id: r.trafil, ile: seria.id === r.trafil ? seria.ile + 1 : 1 };
        mow(r.lup ? 'kradziez' : seria.ile > 1 && Math.random() < 0.6 ? 'seria' : r.stawka >= 90 ? 'trafilSzybko' : r.stawka <= 40 ? 'trafilPozno' : 'trafil', t); } else { if (!pudlo) graj.nikt(); seria = { id: null, ile: 0 }; mow('nikt'); } if (r.mod.efekt) stopMuzyki(); if (!M.gra) setTimeout(() => s.faza === 'wynik' && !M.gra && grajOd(r.mod.efekt ? 0 : r.minelo / 1000), 900); }
    if (b) {
      if (b.etap === 'tytul') { stopMuzyki(); graj.bonus(); graj.werble(1.2); konfetti(120); mow('bonus'); }
      if (b.etap === 'zapowiedz') graj.cel();
      if (b.etap === 'trwa') { if (b.swiatlo) graj.gong(); else if (b.typ === 'petarda') graj.syk(); else mow(b.typ === 'wystep' ? 'wystep' : 'bonusTrwa'); if (b.muzyka) grajOd(0); }
      if (b.etap === 'glosowanie') { stopMuzyki(); graj.cel(); }
      if (b.etap === 'wynik') { stopMuzyki(); const ok = Object.values(b.wynik.punkty).some((n) => n > 0); if (b.typ === 'stuk' || b.typ === 'petarda') graj.korek(); if (ok) { graj.dobrze(); konfetti(b.typ === 'stuk' ? 300 : 120); } else graj.nikt(); mow(ok ? 'bonusDobrze' : 'bonusZle'); }
    }
    if (s.faza === 'koniec') { stopMuzyki(); graj.wygrana(); konfetti(400); seria = { id: null, ile: 0 }; mow('koniec', s.gracze.find((g) => g.id === s.zwyciezca)); }
  }
  const zw = s.gracze.find((g) => g.id === s.zwyciezca); if (s.faza === 'koniec' && zw?.nowe && !poprz.nowe) { graj.dobrze(); konfetti(200); mow('nagroda', zw); }
  if (r?.audio) wczytaj(r.audio);
}
function odbierz(m) {
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now(); if (!wlaczone) return;
  zdarzenia(); rysuj(); rysujPauze();
  poprz = { pauza: s.pauza, etap: s.bonus ? s.bonus.etap + !!s.bonus.swiatlo + (s.bonus.trzyma || '') : null, nowe: s.gracze.find((g) => g.id === s.zwyciezca)?.nowe, faza: s.faza, nr: s.runda?.nr, gracze: s.gracze.length, pudlo: s.runda?.pudlo?.licznik, punkty: Object.fromEntries(s.gracze.map((g) => [g.id, g.punkty])) };
}

// ---- pętla: liczniki i bas ----
const K = $('#konfetti'), kx = K.getContext('2d'); let papierki = [], sekunda = null, dane;
function konfetti(n) { K.width = innerWidth; K.height = innerHeight; for (let i = 0; i < n; i++) papierki.push({ x: innerWidth * (0.2 + Math.random() * 0.6), y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 20 - 4, o: Math.random() * 6, k: los(['#f2c14e', '#ff6b57', '#5fe0a8', '#fff6e3', '#8fb8ff']), z: 150 }); }
(function petla() {
  requestAnimationFrame(petla); if (!s) return;
  if (M.gra && M.analiza) { dane ||= new Uint8Array(M.analiza.frequencyBinCount); M.analiza.getByteFrequencyData(dane); document.documentElement.style.setProperty('--bas', ((dane[1] + dane[2] + dane[3]) / 765).toFixed(2)); } else document.documentElement.style.setProperty('--bas', 0);
  if (s.pauza) return;
  mowienie();
  if ($('#odl')) { const n = String(Math.max(0, Math.ceil(zostalo() / (s.czasy.odliczanie / 4)) - 1)), e = $('#odl'); if (e.textContent !== n) { e.textContent = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; n === '0' ? graj.gong() : graj.pik(); } }
  if (s.faza === 'gra' && $('#pkt')) { const x = Math.min(1, Math.max(0, (minelo() - 1000) / (s.czasy.utwor - 1000))); $('#pkt').textContent = Math.round(Math.round((100 - 90 * x) / 5) * 5 * s.runda.mod.mnoznik / 5) * 5; $('#pas').style.transform = `scaleX(${1 - minelo() / s.czasy.utwor})`; }
  if ((s.faza === 'odpowiedz' || s.faza === 'bonus') && $('#sek')) { const n = Math.ceil(zostalo() / 1000); if (n !== sekunda || !$('#sek').textContent) { sekunda = n; $('#sek').textContent = n; $('#sek').classList.toggle('malo', n <= 3); if (s.faza === 'odpowiedz' || n <= 5) graj.tik(); } }
  if (papierki.length) {
    kx.clearRect(0, 0, K.width, K.height);
    papierki = papierki.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.5; p.vx *= 0.98; p.o += 0.15; kx.fillStyle = p.k; kx.save(); kx.translate(p.x, p.y); kx.rotate(p.o); kx.fillRect(-6, -4, 12, 8 * Math.abs(Math.cos(p.o)) + 1); kx.restore(); return p.z-- > 0 && p.y < K.height + 20; });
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
addEventListener('keydown', (e) => { if (e.code === 'Space' && s && wlaczone && !['lobby', 'koniec'].includes(s.faza)) { e.preventDefault(); if (!e.repeat) wyslij('pauza'); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !s) return; const d = b.dataset;
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  if (d.bonusy) wyslij('ustaw', { bonusy: Number(d.bonusy) });
  if (d.usun) wyslij('usun', { id: d.usun });
  if (b.id === 'guzikPauzy') { wyslij('pauza'); b.blur(); }
  if (b.id === 'start') wyslij('start'); if (b.id === 'lobby') wyslij('lobby');
  if (b.id === 'qr' && adresy.length > 1) { nrAdresu = (nrAdresu + 1) % adresy.length; rysuj(); }
});
$('#wlacz').onclick = async () => { await audio().resume(); wlaczone = true; $('#wejscie').remove(); if (s) odbierz(s); document.documentElement.requestFullscreen?.().catch(() => {}); };
const wyslij = polacz({ start: (w) => w('tv'), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
fetch('/adresy').then((r) => r.json()).then((l) => { adresy = l; if (s && wlaczone) rysuj(); });
