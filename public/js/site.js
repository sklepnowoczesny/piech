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

// Film: odtwarzacz ładowany dopiero po kliknięciu (youtube-nocookie), bez proponowanych filmów na końcu
const film = $('#film');
if (film) {
  const frame = $('[data-video-frame]', film);
  const YT = 'https://www.youtube-nocookie.com';
  let vid = '', poll = 0;
  const play = () => {
    const q = new URLSearchParams({ autoplay: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, playsinline: 1, color: 'white', enablejsapi: 1, origin: location.origin });
    const iframe = document.createElement('iframe');
    iframe.src = `${YT}/embed/${encodeURIComponent(vid)}?${q}`;
    iframe.title = 'Film o szkółce';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    // prośba o zdarzenia odtwarzacza (bez zewnętrznego skryptu API), powtarzana aż odtwarzacz odpowie
    iframe.addEventListener('load', () => {
      let n = 0;
      clearInterval(poll);
      poll = setInterval(() => {
        if (++n > 40 || !iframe.isConnected) { clearInterval(poll); return; }
        iframe.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT);
      }, 250);
    });
    frame.replaceChildren(iframe);
  };
  // po zakończeniu własna plansza zamiast proponowanych filmów YouTube
  const ended = () => {
    const end = document.createElement('div');
    end.className = 'p-video__end';
    end.innerHTML = '<button type="button" class="p-btn p-btn--leaf" data-video-again><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/></svg>Obejrzyj ponownie</button><a class="p-btn p-video__go" href="oferta.html">Przejdź do oferty</a>';
    frame.replaceChildren(end);
    const again = $('[data-video-again]', end);
    again.addEventListener('click', play);
    again.focus();
  };
  addEventListener('message', e => {
    if (e.origin !== YT || !film.open) return;
    let d;
    try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (!d) return;
    clearInterval(poll);
    const state = d.event === 'onStateChange' ? d.info : d.event === 'infoDelivery' ? d.info?.playerState : undefined;
    if (state === 0) ended();
  });
  $$('[data-video]').forEach(link => link.addEventListener('click', e => {
    if (typeof film.showModal !== 'function') return; // starsze przeglądarki: zwykły link
    e.preventDefault();
    vid = link.dataset.video;
    play();
    film._opener = link;
    film.showModal();
  }));
  $('[data-video-close]', film)?.addEventListener('click', () => film.close());
  film.addEventListener('close', () => { clearInterval(poll); frame.replaceChildren(); film._opener?.focus(); });
  film.addEventListener('click', e => { if (e.target === film || e.target.classList.contains('p-video__stage')) film.close(); });
}

// Historia: lista lat obok wpisów, bieżący rok podświetlany przy przewijaniu
const yearnav = $('[data-yearnav]');
if (yearnav) {
  const links = $$('a', yearnav);
  const cards = links.map(a => $(a.hash));
  let lock = 0, last = -1;
  const mark = i => { if (i === last) return; last = i; links.forEach((a, j) => {
    if (i === j) {
      a.setAttribute('aria-current', 'true');
      const ol = a.closest('ol');
      if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: a.offsetLeft - ol.clientWidth / 2 + a.offsetWidth / 2, behavior: 'instant' });
    } else a.removeAttribute('aria-current');
  }); };
  yearnav.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    const i = links.indexOf(a), card = cards[i];
    lock = Date.now() + 900;
    mark(i);
    card.tabIndex = -1;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'start' });
    history.replaceState(null, '', a.hash);
  });
  const seen = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target, e.isIntersecting));
    if (Date.now() < lock) return;
    const i = cards.findIndex(c => seen.get(c));
    if (i >= 0) mark(i);
  }, { rootMargin: '-30% 0px -60% 0px' });
  cards.forEach(c => io.observe(c));
  mark(0);
}

// Strona główna: liczba pozycji w działach wyliczana z cennika (bez wpisywania na sztywno)
const counts = $('[data-dept-counts]');
if (counts) {
  const plural = n => { const d = n % 10, t = n % 100; return n === 1 ? 'pozycja' : d >= 2 && d <= 4 && !(t >= 12 && t <= 14) ? 'pozycje' : 'pozycji'; };
  fetch('data/rosliny.json').then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(rows => {
    const n = { 6: rows.length };
    for (const r of rows) n[r.dzial] = (n[r.dzial] || 0) + 1;
    $$('[data-count]', counts).forEach(el => { const v = n[el.dataset.count] || 0; el.textContent = v ? `${v} ${plural(v)}` : 'brak w cenniku'; el.classList.toggle('is-zero', !v); });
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
    // bieżący okres i dzisiejszy wiersz godzin
    $('.h-period__when', cur.el)?.insertAdjacentHTML('beforeend', ' <span class="h-period__tag">teraz</span>');
    const row = dow === 0 ? null : $(`[data-day="${dow === 6 ? 'sat' : 'wk'}"]`, cur.el);
    row?.classList.add('is-today');
    // w otwarciu strony: dyskretna informacja tylko wtedy, gdy szkółka jest otwarta
    const heroOpen = $('[data-open-hero]');
    if (heroOpen && open) {
      heroOpen.innerHTML = `<span class="h-now__dot" aria-hidden="true"></span>${txt}`;
      heroOpen.hidden = false;
    }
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

// Główna: po zejściu z otwarcia niższy nagłówek, a w nim linki do sekcji zamiast menu
const heroEl = $('.p-home .h-split');
if (heroEl) {
  new IntersectionObserver(([e]) => {
    document.documentElement.classList.toggle('p-compact', !e.isIntersecting && e.boundingClientRect.top < 0);
  }, { rootMargin: '-90px 0px 0px 0px' }).observe(heroEl);
}

// Formularz kontaktowy: podgląd. Nic nie jest wysyłane ani zapisywane.
const cform = $('[data-contact-form]');
if (cform) {
  const f = n => cform.elements[n];
  const err = (n, id, txt) => { const e = document.getElementById(id); e.textContent = txt; f(n).setAttribute('aria-invalid', txt ? 'true' : 'false'); return !txt; };
  cform.addEventListener('submit', e => {
    e.preventDefault();
    const out = $('[data-contact-msg]', cform);
    out.hidden = true;
    const mail = f('email').value.trim(), phone = f('phone').value.trim();
    const okMail = err('email', 'ce-email', !mail && !phone ? 'Podaj mail albo telefon.' : mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail) ? 'Sprawdź adres mail.' : '');
    const okMsg = err('msg', 'ce-msg', f('msg').value.trim() ? '' : 'Wpisz wiadomość.');
    const okRodo = err('rodo', 'ce-rodo', f('rodo').checked ? '' : 'Zaznacz zgodę na przetwarzanie danych.');
    if (!(okMail && okMsg && okRodo)) { cform.querySelector('[aria-invalid="true"]')?.focus(); return; }
    out.innerHTML = '<p><strong>Podgląd projektu. Wysyłka wiadomości jest wyłączona.</strong></p><p>Ta wiadomość nie została wysłana. Napisz na <a href="mailto:piech@piech.pl">piech@piech.pl</a> lub zadzwoń: <a href="tel:+48572011275">+48 572 011 275</a>.</p>';
    out.hidden = false;
  });
}
