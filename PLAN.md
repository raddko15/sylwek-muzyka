# Plan gry

Sylwestrowy teleturniej muzyczny dla maks. 10 osób: serwer lokalny, ekran na TV, telefony jako piloty po kodzie QR. Ma być przede wszystkim zabawnie: uśmiechy, bujanie się do muzyki, dźwięki i animacje przy losowaniu i odpowiedziach.

## Etap 1: grywalny teleturniej (gotowy)
Serwer, QR, wybór zwierzaka, 10 kategorii, Deezer, punkty 100→10, 8 podobnych odpowiedzi, dźwięki, tymczasowe postacie SVG. Opis uruchamiania i testów: README.md.

## Etap 2: postacie z Blendera
- Geralt (polski kot bury), Mokka (owczarek niemiecki), Jacuś (świnka morska z jednym okiem), 7 pozostałych z `public/zwierzaki.js`, prowadzący borsuk Baltazar w garniturze, scena.
- Wspólny szkielet i animacje (taniec, radość, smutek, myślenie) plus 1–2 własne gesty każdej postaci.
- Blender działa bez okna: `pip install bpy`, eksport do .glb, wyświetlanie w Three.js. Kompresja Draco i meshopt w tym module nie działa.

## Etap 3: humor (gotowy)
- Nagroda za wygraną całą grę: akcesorium dla zwierzaka (kapelusz, okulary, peleryna…), zostaje w kolejnych grach. Każde ma własną animację, np. uchylenie albo podrzucenie kapelusza po trafieniu. Pole `akcesoria` gracza już istnieje.
- 15–20 bonusów: runda x2, quiz między rundami, karaoke oceniane przez graczy, piosenka od tyłu lub przyspieszona, kradzież punktów, „kto z nas najpewniej…”, taniec do naśladowania, tytuł z emoji, prawda czy fałsz, zakład w ciemno, licytacja „zgadnę po 3 sekundach”. W bonusach odpowiadają wszyscy naraz.

## Etap 4: szlify
Playlisty z Deezera (pomijać utwory bez fragmentu), test na prawdziwych telefonach.

## Później
Tajniacy na tym samym serwerze, z tymi samymi postaciami i telefonami.

Po każdym etapie: testy i sprawdzenie zużycia tokenów.
