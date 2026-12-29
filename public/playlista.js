// Okno „Dodaj playlistę”: to samo na TV i na telefonie osoby prowadzącej stolik.
import { esc } from './rysuj.js';
let o = null, wyslij = null, czeka = 0;
const stan = (t) => { o.querySelector('.stan').textContent = t; };
export function otworzPlayliste(w) {
  wyslij = w; o?.remove(); o = document.createElement('dialog'); o.id = 'playlista';
  o.innerHTML = '<form><h2>Dodaj własną playlistę</h2><p>Wpisz nazwę playlisty albo wklej link z Deezera. Playlista musi być publiczna.</p><input name="q" autocomplete="off" aria-label="Nazwa albo link" placeholder="np. disco polo hity"><div class="wyniki"></div><p class="stan" role="status"></p><div class="rzad"><button class="glowny">Szukaj</button><button type="button" class="zwykly" data-zamknij>Zamknij</button></div></form>';
  document.body.append(o); o.showModal(); o.querySelector('input').focus();
  o.querySelector('form').onsubmit = (e) => { e.preventDefault(); const q = e.target.q.value.trim(); if (!q) return stan('Wpisz nazwę albo wklej link.'); czekaj('Szukam…'); wyslij('szukajPlaylist', { q }); };
  o.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if ('zamknij' in b.dataset) o.close(); if (b.dataset.id) { czekaj('Wczytuję piosenki…'); wyslij('dodajPlayliste', { id: b.dataset.id }); } };
  o.onclose = () => { o.remove(); o = null; clearTimeout(czeka); };
}
function czekaj(t) { stan(t); clearTimeout(czeka); czeka = setTimeout(() => o && stan('To trwa zbyt długo. Spróbuj jeszcze raz.'), 25000); }
export function wynikPlaylisty(m) {
  if (!o) return; clearTimeout(czeka); if (m.blad) return stan(m.blad);
  if (m.dodana) { o.querySelector('.wyniki').innerHTML = ''; o.querySelector('input').value = ''; return stan(`Gotowe! „${m.dodana.nazwa}”, piosenek: ${m.dodana.ile}. Gramy teraz tylko z niej, resztę kategorii możesz dołączyć w poczekalni.`); }
  o.querySelector('.wyniki').innerHTML = m.lista.map((p) => `<button type="button" class="pastylka" data-id="${esc(p.id)}">🎧 ${esc(p.nazwa)} <small>(${Number(p.ile)})</small></button>`).join(''); stan(m.lista.length ? 'Kliknij playlistę, żeby ją dodać.' : 'Nic nie znalazłem. Spróbuj krótszej nazwy.');
}
