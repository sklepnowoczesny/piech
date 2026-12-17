// Mapa dojazdu: Leaflet (lokalnie, vendor/leaflet) ładowany dopiero, gdy mapa zbliża się do ekranu.
// Podkłady: Esri World Imagery (zdjęcia) i OpenStreetMap (mapa). Trasa od drogi 874 według danych OSM.
const box = document.querySelector('[data-map]');
if (box) {
  const ZJAZD = [51.38940, 22.15683];            // skrzyżowanie drogi 874 z drogą dojazdową (OSM)
  const WJAZD = [51.39324, 22.15816];            // koniec drogi dojazdowej przy szkółce (OSM)
  const SZKOLKA = [51.39474, 22.15631];           // środek terenu „Szkółka Piech” (OSM)
  const TEREN = [[51.39580, 22.15801], [51.39335, 22.15725], [51.39368, 22.15460], [51.39612, 22.15535]];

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

    L.polygon(TEREN, { color: '#8ba723', weight: 3, fillColor: '#8ba723', fillOpacity: .18, interactive: false }).addTo(map);
    const route = [ZJAZD, WJAZD];
    L.polyline(route, { color: '#1e3328', weight: 11, opacity: .9, interactive: false }).addTo(map);
    L.polyline(route, { color: '#b9d84a', weight: 6, interactive: false }).addTo(map);
    L.polyline(route, { color: '#1e3328', weight: 2, dashArray: '2 10', className: 'h-map__flow', interactive: false }).addTo(map);

    const icon = (cls, html, size) => L.divIcon({ className: 'h-pin ' + cls, html, iconSize: size, iconAnchor: [size[0] / 2, size[1] / 2] });
    L.marker(ZJAZD, { icon: icon('h-pin--road', '<span>874</span>', [44, 32]), keyboard: false, title: 'Zjazd z drogi nr 874' }).addTo(map)
      .bindTooltip('Zjazd z drogi 874', { permanent: true, direction: 'right', offset: [26, 0], className: 'h-tip' });
    L.marker(SZKOLKA, { icon: icon('h-pin--home', '<img src="media/logo-small.png" alt="">', [52, 52]), keyboard: false, title: 'Szkółka Piech' }).addTo(map)
      .bindTooltip('Szkółka Piech', { permanent: true, direction: 'right', offset: [30, 0], className: 'h-tip h-tip--home' });

    const fit = () => map.fitBounds(L.latLngBounds([...TEREN, ZJAZD, WJAZD]), { paddingTopLeft: [40, 70], paddingBottomRight: [40, 80], maxZoom: 17.5 });
    fit();

    // Własne przyciski: podkład i wyśrodkowanie
    box.querySelectorAll('[data-layer]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.layer;
      if (k === current) return;
      map.removeLayer(layers[current]); layers[k].addTo(map); current = k;
      box.querySelectorAll('[data-layer]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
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
