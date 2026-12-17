// Mapa dojazdu: Leaflet (lokalnie, vendor/leaflet) ładowany dopiero, gdy mapa zbliża się do ekranu.
// Podkłady: Esri World Imagery (zdjęcia) i OpenStreetMap (mapa). Trasa od drogi 874 według danych OSM.
const box = document.querySelector('[data-map]');
if (box) {
  const ZJAZD = [51.38940, 22.15683];            // skrzyżowanie drogi 874 z drogą dojazdową (OSM)
  const WJAZD = [51.39324, 22.15816];            // koniec drogi dojazdowej przy szkółce (OSM)
  const PLAC = [51.39372, 22.15620];             // zabudowania i plac na terenie szkółki (budynki w OSM)
  // Trasa: droga dojazdowa na północ, potem w lewo polną drogą wzdłuż szkółki (OSM, droga 185309848) do placu
  const TRASA = [ZJAZD, WJAZD, [51.39327, 22.15791], [51.39331, 22.15741], [51.39346, 22.15625], PLAC];
  // Drogi z OSM (uproszczone): ekspresowa S12/S17 Puławy – Lublin oraz droga wojewódzka 874
  const S17 = [[51.39100,22.24114],[51.39276,22.23295],[51.39426,22.22731],[51.39617,22.22154],[51.39850,22.21586],[51.40042,22.21194],[51.42265,22.17058],[51.42428,22.16729],[51.42601,22.16328],[51.42813,22.15742],[51.42982,22.15154],[51.43084,22.14711],[51.43347,22.13390]];
  const D874 = [[51.41022,22.03952],[51.40959,22.04715],[51.40882,22.05407],[51.40849,22.06022],[51.39698,22.10354],[51.39549,22.10974],[51.38714,22.17417],[51.38711,22.17496],[51.38731,22.17620],[51.38951,22.18460],[51.38954,22.18503],[51.38910,22.18700],[51.38931,22.19143],[51.38447,22.21566]];
  const WEZLY = [{ at: [51.43347, 22.13390], t: 'Węzeł Kurów Zachód' }, { at: [51.40569, 22.20214], t: 'Węzeł Kurów Wschód' }];
  const TEREN = [[51.39580, 22.15801], [51.39335, 22.15725], [51.39368, 22.15460], [51.39612, 22.15535]];

  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const loadCSS = href => new Promise(res => {
    const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
    l.onload = res; l.onerror = res; document.head.append(l);
  });
  const loadJS = src => new Promise((res, rej) => {
    const s = Object.assign(document.createElement('script'), { src });
    s.onload = res; s.onerror = rej; document.head.append(s);
  });

  async function init() {
    box.classList.add('is-loading');
    try {
      await Promise.all([loadCSS('vendor/leaflet/leaflet.css'), loadJS('vendor/leaflet/leaflet.js')]);
    } catch {
      box.classList.remove('is-loading');
      box.classList.add('is-error');
      return;
    }
    const L = window.L;
    const touch = matchMedia('(pointer: coarse)').matches;
    const map = L.map(box.querySelector('[data-map-canvas]'), {
      zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false,
      attributionControl: true, minZoom: 9, maxZoom: 19, zoomSnap: 0.25,
    });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

    const layers = {
      sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, maxNativeZoom: 18,
        attribution: 'Zdjęcia: Esri, Maxar, Earthstar Geographics',
      }),
      map: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }),
    };
    let current = 'sat';
    layers.sat.addTo(map);

    // Drogi pod trasą: S12/S17 (czerwona) i 874 (biała), z obwódką dla czytelności na zdjęciu
    L.polyline(S17, { color: '#fff', weight: 10, opacity: .9, interactive: false }).addTo(map);
    L.polyline(S17, { color: '#c4432b', weight: 6, interactive: false }).addTo(map);
    L.polyline(D874, { color: '#1e3328', weight: 8, opacity: .75, interactive: false }).addTo(map);
    L.polyline(D874, { color: '#fff', weight: 4, interactive: false }).addTo(map);
    const label = (at, html, cls, dir = 'top', off = [0, -6]) => L.marker(at, { icon: L.divIcon({ className: 'h-dot ' + cls, iconSize: [12, 12] }), keyboard: false, interactive: false })
      .addTo(map).bindTooltip(html, { permanent: true, direction: dir, offset: off, className: 'h-tip h-tip--road ' + cls });
    WEZLY.forEach(w => label(w.at, w.t, 'h-dot--node', 'right', [8, 0]));
    L.marker([51.4262, 22.1640], { icon: L.divIcon({ className: 'h-shield', html: '<span>S12</span><span>S17</span>', iconSize: [62, 26] }), keyboard: false, interactive: false }).addTo(map)
      .bindTooltip('Puławy – Lublin', { permanent: true, direction: 'right', offset: [34, 0], className: 'h-tip h-tip--road' });
    L.polygon(TEREN, { color: '#8ba723', weight: 3, fillColor: '#8ba723', fillOpacity: .18, interactive: false }).addTo(map);
    const route = TRASA;
    L.polyline(route, { color: '#1e3328', weight: 11, opacity: .9, interactive: false }).addTo(map);
    L.polyline(route, { color: '#b9d84a', weight: 6, interactive: false }).addTo(map);

    // Położenie na trasie wg przebytej długości (0–1)
    const segs = route.slice(1).map((b, i) => {
      const a = route[i];
      const dy = b[0] - a[0], dx = (b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180);
      return { a, b, len: Math.hypot(dx, dy) };
    });
    const total = segs.reduce((n, g) => n + g.len, 0);
    const at = t => {
      let d = t * total;
      for (const g of segs) { if (d <= g.len) return { pos: lerp(g.a, g.b, g.len ? d / g.len : 0), g }; d -= g.len; }
      const g = segs[segs.length - 1]; return { pos: g.b, g };
    };

    // Strzałki kierunku jazdy: dwie na drodze dojazdowej, jedna po skręcie w lewo
    const arrows = [0.28, 0.6, 0.9].map(t => {
      const { pos, g } = at(t);
      const m = L.marker(pos, {
        icon: L.divIcon({ className: 'h-arrow', html: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M3 10l5-5 5 5"/></svg>', iconSize: [22, 22] }),
        interactive: false, keyboard: false,
      }).addTo(map);
      m._seg = g;
      return m;
    });
    const turnArrows = () => arrows.forEach(m => {
      const a = map.latLngToContainerPoint(m._seg.a), b = map.latLngToContainerPoint(m._seg.b);
      const deg = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
      const e = m.getElement()?.querySelector('svg'); if (e) e.style.transform = `rotate(${deg}deg)`;
    });
    map.on('zoomend moveend', turnArrows);
    // Z daleka strzałki i punkt trasy tylko zaciemniają widok
    const far = () => box.classList.toggle('is-far', map.getZoom() < 15);
    map.on('zoomend', far);

    // Punkt przejeżdżający trasę: od zjazdu, w lewo, do placu; krótka pauza (bez ruchu przy ograniczonej animacji)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const car = L.marker(ZJAZD, { icon: L.divIcon({ className: 'h-car', html: '<i></i>', iconSize: [26, 26] }), interactive: false, keyboard: false, zIndexOffset: 500 }).addTo(map);
      const DUR = 4200, PAUSE = 1000;
      let t0 = performance.now(), visible = true, raf = 0;
      const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      const tick = now => {
        const k = ((now - t0) % (DUR + PAUSE)) / DUR;
        car.setLatLng(at(ease(Math.min(k, 1))).pos);
        raf = visible ? requestAnimationFrame(tick) : 0;
      };
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(box);
    }

    const icon = (cls, html, size) => L.divIcon({ className: 'h-pin ' + cls, html, iconSize: size, iconAnchor: [size[0] / 2, size[1] / 2] });
    // Tabliczka 874 i podpis pod drogą, żeby nie zasłaniały początku trasy
    L.marker(ZJAZD, { icon: L.divIcon({ className: 'h-pin h-pin--road', html: '<span>874</span>', iconSize: [34, 22], iconAnchor: [17, -12], tooltipAnchor: [17, 23] }), keyboard: false, title: 'Zjazd z drogi nr 874' }).addTo(map)
      .bindTooltip('Zjazd z drogi 874', { permanent: true, direction: 'right', offset: [4, 0], className: 'h-tip' });
    // Logo stoi nad końcem trasy (plac), dolną krawędzią przy punkcie docelowym
    L.marker(PLAC, { icon: L.divIcon({ className: 'h-pin h-pin--home', html: '<img src="media/logo-small.png" alt="">', iconSize: [52, 52], iconAnchor: [26, 64] }), keyboard: false, title: 'Szkółka Piech', zIndexOffset: 600 }).addTo(map)
      .bindTooltip('Szkółka Piech', { permanent: true, direction: 'right', offset: [30, -38], className: 'h-tip h-tip--home' });

    // Dwa widoki: okolica (S12/S17, węzły, Kurów, 874) i dojazd (zbliżenie trasy od zjazdu)
    const views = {
      okolica: () => map.fitBounds(L.latLngBounds([...TEREN, ...WEZLY.map(w => w.at), [51.3870, 22.1350]]), { paddingTopLeft: [20, 70], paddingBottomRight: [170, 90] }),
      dojazd: () => map.fitBounds(L.latLngBounds([...TEREN, ...TRASA]), { paddingTopLeft: [40, 70], paddingBottomRight: [40, 80], maxZoom: 17.5 }),
    };
    let view = 'dojazd', layerPicked = false;
    // Okolica czytelniej na mapie z nazwami miejscowości (chyba że ktoś sam wybrał podkład)
    const setLayer = k => {
      if (k === current) return;
      map.removeLayer(layers[current]); layers[k].addTo(map); current = k;
      box.querySelectorAll('[data-layer]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.layer === k)));
    };
    const setView = k => {
      view = k;
      if (!layerPicked) setLayer(k === 'okolica' ? 'map' : 'sat');
      views[k]();
      box.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === k)));
    };
    const fit = () => setView(view);
    box.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    setView('dojazd');
    turnArrows?.();

    // Własne przyciski: podkład i wyśrodkowanie
    box.querySelectorAll('[data-layer]').forEach(b => b.addEventListener('click', () => { layerPicked = true; setLayer(b.dataset.layer); }));
    box.querySelector('[data-map-fit]')?.addEventListener('click', fit);
    box.querySelector('[data-map-in]')?.addEventListener('click', () => map.zoomIn());
    box.querySelector('[data-map-out]')?.addEventListener('click', () => map.zoomOut());

    // Kółko myszy i przesuwanie palcem dopiero po kliknięciu mapy: strona przewija się normalnie
    const canvas = box.querySelector('[data-map-canvas]');
    const activate = () => {
      if (box.classList.contains('is-active')) return;
      box.classList.add('is-active');
      map.scrollWheelZoom.enable(); map.dragging.enable();
    };
    canvas.addEventListener('click', activate);
    canvas.addEventListener('focus', activate);
    box.querySelector('[data-map-hint]')?.addEventListener('click', activate);
    box.addEventListener('mouseleave', () => {
      if (touch) return;
      box.classList.remove('is-active'); map.scrollWheelZoom.disable();
    });
    document.addEventListener('pointerdown', e => {
      if (!box.contains(e.target) && box.classList.contains('is-active')) {
        box.classList.remove('is-active'); map.scrollWheelZoom.disable(); if (touch) map.dragging.disable();
      }
    });

    box.classList.remove('is-loading');
    box.classList.add('is-ready');
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); init(); } }, { rootMargin: '400px 0px' });
    io.observe(box);
  } else init();
}
