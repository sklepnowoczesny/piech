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


// Podpowiedzi w wyszukiwarce na głównej: nazwy z tego samego cennika, wybór otwiera wyniki w ofercie
const homeQ = $('#home-q');
if (homeQ) {
  let index = null;
  const load = () => {
    if (load.p) return load.p;
    load.p = Promise.all([import('./podpowiedzi.js'), fetch('data/rosliny.json').then(r => r.json())])
      .then(([m, rows]) => { index = m.buildIndex(rows, { klon: 'acer' }); return m; });
    return load.p;
  };
  homeQ.addEventListener('focus', () => load().then(m => {
    if (homeQ._sug) return;
    homeQ._sug = m.attachSuggest(homeQ, () => index, name => {
      markFromHome();
      location.href = `oferta.html?s=${encodeURIComponent(name)}`;
    }, { dark: true });
    homeQ._sug.update();
  }).catch(() => {}), { once: true });
}

// Godziny: „Teraz otwarte / zamknięte” liczone z godzin na stronie (czas w Polsce, bez świąt)
const now = $('[data-open-now]');
if (now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', weekday: 'short', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).map(p => [p.type, p.value]));
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const mins = Number(parts.hour) * 60 + Number(parts.minute);
  const month = Number(parts.month);
  const toMin = t => { const [h, m] = t.split('.').map(Number); return h * 60 + m; };
  const periods = $$('[data-months]').map(el => ({ el, months: el.dataset.months.split(',').map(Number), hours: el.dataset.hours.split(',').map(r => r.split('-').map(toMin)) }));
  const forMonth = m => periods.find(p => p.months.includes(m));
  const cur = forMonth(month);
  if (cur) {
    cur.el.classList.add('is-now');
    const day = d => (d === 0 ? null : d === 6 ? cur.hours[1] : cur.hours[0]);
    const fmtT = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    const names = ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'];
    const today = day(dow);
    let txt, open = false;
    if (today && mins >= today[0] && mins < today[1]) { open = true; txt = `Teraz otwarte, do ${fmtT(today[1])}`; }
    else {
      let d = dow, when = '';
      if (today && mins < today[0]) when = 'dziś';
      else { do { d = (d + 1) % 7; } while (!day(d)); when = d === (dow + 1) % 7 ? 'jutro' : names[d]; }
      txt = `Teraz zamknięte. Otwieramy ${when} o ${fmtT(day(d)[0])}`;
    }
    now.innerHTML = `<span class="h-now__dot" aria-hidden="true"></span>${txt}<small>Wg godzin podanych poniżej, bez świąt.</small>`;
    now.classList.toggle('is-open', open);
    now.hidden = false;
  }
}

// Szybki kontakt na telefonie: widoczny po przewinięciu otwarcia, schowany przy stopce
const quick = $('[data-quick]');
if (quick) {
  let pastHero = false, atFoot = false;
  const sync = () => document.body.classList.toggle('has-quick', pastHero && !atFoot);
  const hero = $('.h-split'), foot = $('.p-foot');
  if (hero) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(hero);
  if (foot) new IntersectionObserver(([e]) => { atFoot = e.isIntersecting; sync(); }).observe(foot);
}

// Pasek sekcji na głównej: podświetla sekcję, którą właśnie czytasz
const secnav = $('[data-secnav]');
if (secnav) {
  const links = $$('a', secnav);
  const secs = links.map(a => $(a.hash)).filter(Boolean);
  const mark = id => links.forEach(a => {
    const on = a.hash === '#' + id;
    if (on) {
      a.setAttribute('aria-current', 'true');
      const ul = a.closest('ul');
      if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - 24, behavior: 'instant' });
    } else a.removeAttribute('aria-current');
  });
  const seen = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target.id, e.isIntersecting));
    const cur = secs.find(s => seen.get(s.id));
    if (cur) mark(cur.id);
    else if (secs[0].getBoundingClientRect().top > innerHeight * .4) mark('');
  }, { rootMargin: '-35% 0px -60% 0px' });
  secs.forEach(s => io.observe(s));
}

// Warunki współpracy: na komputerze kafle (zawsze otwarte), na telefonie akordeon
const terms = $$('[data-terms] > details');
if (terms.length) {
  const wide = matchMedia('(min-width: 900px)');
  const set = () => terms.forEach((d, i) => {
    const s = $('summary', d);
    if (wide.matches) { d.open = true; s.tabIndex = -1; }
    else { s.removeAttribute('tabindex'); d.open = i === 0; }
  });
  terms.forEach(d => $('summary', d).addEventListener('click', e => { if (wide.matches) e.preventDefault(); }));
  wide.addEventListener('change', set);
  set();
}

// Historia: pasek lat nad osią przenosi do karty wybranego roku
const yearnav = $('[data-yearnav]');
if (yearnav && years) {
  const links = $$('a', yearnav);
  const cards = links.map(a => $(a.hash));
  const horiz = () => getComputedStyle(years).overflowX === 'auto';
  const mark = i => links.forEach((a, j) => { if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  yearnav.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    const card = $(a.hash), i = links.indexOf(a);
    if (horiz()) {
      years.scrollTo({ left: card.offsetLeft - years.offsetLeft - parseFloat(getComputedStyle(years).paddingLeft) });
      const top = years.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .6) years.scrollIntoView({ block: 'center' });
    } else card.scrollIntoView({ block: 'start' });
    mark(i);
    lock = Date.now() + 900;
    card.tabIndex = -1;
    card.focus({ preventScroll: true });
  });
  // bieżący rok: na pasku poziomym pierwsza widoczna karta, na osi pionowej karta w środku ekranu
  let lock = 0;
  const syncH = () => {
    if (!horiz() || Date.now() < lock) return;
    const left = years.scrollLeft, pad = parseFloat(getComputedStyle(years).paddingLeft);
    let best = 0;
    cards.forEach((c, i) => { if (c.offsetLeft - years.offsetLeft - pad - 24 <= left) best = i; });
    if (left >= years.scrollWidth - years.clientWidth - 2) best = Math.max(best, cards.length - 1);
    mark(best);
  };
  years.addEventListener('scroll', syncH, { passive: true });
  const io = new IntersectionObserver(es => {
    if (horiz()) return;
    const vis = es.filter(e => e.isIntersecting);
    if (vis.length) mark(cards.indexOf(vis[0].target));
  }, { rootMargin: '-40% 0px -55% 0px' });
  cards.forEach(c => io.observe(c));
  syncH();
}
