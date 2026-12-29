// Tymczasowe postacie w SVG. Nastrój ustawia klasa: tanczy, radosc, smutek, mysli.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export { esc };
export function zwierz(z, nastroj = '') {
  const f = z.futro, j = z.jasne, c = z.ciemne, ma = (x) => z.cechy.includes(x);
  const lus = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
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
  return `<svg class="zwierz ${nastroj}" viewBox="0 0 200 240" role="img" aria-label="${esc(z.imie)}, ${esc(z.gatunek)}">
  <g class="cialo">
    <g class="lapa lewa"><path d="M62 172 Q26 180 24 208" stroke="${ma('garnitur') ? '#6b1f3a' : f}" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="24" cy="210" r="12" fill="${ma('garnitur') ? c : j}"/></g>
    <g class="lapa prawa"><path d="M138 172 Q174 180 176 208" stroke="${ma('garnitur') ? '#6b1f3a' : f}" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="176" cy="210" r="12" fill="${ma('garnitur') ? c : j}"/></g>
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
      ${pysk}${oko(ox)}${ma('jednooki') ? opaska : oko(200 - ox)}
    </g></g></svg>`;
}
