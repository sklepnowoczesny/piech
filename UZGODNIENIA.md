# Do uzgodnienia z klientką

Pytania z `materialy/DO-UZGODNIENIA.md` (bez zmian w treściach):

1. Godziny: górna sekcja 17:30, kontakt poza IV, V, VI, IX — 15:30. Które pokazywać? Potwierdzić wjazd na mapie (link dojazdu prowadzi na ul. Puławska 40, Kurów).
2. „Oferta jesień 2026” i wrześniowe targi vs galeria „Oferta 2027” — co jest aktualne?
3. „xx” przy powierzchni chłodni (2018), stopka „2009-2021”, zwrot „Zezwalam zgodę” — pozostawione bez zmian.
4. Działy „Trawy ozdobne i byliny” i „Krzewy liściaste z gołym korzeniem” bez pozycji — czasowo? (Nie przenoszono pozycji z „Byliny”.)
5. Kto i z jakiego pliku aktualizuje cennik; potwierdzenie, że ceny to hurtowe netto i dla kogo.
6. Docelowa obsługa formularza, adres testowy, polityka prywatności, zgoda na materiały. Śledzenie i wysyłka nie są podłączone.

Nowe, wynikające z projektu:

7. Filtr „Forma”: „Pa” opisano jako „Na pniu (Pa)”, „Ø” jako „Z obwodem pnia” — potwierdzić nazewnictwo.
8. Przedziały pojemników (C2–C3 … C45 i większe, skrzynie, P9/B+C) i wysokości (do 50 … ponad 300 cm) — czy odpowiadają praktyce sprzedaży?
9. Liczby pozycji przy działach na głównej są wpisane ręcznie — aktualizować razem z cennikiem.
10. Menu: oryginalne „galeria”, „kontakt” małą literą — w wyświetleniu pierwsza litera wielka (CSS), tekst w kodzie bez zmian. Akceptowalne?
11. Dodano nagłówek sekcji „Historia” (etykieta interfejsu).
12. Linki `tel:` poprawiono na format `+48…` (oryginał `tel:48…` nie dzwoni poprawnie z telefonu). Widoczne numery bez zmian.
13. Repozytorium `sklepnowoczesny/piech` jest **publiczne**, START.txt zalecał prywatne. GitHub Pages z niego będzie publicznie dostępne (noindex nie blokuje dostępu). Rozważyć repo prywatne (Pages w prywatnym wymaga płatnego planu) albo hosting z hasłem.
14. Plik cennika przeniesiono do `public/data/rosliny.json`.
15. Mapa dojazdu (główna, sekcja „Dojazd”): trasa z drogi 874 na północ wyznaczona z danych OpenStreetMap (droga dojazdowa ok. 440 m, teren „Szkółka Piech”). Oryginalne GPS ze strony (N 51°23’28,7″ E 22°09’27,0″) leży na tej drodze. Potwierdzić z właścicielką: miejsce zjazdu, wjazd na teren, treść 3 kroków dojazdu i ostrzeżenie o nawigacji przez pola. „Jak dojechać?” prowadzi teraz do mapy; przycisk Google Maps nawiguje do zjazdu z drogi 874, nie do pinezki przy drodze.
16. Podkłady mapy: zdjęcia Esri World Imagery i OpenStreetMap, ładowane dopiero przy przewinięciu do mapy (dostawcy kafelków widzą adres IP odwiedzającego). Do wersji produkcyjnej: konto ArcGIS Location Platform z kluczem API (warunki Esri dla użytku komercyjnego) albo inny dostawca z kluczem (np. MapTiler, Mapbox). Wpis w polityce prywatności.
17. Lepiej poprawić też pinezkę w Profilu Firmy w Google (przenieść na teren szkółki, dodać drogę dojazdową w Google Maps przez „Zgłoś problem / Dodaj brakującą drogę”), bo nawigacja Google korzysta z tej pinezki.
18. Mapa: po drodze dojazdowej trasa skręca w lewo polną drogą wzdłuż szkółki (OSM) do placu przy zabudowaniach, a logo stoi nad końcem trasy. Do potwierdzenia: czy wjazd na plac jest właśnie tam i czy kierowców prowadzić tą drogą. Opis kroku 3 („skręć w lewo i jedź ok. 130 m…”) dopisano w projekcie.
19. Mapa, widok „Okolica”: S12/S17 Puławy – Lublin z węzłami Kurów Zachód i Kurów Wschód oraz droga 874 (przebiegi z OSM, uproszczone). Do ustalenia: z którego węzła polecać zjazd (od Puław i od Lublina), żeby dopisać to do kroków dojazdu.
20. Stopka: rok zmieniony z „2009-2021” na „2009-2026” na prośbę zamawiającego.
21. „Teraz otwarte / zamknięte” liczone w przeglądarce z godzin na stronie (czas polski), bez świąt i dni wolnych. Do akceptacji albo podania listy dni wolnych.
22. Link do listy (`oferta.html?lista=…`) zawiera tylko identyfikatory pozycji i ilości. Po zmianie cennika (nowe id) stare linki pokażą tylko pozycje, które nadal istnieją.
23. Kod QR przy mapie prowadzi do tego samego celu, co przycisk „Prowadź do zjazdu w Google Maps”. Po zmianie celu trzeba wygenerować nowy plik `media/qr-trasa.svg`.
24. Podgląd linku (Open Graph): `og:image` i `og:url` muszą być adresami bezwzględnymi, więc wpisano adres wersji pokazowej (`https://sklepnowoczesny.github.io/piech/`). Przed publikacją na docelowej domenie zmienić je w `index.html` i `oferta.html`. Zdjęcie: `media/og-piech.jpg` (szkółka z lotu ptaka).
25. Nowe etykiety interfejsu do akceptacji: skróty „Okazy w skrzyniach”, „Na pniu”, „Wielopienne”; tryb „Na placu”; „Wyślij listę”; „Pojemniki:”; pasek sekcji „Oferta, Warunki, O nas, Historia, Galeria, Kontakt”.
26. Kod QR na wydruku listy prowadzi do tej samej strony z zapisaną listą. Generator kodu QR (qrcode-generator, licencja MIT) jest w `vendor/qrcode/` i ładuje się dopiero przy wydruku lub po dodaniu pozycji.
27. Na prośbę zamawiającego usunięto z głównej „Archiwum aktualności” z tekstami „Oferta jesień 2026” oraz „Zieleń to Życie 2026, 3-5 września, Do zobaczenia w Warszawie!, zielentozycie.pl”. Brief wymienia nazwę sezonu w otwarciu. Do potwierdzenia z właścicielką, czy te teksty mają wrócić.
28. Menu w nagłówku, w menu mobilnym i na obu stronach ma jedną listę: „Warunki, O nas, Historia, Galeria, Kontakt” oraz przycisk „Oferta”. Oryginalne pozycje „Strona główna, O nas, galeria, kontakt” zostały tylko w menu mobilnym („Strona główna”) i pod logo. Stopka nie ma już osobnego menu ani dużego odnośnika „Przejdź do oferty”. Nagłówki „Menu, Kontakt, Obserwuj, Język” zostały dostępne tylko dla czytników ekranu.
29. Film: odtwarzacz YouTube (youtube-nocookie) z ukrytymi adnotacjami i podobnymi filmami ograniczonymi do kanału szkółki (`rel=0`). Po zakończeniu filmu strona zamyka odtwarzacz i pokazuje własną planszę „Obejrzyj ponownie / Przejdź do oferty”, więc proponowane filmy nie pojawiają się. YouTube nie pozwala ukryć logo ani paska z propozycjami po pauzie.
30. Godziny: krótki zapis „pn.-pt. 7:30-17:30 sb. 7:30-13:30” powtarzał godziny z okresu IV, V, VI, IX, więc w sekcji kontaktu zostały tylko pełne zapisy obu okresów (bez zmian w tekście). Bieżący okres ma oznaczenie „teraz”, a dzisiejszy wiersz jest wyróżniony. W otwarciu strony pojawia się „Teraz otwarte, do …” tylko w godzinach otwarcia (bez świąt). Do potwierdzenia, czy krótki zapis ma wrócić.
31. Na telefonie (poniżej 760 px) nie ma górnego paska z e-mailem i językami. E-mail, telefon i języki są w menu. Poniżej 1024 px nie ma też małego zdjęcia „Szkółka z lotu ptaka” w otwarciu, a jego link jest w galerii.
32. Otwarcie strony głównej (propozycja do akceptacji właścicielki): hasło „Moda na zieleń, która nie przemija” to skrót zdania z historii firmy („…do mody na zieleń, która nigdy nie powinna przeminąć”), pod nim oryginalne zdanie z „Kim jesteśmy?”: „Szkółka Piech to rodzinna firma, która od lat uczy miłości do zieleni.” Obok przycisku „Przejdź do oferty” jest nazwa sezonu „Oferta jesień 2026”. Według zamawiającego docelowo powinna to być „Oferta 2027”, która jeszcze nie jest gotowa. Do podmiany po jej publikacji. Wcześniejsze hasło „Rośliny z 30 hektarów w Kurowie” i liczby (30 ha, 946, 1999) zostały usunięte.
33. Na prośbę zamawiającego na głównej jest formularz kontaktowy (imię i nazwisko, mail, telefon, wiadomość, oryginalna zgoda). W wersji pokazowej nic nie jest wysyłane ani zapisywane. Po kliknięciu „Wyślij” strona pokazuje „Podgląd projektu. Wysyłka wiadomości jest wyłączona.” oraz adres e-mail i telefon. Do decyzji, czy formularz ma działać po wdrożeniu (wymaga obsługi po stronie serwera). Tekstów „Napisz do nas” i „Piech Pinterest” zamawiający nie chce na stronie.
34. „NIE PROWADZIMY SPRZEDAŻY WYSYŁKOWEJ.” jest raz na każdej stronie, w Warunkach współpracy (tak jak w oryginale), jako pogrubiony akapit. Dodatkowe powtórzenia przy wyszukiwarce i w krokach formularza zamówienia zostały usunięte.
35. Działy 4 i 5 mają na głównej podpis „brak w cenniku”, a w ofercie licznik 0. Podpis dotyczy tylko pliku cennika, nie stanu roślin na placu.
