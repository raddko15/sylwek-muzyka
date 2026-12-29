// Wszystkie efekty są syntezowane, więc nie ma żadnych plików ani licencji.
let ctx, szum;
export const audio = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
function ton(f, t = 0, d = 0.2, { typ = 'triangle', g = 0.25, do: cel } = {}) {
  const c = audio(), s = c.currentTime + t, o = c.createOscillator(), v = c.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, s); if (cel) o.frequency.exponentialRampToValueAtTime(cel, s + d);
  v.gain.setValueAtTime(0.0001, s); v.gain.exponentialRampToValueAtTime(g, s + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(v).connect(c.destination); o.start(s); o.stop(s + d + 0.05);
}
function stuk(t = 0, d = 0.08, g = 0.2, f = 1800) {
  const c = audio(), s = c.currentTime + t;
  if (!szum) { szum = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = szum.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const n = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); n.buffer = szum; n.loop = true; b.type = 'bandpass'; b.frequency.value = f;
  v.gain.setValueAtTime(g, s); v.gain.exponentialRampToValueAtTime(0.0001, s + d); n.connect(b).connect(v).connect(c.destination); n.start(s); n.stop(s + d + 0.02);
}
export const graj = {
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
  mamrot: () => { const f = 150 + Math.random() * 90; ton(f, 0, 0.07, { typ: 'sawtooth', g: 0.05, do: f * (0.8 + Math.random() * 0.5) }); },
  dolaczyl: () => { ton(500, 0, 0.12, { do: 900 }); ton(900, 0.13, 0.18); },
  wygrana: () => { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => { ton(f, i * 0.17, 0.3); ton(f / 2, i * 0.17, 0.3, { typ: 'sawtooth', g: 0.08 }); }); for (let i = 0; i < 8; i++) stuk(1.5 + i * 0.3, 0.6, 0.2, 700 + i * 300); },
};
