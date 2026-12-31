import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, resolve } from 'node:path';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import { Gra, najblizszyNowyRok, DO_WYLACZENIA } from './game.js';
import { Muzyka } from './music.js';
import { obsluga } from './tajniacy.js';

const PORT = Number(process.env.PORT) || 3000;
const WIRTUALNE = /docker|veth|br-|vmware|virtualbox|vbox|vethernet|wsl|tailscale|zerotier|utun|tun|tap|hamachi/i;
export function adresy() {
  if (process.env.ADRES) return [process.env.ADRES];
  const ocena = ({ n, a }) => (WIRTUALNE.test(n) ? 10 : 0) + (a.startsWith('192.168.') ? 0 : a.startsWith('10.') ? 1 : a.startsWith('172.') ? 2 : 5);
  const l = Object.entries(networkInterfaces()).flatMap(([n, x]) => x.filter((i) => i.family === 'IPv4' && !i.internal).map((i) => ({ n, a: i.address })));
  return l.sort((x, y) => ocena(x) - ocena(y)).map((x) => x.a).concat(l.length ? [] : ['localhost']);
}

const muzyka = new Muzyka({ atrapa: process.env.ATRAPA === '1', plik: process.env.ATRAPA === '1' ? null : new URL('../data/moje-playlisty.json', import.meta.url) });
// Lista gości: imiona do wyboru i osobiste kwestie prowadzącego. Bez pliku każdy wpisuje imię sam.
const PLIK_GOSCI = process.env.GOSCIE ? resolve(process.env.GOSCIE) : process.env.ATRAPA === '1' ? null : new URL('../data/goscie.json', import.meta.url);
let goscie = {}; if (PLIK_GOSCI) try { goscie = JSON.parse(await readFile(PLIK_GOSCI, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') console.log(`Nie umiem odczytać listy gości (data/goscie.json): ${e.message}`); }
// Jeden błąd nie może wyłączyć gry w środku imprezy: punkty są tylko w pamięci.
for (const z of ['uncaughtException', 'unhandledRejection']) process.on(z, (e) => console.error('Błąd, ale gramy dalej:', e));
const klienci = new Set();
const wyslij = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const dla = (ws, stan) => { const t = gra.tajne(ws.token); return t ? { ...stan, tajne: t } : stan; };
const gra = new Gra({
  muzyka, imiona: Object.keys(goscie), admini: Object.keys(goscie).filter((k) => goscie[k].admin === true), zyczenia: Object.fromEntries(Object.entries(goscie).map(([k, g]) => [k, g.zyczenia?.[0]])),
  zmiana: () => { if (process.env.SCIAGA === '1' && gra.runda) console.log('poprawna', gra.runda.poprawna); const tv = gra.stan(true), tel = gra.stan(); for (const c of klienci) wyslij(c, c.tv ? tv : dla(c, tel)); },
  czasy: process.env.SZYBKO === '1' ? { losowanie: 2500, wynik: 2500, sluchanie: 2500, tytul: 1800, odliczanie: 800, utrudnienie: 0, zapowiedz: 2000, wynikBonusu: 3000, bonusX: 0.4, gala: 1000, poPudle: 1500 } : {},
  komplet: process.env.MOCE === '1', // każdy zaczyna z kompletem mocy, do wypróbowania
  wymus: process.env.BONUS || null, // np. BONUS=karaoke: wypróbuj jeden bonus po każdej piosence
});
if (Number(process.env.CEL)) gra.ustawienia.cel = Number(process.env.CEL); // krótka gra do testów

// Zegar komputera z grą decyduje, kiedy jest północ. POLNOC=40 udaje, że zostało 40 sekund.
gra.ustawPolnoc(Number(process.env.POLNOC) ? Date.now() + process.env.POLNOC * 1000 : najblizszyNowyRok(), !!Number(process.env.POLNOC));
setInterval(() => gra.tykaj(), 100);

const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const STRONY = { '/': '/tv.html', '/graj': '/telefon.html', '/animacje': '/animacje.html', '/3d': '/tv.html', '/pokaz3d': '/scena3d.html', '/tajniacy': '/tajniacy/tv.html', '/tajniacy/graj': '/tajniacy/telefon.html' };
const PUBLIC = new URL('../public/', import.meta.url), THREE = new URL('../node_modules/three/', import.meta.url);
const serwer = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/audio/')) {
      const b = muzyka.audio.get(url.pathname.slice(7));
      if (!b) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': b.length, 'cache-control': 'no-store' }); return res.end(b);
    }
    if (url.pathname === '/spis') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(DO_WYLACZENIA)); }
    if (url.pathname === '/goscie') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' }); return res.end(JSON.stringify(goscie)); }
    if (url.pathname === '/nagrania') { // spis nagrań Baltazara
      const pliki = (await readdir(new URL('glos-wlasny/', PUBLIC)).catch(() => [])).filter((f) => f.endsWith('.mp3'));
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' }); return res.end(JSON.stringify(pliki));
    }
    if (url.pathname === '/adresy') {
      const l = await Promise.all(adresy().map(async (a) => {
        const u = `http://${a}:${PORT}${url.searchParams.has('tajniacy') ? '/tajniacy' : ''}/graj`;
        return { url: u, qr: await QRCode.toString(u, { type: 'svg', margin: 2, color: { dark: '#1a1033', light: '#ffffff' } }) };
      }));
      res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(l));
    }
    const baza = url.pathname.startsWith('/three/') ? THREE : PUBLIC;
    const plik = new URL('.' + (baza === THREE ? url.pathname.slice(6) : STRONY[url.pathname] || url.pathname), baza);
    if (!plik.href.startsWith(baza.href)) { res.writeHead(403); return res.end(); }
    const tresc = await readFile(plik);
    res.writeHead(200, { 'content-type': TYPY[extname(plik.pathname)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(tresc);
  } catch { res.writeHead(404); res.end('Nie ma takiej strony'); }
});

const bladSieci = (e) => (/fetch|timeout|aborted|JSON/i.test(e.message) ? 'Deezer nie odpowiada. Sprawdź internet na komputerze z grą.' : /no data/i.test(e.message) ? 'Nie ma takiej playlisty albo jest prywatna.' : e.message);
const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
// Tajniacy: druga gra pod /tajniacy, z własnymi graczami. Z quizem dzieli tylko listę gości i zegar do północy.
const tajniacy = obsluga({ imiona: gra.imiona, admini: gra.admini, doPolnocy: () => gra.oPolnocy - Date.now() });
serwer.on('upgrade', (req, s, h) => { const p = req.url.split('?')[0]; if (p !== '/ws' && p !== '/ws-tajniacy') return s.destroy(); wss.handleUpgrade(req, s, h, (ws) => (p === '/ws' ? wss.emit('connection', ws, req) : tajniacy(ws))); });
wss.on('connection', (ws) => {
  klienci.add(ws); ws.zywy = true; ws.on('pong', () => { ws.zywy = true; }); ws.on('error', () => {});
  ws.on('message', (d) => {
    let m; try { m = JSON.parse(d); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.typ === 'tv') { ws.tv = true; return wyslij(ws, gra.stan(true)); }
    if (m.typ === 'wroc') {
      ws.token = m.token; const g = gra.polaczenie(m.token, true);
      if (!g) ws.token = null; wyslij(ws, { typ: 'ja', gracz: g || null }); return wyslij(ws, dla(ws, gra.stan()));
    }
    if (m.typ === 'dolacz' && !ws.tv && !ws.token) {
      const w = gra.dolacz(m.nick, m.zwierzak);
      if (w.gracz) { ws.token = w.gracz.token; wyslij(ws, { typ: 'ja', gracz: w.gracz }); return wyslij(ws, gra.stan()); }
      return wyslij(ws, { typ: 'blad', tekst: w.blad });
    }
    if (m.typ === 'zglos') return gra.zglos(ws.token);
    if (m.typ === 'odpowiedz') {
      // Kapeć mógł przetasować odpowiedzi w chwili kliknięcia, więc liczy się treść przycisku, a nie jego miejsce.
      const nr = typeof m.op === 'string' && gra.runda ? gra.runda.opcje.indexOf(m.op) : m.nr; if (Number.isInteger(nr) && nr >= 0) gra.odpowiedz(ws.token, nr); return;
    }
    if (m.typ === 'gotowy') return gra.gotowy(ws.token);
    if (m.typ === 'bonus') return gra.bonusOdpowiedz(ws.token, m.v);
    if (m.typ === 'rzut') { const z = gra.rzut(ws.token, m.co, m.w); if (z) for (const c of klienci) if (c.tv || gra.gracz(c.token)?.id === z.w) wyslij(c, z); return; }
    if (m.typ === 'swinia') { const t = gra.podloz(ws.token, m.w); return wyslij(ws, { typ: 'info', tekst: t }); }
    if (m.typ === 'nagroda') return gra.nagroda(ws.token, m.id);
    if (m.typ === 'zaloz') return gra.zaloz(ws.token, m.id);
    if (m.typ === 'grajDalej' && ws.tv) return gra.grajDalej();
    if (m.typ === 'gotowe' && ws.tv) return gra.tvGotowe(m.audio);
    const ja = gra.gracz(ws.token);
    if (m.typ === 'wyjdz' && ja && gra.faza === 'lobby') { ws.token = null; gra.usun(ja.id); return wyslij(ws, { typ: 'ja', gracz: null }); }
    if (m.typ === 'pomin' && ja && gra.mozeDalej(ja)) return gra.pomin();
    if (!ws.tv && !(ja && gra.lider === ja)) return; // dalej tylko TV i lider
    if (m.typ === 'ustaw') gra.ustaw(m); if (m.typ === 'steruj') gra.steruj(m);
    if (m.typ === 'start' && gra.mozeStart(ja, ws.tv)) gra.start();
    if (m.typ === 'pomin') gra.pomin();
    if (m.typ === 'koniecPolnocy') gra.koniecPolnocy();
    if (m.typ === 'probaPolnocy' && gra.faza === 'lobby' && !gra.polnoc) gra.ustawPolnoc(Date.now() + 25000, true);
    if (m.typ === 'szukajPlaylist') muzyka.szukajPlaylist(m.q).then((lista) => wyslij(ws, { typ: 'playlisty', lista })).catch((e) => wyslij(ws, { typ: 'playlisty', blad: bladSieci(e) }));
    if (m.typ === 'dodajPlayliste') gra.playlista(String(m.id)).then((k) => wyslij(ws, { typ: 'playlisty', ...(k.blad ? k : { dodana: k }) })).catch((e) => wyslij(ws, { typ: 'playlisty', blad: bladSieci(e) }));
    if (m.typ === 'usunPlayliste') gra.usunPlayliste(m.id);
    if (m.typ === 'pauza' && !gra.polnoc) gra.pauza ? gra.wznow() : gra.zapauzuj();
    if (m.typ === 'lobby' && !gra.polnoc) gra.doLobby();
    if (m.typ === 'usun' && ws.tv) {
      const g = gra.gracze.find((x) => x.id === m.id); if (!g) return;
      gra.usun(g.id); for (const c of klienci) if (c.token === g.token) { c.token = null; wyslij(c, { typ: 'ja', gracz: null }); }
    }
  });
  ws.on('close', () => {
    klienci.delete(ws);
    if (ws.token && ![...klienci].some((c) => c.token === ws.token)) gra.polaczenie(ws.token, false);
  });
});
setInterval(() => { for (const c of klienci) wyslij(c, { typ: 'puls' }); }, 3000); // po tym telefon poznaje, że połączenie żyje
setInterval(() => { for (const c of klienci) { if (!c.zywy) { c.terminate(); continue; } c.zywy = false; c.ping(); } }, 8000);

serwer.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} jest zajęty. Uruchom z innym, np. PORT=3001` : e.message); process.exit(1); });
serwer.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  Ekran TV:   http://localhost:${PORT}\n  Telefony:   ${adresy().map((a) => `http://${a}:${PORT}/graj`).join('  albo  ')}\n  Tajniacy:   http://localhost:${PORT}/tajniacy\n`);
});
