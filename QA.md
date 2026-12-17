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
