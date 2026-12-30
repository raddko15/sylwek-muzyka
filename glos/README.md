# Głos Baltazara

Nagrania z ElevenLabs trafiają do `public/glos-wlasny`, poza repo. Kwestia bez nagrania jest tylko na ekranie.

1. Wgraj `data/goscie.json`, jeśli Baltazar ma mówić o konkretnych osobach.
2. Uruchom `npm run glos`. Powstanie plik `glos/klucz.txt`, zamień w nim `TUTAJ_WKLEJ_KLUCZ` na swój klucz API.
3. Nagrywaj po kawałku: `npm run glos -- ID_GLOSU 10%`, potem `20%`, `30%`… Procent oznacza, ile całości ma być gotowe. Bez procentu nagrywa się reszta.

Gotowe pliki się nie powtarzają. Żeby zmienić głos, usuń katalog `public/glos-wlasny`.
