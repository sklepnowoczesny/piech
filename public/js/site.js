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
  const opener = $('[data-menu-open]');
  opener?.addEventListener('click', () => { menu.showModal(); opener.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => opener?.setAttribute('aria-expanded', 'false'));
  $('[data-menu-close]', menu)?.addEventListener('click', () => menu.close());
  $$('a', menu).forEach(a => a.addEventListener('click', () => menu.close()));
  matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches && menu.open) menu.close(); });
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
    film.showModal();
  }));
  $('[data-video-close]', film)?.addEventListener('click', () => film.close());
  film.addEventListener('close', () => frame.replaceChildren());
  film.addEventListener('click', e => { if (e.target === film) film.close(); });
}

// Historia: bez JS widoczna w całości; z JS zwinięta do pierwszych lat
const years = $('#lata');
const more = $('[data-history]');
if (years && more) {
  more.hidden = false;
  const set = open => {
    years.dataset.collapsed = String(!open);
    more.setAttribute('aria-expanded', String(open));
    more.textContent = open ? 'Zwiń historię' : 'Pokaż całą historię';
  };
  set(false);
  more.addEventListener('click', () => {
    const open = years.dataset.collapsed === 'true';
    set(open);
    if (!open) years.scrollIntoView({ block: 'start' });
  });
} else if (years) {
  years.dataset.collapsed = 'false';
}
