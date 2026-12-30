// Tymczasowe postacie w SVG. Nastrój ustawia klasa: tanczy, radosc, smutek, mysli.
import { UBRANIA } from './ubrania.js';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export { esc };
function akc(id, z, ox, oy) {
  const y = { galy: -20, rogi: -4 }[z.uszy] || 0; // żaba ma oczy na czubku głowy
  return `<g class="akc akc-${id}">${{
    cylinder: `<g transform="translate(0 ${y})"><path d="M66 -14 h68 l-5 56 h-58Z" fill="#5b4a96"/><path d="M69 22 h62 l-2 14 h-58Z" fill="#ff6b57"/><ellipse cx="100" cy="43" rx="54" ry="9" fill="#5b4a96"/><ellipse cx="100" cy="-14" rx="34" ry="6" fill="#7b69b8"/></g>`,
    korona: `<g transform="translate(0 ${y})"><path d="M62 46 L56 2 L80 22 L100 -8 L120 22 L144 2 L138 46Z" fill="#f2c14e" stroke="#b17f17" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="30" r="6" fill="#ff6b57"/><circle cx="76" cy="33" r="4" fill="#5fe0a8"/><circle cx="124" cy="33" r="4" fill="#5fe0a8"/></g>`,
    mikolaj: `<g transform="translate(0 ${y})"><path d="M52 44 Q70 -30 128 -14 Q160 -4 162 34 Q140 14 140 44Z" fill="#d8283f"/><circle cx="162" cy="38" r="12" fill="#fff"/><rect x="46" y="34" width="108" height="19" rx="9.5" fill="#fff"/></g>`,
    sluchawki: `<path d="M36 92 Q30 ${22 + y} 100 ${22 + y} Q170 ${22 + y} 164 92" fill="none" stroke="#5b4a96" stroke-width="9"/><rect x="24" y="76" width="22" height="42" rx="10" fill="#ff6b57"/><rect x="154" y="76" width="22" height="42" rx="10" fill="#ff6b57"/>`,
    okulary: `<g fill="#15101f" stroke="#f2c14e" stroke-width="3"><path d="M${ox - 21} ${oy - 13} h40 l-3 20 q-16 14 -33 0Z"/><path d="M${200 - ox + 21} ${oy - 13} h-40 l3 20 q16 14 33 0Z"/><path d="M${ox + 18} ${oy - 7} H${182 - ox}" fill="none"/></g><path d="M${ox - 12} ${oy - 6} l10 0 M${200 - ox - 10} ${oy - 6} l10 0" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
    muszka: '<path d="M66 144 L100 158 L134 144 V178 L100 164 L66 178Z" fill="#ff6b57" stroke="#b33a2a" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="161" r="8" fill="#b33a2a"/>',
    szalik: '<path d="M54 146 Q100 172 146 146 L148 164 Q100 190 52 164Z" fill="#fff"/><path d="M54 146 Q100 172 146 146 L147 155 Q100 181 53 155Z" fill="#d8283f"/><g class="kraniec"><path d="M116 166 l24 -6 l10 52 l-24 5Z" fill="#fff"/><path d="M119 180 l24 -6 l3 15 l-24 6Z" fill="#d8283f"/></g>',
    peleryna: '<path d="M62 146 Q22 168 -8 232 Q12 226 28 238 Q64 228 100 240 Q136 228 172 238 Q188 226 208 232 Q178 168 138 146Z" fill="#d8283f" stroke="#96162a" stroke-width="3" stroke-linejoin="round"/><path d="M58 160 Q34 190 18 230 M142 160 Q166 190 182 230" fill="none" stroke="#96162a" stroke-width="4"/>',
  }[id] || ''}</g>`;
}
// Tańce i radości: t1–t10, r1–r5 w styl.css. Bez podanego wariantu zwierzak ma swój popisowy numer.
export const NAZWY = { tanczy: ['Bujanie', 'Twist', 'Ręce w górze', 'Disco', 'Robot', 'Młynek', 'Rock', 'Fala', 'Kaczuszki', 'Piruet'], radosc: ['Hurra!', 'Zwycięski piruet', 'Pięść w górę', 'Machanie do tłumu', 'Ukłon i wyskok'] };
export const TANCE = NAZWY.tanczy.length, RADOSCI = NAZWY.radosc.length;
const nr = (id, ile) => id === 'baltazar' ? 4 : ([...id].reduce((a, x) => a + x.charCodeAt(0), 0) % ile) + 1;
export const ruch = (id, nastroj, n) => (nastroj === 'tanczy' ? `tanczy t${n || nr(id, TANCE)}` : nastroj === 'radosc' ? `radosc r${n || nr(id, RADOSCI)}` : nastroj);
const oczy = (z) => (z.uszy === 'galy' ? [66, 42] : z.cechy.includes('swinka') ? [62, 82] : [74, 86]);
// Peleryna jest za plecami, więc z przodu widać ją po kołnierzu i spinkach.
const zapiecie = '<path d="M50 172 Q54 144 82 142 L88 154 Q66 158 62 178Z M150 172 Q146 144 118 142 L112 154 Q134 158 138 178Z" fill="#d8283f" stroke="#96162a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="66" cy="164" r="6" fill="#f2c14e"/><circle cx="134" cy="164" r="6" fill="#f2c14e"/>';
export function zwierz(z, nastroj = '', noszone = {}) {
  const U = UBRANIA[z.id] || {}, N = (m) => (noszone?.[m] ? akc(noszone[m], z, ...oczy(z)) : U[m] || '');
  const f = z.futro, j = z.jasne, c = z.ciemne, ma = (x) => z.cechy.includes(x);
  const lus = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const kontur = ma('swinka') ? '#857b93' : ma('dziob') ? '#a89f90' : c; // obrys, żeby łapa odcinała się od ciała
  // Łapa: ramię i przedramię o stałej długości, zgięte w łokciu. Prawa to odbicie lewej, więc te same kąty znaczą to samo.
  // Najpierw cały obrys, potem całe wypełnienie, żeby w łokciu nie było szwu; obie warstwy ruszają się identycznie.
  const kosc = (strona, rekaw, dlon, g, r) => `<g transform="translate(${ma('swinka') ? 54 : 66} 170)"><g class="lapa ${strona}"><path d="M0 0V40" stroke="${rekaw}" stroke-width="${g}" stroke-linecap="round"/><g transform="translate(0 40)"><g class="przed"><path d="M0 0V30" stroke="${rekaw}" stroke-width="${g}" stroke-linecap="round"/><circle cy="32" r="${r}" fill="${dlon}"/></g></g></g></g>`;
  const dlon = ma('garnitur') ? c : ma('swinka') ? '#4d4456' : j;
  const lapa = (strona) => kosc(strona, kontur, kontur, 28, 16.5) + kosc(strona, ma('garnitur') ? '#6b1f3a' : z.id === 'stefan' ? '#2f8060' : f, dlon, 21, 13);
  const uszy = {
    szpic: lus(`<path d="M42 72 L46 24 L88 50 Z" fill="${f}"/><path d="M52 60 L53 38 L72 50 Z" fill="${j}"/>`),
    'szpic-duze': lus(`<path d="M40 78 L38 8 L90 48 Z" fill="${ma('maska') ? c : f}"/><path d="M50 60 L48 28 L74 48 Z" fill="${j}"/>`),
    male: lus(`<circle cx="52" cy="44" r="17" fill="${c}"/><circle cx="53" cy="46" r="9" fill="${j}"/>`),
    rogi: lus(`<path d="M56 52 Q22 52 26 14 Q36 36 68 38 Z" fill="#e9dcc0"/><ellipse cx="38" cy="72" rx="18" ry="9" fill="${c}"/>`),
    galy: lus(`<circle cx="66" cy="42" r="23" fill="${f}"/>`), brak: '',
  }[z.uszy];
  const kolce = ma('kolce') ? `<path d="${Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (0.92 + i * 1.16 / 16), b = a + 0.036 * Math.PI; return `${i ? 'L' : 'M'}${100 + 88 * Math.cos(a)} ${94 + 84 * Math.sin(a)} L${100 + 64 * Math.cos(b)} ${94 + 60 * Math.sin(b)}`; }).join(' ')} L150 150 L50 150 Z" fill="${c}"/>` : '';
  const [ox, oy] = oczy(z);
  const oko = (x) => `<g class="oko" style="transform-origin:${x}px ${oy}px"><circle cx="${x}" cy="${oy}" r="14" fill="#fff"/><circle class="zrenica" cx="${x}" cy="${oy + 1}" r="8" fill="#1b1320"/><circle cx="${x + 3}" cy="${oy - 3}" r="3" fill="#fff"/></g>`;
  const opaska = `<g><path d="M44 50 L168 104" stroke="#d8283f" stroke-width="5"/><path d="M118 66 h40 q3 36 -20 36 q-23 0 -20 -36Z" fill="#d8283f" stroke="#f2c14e" stroke-width="3" stroke-linejoin="round"/><path d="M130 76 l16 14 M146 76 l-16 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
  // Świnka morska: szeroka głowa bez szyi, opadające uszy-płatki, rozeta na czubku, tępy pyszczek i siekacze
  const swinka = `${lus(`<path d="M64 46 Q30 40 14 68 Q2 92 6 112 Q28 116 42 96 Q50 80 62 68Z" fill="#453c4e" stroke="${kontur}" stroke-width="3" stroke-linejoin="round"/><path d="M48 60 Q28 62 19 82 Q14 94 15 103 Q29 103 37 89 Q43 76 50 69Z" fill="#b57672"/>`)}
      <path d="M70 46 Q60 34 48 34 Q62 24 78 30 Q74 16 82 8 Q90 18 98 26 Q104 10 118 6 Q114 20 120 30 Q136 22 150 30 Q138 36 130 46Z" fill="${f}" stroke="${kontur}" stroke-width="3" stroke-linejoin="round"/><path d="M92 40 Q92 28 88 20 Q98 26 101 34 Q108 24 114 20 Q108 30 108 40Z" fill="${j}"/>
      <path d="M100 34 C138 34 156 58 168 94 C178 134 146 154 100 154 C54 154 22 134 32 94 C44 58 62 34 100 34Z" fill="${f}" stroke="${kontur}" stroke-width="3"/>
      <path d="M93 36 Q100 33 107 36 Q108 78 128 100 Q144 122 128 141 Q100 154 72 141 Q56 122 72 100 Q92 78 93 36Z" fill="${j}"/>`;
  const pyskSwinki = `<ellipse cx="82" cy="119" rx="21" ry="17" fill="#f0a565"/><ellipse cx="118" cy="119" rx="21" ry="17" fill="#f0a565"/><path d="M86 97 Q100 89 114 97 Q110 108 100 109 Q90 108 86 97Z" fill="#f2a7a0"/><path d="M100 108 V120" stroke="#5a2a14" stroke-width="3.5" stroke-linecap="round"/>
       <g class="usta"><path d="M80 121 Q100 129 120 121 Q116 148 100 148 Q84 148 80 121Z" fill="#7a1f35"/><path d="M91 124 h8.5 v15 q-4 3 -8.5 0Z M100.5 124 h8.5 v15 q-4.5 3 -8.5 0Z" fill="#fff8e8"/></g><path class="smutne" d="M84 138 Q100 124 116 138" fill="none" stroke="#5a2a14" stroke-width="5" stroke-linecap="round"/>`;
  const pysk = ma('swinka') ? pyskSwinki : ma('dziob')
    ? `<path d="M74 104 Q100 90 126 104 Q122 124 100 126 Q78 124 74 104Z" fill="#ff9a2e"/><path class="usta" d="M78 110 Q100 120 122 110" fill="none" stroke="#b85c00" stroke-width="4" stroke-linecap="round"/>`
    : `<ellipse cx="100" cy="118" rx="${ma('ryj') ? 28 : 34}" ry="${ma('ryj') ? 22 : 24}" fill="${j}"/>
       ${ma('ryj') ? `<ellipse cx="100" cy="108" rx="20" ry="14" fill="#e08d85"/><circle cx="93" cy="108" r="4" fill="${c}"/><circle cx="107" cy="108" r="4" fill="${c}"/>` : z.id === 'grazyna' ? '' : '<path d="M90 102 h20 q-2 12 -10 12 q-8 0 -10 -12Z" fill="#3a2028"/>'}
       <g class="usta"><path d="M78 119 Q100 152 122 119 Q100 128 78 119Z" fill="#7a1f35"/>${ma('jezyk') ? '<path d="M92 130 h18 v14 q-9 10 -18 0Z" fill="#ff7f93"/>' : ''}${ma('zeby') ? '<rect x="91" y="123" width="8.5" height="12" rx="2" fill="#fff"/><rect x="101" y="123" width="8.5" height="12" rx="2" fill="#fff"/>' : ''}${ma('kly') ? '<path d="M74 122 q-2 -16 6 -20 q0 12 4 20Z M126 122 q2 -16 -6 -20 q0 12 -4 20Z" fill="#fff"/>' : ''}</g>
       <path class="smutne" d="M84 134 Q100 120 116 134" fill="none" stroke="#7a1f35" stroke-width="5" stroke-linecap="round"/>`;
  return `<svg data-z="${z.id}" data-ubior="${esc(JSON.stringify(noszone || {}))}" class="zwierz ${ruch(z.id, nastroj)}" viewBox="0 0 200 240" role="img" aria-label="${esc(z.imie)}, ${esc(z.gatunek)}">
  <g class="cialo">${ma('swinka') ? `<g transform="translate(100 0) scale(1.35 1) translate(-100 0)">${N('plecy')}</g>` : N('plecy')}
    ${lapa('lewa')}<g transform="translate(200 0) scale(-1 1)">${lapa('prawa')}</g>
    ${ma('swinka') ? `<path d="M36 240 Q32 142 100 142 Q168 142 164 240" fill="${f}" stroke="${kontur}" stroke-width="3"/>` : `<path d="M52 240 Q46 146 100 146 Q154 146 148 240Z" fill="${ma('garnitur') ? '#6b1f3a' : f}"/>`}
    ${ma('garnitur') ? '<path d="M78 148 L100 214 L122 148Z" fill="#fff"/><path d="M78 148 L64 184 L98 236 L100 212Z M122 148 L136 184 L102 236 L100 212Z" fill="#8c2a4c"/><path d="M82 156 L100 165 L118 156 L118 178 L100 169 L82 178Z" fill="#f2c14e"/>' : ma('swinka') ? `<ellipse cx="100" cy="206" rx="34" ry="35" fill="#3d3646"/><path d="M162 184 Q132 178 122 198 Q116 222 136 238 L163 238Z" fill="${j}"/>` : `<ellipse cx="100" cy="206" rx="28" ry="33" fill="${j}"/>`}
    ${U.tulow || ''}${noszone?.plecy === 'peleryna' ? zapiecie : ''}<g class="glowa">${kolce}${ma('grzywa') ? `<path d="M38 82 Q34 22 100 20 Q166 22 162 82 L172 116 L150 108 L100 60 L50 108 L28 116Z" fill="${c}"/>` : ''}${ma('swinka') ? swinka : `${uszy}
      <ellipse cx="100" cy="94" rx="60" ry="54" fill="${f}"/>`}
      ${ma('pregi') ? `<path d="M100 42 v20 M84 44 l4 16 M116 44 l-4 16 M42 88 l16 4 M43 104 l15 0 M158 88 l-16 4 M157 104 l-15 0" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` : ''}
      ${ma('maska') ? `<path d="M56 60 Q100 26 144 60 Q124 70 116 108 Q100 90 84 108 Q76 70 56 60Z" fill="${c}"/>` : ''}
      ${ma('policzki') ? `<path d="M42 100 Q70 92 100 122 Q130 92 158 100 Q150 148 100 148 Q50 148 42 100Z" fill="${j}"/>` : ''}
      ${ma('borsuk') ? lus(`<path d="M60 50 Q88 60 84 124 Q56 118 48 96 Q46 66 60 50Z" fill="${c}"/>`) : ''}
      ${ma('wasy') ? '<path d="M62 116 L26 108 M62 124 L28 128 M138 116 L174 108 M138 124 L172 128" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>' : ''}
      ${noszone?.oczy ? '' : U.podOczy || ''}${pysk}${oko(ox)}${ma('jednooki') && !noszone?.oczy ? opaska : oko(200 - ox)}${N('oczy')}${N('glowa')}
    </g>${N('szyja')}</g></svg>`;
}
