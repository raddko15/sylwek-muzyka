// Słowa i obrazki do Tajniaków. Własna lista: zwykłe rzeczowniki, chętnie wieloznaczne. Dopisuj śmiało, byle krótkie (do 11 liter).
export const SLOWA = `zamek klucz igła język gwiazda pilot myszka bateria kran żuraw rola bal kawka babka para list lód ogórek kaczka bank piłka baran rak lew
koza byk panna waga strzelec ryba wodnik bliźnięta korona król dama walet as karta talia kolor atut stół noga ręka głowa oko ucho nos ząb
palec kciuk łokieć kolano serce wątroba mózg kość żebro krew skóra włosy broda wąsy brew rzęsa paznokieć pięta stopa but kapeć obcas szpilka
guzik kieszeń rękaw kołnierz pasek spodnie spódnica sukienka krawat muszka kapelusz czapka szalik rękawica skarpeta sweter fartuch parasol plecak walizka portfel moneta
złoto srebro diament perła pierścień łańcuch kotwica statek łódź żagiel wiosło most rzeka jezioro morze ocean fala plaża piasek wyspa skała góra dolina
jaskinia wulkan pustynia las drzewo liść korzeń gałąź kwiat róża kaktus trawa pole rów ogród płot brama drzwi okno dach komin ściana podłoga
schody piwnica strych winda balkon kuchnia łazienka wanna prysznic lustro mydło gąbka szczotka grzebień ręcznik pralka żelazko lodówka piec patelnia garnek łyżka widelec
nóż talerz kubek szklanka butelka korek kieliszek szampan wino piwo kawa herbata mleko sok woda chleb masło ser jajko szynka kiełbasa pasztet pieróg
barszcz bigos kapusta burak marchew ziemniak cebula czosnek pomidor papryka jabłko gruszka śliwka wiśnia cytryna banan ananas arbuz truskawka orzech miód cukier sól pieprz
tort pączek piernik czekolada lizak guma cukierek pies kot koń krowa świnia owca kura kogut gęś indyk zając jeż wiewiórka lis wilk niedźwiedź
bóbr żubr łoś jeleń dzik borsuk szczur wąż żaba żółw krokodyl słoń żyrafa małpa tygrys pingwin foka wieloryb rekin delfin ośmiornica pająk mucha
komar pszczoła motyl mrówka ślimak orzeł sowa bocian papuga gołąb smok jednorożec duch wampir wiedźma czarodziej różdżka syrena olbrzym krasnal rycerz zbroja miecz
tarcza łuk strzała armata bomba petarda ogień dym popiół świeca lampa latarka żarówka kabel gniazdko wtyczka radio telewizor telefon komputer klawiatura drukarka robot
rakieta kosmos planeta księżyc słońce chmura deszcz śnieg mróz burza piorun wiatr tęcza mgła bałwan sanki narty łyżwy choinka bombka prezent mikołaj
renifer kolęda opłatek karnawał maska konfetti balon fajerwerk zegar budzik kalendarz północ noc poranek zima wiosna lato jesień szkoła tablica kreda ołówek
pióro gumka zeszyt książka gazeta strona okładka mapa globus kompas plan pociąg tramwaj autobus samochód rower samolot helikopter traktor czołg karetka silnik koło
hamulec kierownica opona paliwo tunel rondo znak światła korek_uliczny dworzec lotnisko hotel namiot ognisko wędka haczyk robak sieć lina węzeł drabina młotek gwóźdź śruba
wiertarka piła siekiera łopata taczka wiadro miotła odkurzacz kosz śmieci worek pudełko paczka znaczek koperta poczta sklep kasa rynek teatr kino film scena
aktor rola_główna orkiestra gitara fortepian skrzypce bęben trąbka nuta piosenka mikrofon taniec dyskoteka klub bar kelner kucharz lekarz pielęgniarka strzykawka tabletka plaster policjant
złodziej więzienie krata sędzia młotek_sędziego świadek szpieg agent żołnierz generał prezydent flaga hymn wybory pieniądze podatek kredyt sejf bankomat loteria kostka szachy
wieża goniec pionek puzzle lalka miś klocki huśtawka zjeżdżalnia basen bramka sędzia_boczny medal puchar mecz siatka boks hantle bieg maraton skok spadochron
ksiądz kościół dzwon organy anioł diabeł piekło raj mumia piramida cesarz niewolnik wiking pirat skarb papuga_pirata kowboj indianin hipnoza sen koszmar łóżko poduszka
kołdra materac fotel kanapa szafa półka dywan firanka obraz rama pędzel farba rzeźba muzeum dinozaur jajecznica bliźniak sąsiad teściowa ciotka wujek dziadek`
  .split(/\s+/).filter((x) => !x.includes('_'));
export const OBRAZKI = [...new Set([...'🐶🐱🐭🐰🦊🐻🐼🐯🦁🐮🐷🐸🐵🐔🐧🦆🦉🦇🐺🐗🐴🦄🐝🐛🦋🐌🐞🕷🦂🐢🐍🦎🐙🦑🦀🐡🐬🐳🦈🐊🐘🦒🐪🦔🦦🌵🎄🌴🍁🍄🌻🌹🌍🌙⭐🔥🌈⛄⚡🌊🍎🍋🍌🍉🍇🍓🍒🍍🥥🍅🥕🌽🥔🍞🧀🍳🍔🍕🌭🌮🍿🍩🎂🍫🍭☕🍺🍷🍾⚽🏀🎾🎱🎳🎣🎿🏆🎸🎺🥁🎻🎤🎧🎬🎨🎲🧩🚗🚌🚓🚒🚜🚲🚂🚀🛸⛵⚓🚁🗿🗽🏰🎡⛺🌋🏠💡🔦📱💻📷📺📞⏰💣🔪🔨🔧🧲💊💉🚽🛁🔑🚪🛏🧸🎈🎁✉📦📚✂🔒🎩👑👠👓🧦👻🤖👽🤡💀🧙🧛🧜🧟👶👀👄🧠🦷🦴💍💎💰☂'])].map((x) => (/\p{Emoji_Presentation}/u.test(x) ? x : x + '\ufe0f')); // bez dopisku część ikon byłaby czarno-biała
