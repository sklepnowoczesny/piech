// Wspólne zachowania obu widoków: nagłówek, menu mobilne, film na żądanie, historia.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Nagłówek: linia pod spodem po przewinięciu
const head = $('[data-head]');
if (head) {
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px';
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => head.classList.toggle('is-stuck', !e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe(sentinel);
}

// Menu mobilne (natywny <dialog>: pułapka fokusu i Esc w przeglądarce)
const menu = $('#menu');
if (menu) {
  let opener = null;
  $$('[data-menu-open]').forEach(b => b.addEventListener('click', () => { opener = b; menu.showModal(); b.setAttribute('aria-expanded', 'true'); }));
  menu.addEventListener('close', () => {
    opener?.setAttribute('aria-expanded', 'false');
    if (opener && !menu._nav && getComputedStyle(opener).display !== 'none') opener.focus();
    menu._nav = false;
  });
  $('[data-menu-close]', menu)?.addEventListener('click', () => menu.close());
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu._nav = true; menu.close(); }));
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && menu.open && !opener?.closest('.c-bar')) menu.close(); });
}

// Film: odtwarzacz ładowany dopiero po kliknięciu (youtube-nocookie)
const film = $('#film');
if (film) {
  const frame = $('[data-video-frame]', film);
  $$('[data-video]').forEach(link => link.addEventListener('click', e => {
    if (typeof film.showModal !== 'function') return; // starsze przeglądarki: zwykły link
    e.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.video)}?autoplay=1&rel=0`;
    iframe.title = 'Film o szkółce';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(iframe);
    film._opener = link;
    film.showModal();
  }));
  $('[data-video-close]', film)?.addEventListener('click', () => film.close());
  film.addEventListener('close', () => { frame.replaceChildren(); film._opener?.focus(); });
  film.addEventListener('click', e => { if (e.target === film) film.close(); });
}

// Historia: poziomy pas lat ze strzałkami i paskiem postępu
const years = $('[data-years]');
if (years) {
  const prev = $('[data-years-prev]'), next = $('[data-years-next]'), bar = $('[data-years-bar]');
  const step = () => (years.querySelector('.h-year')?.getBoundingClientRect().width || 320);
  const sync = () => {
    const max = years.scrollWidth - years.clientWidth;
    const p = max > 0 ? years.scrollLeft / max : 1;
    const shown = years.clientWidth / years.scrollWidth;
    bar?.parentElement.style.setProperty('--h-p', String(Math.min(1, shown + p * (1 - shown))));
    if (prev) prev.disabled = years.scrollLeft <= 2;
    if (next) next.disabled = years.scrollLeft >= max - 2;
  };
  prev?.addEventListener('click', () => years.scrollBy({ left: -step() }));
  next?.addEventListener('click', () => years.scrollBy({ left: step() }));
  years.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
}

// Strona główna: liczba pozycji w działach wyliczana z cennika (bez wpisywania na sztywno)
const counts = $('[data-dept-counts]');
if (counts) {
  const plural = n => { const d = n % 10, t = n % 100; return n === 1 ? 'pozycja' : d >= 2 && d <= 4 && !(t >= 12 && t <= 14) ? 'pozycje' : 'pozycji'; };
  fetch('data/rosliny.json').then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(rows => {
    const n = { 6: rows.length };
    for (const r of rows) n[r.dzial] = (n[r.dzial] || 0) + 1;
    $$('[data-count]', counts).forEach(el => { const v = n[el.dataset.count] || 0; el.textContent = v ? `${v} ${plural(v)}` : ''; });
    $$('[data-total]').forEach(el => { el.textContent = String(rows.length); });
    // Podpisy roślin w otwarciu: cena netto z tego samego cennika, po id wiersza
    const pln = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $$('[data-tag]').forEach(tag => {
      const row = rows.find(r => r.id === tag.dataset.tag);
      const out = $('[data-tag-price]', tag);
      if (row && out) out.textContent = `${pln.format(row.netto_gr / 100)} PLN netto`;
    });
  }).catch(() => {});
}

// Wejście do oferty ze strony głównej: katalog ustawi widok na polu i wynikach
const markFromHome = () => { try { sessionStorage.setItem('piech.fromHome', '1'); } catch { /* brak pamięci karty */ } };
$('[data-home-search]')?.addEventListener('submit', markFromHome);
$$('[data-from-home]').forEach(a => a.addEventListener('click', markFromHome));

