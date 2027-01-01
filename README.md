# Jaka to nuta, zwierzaku?

Sylwestrowy teleturniej muzyczny: telewizor to scena, telefony to piloty. Do 10 graczy.

## Uruchomienie

Potrzebny jest [Node.js 20+](https://nodejs.org) i internet (fragmenty piosenek pochodzą z Deezera).

    npm install
    npm start

1. Otwórz http://localhost:3000 na komputerze podłączonym do telewizora i kliknij „Włącz dźwięk”.
2. Goście skanują kod QR. Telefony muszą być w tym samym Wi-Fi co komputer.
3. Pierwsza osoba, która dołączy, może wystartować grę ze swojego telefonu.

**Telefon nie może się połączyć?** Pozwól aplikacji Node.js na dostęp w zaporze Windows/macOS (sieć prywatna), nie używaj Wi-Fi „dla gości”, a na ekranie TV kliknij kod QR, żeby spróbować innego adresu. Adres można też wymusić: `ADRES=192.168.1.20 npm start`, port: `PORT=3001`.

## Zasady

Kto pierwszy wciśnie „ZNAM TO!”, zatrzymuje muzykę i ma 12 s na wybór z 8 odpowiedzi. Stawka spada od 100 do 10 punktów. Pudło zabiera tyle, ile dałoby trafienie (nie niżej niż do zera), i wyklucza z tej i następnej piosenki. Wygrywa pierwszy z 1000 (lub 500) punktów.

## Bonusy i nagrody

Co trzecią piosenkę dzieje się coś specjalnego, a w ustawieniach można wybrać „Dużo” albo „Bez”. Są 22 minigry (m.in. karaoke, quiz, emoji, refleks, szampan, Robin Hood, bitwa taneczna) i 13 utrudnień piosenek (podwójna stawka, va banque, złodziej, od tyłu, turbo, żółwie tempo, przez ścianę, trzy sekundy). Lider może pominąć każdy bonus.

Zwycięzca gry wybiera jedno z trzech akcesoriów. Zostaje na kolejne gry, dopóki działa serwer. W poczekalni można je zakładać i zdejmować.

Jeden bonus wypróbujesz tak: `BONUS=karaoke npm start` (identyfikatory są w `server/bonusy.js`). Własne pytania dopiszesz w `data/pytania.js`, a teksty prowadzącego w `public/teksty.js`.

**Pauza:** spacja albo przycisk na ekranie TV, albo „Pauza” na telefonie osoby prowadzącej stolik.

## Piosenki

Lista jest w `data/kategorie.js`. Po zmianie uruchom `npm run katalog` (około 2 minut); na końcu zobaczysz, czego Deezer nie ma. Samo dopisanie nowych utworów idzie szybciej: `npm run katalog -- --nowe`.

## Testy

`npm test` sprawdza zasady, `node test/e2e.mjs` całą grę z 10 telefonami, `node test/bonusy.mjs` każdy bonus, a `node test/tance.mjs [katalog]` sprawdza tablicę animacji, `node test/pauza.mjs` sprawdza pauzę i odliczanie, a `node test/nagroda.mjs` wygraną i nagrodę (wymagają Playwrighta), a `ATRAPA=1 npm start` uruchamia grę bez internetu, z melodyjką zamiast piosenek.

## Tablica animacji

Wszystkie tańce, radości i nastroje na jednym ekranie, z wyborem zwierzaka, stroju i zwolnionym tempem: `http://localhost:3000/animacje`.

## Widok 2D i 3D

To ta sama gra, zmienia się tylko rysowanie postaci na TV.

- 2D: `http://localhost:3000`
- 3D: `http://localhost:3000/3d`
- Przełącznik „Widok 3D / Widok 2D” jest w prawym górnym rogu i działa także w trakcie gry.
- W poczekalni 3D widać liczbę klatek. Poniżej 40 na sekundę jakość spada sama.
- Pokaz postaci, tańców i strojów: `http://localhost:3000/pokaz3d` (3D) i `/animacje` (2D).

Testy: `node test/gra3d.mjs [katalog] [bonus albo koniec]` i `node test/scena3d.mjs katalog "Disco,Radość:jacus:Korona"`.

## Północ, gala, rzuty i własne playlisty

- **Północ:** o 23:55 gra sama staje, odlicza do zera i składa życzenia. Liczy się zegar komputera z grą. Przycisk „Próba północy” w poczekalni pokazuje całość w 25 sekund.
- **Rzuty:** na telefonie wybierz pomidora, kapeć, serce albo konfetti i stuknij w zwierzaka lub Baltazara.
- **Gala:** po ostatniej piosence każdy gracz dostaje tytuł z prawdziwych wyników gry.
- **Playlisty:** „+ Własna playlista” w poczekalni, na TV albo na telefonie osoby prowadzącej stolik. Wpisz nazwę lub wklej link do publicznej playlisty z Deezera. Zapisują się w `data/moje-playlisty.json`.

Test: `node test/nowosci.mjs [katalog] [3d]`. `POLNOC=40 npm start` udaje, że do północy zostało 40 sekund.

## Gra od nowa

„Pauza” → „Zacznij od nowa”, na TV albo na telefonie osoby prowadzącej stolik. Wracacie do poczekalni w tym samym składzie, punkty się zerują, wygrane stroje zostają.

## Dołączanie w trakcie, pomidory i sceny

- „Kod QR” na TV pokazuje kod w dowolnym momencie gry i nie zatrzymuje jej. Kto wyszedł, wraca z punktami: wystarczy otworzyć stronę albo zeskanować kod i wybrać swoje imię.
- **Moce:** co 3 rundy każdy dostaje losową: 🍅 zasłania zgadującemu odpowiedzi, 🩴 miesza je, 🎉 stawia do góry nogami, ❤️ usuwa dwie złe (a gdy zgadujący trafi, nadawca dostaje 20 punktów), 🐷 wpuszcza świnię na odpowiedzi. Niewykorzystane się zbierają. W jednego zgadującego trafią najwyżej dwie, każda inna.
- **Świnia** działa jak pozostałe moce: podkłada się ją po cichu temu, kto właśnie zgaduje. Przez 6 sekund tańczy mu po odpowiedziach i je zasłania, a dotknięta przeskakuje gdzie indziej. Punktów nie rusza.
- **Trudność piosenek:** domyślnie lecą „Same znane”, czyli najpopularniejsze z każdej kategorii. W ⚙️ na telefonie osoby prowadzącej można włączyć „Mieszane” albo „Wszystkie”. Popularność pochodzi z Deezera, odświeża ją `npm run popularnosc`.
- **Kapelusze i pudełka Mikołaja:** TV pokazuje, gdzie są punkty, potem miesza. Kto patrzył uważnie, trafi.
- Baltazar tańczy tylko do muzyki, a mniej ważne wydarzenia nie przerywają mu w pół zdania.
- Co szóstą piosenkę ostatni w tabeli może się zemścić na liderze (od 3 graczy i 100 punktów różnicy).
- Pudło (albo brak odpowiedzi) zabiera tyle punktów, o ile się grało, najwyżej do zera, i kosztuje pauzę w następnej piosence. Wyjątki: Happy hour nic nie kosztuje, w finale nikt nie pauzuje, a gdy pauzować mieliby wszyscy, grają wszyscy.
- Gdy ktoś przekroczy metę, leci jeszcze finałowa piosenka za potrójne punkty.
- Stolik prowadzi osoba z `"admin": true` w `data/goscie.json`, a gdy jej nie ma, pierwszy gracz. Tylko ona zaczyna grę (gdy jej nie ma, na TV jest „Start bez admina”). Ma na telefonie pauzę i ⚙️ ustawienia: jak często i jak głośno mówi Baltazar, długość przerw oraz włączanie i wyłączanie każdej minigry i bonusu, także w trakcie gry.
- Po odpowiedzi piosenka leci od początku przez 30 sekund. Kto zgadywał, może ją skończyć przyciskiem „Dalej!”.
- Tło na TV zależy od kategorii (`public/sceny.js`). Nowe kategorie dopisuje się w `data/kategorie.js`, a potem `npm run katalog -- identyfikator`.

## Głos Baltazara

Baltazar mówi nagraniami z ElevenLabs, które robisz sam: [glos/README.md](glos/README.md). Kwestie bez nagrania są tylko na ekranie, a lista `niemeCiekawostki` w `public/teksty.js` celowo nie idzie do nagrania. Przycisk „Głos: tak/nie” jest w poczekalni na TV. W trakcie piosenki prowadzący milczy i nie ma dymka. Po pudle muzyka i punkty czekają, aż skończy komentarz (najwyżej 6 sekund).

**Lista gości:** gdy jest plik `data/goscie.json`, gracze wybierają imię z listy, a Baltazar mówi o nich osobiście. Plik nie trafia do repo. Wzór: `test/goscie-proba.json`.

## Tajniacy

Druga gra na tym samym serwerze: TV pod `http://localhost:3000/tajniacy`, telefony przez kod QR z tego ekranu. Quiz działa niezależnie pod zwykłym adresem.

- Od 4 osób: dwie drużyny, w każdej szef i co najmniej jedna osoba zgadująca. Kartki: słowa, obrazki (pary ikon) albo pół na pół. Własne słowa dopisuje się w `data/slowa.js`.
- Szef widzi kolory na telefonie i podaje jedno słowo z liczbą. Drużyna stuka w kartki: gdy ponad połowa wskaże tę samą i nie zmieni zdania przez 3 sekundy, kartka się odkrywa.
- Strzałów jest o jeden więcej niż w haśle, a przy 0 i ∞ dowolnie dużo. Obca albo neutralna kartka kończy turę, zabójca kończy grę.
- Baltazar mówi nagraniami robionymi tą samą komendą co w quizie (teksty: `public/tajniacy/teksty.js`), a bez nagrania komentuje w dymku. Północ: TV przypomina i odlicza ostatnie 10 sekund, a pełne odliczanie z życzeniami jest w quizie.

Test: `node test/tajniacy.mjs [katalog zrzutów]`.
