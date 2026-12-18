# QA — wyniki rzeczywiście uzyskane (17.12.2026)

Środowisko: lokalny `python3 -m http.server`, strona serwowana z podkatalogu `/public/`, Chromium (Playwright) headless.
Chrome DevTools MCP nie uruchomił się w kontenerze (root, brak X) — Lighthouse uruchomiony z npm (12.8.2) na tym samym Chromium.

## Runda 1 — design

Zrzuty 360, 390, 430, 768, 1024, 1440, 1920 px (góra i cała strona, obie podstrony).
Poprawione: hero na 768 (zdjęcie wypełniało ekran) i 1920 (przyciski poza pierwszym ekranem), wyrównanie lat historii, przepełnienie tabeli przy 1440 (stałe kolumny, ukryta kolumna „Wartość” 761–1100 i 1280–1499 px), łamanie zakresów wysokości w środku, duplikat przycisku „kontakt” w nagłówku, szerokość katalogu względem nagłówka.

## Runda 2 — UX i funkcje

- Scenariusz z CLAUDE.md: Acer z głównej → `oferta.html?s=Acer` (97 pozycji · 50 roślin); 2× Acer campestre C45 + 1× Acer campestre Nanum C15 = **760,00**; po „Abies” i dziale 2: URL `dzial=2&s=Abies`, **3 szt., 760,00**; po odświeżeniu bez zmian; usunięcie pozycji → 160,00; Humpy → 6 osobnych grup; dział 4 bez wyszukiwania → komunikat + link do pełnego cennika; brak wyników → komunikat z akcjami. 0 błędów JS.
- 14 pozycji z działów 1, 2 i 3 (1440 i 390 px): suma w interfejsie = suma z JSON (6837,00, 27 szt.), zachowana po odświeżeniu.
- Sortowanie (5 wariantów) zmienia kolejność i trafia do URL; „Tylko wybrane pozycje” pokazuje 14 wierszy.
- Telefon: arkusz „Moja lista” otwiera się, Esc zamyka, fokus wraca na przycisk. Menu mobilne otwiera się i zamyka.
- Film: iframe youtube-nocookie tworzony dopiero po kliknięciu, usuwany po zamknięciu.
- Klawiatura: kolejność Tab na głównej logiczna, każdy element ma widoczny fokus.
- Poprawione: trafność wyszukiwania (np. „Pinus” najpierw pokazywał Carpinus — teraz nazwy zaczynające się od frazy są pierwsze), chipy filtrów 44 px na telefonie, linki `tel:` z `+48`.
- Pozostałe cele <44 px w katalogu na telefonie: checkboxy (cały label jest klikalny) i linki w treści akapitów (wyjątek WCAG 2.5.8 dla linków w tekście).

## Runda 3 — technika

- Szerokości 360–1920: `scrollWidth == viewport` (brak przewijania w bok), 0 błędów konsoli, 0 nieudanych żądań.
- Linki: 17 lokalnych → HTTP 200, wszystkie w obrębie podkatalogu, kotwice istnieją. 19 zewnętrznych (piech.pl, social, mapy, galerie) pozostawione jako linki.
- Dane: wszystkie 946 wierszy (działy 1/2/3/6) porównane z JSON — nazwa, pojemnik, wysokość, cena: **0 rozbieżności**, 946 unikalnych id. Puste `wysokosc` (byliny) wyświetlane jako „–” z opisem „nie podano” dla czytników.
- Teksty: `materialy/index.txt` 120/121 linii obecne (brak tylko „→” — zastąpiony ikoną przycisku z etykietą), `materialy/oferta.txt` 55/55.
- Lighthouse 12.8.2 (dwa przebiegi mobile):

| Strona | Perf | A11y | Best pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| index mobile | 93–94 | 100 | 100 | 63 | 2,9 s | 0 |
| index desktop | 100 | 100 | 100 | 63 | 0,6 s | 0 |
| oferta mobile | 90–91 | 100 | 100 | 63 | 3,4–3,5 s | 0 |
| oferta desktop | 100 | 100 | 100 | 63 | 0,7 s | 0,019 |

  SEO 63 wynika wyłącznie z audytu `is-crawlable` (celowy `noindex,nofollow`).
  Poprawione w tej rundzie: fonty (podzbiór, Newsreader 132 → 50 kB; mobile perf 82 → 93), CLS oferty 0,081 → 0 (rezerwacja miejsca do czasu wczytania JSON), kontrast licznika „946 pozycji”.

## Runda 4 — poprawki katalogu (17.12.2026)

Serwer HTTP pod ścieżką `/piech/`, Playwright (Chromium), rozmiary 360×800, 390×844, 1440×900, 1920×1080. Wyniki identyczne we wszystkich rozmiarach, 0 błędów w konsoli, brak przewijania w bok.

- „Acer” i „klon”: 97 pozycji, 50 roślin przy każdym z 6 sortowań (przed poprawką cena rosnąco 96, malejąco 95). „klon campestre”: 3.
- C24–C38: 49 pozycji; + 200–300 cm: 25 (15 roślin) przy cenie rosnąco i malejąco; ceny 160,00 → … i 370,00 → … Przejście do iglaków: przyciski „Pokaż wyniki ze wszystkich działów (25)”, „Pokaż cały dział”, kontakt i link do pełnego cennika; instrukcja wpisywania ilości ukryta.
- 2 × C45 + 1 × Nanum C15: 2 pozycje, 3 szt., 760,00 PLN w panelu, pasku, podsumowaniu i formularzu, także po odświeżeniu. Po usunięciu Nanum 2 szt. i 600,00 PLN. 125 szt. → 37 500,00 PLN po odświeżeniu. Po usunięciu ostatniej pozycji dolny pasek znika.
- Skrót „Moja lista” przy sortowaniu: jest przyciskiem, liczy sztuki ze wspólnego stanu, widoczny tylko przy pustej liście od 641 do 1499 px; od 1500 px stały panel, poniżej dolny pasek od pierwszej sztuki.
- Otwarcie listy w połowie katalogu: bez zmiany adresu i bez przewijania tła; zamknięcie przyciskiem i Escape wraca do tej samej pozycji (scrollY bez zmian) z fokusem na wywołującym przycisku. „Przejdź do formularza” jako jedyne przewija do #zamowienie.
- „Wróć do wyników” i „Zamknij” w filtrach: biały tekst na #1e3328. Przyciski w liście: usuń 44×44, +/− 44×45.
- Telefon: wejście `oferta.html?s=Acer` ze strony głównej pokazuje pasek, liczbę wyników i pierwszą pozycję z ceną i ilością (390: 277–430 px, 360: 299–452 px). Wybór działu jako jedna lista z liczbami (puste działy: 0), pasek w dwóch rzędach (wyszukiwanie; „Sortuj” + „Filtry”). Filtry: jeden przewijany obszar, „Pokaż wyniki (49)”, po zatwierdzeniu pierwszy wynik na ekranie, wybór zachowany.
- 1440×900: tabela od 482 px (wcześniej 593), 6 pełnych wierszy wariantów na pierwszym ekranie (wcześniej 4). 1920×1080: 9 wierszy, prawa lista widoczna.

Nie zmieniono położenia wyszukiwarki na stronie głównej: na pierwszym ekranie jest przycisk „Przejdź do oferty”, a wyszukiwarka zostaje w sekcji działów zgodnie z wcześniejszą decyzją o pierwszym ekranie.

## Ograniczenia

- Testy na lokalnym serwerze bez kompresji; na hostingu z gzip/brotli wyniki mogą być lepsze.
- Nie testowano na fizycznych telefonach ani w Safari/Firefox — tylko Chromium z emulacją szerokości.
- Brak pełnej bazy polskich synonimów: wyszukiwanie działa po nazwie łacińskiej, pojemniku i wysokości (bez polskich znaków diakrytycznych w porównaniu).

## Runda 5 (17.12.2026)

Zmiany: kroki formularza (lista → dane → sprawdzenie), pasek z mailem, telefonem i językami, nowa animacja trasy na mapie, ikony działów i serwisów w stopce, bez Pinteresta, wyraźny komunikat o braku sprzedaży wysyłkowej, mniejsze litery w menu mobilnym.

Testy uruchomione lokalnie (Playwright, Chromium) przy 1440×900 i 390×844:
- akceptacja: Acer z głównej, 2× C45 + 1× Nanum, Abies i zmiana działu → 3 szt., 760,00 PLN; odświeżenie; usunięcie pozycji; pusty dział; brak wyników; brak przewijania w bok; brak błędów konsoli;
- formularz: krok 2 bez danych pokazuje podsumowanie błędów i fokus na pierwszym polu; po wypełnieniu krok 3 pokazuje dane, 2 pozycje i 760,00; bez zgody komunikat; ze zgodą komunikat podglądu bez wysyłki; w sessionStorage tylko lista, bez danych formularza;
- główna: liczniki działów 463/202/281, puste działy bez liczby.

Nie testowano: 360 i 768 px w tej rundzie, czytniki ekranu, Safari/Firefox, wydruk na fizycznej drukarce.

## Runda 6 (17.12.2026)

Zmiany:
- mapa: skręt w lewo do szkółki, widoki „Okolica / Dojazd”, S12/S17 z węzłami i droga 874;
- stopka 2009-2026;
- liczby w otwarciu nie wchodzą pod zdjęcie (1280–1920 px);
- link do listy, eksport CSV, podpowiedzi wyszukiwania (główna i oferta), potwierdzenie dodania;
- kod QR z trasą, „Teraz otwarte / zamknięte”, pasek szybkiego kontaktu na telefonie;
- przejścia między stronami (View Transitions).

Testy uruchomione lokalnie (Playwright, Chromium):
- akceptacja (`acc.js`) przy 360×740, 390×844, 768×1024 i 1440×900: Acer z głównej, 2 + 1 szt., Abies i zmiana działu → 3 szt., 760,00 PLN; odświeżenie, usunięcie pozycji, pusty dział, brak wyników, brak przewijania w bok, brak błędów konsoli;
- formularz w trzech krokach przy 1440 i 390: suma 760,00 w kroku 3, komunikat podglądu po „Wyślij”;
- link do listy: skopiowany link otwarty w nowej karcie pokazuje 2 pozycje, 3 szt., 760,00 PLN; „Wczytaj” daje 760,00; w karcie z listą „Dodaj do mojej listy” daje 1520,00;
- CSV: nagłówki, 2 wiersze, suma 3 szt. i 760,00, przecinek dziesiętny, UTF-8 z BOM;
- podpowiedzi: „acer camp” na głównej → wybór strzałką i Enter otwiera ofertę z 3 pozycjami; „klon” w ofercie podpowiada Acer; Esc zamyka listę;
- kod QR odczytany biblioteką zxing-cpp: adres trasy Google Maps do zjazdu;
- axe-core 4 (WCAG 2.1 AA i dobre praktyki) przy 360, 768 i 1440 dla głównej, oferty z wynikami i pustego działu: 0 naruszeń po poprawkach (kontrast wyszarzonych filtrów, górny pasek jako `aside`);
- przejście klawiaturą (Tab) przez pierwsze 45 elementów głównej: kolejność zgodna z układem, fokus widoczny.

Nie testowano: prawdziwego czytnika ekranu (NVDA, VoiceOver), Safari i Firefoxa (View Transitions działają tylko w przeglądarkach na silniku Chromium, inne przechodzą zwykle), skanowania QR telefonem.

## Runda 7 (17.12.2026)

Zmiany:
- lista: zwarte pozycje (około 88 px zamiast około 120 px, 4 pozycje widoczne naraz także na 390 px), bez komunikatu o wysyłce, „Przejdź do formularza” jako główny przycisk, cztery narzędzia w jednym rzędzie z ikoną i podpisem;
- formularz: mały nagłówek, mniejsze odstępy, ten sam pasek narzędzi w kroku 1, stabilne wejście z adresu z `#zamowienie`;
- mniejsze nagłówki sekcji na obu stronach;
- mapa: domyślnie „Dojazd”, „Okolica” na podkładzie z nazwami miejscowości, bez strzałek z daleka; etykieta węzła Kurów Wschód po prawej; mała tabliczka 874 i podpis zjazdu pod drogą.

Testy: akceptacja przy 1440 i 390 (bez zmian w wynikach: 760,00 PLN, odświeżenie, usunięcie, pusty dział, brak wyników, brak błędów), kroki formularza, link do listy i CSV przy 1440 i 1280.

## Runda 8 (17.12.2026)

Zmiany:
- główna: przyklejony pasek sekcji pod nagłówkiem (Oferta, Warunki, O nas, Historia, Galeria, Kontakt) z podświetleniem bieżącej sekcji; „Warunki współpracy” jako dwa kafle z ikonami na komputerze i akordeon na telefonie (tekst bez zmian); pasek lat nad osią historii; galeria w mozaice z delikatnym przybliżeniem po najechaniu; motyw rzędów szkółki między aktualnościami a „O nas”; kolor tła zdjęć przed wczytaniem;
- oferta: skróty nad wynikami (Nowości, Okazy w skrzyniach, Na pniu, Bonsai, Wielopienne) na tych samych filtrach co panel; przyklejone nagłówki rodzajów i alfabet (z boku na komputerze, pasek liter na telefonie); „Do góry” nad paskiem listy; podsumowanie pojemników na liście, w kroku 1 i na wydruku; „Wyślij listę” przez systemowe „Udostępnij” na urządzeniach dotykowych (na komputerze kopiowanie linku jak wcześniej); kod QR z linkiem do listy na wydruku; tryb „Na placu” z dużym tekstem i odhaczaniem (zapis w sessionStorage karty); podbicie licznika listy po dodaniu i widoczny stan wciśnięcia +/−;
- podgląd linku (Open Graph i Twitter): zdjęcie szkółki z lotu ptaka 1200×630, adresy bezwzględne wersji pokazowej;
- poprawka wcześniejszego błędu: przy szerokości od 1500 px dolny pasek listy był widoczny obok bocznej listy.

Testy uruchomione lokalnie (Playwright, Chromium):
- akceptacja (`acc.js`) przy 360×740, 390×844 i 1440×900: Acer z głównej (97 pozycji), 2 + 1 szt. → 760,00 PLN, odświeżenie, usunięcie Nanum → 600,00, 125 szt., pusty dział, brak wyników, brak przewijania w bok, brak błędów konsoli;
- formularz (`r6.js`), podpowiedzi, link i CSV (`r7.js`), lista (`r8.js`): wyniki bez zmian;
- nowe funkcje (`r9.js`) przy 390×844, 768×1024 i 1440×900: pasek sekcji przewija do sekcji z nagłówkiem pod paskiem i podświetla właściwą pozycję; warunki otwarte na komputerze i akordeon na telefonie; klik w rok 2018 pokazuje kartę 2018 i ją zaznacza; skróty zmieniają liczbę wyników (Okazy w skrzyniach 53, Bonsai 38) i adres (`?poj=sk`); alfabet przenosi do „Pachysandra” pod nagłówek tabeli, nagłówek rodzaju zostaje przyklejony; „Do góry” wraca do wyszukiwarki; pojemniki „1 × C15, 2 × C45”; „Na placu”: 1 z 2 zaznaczone zostaje po odświeżeniu; wydruk zawiera pojemniki i kod QR;
- kod QR z wydruku odczytany biblioteką zxing-cpp: link do listy z dwoma pozycjami i ilościami;
- axe-core 4 (WCAG 2.1 AA i dobre praktyki) przy 360, 768 i 1440 dla głównej, oferty z wynikami i pustego działu oraz przy 390 i 1440 dla pełnego katalogu z alfabetem i otwartego trybu „Na placu”: 0 naruszeń po poprawce kontrastu przycisku „Zamknij”.

Nie testowano: systemowego „Udostępnij” na prawdziwym telefonie (w Chromium bez dotyku działa kopiowanie linku), podglądu linku w Messengerze, WhatsAppie i Facebooku (wymaga opublikowanej wersji), skanowania wydrukowanego QR telefonem, czytnika ekranu, Safari i Firefoxa.

## Runda 9 (17.12.2026)

Zmiany:
- główna: po przewinięciu poza hero nagłówek zmniejsza się z 76 do 58 px; na komputerze linki sekcji (Oferta, Warunki, O nas, Historia, Galeria, Kontakt) zastępują w nim menu główne, osobny pasek sekcji usunięty; na telefonie zostaje sam niski nagłówek;
- „Wybierz dział oferty”: jasna sekcja, wyszukiwarka obok nagłówka, działy w siatce 3 × 2 (na telefonie lista), „Wszystkie produkty” wyróżnione;
- „Warunki współpracy”: ciemny pas, nagłówek z lewej, dwie kolumny tekstu z ikoną (zamiast kafli i akordeonu), ten sam układ na głównej i w ofercie; teksty bez zmian;
- oferta na telefonie: pasek w jednym rzędzie (wyszukiwarka + ikony sortowania i filtrów 48 px), z 130 do 68 px; „Do góry” jako sama ikona 44 × 44 px;
- poprawka: skok do litery na telefonie lądował ok. 160 px za nisko (grupy z `content-visibility` zmieniały wysokość po przewinięciu); teraz korekta w kolejnych klatkach.

Testy uruchomione lokalnie (Playwright, Chromium):
- akceptacja (`acc.js`) przy 360×740, 390×844 i 1440×900: Acer z głównej (97), 2 + 1 → 760,00 PLN, odświeżenie, usunięcie Nanum → 600,00, 125 szt., pusty dział, brak wyników, brak przewijania w bok, brak błędów konsoli;
- nowe funkcje (`r10.js`, wersja `r9.js` z linkami w nagłówku) przy 390, 768 i 1440: linki sekcji w nagłówku przewijają pod nagłówek i podświetlają pozycję; rok 2018; skróty; skok do „Pachysandra” pod paskiem (także na telefonie po poprawce); przyklejone rodzaje; „Do góry”; pojemniki; „Na placu”; QR w wydruku;
- axe-core 4 jak w rundzie 8: 0 naruszeń.

Nie testowano: jak w rundzie 8.

## Runda 10 (18.12.2026)

Zmiany:
- jedno menu w nagłówku (Warunki, O nas, Historia, Galeria, Kontakt + Oferta) w otwarciu i po przewinięciu, to samo w ofercie (z adresami `index.html#…`) i w menu mobilnym;
- usunięte „Archiwum aktualności” i motyw przerywanych kresek;
- historia jako pionowa lista lat (rok obok tekstu na komputerze, nad tekstem na telefonie), cztery pierwsze lata widoczne, reszta po „Pokaż całą historię”; usunięte strzałki, pasek postępu i pasek lat;
- stopka jako jeden niski pas (logo, adres, telefon i e-mail, ikony Facebook/Instagram, języki, nota): 164 px na komputerze; mniejszy wiersz „Adres email” w kontakcie;
- hasło w otwarciu skaluje się do szerokości kolumny (jednostki kontenera), bez ucinania „hektarów”;
- film: duży przycisk odtwarzania na zdjęciu w otwarciu; parametry odtwarzacza `rel=0`, `iv_load_policy=3`, `modestbranding=1`, `playsinline=1`; po zakończeniu własna plansza zamiast propozycji YouTube.

Testy uruchomione lokalnie (Playwright, Chromium):
- szerokość linii hasła przy 320, 360, 390, 600, 768, 900, 1023, 1024, 1100, 1200, 1279, 1280, 1366, 1440 i 1920 px: żadna linia nie wychodzi poza kolumnę (przed poprawką przy 1920 px „z 30 hektarów” wystawało o 25 px);
- akceptacja (`acc.js`) przy 360, 390 i 1440: wyniki jak w rundzie 9 (97 wyników, 760,00, 600,00, 125 szt., pusty dział, brak wyników, brak przewijania w bok, 0 błędów);
- `r10.js` przy 390, 768 i 1440: linki menu przewijają pod nagłówek i podświetlają sekcję; „Pokaż całą historię” pokazuje 11 lat i przenosi fokus na 2014; skok do litery; suma 760,00;
- film: adres odtwarzacza z parametrami, plansza końcowa po zasymulowanym zdarzeniu zakończenia, „Obejrzyj ponownie” wczytuje odtwarzacz;
- axe-core: 0 naruszeń (główna, oferta, pusty dział przy 360/768/1440; pełny katalog i „Na placu” przy 390/1440).

Nie testowano: prawdziwego odtworzenia filmu do końca (zdarzenie zakończenia sprawdzone symulacją), Safari, Firefoxa, czytnika ekranu.

## Runda 11 (18.12.2026)

Zmiany: film otwiera się na cały ekran na pełnym ciemnym tle, w największym rozmiarze 16:9, jaki mieści ekran (na telefonie cała szerokość), z „Zamknij” w rogu; klik obok filmu lub Esc zamyka. Przycisk na zdjęciu bez półprzezroczystej ramki: zielony kwadrat z ikoną i pole „Film o szkółce” (na komputerze na środku zdjęcia, na telefonie w lewym górnym rogu).

Testy (Playwright, Chromium): Pixel 7, 360×740 i 1440×900: odtwarzacz 412×232, 360×203 i 1376×774 px; tło nieprzezroczyste (sprawdzone pikselem zrzutu); plansza końcowa po zasymulowanym zakończeniu; Esc zamyka i wraca fokusem na przycisk. Odtwarzacz YouTube wczytuje się i odpowiada na zdarzenia (onReady), ale Chromium bez kodeków nie odtwarza obrazu, więc samego odtwarzania nie sprawdzono. `acc.js` przy 390 i 1440 oraz axe: bez zmian.

## Runda 12 (18.12.2026)

Zmiany: na telefonie bez górnego paska (e-mail, telefon, języki są w menu) i bez małego zdjęcia w otwarciu; godziny jako dwa okresy w ramkach, bieżący z oznaczeniem „teraz”, dzisiejszy wiersz wyróżniony; w otwarciu „Teraz otwarte, do …” tylko w godzinach otwarcia (link do kontaktu).

Testy (Playwright, Chromium, strefa Europe/Warsaw, czwartek 18.12.2026 po południu): przy 390 i 1440 w otwarciu „Teraz otwarte, do 15:30”, wyróżniony wiersz „pon – pt. 7.30 – 15.30” w okresie „W pozostałych miesiącach”; brak przewijania w bok, 0 błędów; `acc.js` przy 390 i axe: bez zmian.

## Runda 13 (18.12.2026)

Zmiany: historia w wariancie A wybranym przez zamawiającego: na komputerze przyklejona kolumna z nagłówkiem i listą lat, wszystkie wpisy obok; na telefonie i tablecie poziomy pasek lat przyklejony pod nagłówkiem; bieżący rok podświetla się przy przewijaniu, klik przenosi do wpisu. Usunięte przypadkowo dodane w rundzie 11 zrzuty testowe `public/acc/` (9 plików PNG, trafiły też na Pages w wersji 3916285).

Testy (Playwright, Chromium) przy 390, 768 i 1440: klik w 2018 zaznacza 2018 i przenosi fokus na wpis; wpis zaczyna się pod paskiem lat (telefon: pasek do 119 px, wpis od 137 px; komputer: wpis 82 px pod górą okna, nagłówek 59 px); przewinięcie strony zmienia zaznaczony rok; brak przewijania w bok, 0 błędów; `acc.js` przy 1440 i axe: bez zmian.

## Runda 14 (18.12.2026)

Przegląd: czterech niezależnych recenzentów (wygląd i ślady szablonu, wytyczne interfejsu, ścieżki klienta na telefonie i firmy na komputerze, teksty interfejsu). Wspólny wniosek: najbardziej „wygenerowane” było otwarcie z dopisanym hasłem i liczbami.

Zmiany:
- otwarcie: „Oferta jesień 2026”, „Przejdź do oferty”, film na zdjęciu; bez dopisanego hasła, zdania i liczb; na telefonie zdjęcie u góry, tytuł pod nim (bez napisu na zdjęciu i bez gradientu); wyszukiwarka mieści się na pierwszym ekranie przy 390 × 844;
- bez animacji wejścia (otwarcie, menu mobilne, przejścia między stronami, przesuwające się strzałki, powiększanie zdjęć w galerii, pulsująca kropka);
- przyciski bez strzałek (strzałka została tylko w przycisku wyszukiwania, jak „→” w oryginale, i w „Wstecz” / „Wróć do wyników”); „Oferta” w nagłówku jako jeden przycisk;
- nagłówek z pełnym tłem (wcześniej półprzezroczysty, tekst prześwitywał przy przewijaniu na telefonie);
- działy na głównej jako lista w dwóch kolumnach zamiast sześciu jednakowych kafli, „Formularz zamówienia - Wszystkie produkty” jako pasek pod listą; w Warunkach bez ikon w ramkach;
- bez kropek „·” w tekstach interfejsu (przecinki, kropki, nawiasy);
- typografia: najmniejszy tekst 14 px (wyjątki: znacznik NEW 12 px, liczniki w kwadratach i napisy na mapie), grubości 400/500/600/700, rozmiary bez wartości bliskich sobie, mniej `!important`, usunięte nieużywane reguły; nazwy łacińskie kursywą na obu stronach; języki małymi literami;
- cele dotyku 44 px: filtry, pola wyboru, skróty nad wynikami, języki, linki w stopce, lista lat, pole w trybie zbierania;
- ujednolicone nazwy: „mojej listy”, „Drukuj” / „Drukuj lub zapisz PDF”, „Wróć do wyników”, „Dane do zamówienia” i „Sprawdź zamówienie” zamiast „Dalej: …”, „Zbieranie na placu” zamiast „Na placu”, przycisk mapy „Włącz przesuwanie i przybliżanie mapy”;
- godziny: „Godziny otwarcia” w menu mobilnym i „Godziny” w dolnym pasku na telefonie; informacja „Teraz otwarte…” w otwarciu prowadzi do godzin;
- ikona Instagrama bez zaokrąglenia;
- formularz kontaktowy w sekcji kontaktu (podgląd bez wysyłki, patrz UZGODNIENIA 33).

Testy (Playwright, Chromium):
- `acc.js` przy 360, 390 i 1440: Acer z głównej 97 wyników, 2 × C45 + 1 × Nanum C15 = 760,00 PLN, po odświeżeniu bez zmian, pusty dział i brak wyników z komunikatami, brak przewijania w bok, 0 błędów;
- `r15.js` (r10 bez nieistniejącego już przycisku historii) przy 390, 768 i 1440: menu prowadzi do sekcji, lista, zbieranie na placu, wydruk z kodem QR, 0 błędów;
- `hist14.js`: historia bez zmian (klik 2018, fokus na wpisie, zaznaczanie przy przewijaniu);
- formularz kontaktowy przy 390: puste pola pokazują trzy błędy i fokus na polu mail; po wypełnieniu komunikat o wyłączonej wysyłce, adres strony bez zmian, brak żądań wysyłających dane;
- dolny pasek na telefonie: 4 pozycje po 98 × 60 px, „Godziny” przewija do bloku godzin (70 px od góry okna);
- axe (wcag2a, wcag2aa, wcag21aa, best-practice): główna, główna z błędami formularza, pusty dział, pełny katalog, zbieranie na placu przy 390 i 1440: 0 naruszeń;
- teksty względem `materialy/*.txt`: brakuje tylko tekstów usuniętych wcześniej na prośbę zamawiającego (UZGODNIENIA 27, 30, 33), „Copyright © 2009-2021” (zmienione na 2026), „→” (ikona strzałki) oraz starej informacji o podglądzie z kropką „·”, zastąpionej kropką.

Nie sprawdzono: Safari, Firefox, czytniki ekranu.

## Runda 15 (18.12.2026)

Zmiana na prośbę zamawiającego: w otwarciu wraca hasło, tym razem z tekstu firmy (UZGODNIENIA 32): „Moda na zieleń, która nie przemija”, oryginalne zdanie „Szkółka Piech to rodzinna firma, która od lat uczy miłości do zieleni.”, przycisk „Przejdź do oferty” i odnośnik „Oferta jesień 2026”. Na komputerze małe zdjęcie z lotu ptaka przy dolnej krawędzi; tekst ma ograniczoną szerokość, żeby nie wchodził pod zdjęcie.

Testy (Playwright, Chromium) przy 1920, 1440, 1280, 1024, 768, 390 i 360: tekst otwarcia nie nachodzi na zdjęcie, brak przewijania w bok; `acc.js` przy 390: Acer 97 wyników, 760,00 PLN także po odświeżeniu, 0 błędów; axe na głównej (także z błędami formularza): 0 naruszeń.

