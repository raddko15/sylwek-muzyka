import { esc } from '/rysuj.js';
export const DRUZYNY = { c: 'Czerwoni', n: 'Niebiescy' }, MINA = { c: '🕵️', n: '🕵️', o: '🥖', z: '💀' }, liczba = (n) => (n === 10 ? '∞' : n);
export const karta = (k, klasy = '', srodek = '', atr = '', tag = 'div') => `<${tag} class="k ${k.rola ? 'r-' + k.rola : ''} ${k.t?.length > 8 ? 'dl' : ''} ${klasy}" style="--l:${Math.max(5, k.t?.length || 5)}" ${atr}>${k.t ? `<span>${esc(k.t)}</span>` : `<span class="em">${k.e[0]}<i>${k.e[1]}</i></span>`}${srodek}</${tag}>`;
