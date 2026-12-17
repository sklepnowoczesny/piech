// Interpretacja pól cennika. Nie zmienia żadnej wartości — tylko wylicza klucze
// do filtrowania i sortowania. Oryginalny tekst zawsze trafia na ekran bez zmian.

export const DZIALY = {
  1: 'Drzewa i krzewy liściaste',
  2: 'Drzewa i krzewy iglaste',
  3: 'Byliny',
  4: 'Trawy ozdobne i byliny',
  5: 'Krzewy liściaste z gołym korzeniem',
  6: 'Formularz zamówienia - Wszystkie produkty',
};

// Klasy pojemników (litry wg nagłówka „Pojemnik [L]”)
export const POJ = [
  { id: 'c1', label: 'C2 – C3', test: v => v <= 3 },
  { id: 'c2', label: 'C5 – C10', test: v => v > 3 && v <= 10 },
  { id: 'c3', label: 'C12 – C20', test: v => v > 10 && v <= 20 },
  { id: 'c4', label: 'C24 – C38', test: v => v > 20 && v <= 38 },
  { id: 'c5', label: 'C45 i większe', test: v => v > 38 },
  { id: 'sk', label: 'Skrzynie i skrzyniopalety' },
  { id: 'in', label: 'Inne (P9, B+C)' },
];

export const WYS = [
  { id: 'w1', label: 'do 50 cm', min: 0, max: 50 },
  { id: 'w2', label: '50 – 100 cm', min: 50, max: 100 },
  { id: 'w3', label: '100 – 150 cm', min: 100, max: 150 },
  { id: 'w4', label: '150 – 200 cm', min: 150, max: 200 },
  { id: 'w5', label: '200 – 300 cm', min: 200, max: 300 },
  { id: 'w6', label: 'ponad 300 cm', min: 300, max: 10000 },
];

export const FORMA = [
  { id: 'pa', label: 'Na pniu (Pa)' },
  { id: 'wp', label: 'Wielopień, dwupień' },
  { id: 'bo', label: 'Bonsai' },
  { id: 'ob', label: 'Z obwodem pnia (Ø)' },
];

// Lokalne aliasy całych słów wyszukiwania (polska nazwa → rodzaj w cenniku).
// Dane się nie zmieniają; pełnej bazy polskich synonimów brak.
export const ALIASES = { klon: 'acer' };

export const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[‘’'`]/g, '').trim();

function pojKey(raw) {
  const s = raw.trim();
  if (/skrzyni/i.test(s)) return { cls: 'sk', litres: 400 };
  if (/^B\+/i.test(s) || /^P\d/i.test(s)) {
    const m = s.match(/C(\d+(?:,\d+)?)/i);
    return { cls: 'in', litres: m ? parseFloat(m[1].replace(',', '.')) : 0.5 };
  }
  const m = s.match(/^C(\d+(?:,\d+)?)/i);
  if (!m) return { cls: 'in', litres: 0 };
  const litres = parseFloat(m[1].replace(',', '.'));
  const cls = POJ.find(c => c.test && c.test(litres))?.id ?? 'in';
  return { cls, litres };
}

function heightKey(raw) {
  // obwód pnia (Ø…) nie jest wysokością; zakresy poprzedzone „Pa” opisują pień
  const s = raw.replace(/Ø[\d/]+/g, ' ');
  const re = /(Pa)?\s?(\d{2,3})(?:\s?-\s?(\d{2,3}))?/g;
  let pa = false, lo = Infinity, hi = -Infinity, firstPa = null, m;
  while ((m = re.exec(s))) {
    if (m[1]) { pa = true; firstPa ??= +m[2]; continue; }
    if (m[3] === undefined) continue;
    lo = Math.min(lo, +m[2]); hi = Math.max(hi, +m[3]);
  }
  const h = lo === Infinity ? null : [lo, hi];
  return { pa, h, sortH: h ? h[0] : firstPa };
}

// Botaniczny zapis: rodzaj i epitet gatunkowy kursywą (tylko prezentacja)
export function splitBotanical(name) {
  const t = name.split(' ');
  let n = 0;
  if (/^[A-Z][a-z]+$/.test(t[0])) {
    n = 1;
    if (t[1] === '×' && /^[a-z][a-z-]+$/.test(t[2] || '')) n = 3;
    else if (/^[a-z][a-z-]+$/.test(t[1] || '') && t[1] !== 'var.') n = 2;
  }
  return { latin: t.slice(0, n).join(' '), rest: t.slice(n).join(' ') };
}

export function prepare(raw) {
  return raw.map((p, i) => {
    const pk = pojKey(p.pojemnik);
    const hk = heightKey(p.wysokosc);
    const w = p.wysokosc;
    const forma = new Set();
    if (hk.pa) forma.add('pa');
    if (/f\.\s?(wielopień|dwupień)/i.test(w)) forma.add('wp');
    if (/bonsai/i.test(w)) forma.add('bo');
    if (/Ø/.test(w)) forma.add('ob');
    return {
      ...p,
      i,
      isNew: /\bNEW\b/.test(p.nazwa),
      pojCls: pk.cls,
      litres: pk.litres,
      h: hk.h,
      sortH: hk.sortH ?? (/bonsai/i.test(w) ? 9998 : 9999),
      forma,
      text: normalize(`${p.nazwa} ${p.pojemnik} ${p.wysokosc}`),
      nameKey: normalize(p.nazwa),
    };
  });
}
