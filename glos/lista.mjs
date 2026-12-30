// Lista kwestii bez imion (darmowy głos w repo) jako JSON: { skrót: tekst }. node glos/lista.mjs > lista.json
import { TEKSTY } from '../public/teksty.js'; import { doNagrania } from '../public/glos.js';
console.log(JSON.stringify(Object.fromEntries(doNagrania(TEKSTY)), null, 1));
