# Darmowy głos Baltazara: lektor Piper „darkman” (CC0) z bajkową intonacją. Działa bez internetu.
# python glos/nagraj.py lista.json public/glos katalog_modelu [część] [ile części]
import sys, json, os, subprocess, tempfile, numpy as np, sherpa_onnx, soundfile as sf, pyworld as pw
lista, kat, d = sys.argv[1:4]; nr, ile = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
WYS, SKOK, BARWA, TEMPO = 1.3, 1.7, .93, 1.12
v = next(f for f in os.listdir(d) if f.endswith('.onnx'))
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/{v}', tokens=f'{d}/tokens.txt', data_dir=f'{d}/espeak-ng-data', noise_scale=.9, noise_scale_w=1.0), num_threads=1)))
def bajka(x, sr):
    x = np.asarray(x, dtype=np.float64); f, t = pw.harvest(x, sr, f0_floor=60, f0_ceil=500); s = pw.cheaptrick(x, f, t, sr); a = pw.d4c(x, f, t, sr); v = f > 0
    if not v.any(): return x
    m = np.exp(np.log(f[v]).mean()); g = np.where(v, m * WYS * np.exp(np.log(np.where(v, f, 1) / m) * SKOK), 0)
    n = s.shape[1]; i = np.clip(np.arange(n) / BARWA, 0, n - 1); return pw.synthesize(g, np.exp(np.array([np.interp(i, np.arange(n), np.log(q)) for q in s])).copy(order='C'), a, sr)
for k, t in sorted(json.load(open(lista)).items())[nr::ile]:
    cel = f'{kat}/{k}.ogg'
    if os.path.exists(cel): continue
    r = tts.generate(t.replace('„', '').replace('”', ''), sid=0, speed=TEMPO); y = bajka(r.samples, r.sample_rate); g = np.where(np.abs(y) > .01)[0]
    y = y[max(0, g[0] - 400):g[-1] + 1500]; y = y / np.sqrt((y ** 2).mean()) * .13; y = np.tanh(y * 1.1)
    with tempfile.NamedTemporaryFile(suffix='.wav') as w: sf.write(w.name, y, r.sample_rate); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', cel], check=True)
