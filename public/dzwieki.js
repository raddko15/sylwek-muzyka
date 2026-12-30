// Wszystkie efekty są syntezowane, więc nie ma żadnych plików ani licencji.
let ctx, szum;
export const audio = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
function ton(f, t = 0, d = 0.2, { typ = 'triangle', g = 0.25, do: cel, wyj } = {}) {
  const c = audio(), s = c.currentTime + t, o = c.createOscillator(), v = c.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, s); if (cel) o.frequency.exponentialRampToValueAtTime(cel, s + d);
  v.gain.setValueAtTime(0.0001, s); v.gain.exponentialRampToValueAtTime(g, s + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(v).connect(wyj || c.destination); o.start(s); o.stop(s + d + 0.05);
}
function stuk(t = 0, d = 0.08, g = 0.2, f = 1800) {
  const c = audio(), s = c.currentTime + t;
  if (!szum) { szum = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = szum.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const n = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); n.buffer = szum; n.loop = true; b.type = 'bandpass'; b.frequency.value = f;
  v.gain.setValueAtTime(g, s); v.gain.exponentialRampToValueAtTime(0.0001, s + d); n.connect(b).connect(v).connect(c.destination); n.start(s); n.stop(s + d + 0.02);
}
// „Auld Lang Syne”, melodia ludowa: na północ. Zwraca funkcję, która ją ucisza.
export function auld() {
  const c = audio(), wyj = c.createGain(); wyj.gain.value = 0.8; wyj.connect(c.destination); const G = 196, n = { g: 0, c: 5, d: 7, e: 9, G: 12, a: 14, C: 17 }, q = 0.5;
  const zdanie = 'g1 c1.5 c.5 c1 e1 d1.5 c.5 d1 e1 c1.5 c.5 e1 G1 a3 a1 G1.5 e.5 e1 c1 d1.5 c.5 d1 e1 c1.5 a-1 a-1 g1 c3'; let t = 0.1;
  for (const x of (zdanie + ' a1 G1.5 e.5 e1 c1 d1.5 c.5 d1 a1 G1.5 e.5 e1 G1 a3 C1 G1.5 e.5 e1 c1 d1.5 c.5 d1 e1 c1.5 a-1 a-1 g1 c4').split(' ')) {
    const [, l, nisko, d] = x.match(/^([a-zA-Z])(-)?([\d.]+)$/), f = G * 2 ** ((n[l] - (nisko ? 12 : 0)) / 12), s = Number(d) * q;
    ton(f * 2, t, s * 1.15, { g: 0.17, wyj }); ton(f, t, s * 1.1, { typ: 'sine', g: 0.16, wyj }); ton(f / 2, t, s, { typ: 'sawtooth', g: 0.035, wyj }); t += s;
  }
  return { scisz: (tak) => wyj.gain.setTargetAtTime(tak ? 0.2 : 0.8, c.currentTime, 0.12), stop: () => { wyj.gain.setTargetAtTime(0, c.currentTime, 0.15); setTimeout(() => wyj.disconnect(), 1200); }, dlugosc: t * 1000 };
}
export const graj = {
  huk: () => { stuk(0, 0.5, 0.22, 160); stuk(0.12, 0.9, 0.07, 5200); }, gwizd: () => ton(500, 0, 0.5, { typ: 'sine', g: 0.05, do: 1900 }),
  plask: () => { stuk(0, 0.14, 0.4, 420); ton(260, 0, 0.12, { do: 90, g: 0.2 }); }, kapec: () => { stuk(0, 0.07, 0.6, 900); ton(150, 0, 0.1, { do: 80, g: 0.25 }); }, cmok: () => { ton(700, 0, 0.09, { typ: 'sine', do: 1500, g: 0.2 }); ton(1050, 0.12, 0.2, { typ: 'sine', g: 0.12 }); }, puf: () => stuk(0, 0.35, 0.25, 3500),
  fanfara: () => [392, 523, 659, 784, 1047].forEach((f, i) => { ton(f, i * 0.12, i === 4 ? 1.6 : 0.2); ton(f / 2, i * 0.12, i === 4 ? 1.6 : 0.2, { typ: 'sawtooth', g: 0.08 }); }),
  kwik: () => { [0, 0.22, 0.4].forEach((t, i) => ton(620 + i * 90, t, 0.17, { typ: 'sawtooth', g: 0.13, do: 1250 + i * 150 })); [0.75, 0.95].forEach((t) => { stuk(t, 0.13, 0.35, 300); ton(110, t, 0.13, { typ: 'sawtooth', g: 0.14, do: 75 }); }); },
  tik: () => ton(900, 0, 0.05, { typ: 'square', g: 0.06 }),
  werble: (d = 2.5) => { for (let t = 0; t < d; t += 0.055) stuk(t, 0.05, 0.05 + 0.16 * (t / d), 1300); },
  cel: () => { stuk(0, 0.7, 0.35, 5500); [523, 659, 784].forEach((f) => ton(f, 0, 0.5)); },
  zgloszenie: () => { ton(330, 0, 0.12, { typ: 'sawtooth', g: 0.18 }); ton(660, 0.1, 0.3, { typ: 'sawtooth', g: 0.18 }); },
  dobrze: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.1, 0.35)); ton(1319, 0.42, 0.7); stuk(0.42, 0.8, 0.25, 6000); },
  zle: () => [294, 277, 262].forEach((f, i) => ton(f, i * 0.24, 0.24, { typ: 'sawtooth', g: 0.15 })) || ton(247, 0.72, 0.8, { typ: 'sawtooth', g: 0.15, do: 170 }),
  nikt: () => { ton(400, 0, 0.7, { typ: 'sine', do: 120 }); },
  bonus: () => { [392, 523, 659, 523, 659, 784].forEach((f, i) => ton(f, i * 0.09, 0.16, { typ: 'square', g: 0.1 })); stuk(0.55, 0.9, 0.3, 5000); },
  gong: () => { ton(880, 0, 0.6, { typ: 'square', g: 0.25 }); ton(1320, 0, 0.6, { g: 0.25 }); },
  korek: () => { stuk(0, 0.12, 0.9, 500); ton(180, 0, 0.15, { do: 900, g: 0.4 }); stuk(0.12, 1.6, 0.35, 7000); },
  syk: () => { stuk(0, 0.35, 0.25, 4500); ton(700, 0, 0.12, { do: 1200, g: 0.15 }); },
  pik: () => ton(520, 0, 0.22, { typ: 'square', g: 0.16 }),
  dolaczyl: () => { ton(500, 0, 0.12, { do: 900 }); ton(900, 0.13, 0.18); },
  wygrana: () => { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => { ton(f, i * 0.17, 0.3); ton(f / 2, i * 0.17, 0.3, { typ: 'sawtooth', g: 0.08 }); }); for (let i = 0; i < 8; i++) stuk(1.5 + i * 0.3, 0.6, 0.2, 700 + i * 300); },
};
