export function polacz({ start, wiadomosc, status = () => {} }) {
  let ws, proba = 0, licznik;
  const otworz = () => {
    clearTimeout(licznik); ws = new WebSocket(`ws://${location.host}/ws`);
    ws.onopen = () => { proba = 0; status(true); start(wyslij); };
    ws.onmessage = (e) => wiadomosc(JSON.parse(e.data));
    ws.onclose = () => { status(false); licznik = setTimeout(otworz, Math.min(4000, 400 * 2 ** proba++)); };
  };
  const wyslij = (typ, d = {}) => { if (ws.readyState === 1) ws.send(JSON.stringify({ typ, ...d })); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws.readyState > 1) otworz(); });
  otworz(); return wyslij;
}
