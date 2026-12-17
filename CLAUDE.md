# Szkółka Piech w Kurowie • brief dla Claude Code

Wykonaj nowy layout PL dla klientki Michała Golucha (DwaKliki). Edytuj tylko public/. Znajdziesz tam działającą bazę z oryginalną treścią. Zmień kompozycję, typografię, CSS i interakcje tak, by projekt był gotowy do pokazania. Nie dopisuj podpisu wykonawcy. Nie publikuj zmian ani nie łącz się z serwerem klientki.

## Zakres i źródła

Dwa widoki. Na oryginalnym https://piech.pl/ oferta zaczyna się w #oferta. Zostaw skrót tej sekcji na głównej. Pełny katalog https://piech.pl/wszystkie-produkty/ oraz kategorie obsłuż w jednym oferta.html z parametrami dzial i s. Pozostałe galerie, polityka prywatności, wersje językowe i serwisy zewnętrzne pozostają linkami. Nie twórz innych podstron.

- Treści biznesowe zachowaj słowo w słowo, łącznie z pisownią, liczbami, historią firmy, godzinami, warunkami i tekstem zgody. Możesz zmienić kolejność, podział wierszy i położenie sekcji. Dodawaj tylko niezbędne polskie etykiety interfejsu, komunikaty dostępności i informację o podglądzie. Bez nowych sloganów, opinii, rabatów, statystyk i obietnic dostępności.
- Przed pracą przeczytaj materialy/index.txt i oferta.txt. To kontrolny zapis tekstów wersji startowej. Dane produktów są oddzielnie w public/rosliny.json. Źródłowe adresy i nazwy plików są w materialy/linki.json, dzialy.json i media.json. Link do mapy oraz link przy zgodzie w bazie mają już poprawione cele. Wątpliwości właścicielki zbierz osobno, zgodnie z materialy/DO-UZGODNIENIA.md.
- Użyj lokalnego logo Piech, ikon i fotografii. Sprawdź obrazy przed kadrowaniem. Optymalizuj kopie, zachowaj proporcje i ustaw wymiary. Nie przypisuj zdjęć ogólnych do konkretnych odmian. Film otwieraj na żądanie. Nie importuj kodu WordPressa, skryptów śledzących ani zewnętrznych fontów.

## Kierunek wizualny

Zaprojektuj stronę rodzinnej szkółki w stylu współczesnego katalogu ogrodniczego. Spokojna zieleń nawiązująca do logo, jasne naturalne tło i ciemny czytelny tekst. Duże zdjęcia nasadzeń, nagłówki z charakterem, prosta typografia cen i rozmiarów. Unikaj jednakowych kafelków w każdej sekcji, gradientowych ozdobników, małych napisów na zdjęciach i nadmiaru animacji. Na telefonie zaprojektuj układ od początku.

### Główna

1. Logo, krótkie menu, wejście do oferty i kontakt. Języki i social media mogą trafić do menu pomocniczego. Zachowaj odnośniki do sekcji.
2. Szeroka fotografia szkółki, oryginalna nazwa sezonu, przycisk „Przejdź do oferty” i film. W pierwszym widoku liczy się możliwość przejścia do roślin.
3. Dobrze widoczna wyszukiwarka prowadząca do wyników w ofercie. Pięć działów i pełny formularz. Wyraźny dostęp do godzin, mapy, informacji dla firm i kontaktu.
4. Rozmieść pozostałe aktualności i odsyłacze. Zachowaj Misję, Kim jesteśmy?, wszystkie lata historii, warunki współpracy, cztery galerie, sprzedaż detaliczną i hurtową, eksport i stopkę. Historia może być rozwijana. Zachowaj czytelność długich akapitów.

### Oferta

- Wybór działu z widoczną aktywną pozycją, pole wyszukiwania i łatwy powrót do wszystkich produktów. Tekst oryginalnej nawigacji działów brzmi „Przejdź do innego działu”. Filtry pojemnika i ceny możesz dodać lokalnie.
- Desktop ma ułatwiać porównywanie wierszy. Użyj wyrównanych kolumn, czytelnych nagłówków i wyraźnego oznaczenia wybranych pozycji. Na telefonie nazwa nad parametrami, cena i ilość obok siebie. Przyciski dotykowe przynajmniej 44 px. Pozostaw możliwość wpisania liczby sztuk.
- Zachowaj sumę, filtrowanie, pełną listę wybranych pozycji oraz pamięć w bieżącej karcie. Pozwól łatwo wrócić z listy do wyników. Puste działy muszą mieć komunikat i drogę do pełnego cennika. Brak pozycji w pliku nie oznacza braku towaru na placu.
- Zachowaj pola i teksty formularza jako nieaktywny podgląd. Nie zbieraj danych kontaktowych, nie wysyłaj zapytań i nie symuluj sukcesu. Bez płatności i dostaw. Nie dodawaj kont ani backendu.

## Dane i test odbioru

Wiersz ma własne id. dzial 1, 2 i 3 oznaczają odpowiednio 463, 202 i 281 wariantów. 4 i 5 są puste. 6 to widok całości. Pole nazwa zawiera też oznaczenia NEW i numery okazów. Zachowaj je w całości. wysokosc jest tekstem zawierającym również formę i obwód. netto_gr to liczba całkowita w groszach. Sumuj grosze, prezentuj PLN netto. Nie łącz pozycji po nazwie. Cennik jest migawką z 17.12.2026. Pełna baza polskich synonimów nie jest dostępna.

Uruchom według START.txt. Sprawdź 360, 390, 768 i 1440 px, brak przewijania w bok, fokus, menu i użycie klawiatury. Wyszukaj Acer ze strony głównej. Dodaj dwie sztuki Acer campestre C45 i jedną Acer campestre Nanum C15. Po wyszukaniu Abies i zmianie działu mają zostać 3 sztuki i 760,00 PLN. Sprawdź odświeżenie, usunięcie pozycji, oddzielne sosny Humpy 41 i 66, pustą kategorię, brak wyników oraz działanie linków w podkatalogu. Porównaj końcowe teksty z plikami kontrolnymi.

Oddaj gotową zawartość public/ do wgrania na zwykły hosting HTTPS. Używaj względnych ścieżek. Wersja pokazowa ma zachować noindex,nofollow. Opisz przeprowadzone testy i ograniczenia.
