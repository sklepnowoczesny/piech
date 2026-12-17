// Katalog roślin — wyszukiwanie, filtry, grupowanie wariantów, lista wybranych.
import { DZIALY, POJ, WYS, FORMA, ALIASES, normalize, prepare, splitBotanical } from './data.js';
import * as store from './store.js';
import { attachSuggest, buildIndex } from '../podpowiedzi.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = g => fmt.format(g / 100);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, one, few, many) => {
  const d = n % 10, t = n % 100;
  if (n === 1) return one;
  return d >= 2 && d <= 4 && !(t >= 12 && t <= 14) ? few : many;
};
const CHUNK = 60;

// ---------- Stan widoku ------------------------------------------------------
const state = {
  dzial: '6', q: '', sort: 'nazwa',
  poj: new Set(), wys: new Set(), forma: new Set(),
  cmin: null, cmax: null, nowe: false, only: false,
};
let plants = [], byId = new Map(), limit = CHUNK, lastGroups = [];

const el = {
  q: $('#q'), clearQ: $('[data-clear-q]'), sort: $('#sort'),
  cmin: $('#cmin'), cmax: $('#cmax'), nowe: $('#nowe'), only: $('#only'),
  table: $('[data-table]'), caption: $('[data-caption]'), empty: $('[data-empty]'),
  count: $('#count'), chips: $('[data-chips]'), next: $('#next'),
  filtersPanel: $('[data-filters]'), filtersHome: $('[data-filters-home]'),
  listPanel: $('[data-list]'), listHome: $('[data-list-home]'),
  listItems: $('[data-list-items]'), listEmpty: $('[data-list-empty]'), listFoot: $('[data-list-foot]'),
  listMeta: $('[data-list-meta]'), total: $('[data-total]'), suma: $('#suma'), listMsg: $('[data-list-msg]'),
  summary: $('[data-summary]'), dockCount: $('[data-dock-count]'), dockTotal: $('[data-dock-total]'),
  filterCount: $('[data-filter-count]'), newCount: $('[data-new-count]'), announce: $('[data-announce]'),
  sheetFilters: $('#sheet-filters'), sheetList: $('#sheet-list'),
  barList: $('[data-bar-list]'), barListN: $('[data-bar-list-n]'), showN: $('[data-show-n]'),
  deptPick: $('[data-dept-pick]'), deptCur: $('[data-dept-cur]'), info: $('[data-info]'),
  orderMeta: $('[data-order-meta]'), orderMsg: $('[data-order-msg]'), orderActions: $('[data-order-actions]'),
  recapMeta: $('[data-recap-meta]'), recapTotal: $('[data-recap-total]'), orderForm: $('[data-order-form]'),
};

const parsePLN = v => {
  const s = String(v || '').replace(/\s|zł|pln/gi, '').replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
};

function readURL() {
  const u = new URLSearchParams(location.search);
  state.dzial = /^[1-6]$/.test(u.get('dzial') || '') ? u.get('dzial') : '6';
  state.q = u.get('s') || '';
  state.sort = [...el.sort.options].some(o => o.value === u.get('sort')) ? u.get('sort') : 'nazwa';
  const set = (k, allowed) => new Set((u.get(k) || '').split(',').filter(v => allowed.some(a => a.id === v)));
  state.poj = set('poj', POJ); state.wys = set('wys', WYS); state.forma = set('forma', FORMA);
  state.cmin = parsePLN(u.get('cmin')); state.cmax = parsePLN(u.get('cmax'));
  state.nowe = u.get('nowe') === '1';
}

function writeURL(push = false) {
  const u = new URLSearchParams();
  if (state.dzial !== '6') u.set('dzial', state.dzial);
  if (state.q.trim()) u.set('s', state.q.trim());
  if (state.sort !== 'nazwa') u.set('sort', state.sort);
  for (const k of ['poj', 'wys', 'forma']) if (state[k].size) u.set(k, [...state[k]].join(','));
  if (state.cmin != null) u.set('cmin', String(state.cmin / 100));
  if (state.cmax != null) u.set('cmax', String(state.cmax / 100));
  if (state.nowe) u.set('nowe', '1');
  const qs = u.toString();
  const url = location.pathname + (qs ? '?' + qs : '') + location.hash;
  if (url !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState'](null, '', url);
}

function syncControls() {
  el.q.value = state.q;
  el.clearQ.hidden = !state.q;
  el.sort.value = state.sort;
  el.cmin.value = state.cmin != null ? String(state.cmin / 100).replace('.', ',') : '';
  el.cmax.value = state.cmax != null ? String(state.cmax / 100).replace('.', ',') : '';
  el.nowe.checked = state.nowe;
  el.only.checked = state.only;
  $$('.c-dept').forEach(a => {
    const on = a.dataset.dzial === state.dzial;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  el.deptPick.value = state.dzial;
  const opt = el.deptPick.selectedOptions[0];
  if (opt) el.deptCur.innerHTML = `<span>${esc(DZIALY[state.dzial])}</span> <span class="c-pick__n p-num">${esc(opt.dataset.n ?? '')}</span>`;
}

// Liczby pozycji w działach z cennika: zakładki, lista wyboru (puste działy bez liczby)
function fillDeptCounts() {
  const n = { 6: plants.length };
  for (const p of plants) n[p.dzial] = (n[p.dzial] || 0) + 1;
  $$('[data-count]').forEach(e => { e.textContent = n[e.dataset.count] ? String(n[e.dataset.count]) : ''; });
  [...el.deptPick.options].forEach(o => {
    const k = n[o.value] || 0;
    o.dataset.n = k ? String(k) : '';
    o.textContent = k ? `${DZIALY[o.value]} (${k})` : DZIALY[o.value];
  });
}

// ---------- Filtrowanie ------------------------------------------------------
// Słowa zapytania po normalizacji; całe słowo z ALIASES zamieniane na nazwę z cennika (klon → acer).
let qCache = { q: null, w: [] };
function qWords() {
  if (qCache.q !== state.q) qCache = { q: state.q, w: normalize(state.q).split(/\s+/).filter(Boolean).map(w => ALIASES[w] || w) };
  return qCache.w;
}

function passes(p, skip) {
  if (state.only) return store.getQty(p.id) > 0;
  if (state.dzial !== '6' && String(p.dzial) !== state.dzial) return false;
  if (state.q) {
    if (!qWords().every(w => p.text.includes(w))) return false;
  }
  if (skip !== 'poj' && state.poj.size && !state.poj.has(p.pojCls)) return false;
  if (skip !== 'wys' && state.wys.size) {
    if (!p.h) return false;
    const ok = [...state.wys].some(id => { const b = WYS.find(w => w.id === id); return p.h[0] < b.max && p.h[1] > b.min; });
    if (!ok) return false;
  }
  if (skip !== 'forma' && state.forma.size && ![...state.forma].some(f => p.forma.has(f))) return false;
  if (skip !== 'cena') {
    if (state.cmin != null && p.netto_gr < state.cmin) return false;
    if (state.cmax != null && p.netto_gr > state.cmax) return false;
  }
  if (skip !== 'nowe' && state.nowe && !p.isNew) return false;
  return true;
}

const activeFilterCount = () => state.poj.size + state.wys.size + state.forma.size + (state.cmin != null) + (state.cmax != null) + state.nowe;

function sortGroups(items) {
  const s = state.sort;
  const coll = new Intl.Collator('pl', { sensitivity: 'base', numeric: true });
  // Cena, pojemnik, wysokość: porządek wszystkich pasujących wariantów przed podziałem na partie.
  // Kolejne warianty tej samej nazwy łączą się wizualnie; gdy grupa się rozdziela, nazwa się powtarza.
  if (s !== 'nazwa' && s !== 'nazwa-desc') {
    const H = p => p.sortH ?? 1e4;
    const cmp = {
      'cena': (a, b) => a.netto_gr - b.netto_gr || coll.compare(a.nazwa, b.nazwa) || a.i - b.i,
      'cena-desc': (a, b) => b.netto_gr - a.netto_gr || coll.compare(a.nazwa, b.nazwa) || a.i - b.i,
      'pojemnik': (a, b) => a.litres - b.litres || H(a) - H(b) || coll.compare(a.nazwa, b.nazwa) || a.i - b.i,
      'wysokosc': (a, b) => H(a) - H(b) || coll.compare(a.nazwa, b.nazwa) || a.i - b.i,
    }[s];
    const out = [];
    for (const p of [...items].sort(cmp)) {
      const last = out[out.length - 1];
      if (last && last.name === p.nazwa) last.items.push(p);
      else out.push({ name: p.nazwa, key: p.nameKey, items: [p], flat: true });
    }
    return out;
  }
  const groups = new Map();
  for (const p of items) {
    let g = groups.get(p.nazwa);
    if (!g) groups.set(p.nazwa, g = { name: p.nazwa, key: p.nameKey, items: [] });
    g.items.push(p);
  }
  const arr = [...groups.values()];
  const byName = (a, b) => coll.compare(a.name, b.name);
  arr.forEach(g => g.items.sort((a, b) => a.i - b.i));
  // Przy wyszukiwaniu z domyślnym sortowaniem: najpierw nazwy zaczynające się od frazy, potem zawierające ją jako słowo.
  const q = (s === 'nazwa' && state.q.trim()) ? qWords().join(' ') : '';
  const rank = g => !q ? 0 : g.key.startsWith(q) ? 0 : (' ' + g.key).includes(' ' + q) ? 1 : 2;
  arr.sort((a, b) => rank(a) - rank(b) || (s === 'nazwa' ? byName(a, b) : byName(b, a)));
  return arr;
}

// ---------- Renderowanie wierszy -------------------------------------------
function nameHTML(name) {
  const { latin, rest } = splitBotanical(name);
  const restHTML = esc(rest).replace(/\bNEW\b/g, '<span class="c-new">NEW</span>');
  return (latin ? `<i class="c-latin">${esc(latin)}</i>` : '') + (latin && rest ? ' ' : '') + restHTML;
}
const nw = s => esc(s).split(' ').map(t => `<span class="nw">${t}</span>`).join(' ');
const label = p => `${p.nazwa}, ${p.pojemnik}${p.wysokosc ? ', ' + p.wysokosc : ''}`;

function qtyHTML(p) {
  const q = store.getQty(p.id);
  const l = esc(label(p));
  return `<div class="c-qty"><button type="button" class="c-step" data-step="-1" aria-label="Zmniejsz ilość: ${l}"${q ? '' : ' disabled'}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button>`
    + `<input class="c-in" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="5" value="${q || ''}" placeholder="0" aria-label="Ilość: ${l}">`
    + `<button type="button" class="c-step" data-step="1" aria-label="Zwiększ ilość: ${l}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg></button></div>`;
}

function groupHTML(g) {
  const n = g.items.length;
  return `<tbody class="c-g${n > 1 ? ' c-g--multi' : ''}">` + g.items.map((p, j) => {
    const q = store.getQty(p.id);
    const head = j === 0
      ? `<th scope="rowgroup" rowspan="${n}" class="c-name"><span class="c-name__t">${nameHTML(g.name)}</span>${n > 1 ? `<span class="c-name__n">${n} ${plural(n, 'wariant', 'warianty', 'wariantów')}</span>` : ''}</th>`
      : '';
    return `<tr class="c-r${q ? ' is-sel' : ''}${j === 0 ? ' c-r--first' : ''}" data-id="${p.id}">${head}`
      + `<td class="c-poj" data-l="Pojemnik [L]">${esc(p.pojemnik)}</td>`
      + `<td class="c-wys${p.wysokosc ? '' : ' is-blank'}" data-l="Wysokość [CM]">${p.wysokosc ? nw(p.wysokosc) : '<span aria-hidden="true">–</span><span class="p-sr">nie podano</span>'}</td>`
      + `<td class="c-cena c-num" data-l="Cena"><span class="p-num">${money(p.netto_gr)}</span> <span class="c-cur">PLN</span></td>`
      + `<td class="c-qty-td">${qtyHTML(p)}</td>`
      + `<td class="c-val c-num" data-l="Wartość">${q ? `<span class="p-num">${money(q * p.netto_gr)}</span> <span class="c-cur">PLN</span>` : ''}</td></tr>`;
  }).join('') + '</tbody>';
}

// Nagłówki rodzajów (Abies, Acer…) i alfabet: tylko przy sortowaniu po nazwie
const byGenus = () => (state.sort === 'nazwa' || state.sort === 'nazwa-desc') && !state.only;
const genusOf = name => name.split(' ')[0];
const letterOf = gen => normalize(gen).charAt(0).toUpperCase();
const rows = { shown: 0, gen: null, letters: new Set() };
function rowsHTML(groups) {
  if (!byGenus()) return groups.map(groupHTML).join('');
  let html = '';
  for (const g of groups) {
    const gen = genusOf(g.name);
    if (gen !== rows.gen) {
      rows.gen = gen;
      const L = letterOf(gen);
      const id = rows.letters.has(L) ? '' : ` id="az-${L}"`;
      rows.letters.add(L);
      html += `<tbody class="c-gen"${id}><tr><th colspan="6" scope="colgroup" tabindex="-1"><span class="c-gen__t">${/^[A-Z][a-z]+$/.test(gen) ? `<i>${esc(gen)}</i>` : esc(gen)}</span></th></tr></tbody>`;
    }
    html += groupHTML(g);
  }
  return html;
}
function renderAZ() {
  const box = $('[data-az]');
  if (!box) return;
  const letters = byGenus() ? [...new Set(lastGroups.map(g => letterOf(genusOf(g.name))))] : [];
  const show = letters.length >= 3;
  box.hidden = !show;
  document.body.classList.toggle('has-az', show);
  $('ul', box).innerHTML = show ? letters.map(L => `<li><button type="button" data-az-l="${L}" aria-label="Rodzaje na literę ${L}">${L}</button></li>`).join('') : '';
}
function jumpTo(L) {
  const idx = lastGroups.findIndex(g => letterOf(genusOf(g.name)) === L);
  if (idx < 0) return;
  if (idx >= rows.shown) loadMore(false, idx + CHUNK);
  const head = $(`#az-${L}`);
  if (!head) return;
  holdMore = Date.now() + 800;
  const barH = $('[data-bar]').offsetHeight;
  const theadH = getComputedStyle(el.table.tHead).display === 'none' ? 0 : el.table.tHead.offsetHeight;
  // pomiar od pierwszej grupy pod nagłówkiem (nagłówek bywa przyklejony albo bez własnego pudełka)
  const genH = head.querySelector('th').offsetHeight;
  const top = head.nextElementSibling.getBoundingClientRect().top + scrollY - barH - theadH - genH;
  scrollTo({ top, behavior: 'instant' });
  // grupy z content-visibility zmieniają wysokość dopiero po wyrenderowaniu, więc korygujemy kilka klatek
  let n = 0;
  const fix = () => { const d = head.nextElementSibling.getBoundingClientRect().top - barH - theadH - genH; if (Math.abs(d) > 2) scrollBy({ top: d, behavior: 'instant' }); if (++n < 6) requestAnimationFrame(fix); };
  requestAnimationFrame(fix);
  head.querySelector('th').focus({ preventScroll: true });
}
$('[data-az]')?.addEventListener('click', e => { const b = e.target.closest('[data-az-l]'); if (b) jumpTo(b.dataset.azL); });

// Szybkie skróty nad wynikami: te same filtry co w panelu, jednym kliknięciem
const QUICK = [
  { id: 'nowe', label: 'Nowości', skip: 'nowe', test: p => p.isNew, on: () => state.nowe, flip: () => { state.nowe = !state.nowe; } },
  { id: 'sk', label: 'Okazy w skrzyniach', skip: 'poj', test: p => p.pojCls === 'sk', set: 'poj' },
  { id: 'pa', label: 'Na pniu', skip: 'forma', test: p => p.forma.has('pa'), set: 'forma' },
  { id: 'bo', label: 'Bonsai', skip: 'forma', test: p => p.forma.has('bo'), set: 'forma' },
  { id: 'wp', label: 'Wielopienne', skip: 'forma', test: p => p.forma.has('wp'), set: 'forma' },
];
const qOn = d => (d.on ? d.on() : state[d.set].has(d.id));
function renderQuick() {
  const box = $('[data-quick]');
  if (!box) return;
  const html = state.only ? '' : QUICK.map(d => {
    const n = plants.filter(p => passes(p, d.skip) && d.test(p)).length;
    const on = qOn(d);
    if (!n && !on) return '';
    return `<button type="button" class="c-qk" data-qk="${d.id}" aria-pressed="${on}">${esc(d.label)}<span class="c-qk__n p-num">${n}</span></button>`;
  }).join('');
  box.innerHTML = html;
  box.hidden = !html;
}
$('[data-quick]')?.addEventListener('click', e => {
  const b = e.target.closest('[data-qk]');
  if (!b) return;
  const d = QUICK.find(x => x.id === b.dataset.qk);
  if (d.flip) d.flip(); else if (state[d.set].has(d.id)) state[d.set].delete(d.id); else state[d.set].add(d.id);
  render(); writeURL(); setAcc();
  $(`[data-qk="${d.id}"]`)?.focus();
});

function render({ keepLimit = false } = {}) {
  if (!keepLimit) limit = CHUNK;
  const items = plants.filter(p => passes(p));
  lastGroups = sortGroups(items);
  const shownGroups = lastGroups.slice(0, limit);

  // Wiersze (przy sortowaniu po nazwie z nagłówkami rodzajów)
  $$('tbody', el.table).forEach(t => t.remove());
  rows.gen = null; rows.letters = new Set();
  el.table.insertAdjacentHTML('beforeend', rowsHTML(shownGroups));
  rows.shown = shownGroups.length;
  const shownItems = shownGroups.reduce((s, g) => s + g.items.length, 0);
  el.next.hidden = shownGroups.length >= lastGroups.length;
  if (!el.next.hidden) el.next.textContent = `Pokaż więcej (${items.length - shownItems} ${plural(items.length - shownItems, 'pozycja', 'pozycje', 'pozycji')})`;
  el.table.hidden = items.length === 0;
  el.caption.textContent = `${state.only ? 'Wybrane pozycje' : DZIALY[state.dzial]}: ${items.length} ${plural(items.length, 'pozycja', 'pozycje', 'pozycji')}`;

  // Licznik i komunikaty
  const names = new Set(items.map(p => p.nazwa)).size;
  el.count.textContent = items.length
    ? `Liczba pozycji: ${items.length}` + (names !== items.length ? ` · ${names} ${plural(names, 'roślina', 'rośliny', 'roślin')}` : '')
    : '';
  el.showN.textContent = `(${items.length})`;
  el.info.hidden = items.length === 0;
  renderEmpty(items.length);
  renderQuick();
  renderAZ();
  renderFacets();
  renderChips();
  syncControls();
  document.title = (state.dzial !== '6' ? DZIALY[state.dzial] + ' – ' : '') + 'Oferta – Piech';
}

function renderEmpty(n) {
  el.empty.hidden = n > 0;
  if (n) { el.empty.replaceChildren(); return; }
  let html;
  if (state.only) {
    html = `<p class="c-empty__t">Lista jest pusta.</p><p>Aby dodać produkt do zamówienia wpisz zamawianą ilość w odpowiednim polu.</p><p><button type="button" class="p-btn" data-act="show-all">Pokaż wszystkie produkty</button></p>`;
  } else if ((state.dzial === '4' || state.dzial === '5') && !state.q && !activeFilterCount()) {
    html = `<p class="c-empty__t">Brak pozycji w tym dziale.</p>`
      + `<p>Cennik na stronie nie zawiera obecnie pozycji z działu „${esc(DZIALY[state.dzial])}”. O rośliny z tego działu zapytaj: <a href="mailto:piech@piech.pl">piech@piech.pl</a>, tel. <a href="tel:+48572011275">+48 572 011 275</a>.</p>`
      + `<p><a class="p-btn" href="oferta.html?dzial=6" data-act="all">Formularz zamówienia - Wszystkie produkty</a></p>`;
  } else {
    const elsewhere = state.dzial !== '6' ? plants.filter(p => { const d = state.dzial; state.dzial = '6'; const ok = passes(p); state.dzial = d; return ok; }).length : 0;
    html = `<p class="c-empty__t">Brak wyników.</p>`
      + `<p>${state.q ? `Nie znaleziono pozycji dla „${esc(state.q)}”${state.dzial !== '6' ? ` w dziale „${esc(DZIALY[state.dzial])}”` : ''}${activeFilterCount() ? ' przy wybranych filtrach' : ''}.` : 'Żadna pozycja nie spełnia wybranych filtrów.'} Sprawdź pisownię, użyj krótszej nazwy (np. samego rodzaju) albo usuń filtry.</p><p class="c-empty__acts">`
      + (elsewhere ? `<button type="button" class="p-btn" data-act="all">Pokaż wyniki ze wszystkich działów (${elsewhere})</button>` : '')
      + (state.dzial !== '6' ? `<button type="button" class="p-btn p-btn--line" data-act="dept">Pokaż cały dział</button>` : '')
      + (state.q ? `<button type="button" class="p-btn p-btn--line" data-act="clear-q">Wyczyść wyszukiwanie</button>` : '')
      + (activeFilterCount() ? `<button type="button" class="p-btn p-btn--line" data-act="reset">Wyczyść filtry</button>` : '')
      + `</p><p class="c-empty__contact">Kontakt: <a href="mailto:piech@piech.pl">piech@piech.pl</a>, tel. <a href="tel:+48572011275">+48 572 011 275</a> · <a href="oferta.html?dzial=6" data-act="full">Formularz zamówienia - Wszystkie produkty</a></p>`;
  }
  el.empty.innerHTML = html;
}

function renderFacets() {
  const facet = (name, defs, test) => {
    const box = $(`[data-facet="${name}"]`);
    const base = plants.filter(p => passes(p, name));
    box.innerHTML = defs.map(d => {
      const n = base.filter(p => test(p, d)).length;
      const on = state[name].has(d.id);
      return `<label class="c-check${!n && !on ? ' is-zero' : ''}"><input type="checkbox" value="${d.id}"${on ? ' checked' : ''}${state.only ? ' disabled' : ''}><span>${esc(d.label)}</span><span class="c-check__n p-num">${n}</span></label>`;
    }).join('');
  };
  facet('poj', POJ, (p, d) => p.pojCls === d.id);
  facet('wys', WYS, (p, d) => p.h && p.h[0] < d.max && p.h[1] > d.min);
  facet('forma', FORMA, (p, d) => p.forma.has(d.id));
  el.newCount.textContent = plants.filter(p => passes(p, 'nowe') && p.isNew).length;
  [el.cmin, el.cmax, el.nowe].forEach(i => { i.disabled = state.only; });
  const accN = { poj: state.poj.size, wys: state.wys.size, forma: state.forma.size, cena: (state.cmin != null) + (state.cmax != null) };
  $$('[data-acc-n]').forEach(b => { const k = accN[b.dataset.accN]; b.hidden = !k; b.textContent = k ? `wybrano ${k}` : ''; });
  const c = activeFilterCount();
  el.filterCount.hidden = !c;
  el.filterCount.textContent = c;
}

function renderChips() {
  const chips = [];
  const add = (txt, act) => chips.push(`<li><button type="button" class="c-chip" data-chip="${act}" aria-label="Usuń filtr: ${esc(txt)}">${esc(txt)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></li>`);
  if (state.only) add('Tylko wybrane pozycje', 'only');
  for (const id of state.poj) add('Pojemnik: ' + POJ.find(d => d.id === id).label, 'poj:' + id);
  for (const id of state.wys) add('Wysokość: ' + WYS.find(d => d.id === id).label, 'wys:' + id);
  for (const id of state.forma) add(FORMA.find(d => d.id === id).label, 'forma:' + id);
  if (state.cmin != null) add(`Cena od ${money(state.cmin)} PLN`, 'cmin');
  if (state.cmax != null) add(`Cena do ${money(state.cmax)} PLN`, 'cmax');
  if (state.nowe) add('Nowości (NEW)', 'nowe');
  el.chips.innerHTML = chips.join('');
  el.chips.hidden = !chips.length;
}

// ---------- Aktualizacja po zmianie ilości ---------------------------------
function updateRow(id, source) {
  const tr = el.table.querySelector(`tr[data-id="${id}"]`);
  if (!tr) return;
  const p = byId.get(id), q = store.getQty(id);
  tr.classList.toggle('is-sel', q > 0);
  const input = $('.c-in', tr);
  if (input !== source) input.value = q || '';
  $('[data-step="-1"]', tr).disabled = !q;
  $('.c-val', tr).innerHTML = q ? `<span class="p-num">${money(q * p.netto_gr)}</span> <span class="c-cur">PLN</span>` : '';
}

function renderList(source) {
  const ids = store.entries().map(([id]) => id).filter(id => byId.has(id));
  const existing = new Map($$('li[data-id]', el.listItems).map(li => [li.dataset.id, li]));
  for (const [id, li] of existing) if (!ids.includes(id)) li.remove();
  ids.forEach((id, idx) => {
    const p = byId.get(id), q = store.getQty(id);
    let li = existing.get(id);
    if (!li) {
      li = document.createElement('li');
      li.className = 'c-item';
      li.dataset.id = id;
      li.innerHTML = `<div class="c-item__name">${nameHTML(p.nazwa)}</div>`
        + `<div class="c-item__meta"><span><span class="p-sr">Pojemnik [L]: </span>${esc(p.pojemnik)}</span>${p.wysokosc ? `<span><span class="p-sr">Wysokość [CM]: </span>${esc(p.wysokosc)}</span>` : ''}<span class="p-num">${money(p.netto_gr)} PLN</span></div>`
        + `<div class="c-item__row">${qtyHTML(p)}<span class="c-item__val p-num"></span>`
        + `<button type="button" class="c-remove" data-remove aria-label="Usuń z listy: ${esc(label(p))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>`;
    }
    const input = $('.c-in', li);
    if (input !== source) input.value = q;
    $('[data-step="-1"]', li).disabled = q <= 1;
    $('.c-item__val', li).textContent = money(q * p.netto_gr) + ' PLN';
    if (el.listItems.children[idx] !== li) el.listItems.insertBefore(li, el.listItems.children[idx] || null);
  });

  const t = store.totals(byId);
  const sum = money(t.grosze);
  el.total.textContent = sum;
  el.suma.textContent = sum;
  el.listEmpty.hidden = t.lines > 0;
  el.listFoot.classList.toggle('is-empty', !t.lines);
  el.listMeta.textContent = t.lines ? `${t.lines} ${plural(t.lines, 'pozycja', 'pozycje', 'pozycji')} · ${t.pieces} szt.` : '';
  el.dockCount.textContent = `${t.lines} ${plural(t.lines, 'pozycja', 'pozycje', 'pozycji')} · ${t.pieces} szt.`;
  el.dockTotal.textContent = sum;
  el.barListN.textContent = `(${t.pieces} szt.)`;
  el.orderMeta.textContent = el.listMeta.textContent;
  el.orderActions.hidden = !t.lines;
  el.recapMeta.textContent = el.listMeta.textContent;
  el.recapTotal.textContent = sum;
  if (!t.lines && orderStep > 1) goStep(1, false);
  else if (orderStep === 3) fillReview();
  document.body.classList.toggle('has-list', t.lines > 0);
  renderSummary(ids, t);
  renderPoj();
  if (yard?.open) renderYard();
  if (t.lines) loadQR();
}

function renderSummary(ids, t) {
  let tbl = el.summary.querySelector('.c-sum');
  if (!ids.length) {
    el.summary.innerHTML = `<div class="c-summary__empty"><p><strong>Lista jest pusta.</strong></p><p>Aby dodać produkt do zamówienia wpisz zamawianą ilość w odpowiednim polu.</p><p><a class="p-btn" href="#produkty" data-back-results>Wybierz produkty</a></p></div>`;
    return;
  }
  if (!tbl) {
    el.summary.innerHTML = `<table class="c-sum"><caption class="p-sr">Wybrane pozycje</caption><thead><tr><th scope="col" class="c-sum__lp">Lp.</th><th scope="col">Gatunek, odmiana</th><th scope="col">Pojemnik [L]</th><th scope="col">Wysokość [CM]</th><th scope="col" class="c-num">Cena</th><th scope="col">Ilość</th><th scope="col" class="c-num">Wartość</th><th scope="col"><span class="p-sr">Usuń</span></th></tr></thead><tbody></tbody>`
      + `<tfoot><tr><th scope="row" colspan="6">Wartość zamówienia:</th><td class="c-num p-num" colspan="2"><span data-sum-total></span> PLN</td></tr></tfoot></table>`
      + `<p class="c-total__note">Ceny podane w ofercie są cenami hurtowymi netto.</p>`;
    tbl = el.summary.querySelector('.c-sum');
  }
  const body = tbl.tBodies[0];
  const existing = new Map([...body.rows].map(r => [r.dataset.id, r]));
  for (const [id, r] of existing) if (!ids.includes(id)) r.remove();
  ids.forEach((id, idx) => {
    const p = byId.get(id), q = store.getQty(id);
    let r = existing.get(id);
    if (!r) {
      r = document.createElement('tr');
      r.dataset.id = id;
      r.innerHTML = `<td class="c-sum__lp p-num"></td><th scope="row">${nameHTML(p.nazwa)}</th><td data-l="Pojemnik [L]" class="c-sum__poj">${esc(p.pojemnik)}</td><td data-l="Wysokość [CM]">${esc(p.wysokosc)}</td>`
        + `<td class="c-num p-num" data-l="Cena">${money(p.netto_gr)} PLN</td><td class="c-sum__qty">${qtyHTML(p)}</td><td class="c-num p-num c-sum__val"></td>`
        + `<td class="c-sum__rm"><button type="button" class="c-remove" data-remove aria-label="Usuń z listy: ${esc(label(p))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></td>`;
    }
    $('.c-sum__lp', r).textContent = `${idx + 1}.`;
    const input = $('.c-in', r);
    if (input !== document.activeElement) input.value = q;
    $('[data-step="-1"]', r).disabled = q <= 1;
    $('.c-sum__val', r).textContent = money(q * p.netto_gr) + ' PLN';
    if (body.rows[idx] !== r) body.insertBefore(r, body.rows[idx] || null);
  });
  $('[data-sum-total]', tbl).textContent = money(t.grosze);
}

let announceT;
store.subscribe(e => {
  if (e.cleared) { $$('tr.is-sel', el.table).forEach(tr => updateRow(tr.dataset.id)); }
  else updateRow(e.id, e.source);
  renderList(e.source);
  clearTimeout(announceT);
  announceT = setTimeout(() => {
    const t = store.totals(byId);
    el.announce.textContent = `Moja lista: ${t.pieces} szt., ${money(t.grosze)} PLN`;
  }, 700);
  if (!e.cleared && !e.prev && e.qty && !importing) toast(byId.get(e.id));
  if (!e.cleared && e.qty > (e.prev || 0) && !importing) bump();
});

// Krótkie potwierdzenie dodania nowej pozycji (czytniki ekranu dostają komunikat z data-announce)
const toastEl = $('[data-toast]');
let toastT, importing = false;
function toast(p) {
  if (!p || !toastEl) return;
  toastEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span><span class="c-toast__l">Dodano do listy</span><span class="c-toast__n">${nameHTML(p.nazwa)} · ${esc(p.pojemnik)}</span></span>`;
  toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}

// ---------- Obsługa ilości (tabela i lista) --------------------------------
function bindQty(root, onAfter) {
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-step]');
    if (btn) {
      const id = btn.closest('[data-id]').dataset.id;
      store.setQty(id, store.getQty(id) + Number(btn.dataset.step), null);
      onAfter?.(id);
      return;
    }
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      const li = rm.closest('[data-id]');
      const next = li.nextElementSibling || li.previousElementSibling;
      const p = byId.get(li.dataset.id);
      store.setQty(li.dataset.id, 0);
      setMsg(`Usunięto: ${p.nazwa}`);
      (next?.querySelector('.c-in') || (root === el.summary ? $('#zamowienie-t') : el.listPanel.querySelector('.c-panel__t')))?.focus();
    }
  });
  root.addEventListener('input', e => {
    const input = e.target.closest('.c-in');
    if (!input) return;
    const clean = input.value.replace(/\D/g, '').slice(0, 5);
    if (clean !== input.value) input.value = clean;
    const id = input.closest('[data-id]').dataset.id;
    if (root !== el.table && clean === '') return; // pusty w trakcie edycji na liście
    store.setQty(id, clean, input);
  });
  root.addEventListener('keydown', e => {
    const input = e.target.closest('.c-in');
    if (!input || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const id = input.closest('[data-id]').dataset.id;
    store.setQty(id, store.getQty(id) + (e.key === 'ArrowUp' ? 1 : -1), null);
  });
  root.addEventListener('focusout', e => {
    const input = e.target.closest?.('.c-in');
    if (!input) return;
    const id = input.closest('[data-id]').dataset.id;
    if (root !== el.table && input.value === '') store.setQty(id, 0);
    const q = store.getQty(id);
    input.value = root !== el.table ? q : (q || '');
  });
}
bindQty(el.table);
bindQty(el.listItems);
bindQty(el.summary);

// ---------- Panele: filtry i lista (sidebar lub arkusz) ---------------------
const mqFilters = matchMedia('(min-width: 1024px)');
const mqList = matchMedia('(min-width: 1500px)');

function openSheet(sheet, panel, home, focusSel) {
  if (sheet.open) return;
  sheet._y = scrollY;
  sheet.append(panel);
  sheet.showModal();
  document.documentElement.classList.add('is-locked');
  (focusSel ? panel.querySelector(focusSel) : null)?.focus({ preventScroll: true });
}
function closeSheet(sheet, panel, home) {
  if (sheet.open) sheet.close();
}
function wireSheet(sheet, panel, home) {
  sheet.addEventListener('close', () => {
    home.append(panel);
    document.documentElement.classList.remove('is-locked');
    const opener = sheet._opener;
    if (sheet._goto) { sheet._goto = false; return; }
    if (sheet._y != null) scrollTo({ top: sheet._y, behavior: 'instant' });
    if (opener && document.contains(opener) && opener.offsetParent !== null) opener.focus({ preventScroll: true });
    else if (sheet._after) sheet._after();
    sheet._after = null;
  });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
}
wireSheet(el.sheetFilters, el.filtersPanel, el.filtersHome);
wireSheet(el.sheetList, el.listPanel, el.listHome);

document.addEventListener('click', e => {
  const of = e.target.closest('[data-open-filters]');
  if (of) { el.sheetFilters._opener = of; openSheet(el.sheetFilters, el.filtersPanel, el.filtersHome, 'input'); return; }
  const ol = e.target.closest('[data-open-list]');
  if (ol) {
    e.preventDefault();
    if (mqList.matches) { el.listPanel.querySelector('.c-panel__t').focus({ preventScroll: true }); return; }
    el.sheetList._opener = ol; openSheet(el.sheetList, el.listPanel, el.listHome, '.c-panel__t'); return;
  }
  if (e.target.closest('[data-show-results]')) {
    el.sheetFilters._opener = null;
    el.sheetFilters._after = () => { scrollToResults(); el.table.querySelector('.c-in')?.focus({ preventScroll: true }); };
    el.sheetFilters.close(); return;
  }
  if (e.target.closest('[data-close-filters]')) { el.sheetFilters.close(); return; }
  if (e.target.closest('[data-close-list]')) { el.sheetList.close(); return; }
  const go = e.target.closest('[data-goto-form]');
  if (go) {
    e.preventDefault();
    if (el.sheetList.open) { el.sheetList._goto = true; el.sheetList.close(); }
    history.replaceState(history.state, '', '#zamowienie');
    holdMore = Date.now() + 1500;
    goStep(store.totals(byId).lines ? 2 : 1, false);
    // ponownie po klatce: zamknięcie arkusza i dorysowanie wierszy mogą przesunąć sekcję
    const land = () => $('#zamowienie').scrollIntoView({ behavior: 'instant' });
    land(); requestAnimationFrame(land); setTimeout(land, 250);
    $(`[data-stepbox="${orderStep}"] .c-stepbox__t`).focus({ preventScroll: true });
    const box = $(`[data-stepbox="${orderStep}"]`);
    box.classList.remove('is-arrived'); void box.offsetWidth; box.classList.add('is-arrived');
    return;
  }
  const back = e.target.closest('[data-back-results]');
  if (back) {
    e.preventDefault();
    scrollToResults();
    (el.table.querySelector('tr.is-sel .c-in') || el.q).focus({ preventScroll: true });
    return;
  }
});

// Widok wyników: pasek z wyszukiwarką, liczba wyników i pierwsza pozycja z ceną na ekranie
function scrollToResults() {
  const top = $('#produkty').getBoundingClientRect().top + scrollY;
  const head = getComputedStyle($('.p-head')).position === 'sticky' ? $('.p-head').offsetHeight : 0;
  scrollTo({ top: Math.max(0, top - head), behavior: 'instant' });
}
el.listPanel.querySelector('.c-panel__t').tabIndex = -1;
mqFilters.addEventListener('change', () => { if (mqFilters.matches && el.sheetFilters.open) el.sheetFilters.close(); setAcc(); });
function setAcc() {
  const on = { poj: state.poj.size, wys: state.wys.size, forma: state.forma.size, cena: state.cmin != null || state.cmax != null };
  $$('details.c-acc').forEach((d, i) => { d.open = !mqFilters.matches || i === 0 || !!on[d.dataset.acc]; });
}
mqList.addEventListener('change', () => { if (mqList.matches && el.sheetList.open) el.sheetList.close(); });

// ---------- Kontrolki ---------------------------------------------------------
let qT, sugIndex = null;
// Podpowiedzi rejestrowane przed obsługą Enter pola: wybór podpowiedzi ma pierwszeństwo
attachSuggest(el.q, () => sugIndex, name => {
  clearTimeout(qT); el.clearQ.hidden = false;
  state.q = name; state.only = false; render(); writeURL();
});
el.q.addEventListener('input', () => {
  clearTimeout(qT);
  el.clearQ.hidden = !el.q.value;
  qT = setTimeout(() => { state.q = el.q.value; state.only = false; render(); writeURL(); }, 140);
});
el.q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(qT); state.q = el.q.value; render(); writeURL(); } });
el.clearQ.addEventListener('click', () => { state.q = ''; render(); writeURL(); el.q.focus(); });
el.sort.addEventListener('change', () => { state.sort = el.sort.value; render(); writeURL(); });

el.filtersPanel.addEventListener('change', e => {
  const cb = e.target.closest('[data-facet] input');
  if (cb) {
    const name = cb.closest('[data-facet]').dataset.facet;
    cb.checked ? state[name].add(cb.value) : state[name].delete(cb.value);
  } else if (e.target === el.nowe) state.nowe = el.nowe.checked;
  else if (e.target === el.only) state.only = el.only.checked;
  else return;
  const keep = document.activeElement?.value;
  const name = cb?.closest('[data-facet]')?.dataset.facet;
  render(); writeURL();
  if (cb) $(`[data-facet="${name}"] input[value="${keep}"]`)?.focus();
});
let pT;
[el.cmin, el.cmax].forEach(i => i.addEventListener('input', () => {
  clearTimeout(pT);
  pT = setTimeout(() => {
    state.cmin = parsePLN(el.cmin.value); state.cmax = parsePLN(el.cmax.value);
    const a = document.activeElement;
    render(); writeURL();
    a?.focus();
  }, 350);
}));
$('[data-reset-filters]').addEventListener('click', () => { resetFilters(); render(); writeURL(); });
function resetFilters() {
  state.poj.clear(); state.wys.clear(); state.forma.clear();
  state.cmin = state.cmax = null; state.nowe = false; state.only = false;
}

el.chips.addEventListener('click', e => {
  const b = e.target.closest('[data-chip]');
  if (!b) return;
  const [k, v] = b.dataset.chip.split(':');
  if (v) state[k].delete(v); else if (k === 'cmin' || k === 'cmax') state[k] = null; else state[k] = false;
  render(); writeURL();
  (el.chips.querySelector('button') || el.q).focus();
});

el.empty.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  e.preventDefault();
  const act = a.dataset.act;
  if (act === 'all') { state.dzial = '6'; state.only = false; render(); writeURL(true); }
  if (act === 'clear-q') { state.q = ''; render(); writeURL(); el.q.focus(); }
  if (act === 'reset') { resetFilters(); render(); writeURL(); }
  if (act === 'show-all') { state.only = false; render(); writeURL(); }
  if (act === 'dept') { state.q = ''; resetFilters(); render(); writeURL(true); el.q.focus({ preventScroll: true }); }
  if (act === 'full') { state.dzial = '6'; state.q = ''; resetFilters(); render(); writeURL(true); }
});

// Działy bez przeładowania strony
$('.c-depts').addEventListener('click', e => {
  const a = e.target.closest('.c-dept');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  clearTimeout(qT); state.q = el.q.value;
  state.dzial = a.dataset.dzial; state.only = false;
  render(); writeURL(true);
  const top = $('#produkty').getBoundingClientRect().top;
  if (top < 0) $('#produkty').scrollIntoView({ block: 'start' });
});
el.deptPick.addEventListener('change', () => {
  clearTimeout(qT); state.q = el.q.value;
  state.dzial = el.deptPick.value; state.only = false;
  render(); writeURL(true);
});
addEventListener('popstate', () => { readURL(); render(); });

// Pokaż więcej + automatyczne doładowanie przy przewijaniu
el.next.addEventListener('click', () => loadMore(true));
function loadMore(fromButton, upTo) {
  const before = rows.shown;
  limit = Math.max(limit + CHUNK, upTo || 0);
  const add = lastGroups.slice(before, limit);
  el.table.insertAdjacentHTML('beforeend', rowsHTML(add));
  rows.shown = before + add.length;
  const shown = rows.shown;
  el.next.hidden = shown >= lastGroups.length;
  const left = lastGroups.slice(shown).reduce((s, g) => s + g.items.length, 0);
  if (!el.next.hidden) el.next.textContent = `Pokaż więcej (${left} ${plural(left, 'pozycja', 'pozycje', 'pozycji')})`;
  if (fromButton) $$('tbody.c-g', el.table)[before]?.querySelector('.c-in')?.focus({ preventScroll: true });
}
// Przy formularzu dolny pasek listy jest zbędny
new IntersectionObserver(([e]) => document.body.classList.toggle('at-order', e.isIntersecting), { rootMargin: '0px 0px -40% 0px' }).observe($('#zamowienie'));
let holdMore = 0; // bez doładowywania wyników tuż po przejściu do formularza
new IntersectionObserver(([e]) => { if (e.isIntersecting && !el.next.hidden && Date.now() > holdMore) loadMore(false); }, { rootMargin: '600px 0px' }).observe(el.next);

// ---------- Akcje listy -----------------------------------------------------
function setMsg(t) {
  el.listMsg.textContent = t; el.orderMsg.textContent = t;
  clearTimeout(setMsg.t); setMsg.t = setTimeout(() => { el.listMsg.textContent = ''; el.orderMsg.textContent = ''; }, 4000);
}
function listText() {
  const lines = store.entries().filter(([id]) => byId.has(id)).map(([id, q]) => {
    const p = byId.get(id);
    return `${p.nazwa} | ${p.pojemnik}${p.wysokosc ? ' | ' + p.wysokosc : ''} | ${q} szt. × ${money(p.netto_gr)} PLN = ${money(q * p.netto_gr)} PLN`;
  });
  const t = store.totals(byId);
  return `Moja lista\n\n${lines.join('\n')}\n\nWartość zamówienia: ${money(t.grosze)} PLN`;
}
async function copyText(text, okMsg, failMsg) {
  try { await navigator.clipboard.writeText(text); setMsg(okMsg); }
  catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove();
    setMsg(ok ? okMsg : failMsg);
  }
}
$$('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(listText(), 'Skopiowano listę do schowka.', 'Nie udało się skopiować. Zaznacz listę ręcznie.')));

// Link do listy: pozycje i ilości zapisane w adresie (bez serwera), np. ?lista=p123:2,p456:1
function shareURL() {
  const items = store.entries().filter(([id]) => byId.has(id)).map(([id, q]) => `${id}:${q}`).join(',');
  return new URL(`oferta.html?lista=${items}#zamowienie`, location.href).href;
}
// Telefon: systemowe „Udostępnij” (SMS, WhatsApp, Messenger, e-mail); komputer: kopiowanie linku
const canShare = typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches;
if (canShare) $$('[data-share]').forEach(b => { $('span', b).textContent = 'Wyślij listę'; b.title = 'Wyślij link do tej listy'; });
$$('[data-share]').forEach(b => b.addEventListener('click', async () => {
  if (canShare) {
    const t = store.totals(byId);
    try {
      await navigator.share({ title: 'Moja lista – Piech', text: `Moja lista: ${t.lines} ${plural(t.lines, 'pozycja', 'pozycje', 'pozycji')}, ${t.pieces} szt., ${money(t.grosze)} PLN netto`, url: shareURL() });
      return;
    } catch (err) { if (err?.name === 'AbortError') return; }
  }
  copyText(shareURL(), 'Skopiowano link do listy. Osoba, która go otworzy, zobaczy te same pozycje i ilości.', `Nie udało się skopiować. Link: ${shareURL()}`);
}));

// CSV dla arkusza (Excel, LibreOffice): średnik, przecinek dziesiętny, UTF-8 z BOM
$$('[data-csv]').forEach(b => b.addEventListener('click', () => {
  const dec = g => (g / 100).toFixed(2).replace('.', ',');
  const cell = v => /[;"\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const t = store.totals(byId);
  const rows = [['Lp.', 'Gatunek, odmiana', 'Pojemnik [L]', 'Wysokość [CM]', 'Cena netto [PLN]', 'Ilość [szt.]', 'Wartość netto [PLN]']];
  store.entries().filter(([id]) => byId.has(id)).forEach(([id, q], i) => {
    const p = byId.get(id);
    rows.push([`${i + 1}.`, p.nazwa, p.pojemnik, p.wysokosc, dec(p.netto_gr), q, dec(q * p.netto_gr)]);
  });
  rows.push(['', 'Wartość zamówienia:', '', '', '', t.pieces, dec(t.grosze)]);
  rows.push(['', 'Ceny podane w ofercie są cenami hurtowymi netto.']);
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `piech-moja-lista-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  setMsg('Pobrano plik CSV z listą.');
}));

// Lista otwarta z linku: pytamy, zanim cokolwiek zmienimy na liście tej karty
function handleShared() {
  const raw = new URLSearchParams(location.search).get('lista');
  if (raw == null) return;
  const u = new URL(location.href); u.searchParams.delete('lista');
  history.replaceState(null, '', u.pathname + u.search + u.hash);
  const items = raw.split(',').map(s => s.split(':')).map(([id, q]) => [id, store.clampQty(q)]).filter(([id, q]) => byId.has(id) && q > 0);
  const bar = $('[data-shared]'), meta = $('[data-shared-meta]'), use = $('[data-shared-use]'), add = $('[data-shared-add]');
  const done = msg => { bar.hidden = true; if (msg) setMsg(msg); };
  if (!items.length) {
    meta.textContent = 'Link nie zawiera pozycji z obecnego cennika.';
    use.hidden = true;
  } else {
    const pieces = items.reduce((n, [, q]) => n + q, 0);
    const gr = items.reduce((n, [id, q]) => n + q * byId.get(id).netto_gr, 0);
    meta.textContent = `${items.length} ${plural(items.length, 'pozycja', 'pozycje', 'pozycji')} · ${pieces} szt. · ${money(gr)} PLN`;
    const mine = store.totals(byId).lines > 0;
    use.textContent = mine ? 'Zastąp moją listę' : 'Wczytaj tę listę';
    add.hidden = !mine;
    const apply = replace => {
      importing = true;
      if (replace) store.clear();
      items.forEach(([id, q]) => store.setQty(id, replace ? q : store.getQty(id) + q, null));
      importing = false;
      if (state.only) render();
      done(replace ? 'Wczytano listę z linku.' : 'Dodano pozycje z linku do Twojej listy.');
      $('#zamowienie').scrollIntoView();
      goStep(1, false);
      $('[data-stepbox="1"] .c-stepbox__t').focus({ preventScroll: true });
    };
    use.onclick = () => apply(true);
    add.onclick = () => apply(false);
  }
  $('[data-shared-no]').onclick = () => done();
  bar.hidden = false;
  document.body.classList.add('has-shared');
  new MutationObserver(() => document.body.classList.toggle('has-shared', !bar.hidden)).observe(bar, { attributes: true, attributeFilter: ['hidden'] });
}
// ---------- Pojemniki na liście: ile sztuk w jakim pojemniku (planowanie transportu) ----------
function pojSummary() {
  const m = new Map();
  for (const [id, q] of store.entries()) {
    const p = byId.get(id);
    if (!p) continue;
    const k = p.pojemnik.trim();
    const cur = m.get(k) || { k, q: 0, l: p.litres };
    cur.q += q;
    m.set(k, cur);
  }
  return [...m.values()].sort((a, b) => a.l - b.l || a.k.localeCompare(b.k, 'pl'));
}
const pojText = () => pojSummary().map(x => `${x.q} × ${x.k}`).join(', ');
function renderPoj() {
  const txt = pojText();
  $$('[data-poj-sum]').forEach(box => {
    box.hidden = !txt;
    $('[data-poj-sum-v]', box).textContent = txt;
  });
}

// ---------- Licznik listy: krótkie „podbicie” po dodaniu sztuk ----------
function bump() {
  $$('.c-dock__sum, .c-total strong, [data-bar-list-n]').forEach(n => {
    n.classList.remove('is-bump'); void n.offsetWidth; n.classList.add('is-bump');
  });
}

// ---------- Kod QR na wydruku: link otwierający tę samą listę ----------
let qrLib = null;
const loadQR = () => (loadQR.p ||= import('../../vendor/qrcode/qrcode.mjs').then(m => { qrLib = m.default; }).catch(() => {}));
function qrSVG(text) {
  if (!qrLib) return '';
  try {
    const qr = qrLib(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 2, margin: 8, scalable: true });
  } catch { return ''; }
}

// ---------- Tryb „Na placu”: duże litery, odhaczanie zebranych pozycji ----------
const yard = $('#plac');
const YKEY = 'piech.plac.20261217';
const yardGet = () => { try { return new Set(JSON.parse(sessionStorage.getItem(YKEY) || '[]')); } catch { return new Set(); } };
const yardSet = s => { try { sessionStorage.setItem(YKEY, JSON.stringify([...s])); } catch { /* brak pamięci karty */ } };
function renderYard() {
  if (!yard) return;
  const done = yardGet();
  const items = store.entries().filter(([id]) => byId.has(id));
  const list = $('[data-yard-list]', yard);
  list.innerHTML = items.map(([id, q]) => {
    const p = byId.get(id), on = done.has(id);
    return `<li class="c-yard__item${on ? ' is-done' : ''}"><label><input type="checkbox" data-yard-id="${id}"${on ? ' checked' : ''}>`
      + `<span class="c-yard__q p-num">${q} szt.</span><span class="c-yard__name">${nameHTML(p.nazwa)}</span>`
      + `<span class="c-yard__meta"><span>${esc(p.pojemnik)}</span>${p.wysokosc ? `<span>${esc(p.wysokosc)}</span>` : ''}</span></label></li>`;
  }).join('') || '<li class="c-yard__empty">Lista jest pusta.</li>';
  const n = items.filter(([id]) => done.has(id)).length;
  $('[data-yard-prog]', yard).textContent = items.length ? `Zebrano ${n} z ${items.length}` : '';
  $('[data-yard-pieces]', yard).textContent = items.length ? `${pojText()}` : '';
}
if (yard) {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-yard]');
    if (!b) return;
    if (el.sheetList.open) el.sheetList.close();
    yard._opener = b;
    renderYard();
    yard.showModal();
    $('.c-yard__t', yard).focus();
  });
  $('[data-yard-close]', yard).addEventListener('click', () => yard.close());
  yard.addEventListener('close', () => { if (yard._opener?.isConnected && yard._opener.offsetParent) yard._opener.focus(); });
  yard.addEventListener('change', e => {
    const c = e.target.closest('[data-yard-id]');
    if (!c) return;
    const s = yardGet();
    if (c.checked) s.add(c.dataset.yardId); else s.delete(c.dataset.yardId);
    yardSet(s);
    c.closest('.c-yard__item').classList.toggle('is-done', c.checked);
    const items = store.entries().filter(([id]) => byId.has(id));
    $('[data-yard-prog]', yard).textContent = `Zebrano ${items.filter(([id]) => s.has(id)).length} z ${items.length}`;
  });
  $('[data-yard-reset]', yard).addEventListener('click', () => { yardSet(new Set()); renderYard(); });
}

// Wydruk / PDF: osobny dokument z pełnymi danymi pozycji, budowany tuż przed drukiem
function buildPrint() {
  let doc = $('[data-print-doc]');
  if (!doc) {
    doc = document.createElement('div');
    doc.className = 'c-print';
    doc.dataset.printDoc = '';
    doc.setAttribute('aria-hidden', 'true');
    document.body.append(doc);
  }
  const rows = store.entries().filter(([id]) => byId.has(id));
  const t = store.totals(byId);
  const now = new Date();
  const d = now.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const h = now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
  const fields = $$('.c-form .c-field').map(f => { const v = $('input, textarea', f).value.trim(); return `<div class="c-print__field${f.classList.contains('c-field--wide') ? ' c-print__field--wide' : ''}"><span>${esc($('span', f).textContent)}</span>${v ? `<b>${esc(v)}</b>` : ''}</div>`; }).join('');
  doc.innerHTML = `<header class="c-print__head"><img src="media/logo.png" width="106" height="143" alt=""><div><p class="c-print__addr">24-170 Kurów, ul. Puławska 40<br>droga nr 874 23km/800</p><p class="c-print__addr">+48 572 011 275 · piech@piech.pl<br>www.piech.pl</p></div></header>`
    + `<h1 class="c-print__t">Moja lista</h1>`
    + `<p class="c-print__meta">Wydruk: ${d}, ${h} · ${t.lines} ${plural(t.lines, 'pozycja', 'pozycje', 'pozycji')} · ${t.pieces} szt.</p>`
    + `<table class="c-print__tbl"><thead><tr><th>Lp.</th><th>Gatunek, odmiana</th><th>Pojemnik [L]</th><th>Wysokość [CM]</th><th class="c-num">Cena netto [PLN]</th><th class="c-num">Ilość [szt.]</th><th class="c-num">Wartość netto [PLN]</th></tr></thead><tbody>`
    + rows.map(([id, q], i) => { const p = byId.get(id); return `<tr><td>${i + 1}.</td><td class="c-print__name">${nameHTML(p.nazwa)}</td><td>${esc(p.pojemnik)}</td><td>${esc(p.wysokosc)}</td><td class="c-num">${money(p.netto_gr)}</td><td class="c-num">${q}</td><td class="c-num">${money(q * p.netto_gr)}</td></tr>`; }).join('')
    + `</tbody><tfoot><tr><td colspan="5">Wartość zamówienia:</td><td class="c-num">${t.pieces}</td><td class="c-num">${money(t.grosze)} PLN</td></tr></tfoot></table>`
    + `<p class="c-print__note">Ceny podane w ofercie są cenami hurtowymi netto.</p>`
    + (rows.length ? `<p class="c-print__poj"><b>Pojemniki:</b> ${esc(pojText())}</p>` : '')
    + ((qr => qr ? `<figure class="c-print__qr">${qr}<figcaption>Zeskanuj telefonem, aby otworzyć tę listę na stronie.</figcaption></figure>` : '')(rows.length ? qrSVG(shareURL()) : ''))
    + `<section class="c-print__form"><h2>Dane do zamówienia</h2><div class="c-print__fields">${fields}</div></section>`
    + `<section class="c-print__terms"><h2>Warunki współpracy</h2>${$$('#wspolpraca .h-terms__col p').map(p => `<p>${esc(p.textContent)}</p>`).join('')}</section>`
    + `<p class="c-print__foot">Podgląd projektu · Wysyłka zamówień jest wyłączona.</p>`;
}
addEventListener('beforeprint', buildPrint);
$$('[data-print]').forEach(b => b.addEventListener('click', async () => {
  if (el.sheetList.open) el.sheetList.close();
  await loadQR();
  buildPrint();
  setTimeout(() => print(), 50);
}));
const clearBtn = $('[data-clear-list]');
let clearArm;
clearBtn.addEventListener('click', () => {
  if (!clearArm) {
    clearBtn.textContent = 'Kliknij ponownie, aby wyczyścić';
    clearArm = setTimeout(() => { clearArm = null; clearBtn.textContent = 'Wyczyść listę'; }, 4000);
    return;
  }
  clearTimeout(clearArm); clearArm = null;
  clearBtn.textContent = 'Wyczyść listę';
  store.clear();
  if (state.only) render();
  setMsg('Lista została wyczyszczona.');
  el.listPanel.querySelector('.c-panel__t').focus();
});

// Odśwież widok „tylko wybrane”, gdy pozycja zniknie z listy
store.subscribe(e => { if (state.only && !e.qty && document.activeElement?.closest?.('[data-table]') == null) render({ keepLimit: true }); });

// Pasek narzędzi: linia po przyklejeniu
const bar = $('[data-bar]');
new IntersectionObserver(([e]) => bar.classList.toggle('is-stuck', e.intersectionRatio < 1), { threshold: [1], rootMargin: '-1px 0px 0px 0px' }).observe(bar);

// ---------- Kroki formularza --------------------------------------------------
// Dane z formularza zostają tylko w polach strony: nie są zapisywane ani wysyłane (podgląd).
let orderStep = 1;
const F = name => el.orderForm.elements[name];
const LBL = name => $('span', F(name).closest('.c-field')).textContent;
function fieldError(name, msg) {
  const input = name === 'rodo' ? $('#f-rodo') : F(name);
  const out = $('#e-' + name);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (out) out.textContent = msg || '';
}
function validateData(show = true) {
  const v = n => F(n).value.trim();
  const errs = [];
  if (!v('name')) errs.push(['name', 'Wpisz nazwę firmy albo imię i nazwisko.']);
  if (!v('phone') && !v('email')) errs.push(['phone', 'Podaj telefon albo mail, żebyśmy mogli się skontaktować.']);
  if (v('phone') && v('phone').replace(/\D/g, '').length < 9) errs.push(['phone', 'Numer telefonu wygląda na niepełny.']);
  if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) errs.push(['email', 'Sprawdź adres mail, np. nazwa@firma.pl.']);
  if (v('code') && !/^\d{2}-?\d{3}$/.test(v('code'))) errs.push(['code', 'Kod pocztowy w formacie 00-000.']);
  if (!show) return !errs.length;
  ['name', 'phone', 'email', 'code'].forEach(n => fieldError(n, ''));
  errs.forEach(([n, m]) => fieldError(n, m));
  const sum = $('[data-errsum]');
  sum.hidden = !errs.length;
  sum.innerHTML = errs.length ? `<p><strong>Popraw ${errs.length === 1 ? 'jedno pole' : 'zaznaczone pola'}:</strong></p><ul>${errs.map(([n, m]) => `<li><a href="#f-${n}">${esc(LBL(n))}</a>: ${esc(m)}</li>`).join('')}</ul>` : '';
  if (errs.length) F(errs[0][0]).focus();
  return !errs.length;
}
function fillReview() {
  const names = ['name', 'place', 'code', 'street', 'phone', 'email', 'comment'];
  $('[data-review-data]').innerHTML = names.filter(n => F(n).value.trim()).map(n => `<dt>${esc(LBL(n))}</dt><dd>${esc(F(n).value.trim())}</dd>`).join('');
  $('[data-review-list]').innerHTML = store.entries().filter(([id]) => byId.has(id)).map(([id, q]) => {
    const p = byId.get(id);
    return `<li><span class="c-review__name">${nameHTML(p.nazwa)}</span><span class="c-review__meta">${esc(p.pojemnik)}${p.wysokosc ? ' · ' + esc(p.wysokosc) : ''} · ${q} szt. × ${money(p.netto_gr)} PLN</span><span class="c-review__val p-num">${money(q * p.netto_gr)} PLN</span></li>`;
  }).join('');
}
function goStep(n, focus = true) {
  const t = store.totals(byId);
  if (n > 1 && !t.lines) n = 1;
  let invalid = false;
  if (n === 3 && orderStep !== 3 && !validateData(orderStep === 2)) { n = 2; invalid = orderStep === 2; }
  orderStep = n;
  $$('[data-stepbox]').forEach(b => { b.hidden = Number(b.dataset.stepbox) !== n; });
  $$('.c-steps [data-go-step]').forEach(b => {
    const k = Number(b.dataset.goStep);
    b.toggleAttribute('aria-current', k === n);
    if (k === n) b.setAttribute('aria-current', 'step');
    b.classList.toggle('is-done', k < n);
    b.disabled = k > 1 && !t.lines;
  });
  if (n === 3) fillReview();
  $('[data-sendmsg]').hidden = true;
  if (focus && !invalid) {
    const sec = $('#zamowienie');
    if (sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ behavior: 'instant' });
    $(`[data-stepbox="${n}"] .c-stepbox__t`).focus({ preventScroll: true });
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go-step]');
  if (!b) return;
  if (el.sheetList.open) { el.sheetList._goto = true; el.sheetList.close(); }
  goStep(Number(b.dataset.goStep));
});
el.orderForm.addEventListener('input', e => {
  const n = e.target.name;
  if (e.target.getAttribute('aria-invalid') === 'true') fieldError(n === 'rodo' ? 'rodo' : n, '');
});
el.orderForm.addEventListener('submit', e => {
  e.preventDefault();
  if (orderStep !== 3) { goStep(orderStep + 1); return; }
  const rodo = $('#f-rodo');
  if (!rodo.checked) { fieldError('rodo', 'Zaznacz zgodę, aby wysłać zamówienie.'); rodo.focus(); return; }
  fieldError('rodo', '');
  const msg = $('[data-sendmsg]');
  msg.hidden = false;
  msg.innerHTML = `<p><strong>Podgląd projektu · Wysyłka zamówień jest wyłączona.</strong></p><p>To zamówienie nie zostało wysłane. W tej wersji możesz je wydrukować lub zapisać jako PDF i przesłać na <a href="mailto:piech@piech.pl">piech@piech.pl</a>.</p><p><button type="button" class="p-btn p-btn--line" data-print>Drukuj / zapisz PDF</button></p>`;
  $('[data-print]', msg).addEventListener('click', async () => { await loadQR(); buildPrint(); setTimeout(() => print(), 50); });
});

// „Do góry” przy długich wynikach (nad paskiem listy, schowany przy formularzu)
const up = $('[data-up]');
if (up) {
  let ticking = false;
  const sync = () => {
    ticking = false;
    const show = scrollY > innerHeight * 2 && !document.body.classList.contains('at-order');
    if (up.hidden === show) up.hidden = !show;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
  up.addEventListener('click', e => { e.preventDefault(); scrollToResults(); el.q.focus({ preventScroll: true }); });
}
// Wysokość nagłówka tabeli: nagłówki rodzajów przyklejają się tuż pod nim
const setTheadH = () => document.documentElement.style.setProperty('--c-thead-h', `${el.table.tHead.offsetHeight}px`);
addEventListener('resize', setTheadH);

// ---------- Start --------------------------------------------------------------
readURL();
syncControls();
setAcc();
el.count.textContent = 'Wczytywanie katalogu…';
fetch('data/rosliny.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    plants = prepare(data);
    byId = new Map(plants.map(p => [p.id, p]));
    sugIndex = buildIndex(plants, ALIASES);
    fillDeptCounts();
    render();
    setTheadH();
    renderList();
    goStep(1, false);
    handleShared();
    $('.c-results').removeAttribute('aria-busy');
    const u = new URLSearchParams(location.search);
    if (location.hash === '#zamowienie') {
      // wejście z adresu (np. link do listy): bez doładowywania wierszy, kilka prób, bo tabela jeszcze rośnie
      holdMore = Date.now() + 2000;
      const land = () => $('#zamowienie').scrollIntoView({ behavior: 'instant' });
      land(); requestAnimationFrame(land); setTimeout(land, 250); setTimeout(land, 700);
    }
    else if ((u.get('s') || '').trim() || u.has('dzial')) {
      if (matchMedia('(max-width: 1023px)').matches && scrollY < 10) requestAnimationFrame(scrollToResults);
    }
  })
  .catch(() => {
    $('.c-results').removeAttribute('aria-busy');
    el.count.textContent = '';
    el.empty.hidden = false;
    el.empty.innerHTML = '<p class="c-empty__t">Nie udało się wczytać katalogu.</p><p>Otwórz stronę przez serwer HTTP i odśwież widok.</p>';
  });
