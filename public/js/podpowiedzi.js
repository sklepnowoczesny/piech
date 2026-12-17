// Podpowiedzi w polu wyszukiwania (wzorzec ARIA combobox + listbox).
// Źródło: nazwy z cennika (bez zmian w pisowni). Dopasowanie bez polskich znaków i wielkości liter.
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[‘’'`]/g, '').trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = n => { const d = n % 10, t = n % 100; return n === 1 ? 'pozycja' : d >= 2 && d <= 4 && !(t >= 12 && t <= 14) ? 'pozycje' : 'pozycji'; };

// rows: [{ nazwa }], aliases: { 'klon': 'acer' }
export function buildIndex(rows, aliases = {}) {
  const m = new Map();
  for (const r of rows) {
    const e = m.get(r.nazwa);
    if (e) e.rows++; else m.set(r.nazwa, { name: r.nazwa, key: norm(r.nazwa), rows: 1, n: 0 });
  }
  // Liczba pozycji, które pokaże wyszukanie tej nazwy (nazwa zawarta też w dłuższych odmianach)
  const all = [...m.values()];
  for (const it of all) it.n = all.reduce((n, o) => n + (o.key.includes(it.key) ? o.rows : 0), 0);
  return { items: all.sort((a, b) => a.key.localeCompare(b.key, 'pl')), aliases };
}

function match(index, q) {
  const words = norm(q).split(/\s+/).filter(Boolean).map(w => index.aliases[w] || w);
  if (!words.length || words.join('').length < 2) return [];
  const out = [];
  for (const it of index.items) {
    if (!words.every(w => it.key.includes(w))) continue;
    const first = words[0];
    const rank = it.key.startsWith(first) ? 0 : it.key.split(/\s+/).some(t => t.startsWith(first)) ? 1 : 2;
    out.push({ it, rank });
  }
  out.sort((a, b) => a.rank - b.rank || a.it.key.localeCompare(b.it.key, 'pl'));
  return out.slice(0, 8).map(o => o.it);
}

function nameHTML(name) {
  const t = name.split(' ');
  let n = 0;
  if (/^[A-Z][a-z]+$/.test(t[0])) { n = 1; if (/^[a-z][a-z-]+$/.test(t[1] || '') && t[1] !== 'var.') n = 2; }
  return n ? `<i>${esc(t.slice(0, n).join(' '))}</i>${n < t.length ? ' ' + esc(t.slice(n).join(' ')) : ''}` : esc(name);
}

// getIndex(): indeks lub null (gdy cennik jeszcze się wczytuje); onPick(name) po wyborze.
export function attachSuggest(input, getIndex, onPick, { dark = false } = {}) {
  const id = input.id + '-podp';
  const box = document.createElement('ul');
  box.id = id;
  box.className = 'p-sug' + (dark ? ' p-sug--dark' : '');
  box.setAttribute('role', 'listbox');
  box.setAttribute('aria-label', 'Podpowiedzi');
  box.hidden = true;
  input.parentElement.append(box);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', id);
  input.setAttribute('aria-expanded', 'false');

  let items = [], active = -1;
  const close = () => {
    box.hidden = true; box.replaceChildren(); items = []; active = -1;
    input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
  };
  const setActive = i => {
    active = i;
    [...box.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    if (i >= 0) { input.setAttribute('aria-activedescendant', `${id}-${i}`); box.children[i].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const pick = i => { const it = items[i]; if (!it) return; input.value = it.name; close(); onPick(it.name); };
  const update = () => {
    const index = getIndex();
    if (!index || document.activeElement !== input) return close();
    items = match(index, input.value);
    if (!items.length) return close();
    box.innerHTML = items.map((it, i) => `<li id="${id}-${i}" role="option" aria-selected="false"><span class="p-sug__n">${nameHTML(it.name)}</span><span class="p-sug__c p-num">${it.n} ${plural(it.n)}</span></li>`).join('');
    box.hidden = false; active = -1;
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', update);
  input.addEventListener('focus', () => { if (input.value) update(); });
  input.addEventListener('keydown', e => {
    if (box.hidden) { if (e.key === 'ArrowDown' && input.value) { update(); if (items.length) { e.preventDefault(); setActive(0); } } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active <= 0 ? items.length - 1 : active - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); e.stopImmediatePropagation(); pick(active); }
    else if (e.key === 'Enter' || e.key === 'Tab') close();
  });
  box.addEventListener('pointerdown', e => e.preventDefault()); // fokus zostaje w polu
  box.addEventListener('click', e => { const li = e.target.closest('[role="option"]'); if (li) pick([...box.children].indexOf(li)); });
  input.addEventListener('blur', () => setTimeout(close, 120));
  return { close, update };
}
