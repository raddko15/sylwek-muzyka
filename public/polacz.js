// Serwer odzywa się co kilka sekund (puls). Po uśpieniu telefonu albo zaniku Wi-Fi gniazdo potrafi udawać, że działa,
// więc gdy zapada cisza, porzucamy je i łączymy się od nowa.
const CISZA = 11000;
export function polacz({ start, wiadomosc, status = () => {}, sciezka = '/ws' }) {
  let ws, proba = 0, licznik, ostatnio = 0;
  const otworz = () => {
    clearTimeout(licznik); if (ws) { ws.onopen = ws.onmessage = ws.onclose = null; try { ws.close(); } catch { /* już zamknięte */ } }
    ostatnio = Date.now(); ws = new WebSocket(`ws://${location.host}${sciezka}`);
    ws.onopen = () => { proba = 0; ostatnio = Date.now(); status(true); start(wyslij); };
    ws.onmessage = (e) => { ostatnio = Date.now(); const m = JSON.parse(e.data); if (m.typ !== 'puls') wiadomosc(m); };
    ws.onclose = () => { status(false); licznik = setTimeout(otworz, Math.min(4000, 400 * 2 ** proba++)); };
  };
  const wyslij = (typ, d = {}) => { if (ws.readyState === 1) ws.send(JSON.stringify({ typ, ...d })); };
  const sprawdz = (ile) => { if (ws.readyState > 1 ? !document.hidden && ile < CISZA : Date.now() - ostatnio > ile) { status(false); otworz(); } };
  setInterval(() => sprawdz(CISZA), 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sprawdz(5000); });
  addEventListener('online', () => sprawdz(5000));
  otworz(); return wyslij;
}
