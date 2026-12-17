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
