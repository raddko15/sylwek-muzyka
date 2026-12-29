// Własne ubrania postaci w 2D (wersja 3D: ubrania3d.js). Miejsca glowa, oczy, szyja i plecy ustępują nagrodom, tułów zostaje zawsze.
const lus = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const TUL = 'M52 240 Q46 146 100 146 Q154 146 148 240Z'; // obrys tułowia z rysuj.js
const wykroj = (id, s) => `<clipPath id="tul-${id}"><path d="${TUL}"/></clipPath><g clip-path="url(#tul-${id})">${s}</g>`;
const gwiazda = (x, y, r, f) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return `${(x + Math.sin(a) * q).toFixed(1)} ${(y - Math.cos(a) * q).toFixed(1)}`; }).join('L')}Z" fill="${f}"/>`;
const lancuch = (f, w, dol = 176) => `<path d="M66 153 Q100 ${dol * 2 - 153} 134 153" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray=".1 ${w + 2}"/>`;
const kamizelka = (f) => lus(`<path d="M40 140 H78 L92 200 V240 H40Z" fill="${f}"/>`);
const czapka = (s) => `<g class="akc akc-mikolaj">${s}</g>`;
const kropki = (f, r, y0, y1) => { let s = ''; for (let y = y0, i = 0; y < y1; y += 15, i++) for (let x = 48 + (i % 2) * 9; x < 156; x += 18) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`; return s; };
export const UBRANIA = {
  geralt: { // wiedźmiński kot
    plecy: '<g stroke-linecap="round"><path d="M62 236 L160 126" stroke="#5a3520" stroke-width="12"/><path d="M160 126 L178 106" stroke="#7a4a2e" stroke-width="8"/><path d="M150 116 L170 134" stroke="#dfe5ee" stroke-width="7"/><circle cx="180" cy="104" r="6" fill="#f2c14e"/><path d="M138 236 L40 126" stroke="#1d1a24" stroke-width="12"/><path d="M40 126 L22 106" stroke="#7a4a2e" stroke-width="8"/><path d="M50 116 L30 134" stroke="#dfe5ee" stroke-width="7"/><circle cx="20" cy="104" r="6" fill="#dfe5ee"/></g>',
    tulow: wykroj('g', '<path d="M50 156 L150 232" stroke="#5a3520" stroke-width="13"/><path d="M50 156 L150 232" stroke="#8a5a3a" stroke-width="2" stroke-dasharray="4 5"/>'),
    oczy: '<path d="M69 54 L73 71 M76 101 L80 116" stroke="#e59a93" stroke-width="6" stroke-linecap="round"/>',
    szyja: `${lancuch('#dfe5ee', 3.5, 174)}<circle cx="100" cy="184" r="12" fill="#dfe5ee" stroke="#8c94a3" stroke-width="2.5"/>${gwiazda(100, 184, 8, '#1d1a24')}`,
  },
  mokka: { // pies policyjny
    tulow: wykroj('m', kamizelka('#27407f') + '<circle cx="86" cy="208" r="3" fill="#f2c14e"/><circle cx="87" cy="224" r="3" fill="#f2c14e"/>') + gwiazda(126, 186, 11, '#f2c14e'),
    szyja: '<path d="M66 149 Q100 166 134 149" fill="none" stroke="#ff6b57" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="163" r="7" fill="#f2c14e" stroke="#b17f17" stroke-width="2"/>',
    glowa: czapka(`<path d="M44 26 Q100 -22 156 26 Q152 40 142 42 H58 Q48 40 44 26Z" fill="#27407f"/><path d="M58 40 H142 V54 H58Z" fill="#1d1a24"/><path d="M54 53 Q100 40 146 53 Q138 68 100 64 Q62 68 54 53Z" fill="#1d1a24"/><path d="M62 53 Q100 46 138 53" stroke="#5b5668" stroke-width="2.5" fill="none"/>${gwiazda(100, 24, 12, '#f2c14e')}`),
  },
  bogdan: { // majster od tamy
    plecy: '<path d="M150 236 L186 118" stroke="#d9a94f" stroke-width="9" stroke-linecap="round"/><path d="M164 104 L206 118 L200 136 L160 122Z" fill="#c9d0da" stroke="#8c94a3" stroke-width="2.5"/>',
    tulow: wykroj('b', kamizelka('#ff7a1a') + lus('<path d="M66 140 L74 190" stroke="#eef3f7" stroke-width="9"/><path d="M40 194 H91 M40 220 H92" stroke="#eef3f7" stroke-width="9"/>')),
    glowa: czapka('<path d="M50 48 Q50 2 100 2 Q150 2 150 48Z" fill="#ffc81f"/><path d="M91 3 H109 L111 44 H89Z" fill="#ffe07a"/><rect x="38" y="42" width="124" height="13" rx="6.5" fill="#f0ab00"/><circle cx="100" cy="27" r="9" fill="#fffbe8" stroke="#8c94a3" stroke-width="3"/>'),
  },
  halina: { // gospodyni, której się nie wyprasza
    tulow: wykroj('h', `<path d="M66 176 L72 140 H81 L79 176 H121 L119 140 H128 L134 176 V200 H156 V240 H44 V200 H66Z" fill="#3d7fd9"/>${kropki('#fff', 3, 180, 240).replace(/<circle cx="(4\d|5\d|6\d|1[3-5]\d)" cy="(180|195)"[^>]*>/g, '')}<path d="M44 201 H156" stroke="#fff" stroke-width="7"/>`),
    szyja: '<path d="M64 148 Q100 172 136 148 L134 160 Q100 180 66 160Z" fill="#d8283f"/><path d="M98 168 L80 190 L94 186 L100 172 L108 187 L121 188 L104 167Z" fill="#b81f34"/>',
    glowa: czapka('<ellipse cx="100" cy="48" rx="80" ry="14" fill="#e0b85a"/><path d="M58 46 Q58 2 100 2 Q142 2 142 46 Q100 56 58 46Z" fill="#f0cf80"/><path d="M57 38 Q100 50 143 38 V48 Q100 60 57 48Z" fill="#d8283f"/>' + [[122, 38, '#ff5fa2'], [140, 41, '#fff'], [105, 41, '#3d7fd9']].map(([x, y, f]) => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + 6 * Math.sin(a / 57.3)).toFixed(1)}" cy="${(y - 6 * Math.cos(a / 57.3)).toFixed(1)}" r="4.8" fill="${f}"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.8" fill="#ffc81f"/>`).join('')),
  },
  zdzich: { // dwie tony aerobiku
    tulow: wykroj('z', '<path d="M40 178 H66 L72 140 H84 Q84 178 100 178 Q116 178 116 140 H128 L134 178 H160 V240 H40Z" fill="#d8283f"/><path d="M62 180 V240 M138 180 V240" stroke="#fff" stroke-width="6"/><path d="M92 198 L102 191 V226 M91 226 H113" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'),
    szyja: lancuch('#f2c14e', 7, 170),
    glowa: '<path d="M44 66 Q100 40 156 66 L158 82 Q100 54 42 82Z" transform="translate(0 -10)" fill="#d8283f"/><path d="M43 64 Q100 37 157 64" fill="none" stroke="#fff" stroke-width="5"/>',
  },
  rudolf: { // policzcie sztućce
    plecy: '<g stroke="#c9d0da" stroke-width="4" stroke-linecap="round"><path d="M172 134 L184 92"/><path d="M160 134 L160 104"/></g><ellipse cx="187" cy="84" rx="7" ry="11" fill="#dfe5ee"/><path d="M152 104 h16 M153 104 v-14 M160 104 v-14 M167 104 v-14" stroke="#dfe5ee" stroke-width="3.5" stroke-linecap="round"/><path d="M146 146 Q206 142 204 196 Q202 236 162 236 Q128 220 146 146Z" fill="#b08a55" stroke="#7d5f36" stroke-width="3"/><path d="M146 148 L184 144 L190 130 L146 132Z" fill="#c49c63"/><path d="M147 148 L186 145" stroke="#d8283f" stroke-width="6"/>',
    tulow: wykroj('r', '<path d="M30 140 H170 V240 H30Z" fill="#fbf8f0"/>' + [160, 180, 200, 220].map((y) => `<path d="M30 ${y} Q100 ${y + 12} 170 ${y}" stroke="#1d1a24" stroke-width="10" fill="none"/>`).join('')),
    podOczy: '<path d="M38 74 Q70 58 100 76 Q130 58 162 74 Q160 108 128 106 Q108 104 100 94 Q92 104 72 106 Q40 108 38 74Z" fill="#1d1a24"/>',
  },
  stefan: { // oczytany jeż
    tulow: wykroj('s', '<path d="M40 140 H76 L100 176 L124 140 H160 V240 H40Z" fill="#2f8060"/><path d="M75 140 L100 178 L125 140" fill="none" stroke="#ffe9c9" stroke-width="6"/><path d="M44 206 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10" fill="none" stroke="#ffe9c9" stroke-width="5"/><path d="M44 234 H156" stroke="#ffe9c9" stroke-width="6"/>'),
    oczy: `<g fill="#ffffff22" stroke="#1d1a24" stroke-width="5"><circle cx="74" cy="86" r="21"/><circle cx="126" cy="86" r="21"/><path d="M95 82 Q100 78 105 82 M53 82 L42 78 M147 82 L158 78" fill="none"/></g>`,
    glowa: czapka('<path d="M88 32 Q66 32 68 10 Q72 -8 90 -2 Q108 -8 112 10 Q112 32 92 32Z" fill="#d8283f"/><path d="M76 8 Q78 2 84 2" stroke="#ff9a90" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M90 0 Q90 -12 96 -18" stroke="#6b4a34" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M94 -8 Q108 -22 120 -12 Q110 0 94 -8Z" fill="#4fa34a"/>'),
  },
  grazyna: { // wałki na głowie, bo wieczór dopiero się zaczyna
    tulow: wykroj('y', `<path d="M40 182 H64 L72 140 H84 Q84 180 100 180 Q116 180 116 140 H128 L136 182 H160 V240 H40Z" fill="#ff5fa2"/>${kropki('#fff', 3.6, 190, 240)}<path d="M44 209 H156" stroke="#ffe9c9" stroke-width="7"/>`),
    szyja: lancuch('#fff', 9, 168),
    oczy: lus('<path d="M50 27 L40 17 M44 36 L32 30 M58 21 L52 9" stroke="#1d1a24" stroke-width="4.5" stroke-linecap="round"/>'),
    glowa: [[84, 44, 0], [84, 24, 0], [85, 5, 0]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect width="32" height="17" rx="4" fill="#ff8fc0"/><path d="M6 3 V14 M12 3 V14 M20 3 V14 M26 3 V14" stroke="#d94a86" stroke-width="2"/><rect x="-3" y="-1" width="6" height="19" rx="3" fill="#ffe9c9"/><rect x="29" y="-1" width="6" height="19" rx="3" fill="#ffe9c9"/></g>`).join(''),
  },
  mirek: { // sąsiad z grilla
    tulow: wykroj('i', '<path d="M40 180 H64 L72 140 H84 Q84 180 100 180 Q116 180 116 140 H128 L136 180 H160 V240 H40Z" fill="#fbf8f0"/>' + lus('<path d="M76 140 L70 240" stroke="#d8283f" stroke-width="9"/><rect x="64" y="216" width="14" height="13" rx="3" fill="#f2c14e"/>')),
    szyja: lancuch('#f2c14e', 5, 172),
    glowa: czapka('<path d="M42 50 Q38 14 96 8 Q152 6 158 50Z" fill="#7f6248"/><path d="M60 46 Q62 22 86 11 M100 46 V9 M140 46 Q136 20 116 10 M48 34 Q100 20 154 34" stroke="#5f4632" stroke-width="3" fill="none"/><path d="M44 46 Q100 34 156 46 Q168 58 154 62 Q100 48 46 62 Q32 58 44 46Z" fill="#5f4632"/><circle cx="100" cy="8" r="5" fill="#5f4632"/>'),
  },
};
