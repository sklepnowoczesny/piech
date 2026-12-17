# Szkółka Piech — nowy layout (wersja pokazowa)

Statyczna strona: główna (`index.html`) i katalog roślin (`oferta.html?dzial=…&s=…`).
Czysty HTML, CSS i JavaScript (moduły ES), dane w JSON. Bez WordPressa, npm na produkcji, PHP, bazy, analityki i zewnętrznych fontów.

## Struktura

```
public/              ← to wgrywasz na hosting (i tylko to publikuje GitHub Pages)
  index.html         strona główna
  oferta.html        katalog: działy 1–6, wyszukiwarka, filtry, Moja lista, podgląd formularza
  data/rosliny.json  cennik (946 wariantów, migawka 17.12.2026)
  css/               base.css (tokeny, nagłówek, stopka), home.css, katalog.css
  js/                site.js (menu, film, historia), katalog/{data,store,main}.js
  media/             zoptymalizowane zdjęcia AVIF/WebP/JPEG, ikony, logo
  fonts/             Newsreader, Instrument Sans (woff2, OFL, licencje obok)
  robots.txt, .htaccess, .nojekyll
materialy/           materiały źródłowe i teksty kontrolne (nie publikować)
tools/               optimize-images.py — generuje public/media z materialy/media-oryginaly
RESEARCH.md, DESIGN.md, QA.md, UZGODNIENIA.md
```

## Uruchomienie lokalne

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Otwórz http://127.0.0.1:8080/ . Dwuklik w plik HTML zablokuje wczytanie JSON.

Test działania w podkatalogu (jak na hostingu `/piech-demo/` lub GitHub Pages `/piech/`):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

i otwórz http://127.0.0.1:8080/public/ . Wszystkie ścieżki są względne.

## Wgranie na zwykły hosting

1. Utwórz osobny katalog, np. `public_html/piech-demo/` (HTTPS).
2. Skopiuj **zawartość** `public/` (razem z ukrytymi `.htaccess`, `.nojekyll`).
3. Serwer musi zwracać `data/rosliny.json` jako `application/json` (`.htaccess` to ustawia na Apache).
4. Jeśli podgląd ma być prywatny, włącz hasło w panelu hostingu — `noindex` nie blokuje dostępu.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` publikuje wyłącznie `public/` po każdym pushu na `main`
(oraz ręcznie: Actions → Deploy → Run workflow). Przed publikacją sprawdza, że JSON ma 946 wierszy, wymagane pliki istnieją i obie strony mają `noindex,nofollow`.

Jednorazowo w repozytorium: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Adres: `https://sklepnowoczesny.github.io/piech/`.

Uwaga: GitHub Pages z publicznego repozytorium jest dostępne dla każdego, kto zna adres. `noindex,nofollow` i `robots.txt` zniechęcają wyszukiwarki, ale nie chronią dostępu.

## Aktualizacja cennika

Podmień `public/data/rosliny.json` (pola: `id`, `dzial`, `nazwa`, `pojemnik`, `wysokosc`, `netto_gr` — cena w groszach, liczba całkowita).
Liczby przy działach na stronie głównej są wpisane w `index.html` — zaktualizuj je razem z plikiem.
Klucz pamięci wyboru w karcie: `piech.demo.20261217` w `js/katalog/store.js` — zmień przy nowym cenniku, aby stare wybory się nie przenosiły.

## Zdjęcia

```bash
pip install pillow pillow-avif-plugin
python3 tools/optimize-images.py
```
