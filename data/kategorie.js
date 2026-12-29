// "*" na początku = kobiecy głos (błędne odpowiedzi dobieramy z podobnym głosem).
// "Nazwa#id" = konkretny wykonawca w Deezerze, gdy sama nazwa jest niejednoznaczna.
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
  { id: 'swiat-hity', nazwa: 'Światowe hity', ikona: '🌍', wykonawcy: a('Ed Sheeran,The Weeknd,Bruno Mars,Coldplay,Maroon 5,Imagine Dragons,Justin Bieber,Harry Styles,Justin Timberlake,OneRepublic,Pharrell Williams,David Guetta,Avicii,*Adele,*Lady Gaga,*Rihanna,*Beyoncé,*Katy Perry,*Taylor Swift,*Dua Lipa,*Shakira,*Miley Cyrus,*Sia,*Billie Eilish,*P!nk') },
  { id: 'swiat-80-90', nazwa: 'Zagraniczne lata 80. i 90.', ikona: '🪩', wykonawcy: a('a-ha,Queen,Michael Jackson,Modern Talking,Depeche Mode,Bon Jovi,Europe,Guns N\' Roses,George Michael,Duran Duran,Backstreet Boys,Haddaway,Eiffel 65,Scatman John,Dr. Alban,Rick Astley,Nirvana,Pet Shop Boys,*Madonna,*Whitney Houston,*Cyndi Lauper,*Tina Turner,*Spice Girls,*Britney Spears,*Ace of Base,*Aqua,*Roxette,*Céline Dion,*Sandra,*C.C. Catch') },
  { id: 'filmy-bajki', nazwa: 'Filmy i bajki', ikona: '🎬', utwory: a('Céline Dion My Heart Will Go On,Survivor Eye of the Tiger,Ray Parker Jr. Ghostbusters,Whitney Houston I Will Always Love You,Berlin Take My Breath Away,Kenny Loggins Footloose,Kenny Loggins Danger Zone,Bill Medley The Time of My Life,Irene Cara Flashdance What a Feeling,Smash Mouth All Star,Lady Gaga Shallow,Adele Skyfall,Idina Menzel Let It Go,Elton John Can You Feel the Love Tonight,Elton John Circle of Life,Bee Gees Stayin\' Alive,John Travolta You\'re the One That I Want,Huey Lewis & The News The Power of Love,Eminem Lose Yourself,Aerosmith I Don\'t Want to Miss a Thing,Seal Kiss from a Rose,Coolio Gangsta\'s Paradise,Will Smith Men in Black,Roy Orbison Oh Pretty Woman,The Righteous Brothers Unchained Melody,Pharrell Williams Happy,Bryan Adams Everything I Do,Randy Newman You\'ve Got a Friend in Me,Simple Minds Don\'t You Forget About Me,Chuck Berry You Never Can Tell,Edyta Górniak Kolorowy wiatr,Wiz Khalifa See You Again') },
];
