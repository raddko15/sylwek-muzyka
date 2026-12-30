# Głos Baltazara

Gra ma w zestawie darmowy głos (`public/glos`). Własny głos z ElevenLabs trafia do `public/glos-wlasny` i ma pierwszeństwo. Nie trafia do repo.

1. Uruchom `npm run glos`. Powstanie plik `glos/klucz.txt`, zamień w nim `TUTAJ_WKLEJ_KLUCZ` na swój klucz API.
2. Próba na 5 kwestiach: `npm run glos -- ID_GLOSU próba`
3. Całość: `npm run glos -- ID_GLOSU`. Zamiast imienia pada „nasz zwierzak”. Z dopiskiem `imiona` Baltazar mówi imiona zwierzaków, ale to kilka razy więcej znaków.

Przerwane nagrywanie można uruchomić ponownie, dogra tylko brakujące pliki. Żeby zmienić głos, usuń katalog `public/glos-wlasny`.

Darmowy głos po zmianie tekstów: `node glos/lista.mjs > lista.json`, potem `python glos/nagraj.py lista.json public/glos KATALOG_MODELU` (sherpa-onnx 1.12, pyworld, soundfile, ffmpeg, model `vits-piper-pl_PL-darkman-medium`).
