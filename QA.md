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

## Ograniczenia

- Testy na lokalnym serwerze bez kompresji; na hostingu z gzip/brotli wyniki mogą być lepsze.
- Nie testowano na fizycznych telefonach ani w Safari/Firefox — tylko Chromium z emulacją szerokości.
- Brak pełnej bazy polskich synonimów: wyszukiwanie działa po nazwie łacińskiej, pojemniku i wysokości (bez polskich znaków diakrytycznych w porównaniu).
