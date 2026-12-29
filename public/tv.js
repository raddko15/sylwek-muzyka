import { ZWIERZAKI, PROWADZACY } from './zwierzaki.js';
import { zwierz, esc } from './rysuj.js';
import { graj, audio } from './dzwieki.js';
import { polacz } from './polacz.js';
import { Prowadzacy } from './teksty.js';

const $ = (s) => document.querySelector(s);
const Z = Object.fromEntries(ZWIERZAKI.map((z) => [z.id, z]));
const los = (a) => a[Math.floor(Math.random() * a.length)];
let s = null, adresy = [], nrAdresu = 0, poprz = {}, kwestia = '', muzyka = null, ladowane = null, widok = '', wlaczone = false;
const baltazar = new Prowadzacy(); let seria = { id: null, ile: 0 }, mowaOd = 0;
function mow(pula, ja) {
  const G = s.gracze.filter((g) => g.online), rank = [...G].sort((a, b) => b.punkty - a.punkty), r = s.runda;
  const roznica = rank.length > 1 && rank[0].punkty > rank.at(-1).punkty, inni = G.filter((g) => g !== ja);
  const t = baltazar.powiedz(pula, { ja: ja?.nick, ktos: los(inni)?.nick, pkt: r?.stawka, lider: roznica ? rank[0].nick : null, ogon: roznica && rank.at(-1) !== ja ? rank.at(-1).nick : null });
  if (!t) return;
  kwestia = t; mowaOd = performance.now(); const d = $('.dymek');
  if (d) { d.textContent = t; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
}
// W dłuższych momentach Baltazar sam zagaduje.
setInterval(() => {
  if (!s || !wlaczone || document.hidden) return; const cisza = performance.now() - mowaOd;
  if (s.faza === 'lobby' && cisza > 9000) mow(Math.random() < 0.5 ? 'ciekawostka' : 'lobby');
  if (s.faza === 'gra' && cisza > 7500) mow(minelo() > 14000 ? 'graDlugo' : 'gra');
}, 500);

// ---- muzyka: dekodujemy fragment w pamięci, żeby pauza i wznowienie były co do ułamka sekundy ----
const M = { gra: null, analiza: null };
function stopMuzyki() { if (M.gra) { try { M.gra.stop(); } catch { /* już zatrzymana */ } M.gra = null; } }
function grajOd(sek) {
  stopMuzyki(); if (!muzyka || sek >= muzyka.duration) return;
  const c = audio(); if (!M.analiza) { M.analiza = c.createAnalyser(); M.analiza.fftSize = 256; M.analiza.connect(c.destination); }
  M.gra = c.createBufferSource(); M.gra.buffer = muzyka; M.gra.connect(M.analiza); M.gra.start(0, Math.max(0, sek));
}
async function wczytaj(url) {
  if (ladowane === url) return; ladowane = url; muzyka = null; stopMuzyki();
  try {
    const b = await audio().decodeAudioData(await (await fetch(url)).arrayBuffer());
    if (ladowane !== url) return; muzyka = b; wyslij('gotowe', { audio: url });
    if (s.faza === 'gra' || s.faza === 'wynik') grajOd(minelo() / 1000);
  } catch (e) { console.error('Muzyka:', e); }
}
let odebrano = 0, mysz = false;
const minelo = () => (s.runda ? s.runda.minelo + (s.faza === 'gra' ? performance.now() - odebrano : 0) : 0);
const zostalo = () => Math.max(0, (s.zostalo || 0) - (performance.now() - odebrano));

// ---- rysowanie ----
const prow = (n) => `<div class="prow"><div class="dymek"></div>${zwierz(PROWADZACY, n)}</div>`;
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
      <div class="rzad"><b>Gramy do</b>${[500, 1000].map((c) => `<button class="pastylka ${s.ustawienia.cel === c ? 'on' : ''}" data-cel="${c}">${c} pkt</button>`).join('')}
      <button class="glowny" id="start" ${G.some((g) => g.online) ? '' : 'disabled'}>Start gry</button></div></div></div></div>`;
  } else if (s.faza === 'losowanie') {
    h = prow('radosc') + `<div class="srodek"><h2>${r ? 'Runda ' + r.nr : 'Szukam piosenki…'}</h2><div class="beben"><div class="tasma"></div></div></div>`;
  } else if (s.faza === 'gra') {
    h = prow('tanczy') + `<div class="srodek"><h2>${r.kategoria.ikona} ${esc(r.kategoria.nazwa)}</h2><div class="plyta"><div><span id="pkt">100</span><small>punktów</small></div></div><div class="pasek"><i id="pas"></i></div></div>`;
  } else if (s.faza === 'odpowiedz') {
    h = prow('mysli') + `<div class="srodek"><div class="rzad"><h2>${esc(kto?.nick)} gra o ${r.stawka} pkt</h2><span class="sekundy" id="sek"></span></div><div class="odp">${r.opcje.map((o, i) => `<div style="animation-delay:${i * 50}ms">${esc(o)}</div>`).join('')}</div></div>`;
  } else if (s.faza === 'wynik') {
    const t = G.find((g) => g.id === r.trafil);
    h = prow(t ? 'radosc' : 'smutek') + `<div class="srodek"><h1>${t ? `${esc(t.nick)}: +${r.stawka}!` : 'Nikt nie zgadł'}</h1><div class="karta">${r.okladka ? `<img src="${esc(r.okladka)}" alt="" onerror="this.remove()">` : ''}<div><h2>${esc(r.tytul)}</h2><p>${esc(r.wykonawca)}</p></div></div>${s.wstrzymana ? '<p>Czekam, aż ktoś wróci do gry.</p>' : ''}</div>`;
  } else {
    const p = [...G].sort((a, b) => b.punkty - a.punkty).slice(0, 3); const kol = [p[1], p[0], p[2]].filter(Boolean);
    h = prow('radosc') + `<div class="srodek"><h1>Wygrywa ${esc(p[0]?.nick)}!</h1><div class="podium">${kol.map((g) => `<div class="${g === p[0] ? 'p1' : ''}">${zwierz(Z[g.zwierzak], g === p[0] ? 'radosc' : 'tanczy')}<b>${esc(g.nick)}: ${g.punkty}</b></div>`).join('')}</div><button class="glowny" id="lobby">Zagraj jeszcze raz</button></div>`;
  }
  const klucz = s.faza + (r?.nr || '');
  if (h !== widok && !(mysz && s.faza === 'lobby')) { $('#scena').innerHTML = h; widok = h; $('.dymek').textContent = kwestia; if (s.faza === 'losowanie' && r) krecBebnem(r.kategoria, klucz); }
  rysujSale();
}
function rysujSale() {
  const r = s.runda, sala = $('#sala'); sala.hidden = s.faza === 'koniec';
  const ids = new Set(s.gracze.map((g) => g.id)); [...sala.children].forEach((e) => ids.has(e.dataset.id) || e.remove());
  for (const g of s.gracze) {
    let e = sala.querySelector(`[data-id="${g.id}"]`);
    if (!e) {
      e = document.createElement('div'); e.dataset.id = g.id; e.style.setProperty('--k', Z[g.zwierzak].kolor);
      e.innerHTML = `<div class="post">${zwierz(Z[g.zwierzak])}</div><div class="tab"><span class="nick">${esc(g.nick)}</span><span class="pkt">0</span></div><button class="x" data-usun="${g.id}" title="Usuń gracza" aria-label="Usuń gracza ${esc(g.nick)}">×</button>`; sala.append(e);
    }
    const odpadl = r?.odpadli.includes(g.id) && s.faza !== 'lobby', akt = r?.odpowiada === g.id;
    e.className = `g ${g.online ? '' : 'off'} ${odpadl ? 'odpadl' : ''} ${akt ? 'akt' : ''}`;
    let n = '';
    if (akt) n = 'mysli'; else if (s.faza === 'wynik' && r.trafil === g.id) n = 'radosc'; else if (odpadl) n = 'smutek'; else if (['gra', 'wynik', 'lobby'].includes(s.faza)) n = 'tanczy';
    e.querySelector('svg').setAttribute('class', 'zwierz ' + n);
    e.querySelector('.pkt').textContent = g.punkty; e.querySelector('.nick').textContent = (g.wygrane ? '👑'.repeat(Math.min(3, g.wygrane)) + ' ' : '') + g.nick;
    const st = poprz.punkty?.[g.id];
    if (st !== undefined && st !== g.punkty && s.faza !== 'lobby' && poprz.faza !== 'lobby') { const d = document.createElement('span'); d.className = 'zmiana ' + (g.punkty < st ? 'minus' : ''); d.textContent = (g.punkty > st ? '+' : '−') + Math.abs(g.punkty - st); e.append(d); setTimeout(() => d.remove(), 2200); }
  }
}
function krecBebnem(kat, klucz) {
  const b = $('.beben'), t = b.firstElementChild, N = 26, wys = 13.8;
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
  const r = s.runda, nowa = poprz.faza !== s.faza || poprz.nr !== r?.nr;
  if (s.faza === 'lobby' && poprz.gracze !== undefined && s.gracze.length > poprz.gracze) { graj.dolaczyl(); mow('dolacza', s.gracze.at(-1)); }
  const pudlo = r?.pudlo && r.pudlo.licznik !== poprz.pudlo && poprz.nr === r.nr;
  if (pudlo) { graj.zle(); mow('pudlo', s.gracze.find((g) => g.id === r.pudlo.id)); }
  if (nowa) {
    if (s.faza === 'lobby') { if (s.gracze.length === (poprz.gracze ?? s.gracze.length)) mow('lobby'); stopMuzyki(); }
    if (s.faza === 'losowanie') { if (poprz.faza !== 'losowanie') { const x = Math.random(); mow(poprz.nr > 1 && x < 0.4 && s.gracze.length > 1 ? 'zaczepka' : x < 0.6 ? 'ciekawostka' : 'losowanie'); stopMuzyki(); } }
    if (s.faza === 'gra') { if (!pudlo) mow('gra'); if (pudlo) setTimeout(() => s.faza === 'gra' && grajOd(minelo() / 1000), 900); else grajOd(minelo() / 1000); }
    if (s.faza === 'odpowiedz') { stopMuzyki(); graj.zgloszenie(); mow('odpowiedz', s.gracze.find((g) => g.id === r.odpowiada)); }
    if (s.faza === 'wynik') { if (r.trafil) { graj.dobrze(); konfetti(140); const t = s.gracze.find((g) => g.id === r.trafil);
        seria = { id: r.trafil, ile: seria.id === r.trafil ? seria.ile + 1 : 1 };
        mow(seria.ile > 1 && Math.random() < 0.6 ? 'seria' : r.stawka >= 90 ? 'trafilSzybko' : r.stawka <= 40 ? 'trafilPozno' : 'trafil', t); } else { if (!pudlo) graj.nikt(); seria = { id: null, ile: 0 }; mow('nikt'); } if (!M.gra) setTimeout(() => s.faza === 'wynik' && !M.gra && grajOd(r.minelo / 1000), 900); }
    if (s.faza === 'koniec') { stopMuzyki(); graj.wygrana(); konfetti(400); seria = { id: null, ile: 0 }; mow('koniec', s.gracze.find((g) => g.id === s.zwyciezca)); }
  }
  if (r?.audio) wczytaj(r.audio);
}
function odbierz(m) {
  if (m.typ !== 'stan') return; s = m; odebrano = performance.now(); if (!wlaczone) return;
  zdarzenia(); rysuj();
  poprz = { faza: s.faza, nr: s.runda?.nr, gracze: s.gracze.length, pudlo: s.runda?.pudlo?.licznik, punkty: Object.fromEntries(s.gracze.map((g) => [g.id, g.punkty])) };
}

// ---- pętla: liczniki i bas ----
const K = $('#konfetti'), kx = K.getContext('2d'); let papierki = [], sekunda = null, dane;
function konfetti(n) { K.width = innerWidth; K.height = innerHeight; for (let i = 0; i < n; i++) papierki.push({ x: innerWidth * (0.2 + Math.random() * 0.6), y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 20 - 4, o: Math.random() * 6, k: los(['#f2c14e', '#ff6b57', '#5fe0a8', '#fff6e3', '#8fb8ff']), z: 150 }); }
(function petla() {
  requestAnimationFrame(petla); if (!s) return;
  if (M.gra && M.analiza) { dane ||= new Uint8Array(M.analiza.frequencyBinCount); M.analiza.getByteFrequencyData(dane); document.documentElement.style.setProperty('--bas', ((dane[1] + dane[2] + dane[3]) / 765).toFixed(2)); } else document.documentElement.style.setProperty('--bas', 0);
  if (s.faza === 'gra' && $('#pkt')) { const x = Math.min(1, Math.max(0, (minelo() - 1000) / (s.czasy.utwor - 1000))); $('#pkt').textContent = Math.round((100 - 90 * x) / 5) * 5; $('#pas').style.transform = `scaleX(${1 - minelo() / s.czasy.utwor})`; }
  if (s.faza === 'odpowiedz' && $('#sek')) { const n = Math.ceil(zostalo() / 1000); if (n !== sekunda) { sekunda = n; $('#sek').textContent = n; $('#sek').classList.toggle('malo', n <= 3); graj.tik(); } }
  if (papierki.length) {
    kx.clearRect(0, 0, K.width, K.height);
    papierki = papierki.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.5; p.vx *= 0.98; p.o += 0.15; kx.fillStyle = p.k; kx.save(); kx.translate(p.x, p.y); kx.rotate(p.o); kx.fillRect(-6, -4, 12, 8 * Math.abs(Math.cos(p.o)) + 1); kx.restore(); return p.z-- > 0 && p.y < K.height + 20; });
  }
})();

addEventListener('pointerdown', () => { mysz = true; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { mysz = false; if (s && wlaczone) rysuj(); }, 60));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !s) return; const d = b.dataset;
  if (d.kat) { const k = new Set(s.ustawienia.kategorie); k.has(d.kat) ? k.delete(d.kat) : k.add(d.kat); wyslij('ustaw', { kategorie: [...k] }); }
  if (d.cel) wyslij('ustaw', { cel: Number(d.cel) });
  if (d.usun) wyslij('usun', { id: d.usun });
  if (b.id === 'start') wyslij('start'); if (b.id === 'lobby') wyslij('lobby');
  if (b.id === 'qr' && adresy.length > 1) { nrAdresu = (nrAdresu + 1) % adresy.length; rysuj(); }
});
$('#wlacz').onclick = async () => { await audio().resume(); wlaczone = true; $('#wejscie').remove(); if (s) odbierz(s); document.documentElement.requestFullscreen?.().catch(() => {}); };
const wyslij = polacz({ start: (w) => w('tv'), wiadomosc: odbierz, status: (ok) => { $('#siec').hidden = ok; } });
fetch('/adresy').then((r) => r.json()).then((l) => { adresy = l; if (s && wlaczone) rysuj(); });
