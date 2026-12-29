// Czy środek ekranu TV mieści się między oknem prowadzącego a rzędem graczy. Najdłuższa kwestia dla pewności.
export const miesci = (tv) => tv.evaluate(async () => {
  const { TEKSTY } = await import('/teksty.js'); const d = document.querySelector('.dymek'); const stare = d.innerHTML;
  d.textContent = Object.values(TEKSTY).flat().sort((a, b) => b.length - a.length)[0];
  const okno = d.getBoundingClientRect(), sala = document.querySelector('#sala'), dol = sala.hidden ? innerHeight : sala.getBoundingClientRect().top + 14; const r = [...document.querySelectorAll('.srodek > *, .lobby > *')].filter((e) => !e.matches('.minirunda')).map((e) => e.getBoundingClientRect()); d.innerHTML = stare;
  const zle = []; if (okno.top < 0) zle.push('okno za wysoko'); for (const x of r) { if (x.top < okno.bottom - 4) zle.push('zachodzi na okno ' + Math.round(okno.bottom - x.top)); if (x.bottom > dol) zle.push('zachodzi na graczy ' + Math.round(x.bottom - dol)); } return zle;
});
