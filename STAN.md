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

## Widok 3D
- Gra: `/3d`, przełącznik w prawym górnym rogu. Pokaz postaci: `/pokaz3d`.
- `public/gra3d.js` znajduje na ekranie rysunki 2D (`svg.zwierz` z `data-z` i `data-ubior`) i w ich miejscu ustawia modele. Nowe rundy i minigry działają więc w 3D bez dodatkowej pracy.
- `public/swiat3d.js`: światła, scena, tańce, miny i 8 strojów. Modele: `blender/postacie.py` → `public/modele/*.glb` (np. `python blender/postacie.py public/modele jacus`).
- Osobno dla 2D i 3D robi się tylko wygląd: nowe zwierzaki, stroje i tańce.
- Nie mierzone na prawdziwej karcie graficznej. Jeśli 3D przycina, na imprezie gramy w 2D.

## Północ, gala, rzuty, playlisty, stroje
- Serwer: `gala.js` (tytuły ze statystyk `g.stat`), w `game.js` `tykaj()` (północ jest nakładką na każdą fazę i korzysta z pauzy), `rzut()`, `playlista()`; w `music.js` pobieranie playlist z Deezera.
- TV: `petlaPolnocy`, `rzut`, faza `gala`. Telefon: `rzutnia`. Okno playlisty wspólne: `playlista.js`.
- Własne stroje zwierzaków: 2D `ubrania.js`, 3D `ubrania3d.js` (tkanina wycinana z kształtu ciała). Nagroda zastępuje część stroju na tym samym miejscu.

## Głos i ruch 3D
- `public/glos.js`: nazwa pliku to `skrot(mowiony(...))`. Po zmianie tekstów w `teksty.js` dograj brakujące pliki (pilnuje tego `test/glos.test.js`). Serwer podaje spis pod `/nagrania`, `glos-wlasny` ma pierwszeństwo.
- `swiat3d.js`: `rusz()` liczy każdą część ciała jako sprężynę, `dodajZycie()` dokłada spojrzenia, okrzyki co 8 taktów, drobne gesty w bezruchu i lądowania. `GESTY` to ruchy przy mówieniu.

## Goście
- `data/goscie.json` (poza repo): imię → pule `dolacza, trafil, pudlo, lider, ogon, zaczepka, koniec`. Serwer podaje je pod `/goscie`, `Prowadzacy.powiedz` daje im pierwszeństwo przed wspólnymi. W teście: `GOSCIE=plik`, przy `ATRAPA=1` prawdziwa lista jest pomijana.
- W `teksty.js` jedno imię na kwestię (`{ja}`), a nagranie to dokładnie tekst z ekranu. Darmowe nagrania w repo są tylko bez imion.
