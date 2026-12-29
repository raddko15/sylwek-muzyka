# Stan projektu (29 grudnia)

Skrót całości. Wystarczy, żeby wrócić do pracy w nowej rozmowie bez starej historii.

## Co to jest
„Jaka to nuta, zwierzaku?”: sylwestrowy teleturniej muzyczny do 10 osób. Serwer w Node na komputerze, obraz na TV, telefony jako piloty po kodzie QR. Uruchomienie i zmienne: `README.md`.

## Co działa
- **Muzyka:** 994 piosenki, 10 kategorii, fragmenty z Deezera bez kluczy. Potrzebny internet.
- **Runda:** losowanie → 3, 2, 1, 0 → piosenka → „Znam to!” → 8 odpowiedzi → wynik. Od 100 punktów w dół, gra do 500 lub 1000.
- **Bonusy:** 22 minigry (plansza MINIRUNDA → zasady → odliczanie → gra) i 13 utrudnień piosenek.
- **Nagrody:** 8 akcesoriów, zostają między grami w `data/nagrody.json`.
- **Prowadzący:** Baltazar, prawie 360 tekstów, duże okno u góry, rusza pyszczkiem, litery pojawiają się po kolei.
- **Zwierzaki:** 10 postaci SVG, 10 tańców zmienianych co 6 s i 5 radości.
- **Pauza:** spacja, przycisk na TV lub telefon pierwszej osoby.

## Gdzie co jest
| Chcę zmienić | Plik |
|---|---|
| zasady, punkty, czasy (`CZASY`) | `server/game.js` |
| minigry i utrudnienia | `server/bonusy.js` |
| pytania i zadania | `data/pytania.js` |
| kategorie i piosenki | `data/kategorie.js`, `tools/katalog.js`, `data/katalog.json` |
| teksty Baltazara | `public/teksty.js` |
| wygląd zwierzaków i akcesoriów | `public/rysuj.js`, `public/zwierzaki.js`, `public/akcesoria.js` |
| tańce i radości | `public/styl.css` (t1–t10, r1–r5), podgląd: `/animacje` |
| ekran TV / telefon | `public/tv.*` / `public/telefon.*` |
| dźwięki | `public/dzwieki.js` |

## Zasady, których się trzymamy
- Teksty bez odmiany imion i bez zgadywania płci, do 115 znaków. Ciekawostki muszą być prawdziwe.
- Tajne rzeczy (hasło do kalamburów, liczba balonów, poprawna odpowiedź) nie trafiają na telefony przed czasem.
- Po każdej zmianie `npm test`; po zmianie ekranów także testy przeglądarkowe z `README.md`.
- Commity tylko z prywatnego konta, bez służbowych danych.

## Zostało
- Próbne granie na prawdziwym TV i telefonach: dźwięk, tempo, trudność.
- Opcjonalnie: własne playlisty, później Tajniacy na tych samych telefonach i zwierzakach.
- Branch `3d`: próba sceny 3D ze wszystkimi postaciami. `main` zostaje przy 2D.

## Branch `3d`
- Podgląd: `npm install`, `npm start`, potem `http://localhost:3000/3d`. Przyciski na dole zmieniają taniec i nastrój, w rogu jest liczba klatek na sekundę.
- Modele: `blender/postacie.py` → `public/modele/*.glb`. Scena i ruchy: `public/scena3d.js`. Test ze zrzutami: `node test/scena3d.mjs katalog "Disco,Radość"`.
- To osobna strona pokazowa. Gra na tym branchu nadal wyświetla 2D.
- Gotowych jest wszystkich 11 postaci. Rząd przycisków z imionami pokazuje jedną z bliska. Przebudowa modelu: `python blender/postacie.py public/modele jacus`.
- Poniżej 40 klatek/s scena sama obniża jakość (napis w rogu).
- Do pełnego 3D brakuje: podpięcia sceny pod przebieg gry z przełącznikiem 2D/3D i 8 akcesoriów w 3D.
