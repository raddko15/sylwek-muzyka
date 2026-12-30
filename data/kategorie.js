// "*" na początku = kobiecy głos (błędne odpowiedzi dobieramy z podobnym głosem).
// "Nazwa#id" = konkretny wykonawca w Deezerze, gdy sama nazwa jest niejednoznaczna.
// "Nazwa@Nazwa w Deezerze: hit" = w grze pierwsza nazwa, w Deezerze szukamy drugiej.
const a = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
// Linia: [*]Wykonawca: hit; hit; hit. Pisownia stąd trafia do gry; czego nie ma w Deezerze, to odpada.
const hity = (s) => s.trim().split('\n').flatMap((l) => {
  const i = l.indexOf(': '); const w = l.slice(0, i); const k = w.startsWith('*');
  return l.slice(i + 2).split(';').map((t) => ({ w: w.replace('*', ''), t: t.trim(), k }));
});
export const KATEGORIE = [
  { id: 'polski-rock', nazwa: 'Polski rock', ikona: '🎸', utwory: hity(`
Perfect: Autobiografia; Nie płacz Ewka; Niewiele ci mogę dać; Chcemy być sobą; Kołysanka dla nieznajomej; Objazdowe nieme kino
Lady Pank: Kryzysowa narzeczona; Mniej niż zero; Zawsze tam gdzie ty; Zamki na piasku; Marchewkowe pole; Tańcz głupia tańcz; Stacja Warszawa
Dżem: Wehikuł czasu; Sen o Victorii; Czerwony jak cegła; Whisky; List do M.
Budka Suflera: Jolka Jolka pamiętasz; Takie tango; Bal wszystkich świętych; Za ostatni grosz
T.Love: Warszawa; Chłopaki nie płaczą; King; Ajrisz; I Love You; Nie nie nie
Kult: Baranek; Celina; Gdy nie ma dzieci; Arahja; Kochaj mnie a będę twoją; Do Ani; Polska
Myslovitz: Długość dźwięku samotności; Peggy Brown; Dla ciebie; Chłopcy; Mieć czy być; Scenariusz dla moich sąsiadów
Happysad: Zanim pójdę; Łydka; Mów mi dobrze
Coma: Los cebula i krokodyle łzy; Spadam; Leszek Żukowski
IRA: Nadzieja; Ona jest ze snu; Mój dom; Parę chwil; Szczęśliwego Nowego Jorku
Wilki: Baśka; Son of the Blue Sky; Urke; Bohema; Aborygen; Na zawsze i na wieczność
Big Cyc: Makumba; Berlin Zachodni; Rudy się żeni; Świat według Kiepskich
Elektryczne Gitary: Jestem z miasta; Dzieci wybiegły; Człowiek z liściem; Co ty tutaj robisz; Kiler; To już jest koniec
Republika: Biała flaga; Kombinat; Mamona; Moja krew; Telefony
Strachy na Lachy: Piła tango; Dzień dobry kocham cię; Twoje oczy lubią mnie; Żyję w kraju
TSA: 51; Trzy zapałki
Oddział Zamknięty: Obudź się; Party; Ten wasz świat; Andzia i ja
Lao Che: Wojenka; Hydropiekłowstąpienie
Kobranocka: Kocham cię jak Irlandię
*Hey: Teksański; Zazdrość; Moja i twoja nadzieja; List; Mimo wszystko
*O.N.A.: Kiedy powiem sobie dość; Drzwi; Niekochana
*Maanam: Kocham cię kochanie moje; Krakowski spleen; Boskie Buenos; Cykady na Cykladach; Szare miraże; Lucciola
*Closterkeller: Władza
*Chylińska: Winna
`) },
  { id: 'polskie-80-90', nazwa: 'Polskie lata 80. i 90.', ikona: '📼', utwory: hity(`
Kombi: Słodkiego miłego życia; Nasze randez-vous; Black and White; Kochać cię za późno; Hotel twoich snów
Papa Dance: Naj Story; Maxi Singiel; Pocztówka z wakacji; O-la-la; Nasz Disneyland
Lombard: Przeżyj to sam; Szklana pogoda; Gołębi puch
Budka Suflera: Jolka Jolka pamiętasz; Takie tango; Bal wszystkich świętych; Za ostatni grosz
Lady Pank: Kryzysowa narzeczona; Mniej niż zero; Zawsze tam gdzie ty
Republika: Biała flaga; Mamona
Krzysztof Krawczyk: Parostatek; Trudno tak; Mój przyjacielu; Bo jesteś ty; Chciałem być; Jak minął dzień
Varius Manx: Piosenka księżycowa; Orła cień; Pocałuj noc; Zanim zrozumiesz; Maj; Ten sen
De Mono: Statki na niebie; Kochać inaczej; Znów jesteś ze mną; Moje miasto nocą
Zbigniew Wodecki: Zacznij od Bacha; Lubię wracać tam gdzie byłem; Chałupy Welcome To; Pszczółka Maja
Andrzej Zaucha: Byłaś serca biciem; C'est la vie; Bądź moim natchnieniem
Ryszard Rynkowski: Wypijmy za błędy; Dziewczyny lubią brąz; Szczęśliwej drogi już czas; Życie jest nowelą
Ich Troje: Powiedz; Zawsze z tobą chciałbym być; A wszystko to; Prawo
Formacja Nieżywych Schabuff: Lato; Da da da; Klub wesołego szampana
Liroy: Scyzoryk
Robert Gawliński: O sobie samym
Universe: Mr. Lennon; Wołanie przez ciszę; Tacy byliśmy
Czerwone Gitary: Płoną góry płoną lasy; Kwiaty we włosach; Ciągle pada
*Maanam: Kocham cię kochanie moje; Krakowski spleen; Boskie Buenos
*Maryla Rodowicz: Małgośka; Niech żyje bal; Kolorowe jarmarki; Łatwopalni; Remedium; Ale to już było
*Urszula: Dmuchawce latawce wiatr; Konik na biegunach; Rysa na szkle; Na sen; Malinowy król
*Izabela Trojanowska: Wszystko czego dziś chcę; Tyle samo prawd ile kłamstw; Pieśń o cegle
*Edyta Bartosiewicz: Sen; Jenny; Szał; Skłamałam; Ostatni
*Kayah: Supermenka; Na językach; Testosteron; Fleciki
*Bajm: Józek nie daruję ci tej nocy; Co mi panie dasz; Biała armia; Płynie w nas gorąca krew; Dwa serca dwa smutki; Myśli i słowa
*Anna Jantar: Tyle słońca w całym mieście; Nic nie może wiecznie trwać; Radość najpiękniejszych lat; Najtrudniejszy pierwszy krok
*Kasia Kowalska: A to co mam; Jak rzecz; Coś optymistycznego
*Anita Lipnicka: I wszystko się może zdarzyć; Zosia
*Natalia Kukulska: Im więcej ciebie tym mniej; W biegu
*Edyta Górniak: To nie ja; Dotyk; Jestem kobietą; Dumka na dwa serca
*Zdzisława Sośnicka: Aleja gwiazd; Bez ciebie jestem tak smutny jak kondukt w deszczu
`) },
  { id: 'polskie-klasyki', nazwa: 'Polskie klasyki', ikona: '📻', utwory: hity(`
Czesław Niemen@Niemen: Dziwny jest ten świat; Sen o Warszawie; Pod papugami; Wspomnienie; Jednego serca; Płonąca stodoła; Czy mnie jeszcze pamiętasz
Marek Grechuta: Dni których nie znamy; Niepewność; Wiosna ach to ty; Będziesz moją panią; Nie dokazuj; Świecie nasz; Korowód; Ocalić od zapomnienia; Hop szklankę piwa
Seweryn Krajewski: Uciekaj moje serce; Nie jesteś sama; Wielka miłość; Baw mnie
Czerwone Gitary: Płoną góry płoną lasy; Kwiaty we włosach; Ciągle pada; Nie zadzieraj nosa; Historia jednej znajomości; Tak bardzo się starałem; Biały krzyż; Anna Maria; Dozwolone do lat 18; Matura; Takie ładne oczy; Nikt na świecie nie wie; Remedium
Skaldowie: Prześliczna wiolonczelistka; Wszystko mi mówi że mnie ktoś pokochał; Medytacje wiejskiego listonosza; Z kopyta kulig rwie; Króliczek; Cała jesteś w skowronkach; Szanujmy wspomnienia; Na wirsycku; Od wschodu do zachodu słońca
2 Plus 1: Chodź pomaluj mój świat; Windą do nieba; Iść w stronę słońca; Wstawaj szkoda dnia; Czerwone słoneczko; Wyspa dzieci
Breakout: Kiedy byłem małym chłopcem; Gdybyś kochał hej; Poszłabym za tobą; Modlitwa
Trubadurzy: Znamy się tylko z widzenia; Krajobrazy; Przyjedź mamo na przysięgę; Kasia
No To Co: Po ten kwiat czerwony; Te opolskie dziewuchy
Zbigniew Wodecki: Zacznij od Bacha; Lubię wracać tam gdzie byłem; Chałupy Welcome To; Izolda; Z tobą chcę oglądać świat; Opowiadaj mi tak; Rzuć to wszystko co złe
Andrzej Zaucha: Byłaś serca biciem; C'est la vie; Bądź moim natchnieniem; Czarny Alibaba; Wymyśliłem ciebie; Myśmy byli sobą zachwyceni
Krzysztof Krawczyk: Parostatek; Jak minął dzień; Byle było tak; Pamiętam ciebie z tamtych lat; Rysunek na szkle; Pokochaj moje marzenia; To co dał nam świat; Ostatni raz zatańczysz ze mną
Mieczysław Fogg: Ta ostatnia niedziela; Tango milonga; Jesienne róże; Już nigdy
Jerzy Połomski: Cała sala śpiewa; Bo z dziewczynami; Daj; Nie zapomnisz nigdy
Wojciech Młynarski: Jesteśmy na wczasach; W Polskę idziemy; Nie ma jak u mamy; Róbmy swoje
Wojciech Gąssowski: Gdzie się podziały tamte prywatki; Zielone wzgórza nad Soliną
Jacek Kaczmarski: Mury; Obława; Nasza klasa
Raz Dwa Trzy: Trudno nie wierzyć w nic; W wielkim mieście; Jutro możemy być szczęśliwi; I tak warto żyć
Kabaret Starszych Panów: Addio pomidory; Rodzina ach rodzina
Wiesław Michnikowski: Addio pomidory; Wesołe jest życie staruszka
Vox: Bananowy song; Szczęśliwej drogi już czas; Rycz mała rycz
Andrzej Rosiewicz: Chłopcy radarowcy; Czterdzieści lat minęło; Najwięcej witaminy
Andrzej Dąbrowski: Do zakochania jeden krok; Zielono mi
Ryszard Rynkowski: Wypijmy za błędy; Dziewczyny lubią brąz; Życie jest nowelą; Inny nie będę
Marek Jackowski: Oprócz błękitnego nieba
*Maryla Rodowicz: Małgośka; Niech żyje bal; Kolorowe jarmarki; Łatwopalni; Remedium; Ale to już było; Wsiąść do pociągu; Sing Sing; Dziś prawdziwych Cyganów już nie ma; Rozmowa przez ocean; Damą być; Do łezki łezka; Jadą wozy kolorowe; To już było
*Halina Frąckowiak: Papierowy księżyc; Bądź gotowy dziś do drogi; Tin pan alley; Dancing Queen
*Irena Santor: Powrócisz tu; Już nie ma dzikich plaż; Tych lat nie odda nikt; Embarras
*Anna German: Człowieczy los; Tańczące Eurydyki; Bal u Posejdona; Greckie wino; Być może
*Anna Jantar: Tyle słońca w całym mieście; Nic nie może wiecznie trwać; Radość najpiękniejszych lat; Najtrudniejszy pierwszy krok; Żeby szczęśliwym być; Kto powiedział; Moje jedyne marzenie; Staruszek świat; Cygańska jesień
*Violetta Villas: Do ciebie mamo; Oczy czarne; Przyjdzie na to czas; Pocałunek ognia
*Kalina Jędrusik: Bo we mnie jest seks; Nie pożałuje pan; Z kim tak ci będzie źle jak ze mną
*Ewa Demarczyk: Grande Valse Brillante; Karuzela z madonnami; Tomaszów
*Hanna Banaszak: W moim magicznym domu; Mój magiczny dom; Samba przed rozstaniem
*Hanka Ordonówna: Miłość ci wszystko wybaczy; Na pierwszy znak
*Zdzisława Sośnicka: Aleja gwiazd; Dom który mam; Kochać znaczy żyć; Bez ciebie jestem tak smutny
*Krystyna Prońko: Jesteś lekiem na całe zło; Małe tęsknoty; Psalm stojących w kolejce
*Danuta Rinn: Gdzie ci mężczyźni; Tyle wdzięku
*Alicja Majewska: Odkryjemy miłość nieznaną; Być kobietą; Jeszcze się tam żagiel bieli; To nie sztuka wybudować nowy dom
*Urszula Sipińska: Mam cudownych rodziców; Szalala zabawa trwa; To był świat w zupełnie starym stylu; Zapomniałam
*Izabela Trojanowska: Wszystko czego dziś chcę; Tyle samo prawd ile kłamstw
*Halina Kunicka: Orkiestry dęte; Lato lato lato czeka; Niech no tylko zakwitną jabłonie
*Filipinki: Wala twist; Batumi
*Alibabki: Kwiat jednej nocy; Grajmy sobie w zielone
*Karin Stanek: Jedziemy autostopem; Chłopiec z gitarą; Malowana lala; Jimmy Joe
*Katarzyna Sobczyk: O mnie się nie martw; Mały książę; Nie bądź taki szybki Bill; Trzynastego
*Magda Umer: Koncert jesienny na dwa świerszcze i wiatr w kominie; O niebieskim pachnącym groszku
*Eleni: Miłość jak wino; Na miłość nie ma rady; Chcę kochać; Do widzenia mój kochany; Troszeczkę ziemi troszeczkę słońca
2 Plus 1@Dwa plus Jeden: Chodź pomaluj mój świat; Iść w stronę słońca; Wstawaj szkoda dnia; Czerwone słoneczko; Wyspa dzieci
Mieczysław Fogg: To ostatnia niedziela
`) },
  { id: 'polski-pop', nazwa: 'Polski pop', ikona: '🎤', utwory: hity(`
Feel: A gdy jest już ciemno; Jak anioła głos; No pokaż na co cię stać; Pokonaj siebie
Enej: Radio Hello; Skrzydlate ręce; Kamień z napisem love; Tak smakuje życie; Symetryczno-liryczna; Lili
Zakopower: Boso; Na siedem; Tak że tak
Andrzej Piaseczny: 15 dni; Chodź przytul przebacz; Śniadanie do łóżka; Niecierpliwi
LemON: Napraw; Nice; Scarlett; Wkręceni nie ufaj mi
Video: Idę na plażę; Środa czwartek; Bella; Papieros
Pectus: To co chciałbym ci dać; Barcelona; Jeden moment
Kamil Bednarek: Cisza; Dni których jeszcze nie znamy; Chodź ucieknijmy
Mrozu: Miliony monet; Jak nie my to kto; Złoto; Szerokie wody
Afromental: Radio Song; Pray 4 Love; Rock & Rollin' Love
Golec uOrkiestra: Ściernisco; Słodycze; Lornetka; Pędzą konie; Crazy is my life
Brathanki: Czerwone korale; W kinie w Lublinie; Gdzie ten który powie mi
Wilki: Baśka; Bohema
Ivan i Delfin: Jej czarne oczy
Łzy: Agnieszka już dawno; Narcyz się nazywam; Oczy szeroko zamknięte
Piotr Kupicha: Jak anioła głos
Goya: Smak słów; Tylko mnie kochaj
Kombii: Pokolenie; Awinion; Sen się spełni; Ślad
*Blue Café: Do nieba do piekła; You May Be In Love; Buena; Czas nie będzie czekał
*Sanah: Szampan; Melodia; No sory; Ale jazz; Kolońska i szlugi; ostatnia nadzieja
*Doda: Nie daj się; Dziękuję; Riotka; Melodia ta; Wodospady
*Virgin: Dżaga; Znak pokoju; Dwie bajki; Szansa
*Ewa Farna: Cicho; Ewakuacja; Bez łez; Znak; Tajna misja; Na ostrzu
*Sylwia Grzeszczak: Małe rzeczy; Pożyczony; Sen o przyszłości; Księżniczka; Tamta dziewczyna; Flirt
*Brodka: Granda; Varsovie; Ten; Dziewczyna mojego chłopaka; Miałeś być
*Ania Dąbrowska: Porady na zdrady; Charlie Charlie; W głowie; Tego chciałam; Trudno mi się przyznać; Nigdy więcej nie tańcz ze mną
*Margaret: Cool Me Down; Thank You Very Much; Wasted; Tempo; Co mi jest
*Patrycja Markowska: Świat się pomylił; Jeszcze raz; Ostatni
*Gosia Andrzejewicz: Pozwól żyć; Słowa; Trochę ciepła
*Mandaryna: Ev'ry Night; Here I Go Again
*Reni Jusis: Zakręcona; Kiedyś cię znajdę; Nigdy ciebie nie zapomnę
*Kasia Cerekwicka: Na kolana; S.O.S.
*Honorata Skarbek: Nie powiem jak; Na milion sposobów
*Alicja Majewska: Odkryjemy miłość nieznaną; Być kobietą
*Brodka: Granda; Krzyżówka dnia; W pięciu smakach; Santa Muerte
*Kayah: Śpij kochanie śpij; Prawy do lewego; Anioł wiedział; Po co
*Edyta Bartosiewicz: Tatuaż; Zegar; Niewinność
*Sylwia Grzeszczak: Kiedy tylko spojrzę; Karuzela; Nowy ty nowa ja; Latawce
*Ania Dąbrowska: Bang Bang; Poskładaj mnie; Nieprawda; Zawsze gdy ona tańczy
De Mono: Statki na niebie; Kamień i aksamit
Kombii: Black and White
`) },
  { id: 'polskie-po-2010', nazwa: 'Polskie hity po 2010', ikona: '📱', utwory: hity(`
Dawid Podsiadło: Trójkąty i kwadraty; Małomiasteczkowy; Nie ma fal; W dobrą stronę; Pastempomat; Najnowszy klip; Mori; To co masz ty; Nieznajomy; Let You Down
Kwiat Jabłoni: Dziś późno pójdę spać; Wodymidaj; Mogło być nic; Od nowa
Męskie Granie Orkiestra: Początek; Sobie i wam; Płoną góry płoną lasy; I ciebie też bardzo; Supermoce
Mrozu: Złoto; Szerokie wody; Jak nie my to kto; Galacticos; Za daleko
Vito Bambino: Poszło; Etna; I Love You
Bitamina: Dom; Nikt
Smolasty: Fake Love; Boję się kochać; Nim zajdzie słońce; Duże oczy; Pijemy za lepszy czas
Igo: Helena; 10/10; Bezpieczny lot
Baranovski: Dym; Luźno; Czułe miejsce; Zbiór
Ralph Kaminski: Kosmiczne energie; Bal u Rafała; Tygrys; Zawsze
Krzysztof Zalewski: Kurier; Miłość miłość; Początek; Annuszka; Luka; Polsko; Jaśniej
Kortez: Zostań; Z imbirem; Od dawna już wiem; Dobry moment; Stare drzewa; Hej wy
Enej: Kamień z napisem love; Skrzydlate ręce
Organek: Mississippi w ogniu; Missisipi w ogniu; Kate Moss
Kuba Badach: Obok siebie
Filip Lato: Halo wenus; Uzupełniamy się
Blanka: Solo
Kamil Bednarek: Cisza
Szymon Wydra: Życie jak poemat
*Sanah: Szampan; Melodia; Ten Stan; Invisible dress; Kolońska i szlugi; Nic dwa razy; ostatnia nadzieja; Najlepszy dzień w moim życiu; Hymn; Eldorado
*Daria Zawiałow: Malinowy chruśniak; Hej hej; Kaonashi; Kundel bury; Szarówka; Za krótki sen; Jeszcze w zielone gramy
*Roksana Węgiel: Anyone I Want to Be; Żyj; Lay Low
*Viki Gabor: Superhero; Ramię w ramię; Getaway; Toxic Love
*Natalia Szroeder: Lustra; Powinnam?; Nie pytaj; Zamienie cie na lepszy model; Pestki; Przypływy
*Lanberry: Piątek; Ostatni most; Gotowi na wszystko; Plan awaryjny; Dzięki że jesteś; Co ja robię tu
*Cleo: Łowcy gwiazd; Żywioły; Bastet; Za krokiem krok; Alfabet świateł; Na pół
*Julia Wieniawa: Nie muszę; Kocham; Na zawsze; Rozkosz
*Bryska: Odbicie; Mam kogoś lepszego; Zatańczmy
*Sylwia Grzeszczak: Tamta dziewczyna; Bezdroża; Dobre myśli; Motyle; Och i ach
*Natalia Nykiel: Bądź duży; Error; Pół na pół; Total błękit
*Monika Brodka: Horses
*Mela Koteluk: Melodia ulotna; Spadochron
Oskar Cyms: Niech gadają; Daj mi znać
*Zuta: Nowe życie
*Mery Spolsky: Miło było pana poznać
Męskie Granie Orkiestra: Wataha; Elektryczny; Jest tylko teraz; Nieboskłon; Ktoś między nami; Zapach; Jutro spróbujemy; Świt; Watahę
Dawid Podsiadło: Nieznajomy; Nie ma fal; Mori; D I A B E Ł; Tazosy; Millenium; No; Projekt 19; Cantate Tutti; Lis; O czym śnisz; Szarość i róż; Phantom Liberty; To co masz ty!; Post; Blant; Halo; Pięknie płyniesz
Kwiat Jabłoni: Niemożliwe; Buka; Kometa; Byle jak; Przezroczysty świat; Drogi proste; Idzie zima; Turysta; Za siódmą górą; Nic więcej; Może to coś zmieni; Za siedmioma drzwiami; Pola; Zaczniemy od zera
Krzysztof Zalewski: Zgłowy; Zabawa; Ptaki; Uchodźca; Roboty; ZGŁOWY
Kortez: Pierwsza; Wracaj do domu; Dla mamy; Trudny wiek; Film przed snem
Vito Bambino: Na dworze; Kosmos
Mrozu: Oh My; HORYZONT; Napad; Nic do stracenia; Aura; Duch
Igo: Odyseja; Brudno; Helena; Zanim
Kuban: Co ja robię
Błażej Król: Z tobą do domu; Te smaki i zapachy
Artur Rojek: Beksa; Syreny; Bez końca
Piotr Zioła: Podobny; Safari
Miuosh: Piąta strona świata; Tramwaje i gwiazdy
Lor: Nikifor
*Sanah: Ale jazz!; Etc. (na disco); Marcepan; Cząstka; 2:00; Królowa dram; Siebie zapytasz; Bujda; Święty Graal; Aniołom szepnij to; Czesława; Oscar; Czułe miejsca; Nic dwa razy; Audi; Mamo tyś płakała; Kolońska i szlugi; Baczyński (Pisz do mnie listy); Miłość jest ślepa; Jestem Twoją Bajką; Hip hip hura!; Pierwszy taniec; Byłam ja dziewczyną
*Daria Zawiałow: Nie dobiję się do ciebie; Gdybym miała serce; Punk Fu!; Helsinki; Miłostki; Pistolet; Nie wiem gdzie jestem; Wojny i noce; Żółta taksówka; Metropolis; Laura; Fifi Hollywood; Z tobą na chacie; Złamane serce jest OK; Dziwna; Supro
*Zalia: Diament; Kocham i tęsknię; Serce
*Natalia Przybysz: Miód; Światło nocne; Nazywam się niebo
*Bovska: Kaktus
*Kaśka Sochacka: Wiśnia; Niebo było różowe; Ciche dni; Madison; Szum
*Karolina Czarnecka: Hera koka hasz LSD
Męskie Granie Orkiestra@Męskie Granie Orkiestra 2018: Początek
Męskie Granie Orkiestra@Męskie Granie Orkiestra 2019: Sobie i wam
Męskie Granie Orkiestra@Meskie Granie Orkiestra 2020: Płoną góry płoną lasy
Męskie Granie Orkiestra@Męskie Granie Orkiestra 2021: I ciebie też bardzo
Męskie Granie Orkiestra@Męskie Granie Orkiestra 2022: Jest tylko teraz
Męskie Granie Orkiestra@Męskie Granie Orkiestra 2023: Supermoce
Męskie Granie Orkiestra: Nareszcie; Tańczę
`) },
  { id: 'polski-rap', nazwa: 'Polski rap', ikona: '🧢', utwory: hity(`
Taco Hemingway: Następna stacja; Deszcz na betonie; 6 zer; Marmur; Polskie tango; Wszystko jedno; Fiji; Następna stacja; Nametag
Taconafide: Tamagotchi; Kryptowaluty; 8 kobiet; Art-B
Quebonafide: Candy; Bubbletea; Jesień; Szubienicapestycydybroń; Tokyo2020; Quebahombre; Madagaskar
Mata: Patointeligencja; Schodki; Kiss cam; Patoreakcja; Mata Montana; Szafir; Papuga; Blok; 100 dni do matury
Paktofonika: Jestem Bogiem; Chwile ulotne; Priorytety; Ja to ja; W moich kręgach; Nowiny
Kaliber 44: Plus i minus; Normalnie o tej porze; Konfrontacje; Film; Magia i miecz
Pezet: Nie jestem dawno; Szósty zmysł; Spadam; Supergirl; Magenta; Dom nad wodą
O.S.T.R.: Kochana Polsko; Tabasko; Mówiłaś mi; Zazdrość; Odzyskamy hip-hop
Molesta Ewenement: Wiedziałem że tak będzie; Osiedlowe akcje
Liroy: Scyzoryk; Scoobiedoo Ya
Peja: Głucha noc; Co cię boli
Slums Attack: Głucha noc; Randori; Reprezentuję biedę; Być nie mieć; SLU gang; Mój rap moja rzeczywistość
Mezo: Aniele; Sacrum; Ważne; Żeby nie było
Ascetoholix: Suczki; Na spidzie
Verba: Młode wilki; Nic więcej; Ten czas
Jeden Osiem L: Jak zapomnieć; Kalejdoskop
Grubson: Na szczycie; Naprawimy to; Nowa fala
Grammatik: Friko; Nie ma skróconych dróg; Każdy ma chwile
Sokół: Chcemy być wyżej
WWO: Damy radę; Nie bój się zmiany na lepsze; Sen; W wyjątkowych okolicznościach
Tede: Drin za drinem; Wyje wane ale; Michael Kors
Białas: Swag; Polon; Biały crack
Bedoes: Chłopaki nie płaczą; Janosik; Delfin; Nadciśnienie; Gustaw; Kamień z serca; 1998
Bedoes 2115: Jesteś ładniejsza niż na zdjęciach; Janosik
Szpaku: Hinata; Plaster; Hot16; UFO
PRO8L3M: Molly; Flary; Krzyk; VHS; Crash Test; Skrable
Kizo: Disney; Taxi; Czempion; Fitness; Pomaluj mój świat
Kękę: Zostaję; Smutek; Samochody; Nigdy ponad stan
Jan-Rapowanie: Kasztany; Niebo; Bufor
Gang Albanii: Królowie życia; Albański raj; Napad na bank; Marihuana
Donatan: Nie lubimy robić; Słowiańska krew; My Słowianie
Young Igi: Lemon; Bestia
Żabson: Sexoholik; Księżniczki; Do ziomów
Malik Montana: Jetlag; Robię yeah; Jagodzianki
White 2115: California; 18; RiRi
*Young Leosia: Szklanki; Jungle Girl; Baila Ella; Stonerki; Ulala; Rok tygrysa
*Wdowa: Nie ufam wam
`) },
  { id: 'disco-polo', nazwa: 'Disco polo', ikona: '🕺', utwory: hity(`
Akcent: Przez twe oczy zielone; Przekorny los; Życie to są chwile; Przepraszam cię; Kochana wierzę w miłość; Pragnienie miłości; Prawdziwa miłość to ty; Chłopak z gitarą; Mała figlarka; Wspomnienie
Boys: Jesteś szalona; Szalona; Wolność; Niech żyje wolność; Agnieszka; Bo jesteś moja; Usłysz wołanie; Najpiękniejsza dziewczyno; Łobuz
Weekend: Ona tańczy dla mnie; Za miłość; On nie kocha ciebie; Nie będę twoim niewolnikiem
Bayer Full: Majteczki w kropeczki; Wszyscy Polacy; Hej sokoły; Blondyneczka; Tawerna pod pijaną zgrają; Moja muzyka; Zagraj mi piękny cyganie
Piękni i Młodzi: Ona jest taka cudowna; Niewiara; Kocham się w tobie; Zaufaj mi
After Party: Ona lubi pomarańcze; Nie daj życiu się; Bujaj się; Tylko ona jedyna
MIG: Miód malina; Jej dotyk; Słodka wariatka; Wymarzona; Lalunia; Nie ma mocnych na Mariolę
Mig: Miód malina; Jej dotyk
Czadoman: Ruda tańczy jak szalona; Chodź na kolana
Classic: Jolka Jolka; Hej czy ty wiesz
Top One: Biały miś; Ole Olek; Puerto Rico; Ciao Italia; Miła moja
Skaner: Lato w Kołobrzegu; Nadzieja
Defis: Niespotykany kolor; Niezwykła; Zobaczysz jeszcze; Ty jesteś moim snem
Playboys: Fajna jest ta dziewczyna; Lejde; Okularnicy
Extazy: Nie pykło; Tylko moja dziewczyna; Sexi bomba; Buzi to za mało
Power Play: Zawsze coś; Co ma być to będzie; Lubisz to lubisz; Kochaj mnie
Sławomir: Miłość w Zakopanem; Megiera; Ty mała znów zarosłaś; Aneta
Masters: Żono moja; Nikogo nie kocham jak ciebie; Szukam dziewczyny; Hej dziewczyno
Cliver: Moje ciało oszalało; Ona jedna; Zabiorę cię tam
Jorrgus: Ona ma coś w sobie; Będziesz moja; Ona jest szalona
Verona: Prawdziwa miłość
Milano: Jasnowłosa; Bara bara
Focus: Biały walczyk; Taka mała
Łobuzy: Ona czuje we mnie piniądz; Będę z tobą; Zbuntowany anioł
Mejk: Ta dziewczyna; Hej dziewczyno
Skolim: Wyglądasz idealnie; Temperatura; Kiss Me Baby
Soleo: Mała czarna; Hop bęc
Zenek Martyniuk: Przekorny los
Tomasz Niecik: Cztery osiemnastki
D-Bomb: Kocham i tęsknię; Szalona
Fanatic: Czarownica; Ale ale Aleksandra
*Shazza: Bierz co chcesz; Baiao Bongo; Egipskie noce; Miłość i zdrada
*Top Girls: Zakochana; Mleczko; Całuski
*Etna: Dziewczyna z klubu disco
`) },
  { id: 'koledy', nazwa: 'Kolędy i święta', ikona: '🎄', utwory: a('Wham! Last Christmas,Mariah Carey All I Want for Christmas Is You,Chris Rea Driving Home for Christmas,José Feliciano Feliz Navidad,Shakin\' Stevens Merry Christmas Everyone,Bobby Helms Jingle Bell Rock,Brenda Lee Rockin\' Around the Christmas Tree,Michael Bublé It\'s Beginning to Look a Lot like Christmas,Dean Martin Let It Snow,Frank Sinatra Jingle Bells,Band Aid Do They Know It\'s Christmas,John Lennon Happy Xmas,Paul McCartney Wonderful Christmastime,Kelly Clarkson Underneath the Tree,Ariana Grande Santa Tell Me,Elton John Step into Christmas,Bing Crosby White Christmas,Sia Snowman,Boney M Mary\'s Boy Child,Margaret Coraz bliżej święta,Krzysztof Krawczyk Dzisiaj w Betlejem,Sanah Lulajże Jezuniu,Golec uOrkiestra Pójdźmy wszyscy do stajenki,Arka Noego Przybieżeli do Betlejem,Mazowsze Bóg się rodzi,Mazowsze Wśród nocnej ciszy,Ryszard Rynkowski Cicha noc,Ryszard Rynkowski Gdy się Chrystus rodzi,Krzysztof Krawczyk Anioł pasterzom mówił,Zbigniew Preisner Kolęda dla nieobecnych,Czerwone Gitary Dzień jeden w roku') },
  { id: 'swiat-hity', nazwa: 'Światowe hity', ikona: '🌍', wykonawcy: a('Ed Sheeran,The Weeknd,Bruno Mars,Coldplay,Maroon 5,Imagine Dragons,Justin Bieber,Harry Styles,Justin Timberlake,OneRepublic,Pharrell Williams,David Guetta,Avicii,*Adele,*Lady Gaga,*Rihanna,*Beyoncé,*Katy Perry,*Taylor Swift,*Dua Lipa,*Shakira,*Miley Cyrus,*Sia,*Billie Eilish,*P!nk'), utwory: hity(`
Ed Sheeran: Shape of You; Perfect; Thinking out Loud; Bad Habits; Shivers; Castle on the Hill; Galway Girl; Photograph; Sing; Azizam; The A Team; Don't; Eyes Closed; Sapphire; I Don't Care; Happier; Lego House
Alvaro Soler: Sofia; El Mismo Sol; La Cintura; Loca; Magia; Animal; La Libertad; Mañana; Yo Contigo Tú Conmigo; Volar; Eterno Agosto; Muero
Bruno Mars: Just the Way You Are; Grenade; The Lazy Song; Locked Out of Heaven; When I Was Your Man; Treasure; 24K Magic; That's What I Like; Marry You; Uptown Funk
The Weeknd: Blinding Lights; Save Your Tears; Starboy; Can't Feel My Face; The Hills
Coldplay: Viva La Vida; Yellow; Paradise; The Scientist; Fix You; A Sky Full of Stars; Hymn for the Weekend; Adventure of a Lifetime; Clocks; Something Just Like This
Maroon 5: Sugar; Moves Like Jagger; Payphone; Girls Like You; Memories; She Will Be Loved; This Love; Animals; Maps
Imagine Dragons: Believer; Radioactive; Demons; Thunder; Enemy; Bones; Natural; Whatever It Takes
OneRepublic: Counting Stars; Apologize; I Ain't Worried; Secrets; Good Life; Run
Justin Bieber: Baby; Sorry; Love Yourself; What Do You Mean?; Peaches; STAY
Justin Timberlake: CAN'T STOP THE FEELING!; Mirrors; SexyBack; Cry Me a River; Rock Your Body
Harry Styles: As It Was; Watermelon Sugar; Sign of the Times; Adore You
Avicii: Wake Me Up; Levels; Hey Brother; Waiting for Love; The Nights; Without You; Addicted To You
David Guetta: Titanium; When Love Takes Over; Memories; Without You; Sexy Bitch; I'm Good (Blue)
Passenger: Let Her Go
James Blunt: You're Beautiful; Goodbye My Lover; 1973; Bonfire Heart
James Arthur: Say You Won't Let Go; Impossible
Hozier: Take Me to Church; Too Sweet
Lewis Capaldi: Someone You Loved; Before You Go; Forget Me
Shawn Mendes: Señorita; Stitches; There's Nothing Holdin' Me Back; Treat You Better
John Legend: All of Me
Jason Derulo: Swalla; Wiggle; Talk Dirty; Want to Want Me; Savage Love
Teddy Swims: Lose Control
Benson Boone: Beautiful Things
Glass Animals: Heat Waves
Måneskin: Beggin'; I WANNA BE YOUR SLAVE; ZITTI E BUONI; THE LONELIEST
Gotye: Somebody That I Used To Know
Milky Chance: Stolen Dance
Ofenbach: Be Mine; Katchi
Robin Schulz: Sugar; Prayer in C; Waves
Lost Frequencies: Are You with Me; Where Are You Now; Reality
Kygo: Firestone; It Ain't Me; Stole the Show
Clean Bandit: Rather Be; Rockabye; Symphony; Solo
George Ezra: Budapest; Shotgun; Paradise
Mika: Relax Take It Easy; Grace Kelly; Lollipop
MIKA: Relax Take It Easy; Grace Kelly; Lollipop
Sam Smith: Stay With Me; Unholy; I'm Not the Only One; Too Good at Goodbyes
Nickelback: How You Remind Me; Rockstar; Photograph
Fun.: We Are Young; Some Nights
American Authors: Best Day of My Life
Magic!: Rude
MAGIC!: Rude
*Shakira: Whenever Wherever; Hips Don't Lie; Waka Waka; She Wolf; La La La; Can't Remember to Forget You; Objection; Underneath Your Clothes; Try Everything; Loca; Chantaje; TQG; Empire
*Adele: Rolling in the Deep; Someone Like You; Hello; Set Fire to the Rain; Easy On Me; Skyfall; Rumour Has It
*Rihanna: Umbrella; Diamonds; We Found Love; Don't Stop The Music; Only Girl; Rude Boy; What's My Name?; Work; Disturbia; S&M; SOS
*Lady Gaga: Bad Romance; Poker Face; Just Dance; Alejandro; Paparazzi; Shallow; Born This Way; Telephone; Bloody Mary; Abracadabra
*Beyoncé: Halo; Crazy In Love; Single Ladies; If I Were a Boy; TEXAS HOLD 'EM; Irreplaceable
*Katy Perry: Firework; Roar; Dark Horse; I Kissed a Girl; Hot N Cold; California Gurls; Last Friday Night; Teenage Dream
*Taylor Swift: Shake It Off; Blank Space; Love Story; Anti-Hero; Cruel Summer; You Belong With Me; I Knew You Were Trouble; Bad Blood
*Dua Lipa: New Rules; Levitating; Don't Start Now; Physical; IDGAF; One Kiss; Houdini; Dance The Night; Training Season
*Miley Cyrus: Flowers; Wrecking Ball; Party In The U.S.A.; We Can't Stop; Midnight Sky
*Sia: Chandelier; Cheap Thrills; Unstoppable; Elastic Heart; The Greatest; Snowman
*Billie Eilish: bad guy; BIRDS OF A FEATHER; ocean eyes; What Was I Made For?; lovely; everything i wanted
*P!nk: So What; Just Give Me a Reason; Try; What About Us; Raise Your Glass; Get the Party Started
*Ellie Goulding: Love Me Like You Do; Burn; Lights
*Lana Del Rey: Summertime Sadness; Video Games; Born To Die; Young And Beautiful
*Ava Max: Sweet but Psycho; Kings & Queens; Salt
*Tones And I: Dance Monkey
*Sabrina Carpenter: Espresso; Please Please Please; Taste; Manchild
*Chappell Roan: Good Luck, Babe!; Pink Pony Club; HOT TO GO!
*Indila: Dernière danse; Tourner dans le vide
*ZAZ: Je veux; On ira
*Zaz: Je veux; On ira
*Alicia Keys: Girl on Fire; No One; If I Ain't Got You; Fallin'
*Amy Winehouse: Back To Black; Rehab; Valerie; You Know I'm No Good
*Christina Aguilera: Hurt; Beautiful; Candyman; Ain't No Other Man; Genie In a Bottle
*Carly Rae Jepsen: Call Me Maybe
*Meghan Trainor: All About That Bass; Made You Look; Me Too
*Ariana Grande: thank u, next; 7 rings; Side To Side; Into You; Problem; we can't be friends
*Camila Cabello: Havana; Señorita; Never Be the Same
*Jennifer Lopez: On The Floor; Let's Get Loud; Jenny from the Block; Ain't Your Mama
*Loreen: Euphoria; Tattoo
*Lena: Satellite; Taken by a Stranger
*Kesha: TiK ToK; Die Young; Your Love Is My Drug
*Duffy: Mercy; Warwick Avenue
*Nelly Furtado: I'm Like a Bird; Say It Right; Maneater; Promiscuous
*Dido: Thank You; White Flag; Life for Rent
*Norah Jones: Don't Know Why; Sunrise
*Gwen Stefani: The Sweet Escape; Hollaback Girl
Mark Ronson: Uptown Funk; Valerie
Lilly Wood and the Prick: Prayer In C
Calvin Harris: One Kiss; Summer; Feel So Close; This Is What You Came For; How Deep Is Your Love
The Weeknd: I Feel It Coming
*Kesha@Ke$ha: TiK ToK; Die Young; Your Love Is My Drug
*Lady Gaga: Judas
*Dua Lipa: Break My Heart
*Beyoncé: Love On Top
`) },
  { id: 'swiat-80-90', nazwa: 'Zagraniczne lata 80. i 90.', ikona: '🪩', wykonawcy: a('a-ha,Queen,Michael Jackson,Modern Talking,Depeche Mode,Bon Jovi,Europe,Guns N\' Roses,George Michael,Duran Duran,Backstreet Boys,Haddaway,Eiffel 65,Scatman John,Dr. Alban,Rick Astley,Nirvana,Pet Shop Boys,*Madonna,*Whitney Houston,*Cyndi Lauper,*Tina Turner,*Spice Girls,*Britney Spears,*Ace of Base,*Aqua,*Roxette,*Céline Dion,*Sandra,*C.C. Catch') },
  { id: 'imprezowe', nazwa: 'Imprezowe klasyki', ikona: '🎉', utwory: hity(`
Los del Rio: Macarena
Village People: Y.M.C.A.; In the Navy
PSY: Gangnam Style; Gentleman
LMFAO: Party Rock Anthem; Sexy and I Know It
Pitbull: Timber; Give Me Everything; Fireball; Don't Stop the Party
Gloria Gaynor: I Will Survive
Boney M.: Daddy Cool; Rasputin; Rivers of Babylon; Ma Baker; Sunny
Lou Bega: Mambo No. 5
O-Zone: Dragostea Din Tei
Ricky Martin: Livin' la Vida Loca; Maria; La Copa de la Vida
Baha Men: Who Let the Dogs Out
Tom Jones: Sex Bomb
Kool & The Gang: Celebration; Get Down On It
Earth, Wind & Fire: September; Boogie Wonderland
Bee Gees: Stayin' Alive; Night Fever; You Should Be Dancing
The Black Eyed Peas: I Gotta Feeling; Pump It; Let's Get It Started
Mark Ronson: Uptown Funk
Vengaboys: Boom, Boom, Boom, Boom!!; We Like to Party; We're Going to Ibiza
Right Said Fred: I'm Too Sexy
Europe: The Final Countdown
Queen: Don't Stop Me Now; We Will Rock You; Crazy Little Thing Called Love
Bellini: Samba de Janeiro
Chumbawamba: Tubthumping
House of Pain: Jump Around
*ABBA: Happy New Year; Dancing Queen; Mamma Mia; Gimme! Gimme! Gimme!; Waterloo; Super Trouper; Voulez-Vous; Money, Money, Money
*Las Ketchup: The Ketchup Song
*The Weather Girls: It's Raining Men
*Cyndi Lauper: Girls Just Want to Have Fun
*Donna Summer: Hot Stuff; Bad Girls; Last Dance
*Sister Sledge: We Are Family
`) },
  { id: 'rock-metal', nazwa: 'Zagraniczny rock i metal', ikona: '🤘', utwory: hity(`
Metallica: Nothing Else Matters; Enter Sandman; The Unforgiven; One; Master of Puppets; Whiskey In The Jar
AC/DC: Highway to Hell; Thunderstruck; Back In Black; T.N.T.; You Shook Me All Night Long
Linkin Park: In the End; Numb; What I've Done; Crawling; One Step Closer; Faint
Red Hot Chili Peppers: Californication; Otherside; Can't Stop; Under the Bridge; Scar Tissue; Snow
System of a Down: Chop Suey!; Toxicity; B.Y.O.B.; Aerials; Lonely Day
Rammstein: Du hast; Sonne; Ich will; Amerika; Engel; Deutschland
Nirvana: Smells Like Teen Spirit; Come As You Are; Lithium; Heart-Shaped Box
Guns N' Roses: Sweet Child O' Mine; November Rain; Paradise City; Welcome To The Jungle; Knockin' On Heaven's Door
Deep Purple: Smoke on the Water; Highway Star; Child in Time
Led Zeppelin: Stairway to Heaven; Whole Lotta Love; Immigrant Song; Kashmir
Pink Floyd: Another Brick in the Wall; Wish You Were Here; Money; Time
The Rolling Stones: Paint It, Black; Satisfaction; (I Can't Get No) Satisfaction; Angie; Start Me Up
The Police: Every Breath You Take; Roxanne; Message In A Bottle
U2: With Or Without You; One; Beautiful Day; I Still Haven't Found What I'm Looking For; Sunday Bloody Sunday
Scorpions: Wind Of Change; Still Loving You; Rock You Like a Hurricane
Iron Maiden: Fear of the Dark; The Number of the Beast; The Trooper; Run to the Hills
Black Sabbath: Paranoid; Iron Man
Kiss: I Was Made For Lovin' You; Rock And Roll All Nite
Green Day: Boulevard of Broken Dreams; Basket Case; American Idiot; Wake Me up When September Ends
The Offspring: Pretty Fly; Self Esteem; The Kids Aren't Alright; Why Don't You Get a Job
Foo Fighters: Everlong; The Pretender; Best of You; Learn to Fly
Muse: Uprising; Supermassive Black Hole; Starlight; Hysteria
The White Stripes: Seven Nation Army
Arctic Monkeys: Do I Wanna Know?; I Wanna Be Yours; R U Mine?
Limp Bizkit: Rollin'; Break Stuff; Behind Blue Eyes; My Way
Papa Roach: Last Resort
Aerosmith: Dream On; Cryin'; Crazy; Walk This Way
Depeche Mode: Enjoy the Silence; Personal Jesus
Bon Jovi: Livin' On A Prayer; It's My Life; Always; You Give Love A Bad Name
Radiohead: Creep; Karma Police; No Surprises
Oasis: Wonderwall; Don't Look Back in Anger; Champagne Supernova
*The Cranberries: Zombie; Linger; Ode To My Family
*Evanescence: Bring Me To Life; My Immortal; Going Under
*Paramore: Misery Business; Decode; Still into You
*Joan Jett & the Blackhearts: I Love Rock 'N Roll
*Alanis Morissette: Ironic; You Oughta Know; Hand in My Pocket
*Nightwish: Nemo; Wish I Had an Angel
`) },
  { id: 'dance-90', nazwa: 'Dyskoteka lat 90.', ikona: '💿', utwory: hity(`
Haddaway: What Is Love; Life; Rock My Heart
Dr. Alban: It's My Life; Sing Hallelujah; No Coke; Look Who's Talking
Eiffel 65: Blue; Move Your Body; Too Much of Heaven
Scatman John: Scatman; Scatman's World
Snap!: Rhythm Is a Dancer; The Power; Exterminate
2 Unlimited: No Limit; Get Ready for This; Twilight Zone; Tribal Dance
Culture Beat: Mr. Vain; Got to Get It; Anything
Captain Jack: Captain Jack; Drill Instructor
Captain Hollywood Project: More and More; Only With You
Fun Factory: Close to You; Celebration; Doh Wah Diddy
Gigi D'Agostino: L'Amour Toujours; Bla Bla Bla; The Riddle; Another Way
Darude: Sandstorm; Feel the Beat
ATB: 9 PM; Till I Come; Don't Stop!; Ecstasy
Robert Miles: Children; Fable; One and One
Faithless: Insomnia; God Is a DJ; We Come 1
Daft Punk: Around the World; One More Time; Da Funk; Harder, Better, Faster, Stronger
Scooter: How Much Is The Fish?; Maria; Hyper Hyper; Nessaja; Move Your Ass!; Fire
Mr. President: Coco Jamboo; Up'n Away; Jojo Action
E-Rotic: Max Don't Have Sex With Your Ex; Fred Come to Bed
East 17: House Of Love; It's Alright; Stay Another Day
Rednex: Cotton Eye Joe; Old Pop in an Oak; Wish You Were Here
Ice MC: Think About the Way; It's a Rainy Day
The Prodigy: Firestarter; Breathe; No Good
Fatboy Slim: The Rockafeller Skank; Praise You; Right Here, Right Now
Alice Deejay: Better Off Alone; Back in My Life
*Corona: The Rhythm of the Night; Baby Baby; Try Me Out
*La Bouche: Be My Lover; Sweet Dreams
*Whigfield: Saturday Night; Another Day; Think of You
*Gala: Freed From Desire; Let a Boy Cry; Come into My Life
Real McCoy: Another Night; Run Away
Masterboy: Feel the Heat of the Night; Generation of Love
*Robin S: Show Me Love
*Crystal Waters: Gypsy Woman; 100% Pure Love
*Ace of Base: All That She Wants; Happy Nation; The Sign; Beautiful Life; Cruel Summer
*Aqua: Barbie Girl; Doctor Jones; Cartoon Heroes; Turn Back Time
`) },
  { id: 'swiat-2000', nazwa: 'Zagraniczne lata 2000.', ikona: '📀', utwory: hity(`
Nelly: Dilemma; Hot In Herre; Just A Dream
Usher: Yeah!; DJ Got Us Fallin' in Love; Burn
Enrique Iglesias: Hero; Bailamos; Tired Of Being Sorry; Be With You
Robbie Williams: Feel; Rock DJ; Angels; Supreme; Millennium
Blue: One Love; All Rise; Breathe Easy
Westlife: Uptown Girl; My Love; Swear It Again
Craig David: 7 Days; Walking Away; Fill Me In
James Blunt: You're Beautiful; Goodbye My Lover; 1973; Same Mistake
Gnarls Barkley: Crazy
Crazy Town: Butterfly
Nickelback: How You Remind Me; Photograph; Rockstar; Someday
Sean Paul: Get Busy; Temperature; Gimme the Light
Timbaland: Apologize; The Way I Are; Give It To Me
Akon: Lonely; Smack That; Right Now (Na Na Na); Don't Matter
Michel Teló: Ai Se Eu Te Pego
Bob Sinclar: World, Hold On; Love Generation; Rock This Party
Eric Prydz: Call on Me; Pjanoo
Benny Benassi: Satisfaction
Modjo: Lady
Global Deejays: The Sound of San Francisco
Flo Rida: Low; Right Round; Whistle; Good Feeling
The Killers: Mr. Brightside; Somebody Told Me; Human
Franz Ferdinand: Take Me Out; Do You Want To
Kaiser Chiefs: Ruby; I Predict a Riot
Snow Patrol: Chasing Cars
Mika: Relax, Take It Easy; Grace Kelly; Lollipop
*Britney Spears: Toxic; Oops!...I Did It Again; Womanizer; Everytime; Gimme More; I'm a Slave 4 U
*Christina Aguilera: Dirrty; Beautiful; Fighter; Candyman; Hurt
*Jennifer Lopez: Jenny from the Block; Let's Get Loud; On The Floor; If You Had My Love
*Shakira: Whenever, Wherever; Hips Don't Lie; Objection; Underneath Your Clothes
*Avril Lavigne: Complicated; Sk8er Boi; Girlfriend; I'm with You; My Happy Ending
*Nelly Furtado: Maneater; Say It Right; I'm Like a Bird; Promiscuous; All Good Things
*Kylie Minogue: Can't Get You out of My Head; In Your Eyes; Slow
*Dido: White Flag; Thank You; Life for Rent
*Sugababes: Push The Button; Hole In The Head; About You Now
*The Pussycat Dolls: Don't Cha; Buttons; When I Grow Up; Stickwitu
*t.A.T.u.: All The Things She Said; Not Gonna Get Us
*Fergie: Big Girls Don't Cry; Glamorous; London Bridge
*Gwen Stefani: Hollaback Girl; The Sweet Escape; What You Waiting For?
*Anastacia: I'm Outta Love; Left Outside Alone; Sick and Tired; Paid My Dues
*Alicia Keys: Fallin'; No One; If I Ain't Got You
*Amy Winehouse: Rehab; Back To Black; You Know I'm No Good; Valerie
*Destiny's Child: Survivor; Say My Name; Bootylicious; Independent Women
*Duffy: Mercy; Warwick Avenue
*Inna: Hot; Sun Is Up; Amazing
*Cascada: Everytime We Touch; Evacuate the Dancefloor
*Alexandra Stan: Mr. Saxobeat
`) },
  { id: 'swiat-rap', nazwa: 'Zagraniczny rap', ikona: '💵', utwory: hity(`
Eminem: Lose Yourself; Without Me; The Real Slim Shady; Stan; Mockingbird; Love The Way You Lie; Not Afraid
50 Cent: In Da Club; Candy Shop; P.I.M.P.; 21 Questions; Just A Lil Bit
2Pac: Changes; California Love; Hit 'Em Up; Dear Mama; All Eyez On Me
The Notorious B.I.G.: Juicy; Hypnotize; Big Poppa; Mo Money Mo Problems
Dr. Dre: Still D.R.E.; The Next Episode; Forgot About Dre
Snoop Dogg: Drop It Like It's Hot; Beautiful; Who Am I; Gin and Juice; Sweat
Coolio: Gangsta's Paradise; Fantastic Voyage
Kanye West: Stronger; Gold Digger; Heartless; POWER
JAY-Z: 99 Problems; Hard Knock Life; Empire State Of Mind; Big Pimpin'
Drake: Hotline Bling; God's Plan; One Dance; In My Feelings; Started From the Bottom
Kendrick Lamar: HUMBLE.; Not Like Us; Swimming Pools; DNA.; Alright
Travis Scott: SICKO MODE; goosebumps; FE!N; HIGHEST IN THE ROOM
Post Malone: rockstar; Circles; Congratulations; Better Now; White Iverson
Macklemore & Ryan Lewis: Thrift Shop; Can't Hold Us; Downtown
OutKast: Hey Ya!; Ms. Jackson; The Way You Move
Outkast: Hey Ya!; Ms. Jackson; The Way You Move
Cypress Hill: Insane in the Brain; Hits from the Bong; How I Could Just Kill a Man
Run-D.M.C.: It's Like That; Walk This Way; It's Tricky
RUN DMC: It's Like That; Walk This Way; It's Tricky
MC Hammer: U Can't Touch This
Vanilla Ice: Ice Ice Baby
Beastie Boys: Sabotage; Intergalactic; No Sleep Till Brooklyn; Fight For Your Right
DMX: X Gon' Give It To Ya; Party Up; Ruff Ryders' Anthem
Wiz Khalifa: See You Again; Black and Yellow; We Dem Boyz
Will Smith: Gettin' Jiggy Wit It; Miami; Men In Black
Bomfunk MC's: Freestyler; B-Boys & Flygirls
Lil Nas X: Old Town Road; INDUSTRY BABY; MONTERO; THATS WHAT I WANT
Fugees: Killing Me Softly; Ready or Not; Fu-Gee-La
Wu-Tang Clan: C.R.E.A.M.; Protect Ya Neck; Gravel Pit
Desiigner: Panda
Juice WRLD: Lucid Dreams; All Girls Are The Same
XXXTENTACION: SAD!; Moonlight; Jocelyn Flores
Ja Rule: Always On Time; Livin' It Up
*Missy Elliott: Work It; Get Ur Freak On; Lose Control
*Nicki Minaj: Super Bass; Starships; Anaconda
*Cardi B: Bodak Yellow; I Like It; WAP; Up
*Doja Cat: Say So; Woman; Paint The Town Red; Kiss Me More; Streets
*Iggy Azalea: Fancy; Black Widow
*Salt-N-Pepa: Push It; Shoop; Let's Talk About Sex
`) },
  { id: 'latino', nazwa: 'Latino i wakacje', ikona: '🌴', utwory: hity(`
Luis Fonsi: Despacito; Échame La Culpa; No Me Doy Por Vencido
J Balvin: Mi Gente; Ginza; Ay Vamos; Reggaeton; X
Daddy Yankee: Gasolina; Con Calma; Dura; Limbo; Lo Que Pasó, Pasó; Rompe
Don Omar: Danza Kuduro; Dale Don Dale; Taboo
Enrique Iglesias: Bailando; Súbeme La Radio; Duele El Corazon; El Perdón
Ricky Martin: Livin' la Vida Loca; Maria; La Mordidita; Vente Pa' Ca; La Copa de la Vida
Nicky Jam: X; El Perdón; El Amante; Hasta el Amanecer
Alvaro Soler: Sofia; El Mismo Sol; La Cintura; Loca; Magia
Bad Bunny: DtMF; Tití Me Preguntó; Me Porto Bonito; Dakiti; Moscow Mule
Maluma: Hawái; Felices los 4; Corazón; Mala Mía
Ozuna: Taki Taki; Baila Baila Baila; Caramelo
Santana: Maria Maria; Smooth; Oye Como Va; Corazón Espinado; Black Magic Woman
Gipsy Kings: Bamboléo; Volare; Djobi Djoba; Baila Me
Los del Rio: Macarena
Los Lobos: La Bamba
Buena Vista Social Club: Chan Chan; Candela
Marc Anthony: Vivir Mi Vida; I Need to Know
Juanes: La Camisa Negra; A Dios Le Pido; Me Enamora
Carlos Vives: La Bicicleta; La Gota Fría
Wisin: Adrenalina; Escápate Conmigo
Sebastian Yatra: Robarte un Beso; Traicionera; Tacones Rojos
Manu Chao: Me Gustas Tu; Clandestino; Bongo Bong
Michel Teló: Ai Se Eu Te Pego
Gusttavo Lima: Balada
Lou Bega: Mambo No. 5
Bellini: Samba de Janeiro
Sergio Mendes: Mas Que Nada
Pitbull: Hotel Room Service; I Know You Want Me; Fireball
Toto Cutugno: L'Italiano
Al Bano: Felicità
Ricchi E Poveri: Sarà perché ti amo; Mamma Maria; Voulez vous danser
Drupi: Sereno è; Piccola e fragile
Eros Ramazzotti: Se bastasse una canzone; Più bella cosa; Cose della vita
*Shakira: Waka Waka; La Tortura; Loca; Rabiosa; Chantaje; La Bicicleta
*Kaoma: Lambada
*Karol G: TQG; Provenza; Tusa; BICHOTA; Si Antes Te Hubiera Conocido
*KAROL G: TQG; PROVENZA; Tusa; BICHOTA; Si Antes Te Hubiera Conocido
*Becky G: Mayores; Shower; Sin Pijama
*ROSALÍA: DESPECHÁ; MALAMENTE; Con altura
*Las Ketchup: The Ketchup Song
*Gloria Estefan: Conga; Mi Tierra; Oye
*Laura Pausini: La solitudine; Strani amori; Non c'è
*Sabrina: Boys
`) },
  { id: 'zwierzeta', nazwa: 'Zwierzęta w tytule', ikona: '🐾', utwory: hity(`
Survivor: Eye of the Tiger
Baha Men: Who Let the Dogs Out
Ylvis: The Fox
Duran Duran: Hungry Like The Wolf
Queen: Cool Cat
The Beatles: Blackbird; Octopus's Garden; I Am The Walrus; Hey Bulldog
Bob Marley & The Wailers: Buffalo Soldier; Three Little Birds
Kult: Baranek
Top One: Biały miś
Ralph Kaminski: Tygrys
Desiigner: Panda
Metallica: Of Wolf and Man
The Tokens: The Lion Sleeps Tonight
Tight Fit: The Lion Sleeps Tonight
The Rolling Stones: Wild Horses
George Michael: Monkey
Elvis Presley: Hound Dog
America: A Horse with No Name
Elton John: Crocodile Rock
Prince: When Doves Cry
Zbigniew Wodecki: Pszczółka Maja
Bedoes: Delfin
Mata: Papuga
Crazy Town: Butterfly
Def Leppard: Animal
Maroon 5: Animals
Martin Garrix: Animals
Steve Miller Band: Fly Like an Eagle
Pearl Jam: Rats
*Selena Gomez: Wolves
Ozzy Osbourne: Bark at the Moon
Imagine Dragons: Wolves
Tom Jones: What's New Pussycat?
The Cure: The Lovecats
*Katy Perry: Roar; Peacock
*Mariah Carey: Butterfly
*Shakira: She Wolf
*Daria Zawiałow: Kundel bury
*Young Leosia: Rok tygrysa
*Urszula: Konik na biegunach
*Maanam: Cykady na Cykladach
*Nelly Furtado: I'm Like a Bird
*Billie Eilish: BIRDS OF A FEATHER
*ABBA: Eagle; Tiger
`) },
  { id: 'filmy-bajki', nazwa: 'Filmy i bajki', ikona: '🎬', utwory: a('Céline Dion My Heart Will Go On,Survivor Eye of the Tiger,Ray Parker Jr. Ghostbusters,Whitney Houston I Will Always Love You,Berlin Take My Breath Away,Kenny Loggins Footloose,Kenny Loggins Danger Zone,Bill Medley The Time of My Life,Irene Cara Flashdance What a Feeling,Smash Mouth All Star,Lady Gaga Shallow,Adele Skyfall,Idina Menzel Let It Go,Elton John Can You Feel the Love Tonight,Elton John Circle of Life,Bee Gees Stayin\' Alive,John Travolta You\'re the One That I Want,Huey Lewis & The News The Power of Love,Eminem Lose Yourself,Aerosmith I Don\'t Want to Miss a Thing,Seal Kiss from a Rose,Coolio Gangsta\'s Paradise,Will Smith Men in Black,Roy Orbison Oh Pretty Woman,The Righteous Brothers Unchained Melody,Pharrell Williams Happy,Bryan Adams Everything I Do,Randy Newman You\'ve Got a Friend in Me,Simple Minds Don\'t You Forget About Me,Chuck Berry You Never Can Tell,Edyta Górniak Kolorowy wiatr,Wiz Khalifa See You Again') },
];
