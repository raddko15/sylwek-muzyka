// Tymczasowe postacie w SVG. Nastrój ustawia klasa: tanczy, radosc, smutek, mysli.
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
    peleryna: '<path d="M66 152 L16 236 Q58 226 100 240 Q142 226 184 236 L134 152Z" fill="#d8283f"/><path d="M66 152 L42 230 M134 152 L158 230" stroke="#96162a" stroke-width="4"/>',
  }[id] || ''}</g>`;
}
// Tańce i radości: t1–t10, r1–r5 w styl.css. Bez podanego wariantu zwierzak ma swój popisowy numer.
export const NAZWY = { tanczy: ['Bujanie', 'Twist', 'Ręce w górze', 'Disco', 'Robot', 'Młynek', 'Rock', 'Fala', 'Kaczuszki', 'Piruet'], radosc: ['Hurra!', 'Zwycięski piruet', 'Pięść w górę', 'Machanie do tłumu', 'Ukłon i wyskok'] };
export const TANCE = NAZWY.tanczy.length, RADOSCI = NAZWY.radosc.length;
const nr = (id, ile) => id === 'baltazar' ? 4 : ([...id].reduce((a, x) => a + x.charCodeAt(0), 0) % ile) + 1;
export const ruch = (id, nastroj, n) => (nastroj === 'tanczy' ? `tanczy t${n || nr(id, TANCE)}` : nastroj === 'radosc' ? `radosc r${n || nr(id, RADOSCI)}` : nastroj);
export function zwierz(z, nastroj = '', noszone = {}) {
  const N = (m) => (noszone?.[m] ? akc(noszone[m], z, z.uszy === 'galy' ? 66 : 74, z.uszy === 'galy' ? 42 : 86) : '');
  const f = z.futro, j = z.jasne, c = z.ciemne, ma = (x) => z.cechy.includes(x);
  const lus = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const kontur = z.cechy.includes('dziob') || z.id === 'jacus' ? '#a89f90' : c; // obrys, żeby łapa odcinała się od ciała
  // Łapa: ramię i przedramię o stałej długości, zgięte w łokciu. Prawa to odbicie lewej, więc te same kąty znaczą to samo.
  // Najpierw cały obrys, potem całe wypełnienie, żeby w łokciu nie było szwu; obie warstwy ruszają się identycznie.
  const kosc = (strona, rekaw, dlon, g, r) => `<g transform="translate(66 170)"><g class="lapa ${strona}"><path d="M0 0V40" stroke="${rekaw}" stroke-width="${g}" stroke-linecap="round"/><g transform="translate(0 40)"><g class="przed"><path d="M0 0V30" stroke="${rekaw}" stroke-width="${g}" stroke-linecap="round"/><circle cy="32" r="${r}" fill="${dlon}"/></g></g></g></g>`;
  const lapa = (strona) => kosc(strona, kontur, kontur, 28, 16.5) + kosc(strona, ma('garnitur') ? '#6b1f3a' : f, ma('garnitur') ? c : j, 21, 13);
  const uszy = {
    szpic: lus(`<path d="M42 72 L46 24 L88 50 Z" fill="${f}"/><path d="M52 60 L53 38 L72 50 Z" fill="${j}"/>`),
    'szpic-duze': lus(`<path d="M40 78 L38 8 L90 48 Z" fill="${ma('maska') ? c : f}"/><path d="M50 60 L48 28 L74 48 Z" fill="${j}"/>`),
    platki: lus(`<path d="M50 50 Q14 40 20 78 Q36 90 52 74 Z" fill="${c}"/>`),
    male: lus(`<circle cx="52" cy="44" r="17" fill="${c}"/><circle cx="53" cy="46" r="9" fill="${j}"/>`),
    rogi: lus(`<path d="M56 52 Q22 52 26 14 Q36 36 68 38 Z" fill="#e9dcc0"/><ellipse cx="38" cy="72" rx="18" ry="9" fill="${c}"/>`),
    galy: lus(`<circle cx="66" cy="42" r="23" fill="${f}"/>`), brak: '',
  }[z.uszy];
  const kolce = ma('kolce') ? `<path d="${Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (0.92 + i * 1.16 / 16), b = a + 0.036 * Math.PI; return `${i ? 'L' : 'M'}${100 + 88 * Math.cos(a)} ${94 + 84 * Math.sin(a)} L${100 + 64 * Math.cos(b)} ${94 + 60 * Math.sin(b)}`; }).join(' ')} L150 150 L50 150 Z" fill="${c}"/>` : '';
  const oy = z.uszy === 'galy' ? 42 : 86, ox = z.uszy === 'galy' ? 66 : 74;
  const oko = (x) => `<g class="oko" style="transform-origin:${x}px ${oy}px"><circle cx="${x}" cy="${oy}" r="14" fill="#fff"/><circle class="zrenica" cx="${x}" cy="${oy + 1}" r="8" fill="#1b1320"/><circle cx="${x + 3}" cy="${oy - 3}" r="3" fill="#fff"/></g>`;
  const opaska = `<g><path d="M40 62 L160 96" stroke="#1b1320" stroke-width="5"/><path d="M108 72 h36 q2 32 -18 32 q-20 0 -18 -32Z" fill="#1b1320"/></g>`;
  const pysk = ma('dziob')
    ? `<path d="M74 104 Q100 90 126 104 Q122 124 100 126 Q78 124 74 104Z" fill="#ff9a2e"/><path class="usta" d="M78 110 Q100 120 122 110" fill="none" stroke="#b85c00" stroke-width="4" stroke-linecap="round"/>`
    : `<ellipse cx="100" cy="118" rx="${ma('ryj') ? 28 : 34}" ry="${ma('ryj') ? 22 : 24}" fill="${j}"/>
       ${ma('ryj') ? `<ellipse cx="100" cy="108" rx="20" ry="14" fill="#e08d85"/><circle cx="93" cy="108" r="4" fill="${c}"/><circle cx="107" cy="108" r="4" fill="${c}"/>` : z.id === 'grazyna' ? '' : '<path d="M90 102 h20 q-2 12 -10 12 q-8 0 -10 -12Z" fill="#3a2028"/>'}
       <g class="usta"><path d="M78 119 Q100 152 122 119 Q100 128 78 119Z" fill="#7a1f35"/>${ma('jezyk') ? '<path d="M92 130 h18 v14 q-9 10 -18 0Z" fill="#ff7f93"/>' : ''}${ma('zeby') ? '<rect x="91" y="123" width="8.5" height="12" rx="2" fill="#fff"/><rect x="101" y="123" width="8.5" height="12" rx="2" fill="#fff"/>' : ''}${ma('kly') ? '<path d="M74 122 q-2 -16 6 -20 q0 12 4 20Z M126 122 q2 -16 -6 -20 q0 12 -4 20Z" fill="#fff"/>' : ''}</g>
       <path class="smutne" d="M84 134 Q100 120 116 134" fill="none" stroke="#7a1f35" stroke-width="5" stroke-linecap="round"/>`;
  return `<svg class="zwierz ${ruch(z.id, nastroj)}" viewBox="0 0 200 240" role="img" aria-label="${esc(z.imie)}, ${esc(z.gatunek)}">
  <g class="cialo">${N('plecy')}
    ${lapa('lewa')}<g transform="translate(200 0) scale(-1 1)">${lapa('prawa')}</g>
    <path d="M52 240 Q46 146 100 146 Q154 146 148 240Z" fill="${ma('garnitur') ? '#6b1f3a' : f}"/>
    ${ma('garnitur') ? '<path d="M78 148 L100 214 L122 148Z" fill="#fff"/><path d="M78 148 L64 184 L98 236 L100 212Z M122 148 L136 184 L102 236 L100 212Z" fill="#8c2a4c"/><path d="M82 156 L100 165 L118 156 L118 178 L100 169 L82 178Z" fill="#f2c14e"/>' : `<ellipse cx="100" cy="206" rx="28" ry="33" fill="${j}"/>`}
    <g class="glowa">${kolce}${ma('grzywa') ? `<path d="M38 82 Q34 22 100 20 Q166 22 162 82 L172 116 L150 108 L100 60 L50 108 L28 116Z" fill="${c}"/>` : ''}${uszy}
      <ellipse cx="100" cy="94" rx="${z.id === 'jacus' ? 64 : 60}" ry="54" fill="${f}"/>
      ${ma('pregi') ? `<path d="M100 42 v20 M84 44 l4 16 M116 44 l-4 16 M42 88 l16 4 M43 104 l15 0 M158 88 l-16 4 M157 104 l-15 0" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` : ''}
      ${ma('maska') ? `<path d="M56 60 Q100 26 144 60 Q124 70 116 108 Q100 90 84 108 Q76 70 56 60Z" fill="${c}"/>` : ''}
      ${ma('lata') ? `<path d="M100 40 Q30 40 38 104 Q60 122 92 100 Q104 70 100 40Z" fill="${c}"/>` : ''}
      ${ma('policzki') ? `<path d="M42 100 Q70 92 100 122 Q130 92 158 100 Q150 148 100 148 Q50 148 42 100Z" fill="${j}"/>` : ''}
      ${ma('borsuk') ? lus(`<path d="M60 50 Q88 60 84 124 Q56 118 48 96 Q46 66 60 50Z" fill="${c}"/>`) : ''}
      ${ma('wasy') ? '<path d="M62 116 L26 108 M62 124 L28 128 M138 116 L174 108 M138 124 L172 128" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>' : ''}
      ${pysk}${oko(ox)}${ma('jednooki') ? opaska : oko(200 - ox)}${N('oczy')}${N('glowa')}
    </g>${N('szyja')}</g></svg>`;
}
