// Wybrane pozycje: { id: ilość }. Pamięć w bieżącej karcie (sessionStorage),
// kolejność dodawania zachowana. Sumowanie w groszach.

const KEY = 'piech.demo.20261217';
export const MAX_QTY = 99999;

let selected = {};
try { selected = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { selected = {}; }
const listeners = new Set();

export const clampQty = v => {
  const n = Math.floor(Number(String(v).replace(/\s/g, '').replace(',', '.')));
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(0, n)) : 0;
};

export function getQty(id) { return selected[id] || 0; }
export function entries() { return Object.entries(selected); }

export function setQty(id, qty, source) {
  const k = clampQty(qty);
  const prev = selected[id] || 0;
  if (k === prev) return;
  if (k) selected[id] = k; else delete selected[id];
  persist();
  listeners.forEach(fn => fn({ id, qty: k, prev, source }));
}

export function clear() {
  selected = {};
  persist();
  listeners.forEach(fn => fn({ cleared: true }));
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function totals(byId) {
  let grosze = 0, pieces = 0, lines = 0;
  for (const [id, q] of Object.entries(selected)) {
    const p = byId.get(id);
    if (!p) continue;
    grosze += q * p.netto_gr;
    pieces += q;
    lines++;
  }
  return { grosze, pieces, lines };
}

function persist() {
  try { sessionStorage.setItem(KEY, JSON.stringify(selected)); } catch { /* tryb prywatny: lista działa do zamknięcia karty */ }
}

// Zmiany z innej karty tej samej sesji nie występują (sessionStorage jest per karta).
