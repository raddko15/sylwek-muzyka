// Lista tekstów do nagrania jako JSON: { skrót: tekst }. node glos/lista.mjs > lista.json
import { TEKSTY } from '../public/teksty.js'; import { ZWIERZAKI } from '../public/zwierzaki.js'; import { doNagrania } from '../public/glos.js';
console.log(JSON.stringify(Object.fromEntries(doNagrania(TEKSTY, ZWIERZAKI.map((z) => z.imie))), null, 1));
