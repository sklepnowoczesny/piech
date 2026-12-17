// Składa makiety hero: wspólny nagłówek + własny CSS i treść każdej propozycji.
const fs = require('fs');
const dir = __dirname;
const head = (title, css) => `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${title}</title><link rel="stylesheet" href="../public/css/base.css"><style>${css}</style></head><body>
<header class="p-head"><div class="p-wrap">
<a class="p-logo" href="#"><img src="../public/media/logo.png" width="106" height="143" alt="Piech"></a>
<nav class="p-nav" aria-label="Menu główne"><ul><li><a href="#" aria-current="page">Strona główna</a></li><li><a href="#">O nas</a></li><li><a href="#">galeria</a></li><li><a href="#">kontakt</a></li></ul></nav>
<div class="p-head__cta"><a class="p-btn" href="#">Oferta</a><button class="p-menu-btn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>Menu</button></div>
</div></header>`;
const search = (cls = '') => `<form class="m-search ${cls}" action="#"><label class="p-sr" for="q">Wyszukaj produkty</label><input id="q" type="search" placeholder="Wyszukaj produkty..."><button type="submit" aria-label="Wyszukaj produkty"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>`;
const depts = [['Drzewa i krzewy liściaste', 463], ['Drzewa i krzewy iglaste', 202], ['Byliny', 281], ['Trawy ozdobne i byliny', 0], ['Krzewy liściaste z gołym korzeniem', 0]];
const deptList = (cls = '') => `<ul class="m-depts ${cls}">${depts.map(([n, c]) => `<li><a href="#"><span>${n}</span><span class="n">${c}</span></a></li>`).join('')}<li class="all"><a href="#"><span>Wszystkie produkty</span><span class="n">946</span></a></li></ul>`;
const film = `<a class="m-film" href="#"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>Film o szkółce</a>`;
const commonCss = `
.m-search{display:flex;height:60px;background:var(--p-white);border:1.5px solid var(--p-moss);max-width:560px}
.m-search input{flex:1;min-width:0;border:0;background:none;padding:0 18px;font:400 18px/1 var(--p-sans);color:var(--p-ink)}
.m-search button{width:60px;border:0;background:var(--p-forest);color:#fff;display:grid;place-items:center;cursor:pointer}
.m-film{display:inline-flex;align-items:center;gap:.55rem;min-height:48px;color:inherit;font-weight:600;text-decoration:none}
.m-btn{display:inline-flex;align-items:center;min-height:52px;padding:0 1.4rem;background:var(--p-forest);color:#fff;font-weight:600;text-decoration:none}
.m-depts{list-style:none;margin:0;padding:0}
.m-depts a{display:flex;justify-content:space-between;gap:1rem;align-items:baseline;padding:.8rem 0;border-top:1px solid currentColor;color:inherit;text-decoration:none}
.m-depts .n{font-variant-numeric:tabular-nums;opacity:.75;font-size:.95rem}
`;
const files = require('./variants.js')({ search, deptList, film });
for (const [name, v] of Object.entries(files)) {
  fs.writeFileSync(`${dir}/${name}.html`, head(v.title, commonCss + v.css) + v.body + '</body></html>');
}
console.log(Object.keys(files).join(' '));
