// Czyszczenie tytułów i odsiew wersji, które psują zabawę.
const JUNK = /remaster|radio|edit|version|wersja|version|feat|ft\.|with |from |z filmu|single|album|mono|stereo|mix|soundtrack|original|bonus|\b(19|20)\d\d\b/i;
const BAD = /remix|\blive\b|na żywo|koncert|karaoke|instrumental|acoustic|akustycz|sped up|slowed|unplugged|medley|\bdemo\b|cover|symfoni|orchestra|extended|commentary|a cappella|\bmix\b|mtv|skit|intro|interlude|reloaded|rmx|ao vivo|\(short\)|rework/i;

export function cleanTitle(t) {
  let s = t;
  s = s.replace(/\s*[([]([^)\]]*)[)\]]/g, (m, inner) => (JUNK.test(inner) ? '' : m));
  s = s.replace(/\s+[-–]\s+([^-–]*)$/, (m, tail) => (JUNK.test(tail) ? '' : m));
  s = s.replace(/\s+(feat\.|ft\.).*$/i, '');
  return s.replace(/\s+/g, ' ').trim();
}
export const isBadVersion = (t) => BAD.test(t);
export const norm = (s) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[^a-z0-9]/g, '');
