# Design

## Tokeny (public/css/base.css)

- Tło: paper `#f3f4ee`, paper-2 `#e7eadf`, white `#fbfbf8`
- Tekst: ink `#2b2a29` (z logo), ink-2 `#4f524a`
- Zieleń: forest `#1e3328` / `#29443a` / `#355446`, leaf `#8ba723` (z logo), moss `#55691a` (tekst, kontrast ≥4,5:1), leaf-soft `#e3ebc4` (zaznaczone wiersze)
- Brak zaokrągleń, brak gradientów-ozdobników, brak cieni kart.
- Prefiksy klas: `p-` wspólne, `h-` główna, `c-` katalog.

## Typografia

- Newsreader (szeryf, lokalnie, podzbiór znaków: łacina + Latin Extended-A, waga 300–600, oś optyczna przypięta na 36) — nagłówki, nazwy działów, historia.
- Instrument Sans — interfejs, ceny, parametry (cyfry tabelaryczne).
- Nazwy roślin: rodzaj + gatunek kursywą (tylko prezentacja; tekst nazwy bez zmian), NEW jako znacznik.

## Strona główna

Pasek pomocniczy (polityka, social, języki) → nagłówek z menu i przyciskiem „Oferta” → hero: „Oferta jesień 2026” + „Przejdź do oferty” + film na żądanie, zdjęcie z lotu ptaka do krawędzi → pasek: godziny / Jak dojechać? / Jesteś firmą? / Napisz do nas → ciemna sekcja oferty z wyszukiwarką i pięcioma działami + „Formularz zamówienia - Wszystkie produkty” → aktualności (mozaika różnych rozmiarów) → O nas, Misja, Kim jesteśmy? → Historia (zwijana, pierwsze lata widoczne) → Warunki współpracy → Galerie → Kontakt (detal, hurt, eksport) → stopka.

## Katalog (oferta.html)

- Parametry URL: `dzial` (1–6), `s` (szukaj), dodatkowo `sort`, `poj`, `wys`, `forma`, `cmin`, `cmax`, `nowe`.
- Desktop ≥1280: filtry | tabela | Moja lista (trzy kolumny, panele przyklejone). 1024–1279: lista w panelu wysuwanym. <1024: filtry i lista w pełnoekranowych arkuszach, dolny dock z sumą.
- Telefon ≤760: wiersz = nazwa nad parametrami, cena i ilość obok siebie, przyciski ±1 44–46 px, pole liczby do wpisania.
- Warianty tej samej nazwy grupowane wizualnie (wspólna komórka nazwy), ale każdy wiersz ma własne `id` — pozycje nigdy nie są łączone.
- Filtry pojemnika / wysokości / formy / ceny liczone lokalnie z tekstu pól. Wysokość pomija zakresy pnia (Pa) i obwody (Ø).
- Puste działy 4 i 5: komunikat, kontakt i link do pełnego cennika. Brak wyników: przyciski „wszystkie działy”, „wyczyść wyszukiwanie”, „wyczyść filtry”.
- Pamięć: `sessionStorage` (bieżąca karta). Formularz: nieaktywny podgląd, bez wysyłki.

## Ruch

Jedna sekwencja wejścia hero (odsłonięcie zdjęcia, podniesienie tytułu). Reszta tylko w odpowiedzi na działania. `prefers-reduced-motion` wyłącza animacje.
