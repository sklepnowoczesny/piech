module.exports = ({ search, deptList, film }) => ({

/* A: wyszukiwarka jako okładka katalogu + panorama pod spodem */
'a-wyszukiwarka': {
  title: 'A: Wyszukiwarka',
  css: `
.a{max-width:var(--p-max);margin:auto;padding:clamp(1.5rem,4vw,3.5rem) var(--p-gutter) 0}
.a__kind{margin:0 0 .25rem;font-weight:600;color:var(--p-moss)}
.a h1{margin:0;font:330 clamp(48px,7.4vw,112px)/.98 var(--p-serif);letter-spacing:-.03em;color:var(--p-forest)}
.a__lead{margin:.9rem 0 1.6rem;max-width:40ch;font-size:clamp(17px,1.4vw,20px);color:var(--p-ink-2)}
.a .m-search{max-width:none;height:76px;border-width:2px}
.a .m-search input{font-size:clamp(18px,1.6vw,24px);padding-inline:24px}
.a .m-search button{width:76px}
.a__meta{display:flex;flex-wrap:wrap;gap:.5rem 1.5rem;align-items:center;margin:1rem 0 0}
.a__chips{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;margin:1.25rem 0 0;padding:0}
.a__chips a{display:inline-flex;gap:.5rem;align-items:center;min-height:44px;padding:0 .9rem;border:1px solid var(--p-line-strong);color:var(--p-ink);text-decoration:none;background:var(--p-white)}
.a__chips a span{color:var(--p-ink-2);font-size:.9rem}
.a__chips .all a{background:var(--p-forest);color:#fff;border-color:var(--p-forest)} .a__chips .all a span{color:var(--p-on-dark-2)}
.a__pano{margin-top:clamp(1.5rem,3vw,2.5rem);height:clamp(200px,24vw,340px);overflow:hidden}
.a__pano img{width:100%;height:100%;object-fit:cover;object-position:50% 45%}
@media(min-width:1024px){.a__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:4rem;align-items:end}.a__lead{margin-bottom:0}}
`,
  body: `<section class="a"><div class="a__grid"><div><p class="a__kind">Sprzedaż detaliczna i hurtowa</p><h1>Szkółka Piech</h1>
<p class="a__lead">Rodzinna szkółka w Kurowie: drzewa, krzewy iglaste i liściaste oraz byliny.</p></div>
<div>${search()}
<ul class="a__chips"><li><a href="#">Drzewa i krzewy liściaste <span>463</span></a></li><li><a href="#">Drzewa i krzewy iglaste <span>202</span></a></li><li><a href="#">Byliny <span>281</span></a></li><li><a href="#">Trawy ozdobne i byliny <span>0</span></a></li><li><a href="#">Krzewy liściaste z gołym korzeniem <span>0</span></a></li><li class="all"><a href="#">Wszystkie produkty <span>946</span></a></li></ul>
<p class="a__meta">${film}<span style="color:var(--p-ink-2)">Cennik hurtowy netto z 17.12.2026</span></p></div></div></section>
<div class="a__pano"><img src="../public/media/szkolka-800.jpg" alt=""></div>`
},

/* B: medalowa roślina, edytorski podział */
'b-medal': {
  title: 'B: Medal',
  css: `
.b{display:grid;min-height:calc(100svh - 76px)}
.b__fig{margin:0;position:relative;background:#2e3a24}
.b__fig img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block}
.b__cap{font-size:14px;line-height:1.45;color:var(--p-ink-2);padding:.6rem var(--p-gutter) 0}
.b__cap b{color:var(--p-ink);font-weight:600}
.b__txt{padding:1.5rem var(--p-gutter) 2rem;display:flex;flex-direction:column;justify-content:center}
.b__kind{margin:0;font-weight:600;color:var(--p-moss)}
.b h1{margin:.2rem 0 0;font:330 clamp(52px,7vw,120px)/.95 var(--p-serif);letter-spacing:-.035em;color:var(--p-forest)}
.b__lead{margin:1rem 0 1.75rem;max-width:34ch;font-size:clamp(17px,1.35vw,20px);color:var(--p-ink-2)}
.b__act{display:flex;flex-wrap:wrap;gap:.75rem 1.5rem;align-items:center;margin-top:1.25rem}
.b .m-depts{margin-top:2.25rem;font:400 19px/1.3 var(--p-serif);color:var(--p-forest)}
.b .m-depts a{padding:.6rem 0;border-color:var(--p-line)}
.b .m-depts .all a{font-weight:500}
.b__fig{height:200px}.b__cap{font-size:13px}
@media(min-width:1024px){.b{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}.b__fig{height:auto}.b__left{display:grid;grid-template-rows:1fr auto;padding-bottom:1rem}
.b__txt{padding:2.5rem var(--p-gutter) 2.5rem clamp(3rem,6vw,7rem)}.b__cap{padding-left:var(--p-gutter)}.b .m-depts{columns:2;column-gap:2.5rem}.b .m-depts li{break-inside:avoid}}
`,
  body: `<section class="b"><div class="b__left"><figure class="b__fig"><img src="img/hort.jpg" alt="Hydrangea quercifolia Jetstream w żółtej donicy"></figure>
<p class="b__cap"><b>Hydrangea quercifolia FIRST EDITIONS® JETSTREAM™</b><br>Srebrny medal, Konkurs Roślin Nowości, Zieleń to Życie 2022 · Fot. © Konkurs Roślin Nowości ZSzP</p></div>
<div class="b__txt"><p class="b__kind">Sprzedaż detaliczna i hurtowa · Kurów</p><h1>Szkółka<br>Piech</h1>
<p class="b__lead">Rodzinna szkółka od lat ucząca miłości do zieleni. Co roku wzbogacamy ofertę o nowe, nagradzane gatunki.</p>
${search()}<div class="b__act"><a class="m-btn" href="#">Przejdź do oferty</a>${film}</div>${deptList()}</div></section>`
},

/* C: ciemny indeks katalogu: dział jako główny element pierwszego ekranu */
'c-indeks': {
  title: 'C: Indeks',
  css: `
.c{background:var(--p-forest);color:var(--p-on-dark)}
.c__in{max-width:var(--p-max);margin:auto;padding:clamp(1.5rem,4vw,3.5rem) var(--p-gutter) clamp(2rem,4vw,3.5rem);display:grid;gap:2rem}
.c__kind{margin:0;font-weight:600;color:var(--p-leaf)}
.c h1{margin:.25rem 0 0;font:330 clamp(50px,6.2vw,104px)/.95 var(--p-serif);letter-spacing:-.03em}
.c__facts{margin:1.1rem 0 1.75rem;max-width:36ch;color:var(--p-on-dark-2);font-size:clamp(17px,1.3vw,19px)}
.c .m-search{border-color:var(--p-white)} .c .m-search button{background:var(--p-leaf);color:var(--p-forest)}
.c__act{display:flex;flex-wrap:wrap;gap:.75rem 1.5rem;align-items:center;margin-top:1.25rem}
.c .m-btn{background:var(--p-on-dark);color:var(--p-forest)}
.c__idx h2{margin:0 0 .5rem;font:600 15px/1.3 var(--p-sans);color:var(--p-on-dark-2)}
.c .m-depts{font:400 clamp(22px,2.1vw,34px)/1.15 var(--p-serif)}
.c .m-depts a{padding:.7rem 0;border-color:rgba(238,240,230,.22);align-items:center}
.c .m-depts a:hover span:first-child{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.15em}
.c .m-depts .n{font:500 15px/1 var(--p-sans);color:var(--p-on-dark-2)}
.c .m-depts .all a{color:var(--p-leaf)}
.c__photo{height:clamp(160px,18vw,260px);overflow:hidden}
.c__photo img{width:100%;height:100%;object-fit:cover;object-position:50% 50%}
@media(min-width:1024px){.c__in{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(3rem,6vw,7rem);align-items:start}}
`,
  body: `<section class="c"><div class="c__in"><div><p class="c__kind">Sprzedaż detaliczna i hurtowa</p><h1>Szkółka Piech</h1>
<p class="c__facts">30 ha upraw w Kurowie: 22 ha w gruncie, 6 ha w kontenerach i 1800 m² pod osłonami.</p>
${search()}<div class="c__act"><a class="m-btn" href="#">Przejdź do oferty</a>${film}</div></div>
<div class="c__idx"><h2>Wybierz dział oferty</h2>${deptList()}</div></div>
<div class="c__photo"><img src="../public/media/szkolka-800.jpg" alt=""></div></section>`
},

/* D: okaz z placu: duże zdjęcie jednej rośliny jak karta z katalogu */
'd-okaz': {
  title: 'D: Okaz',
  css: `
.d{background:var(--p-paper-2)}
.d__in{max-width:var(--p-max);margin:auto;display:grid}
.d__fig{margin:0;height:340px;overflow:hidden;position:relative}
.d__fig img{width:100%;height:100%;object-fit:cover;object-position:50% 40%;display:block}
.d__txt{padding:1.5rem var(--p-gutter) 2.25rem;display:flex;flex-direction:column;justify-content:center}
.d__kind{margin:0;font-weight:600;color:var(--p-moss)}
.d h1{margin:.15rem 0 0;font:330 clamp(52px,8vw,136px)/.92 var(--p-serif);letter-spacing:-.04em;color:var(--p-forest)}
.d__lead{margin:1rem 0 1.6rem;max-width:38ch;font-size:clamp(17px,1.35vw,20px);color:var(--p-ink-2)}
.d__act{display:flex;flex-wrap:wrap;gap:.75rem 1.5rem;align-items:center;margin-top:1.25rem}
.d__tag{display:grid;grid-template-columns:auto 1fr auto;gap:.25rem 1rem;align-items:baseline;padding:.85rem var(--p-gutter);background:var(--p-white);border-top:3px solid var(--p-leaf);font-size:15px}
.d__tag b{font:500 20px/1.2 var(--p-serif);color:var(--p-forest)}
.d__tag span{color:var(--p-ink-2)}
@media(min-width:1024px){.d__in{grid-template-columns:minmax(0,7fr) minmax(0,5fr);min-height:calc(100svh - 76px)}.d__txt{padding:3rem var(--p-gutter)}
.d__right{display:grid;grid-template-rows:1fr auto}.d__fig{height:auto}.d__tag{padding-inline:1.25rem}}
`,
  body: `<section class="d"><div class="d__in"><div class="d__txt"><p class="d__kind">Sprzedaż detaliczna i hurtowa</p><h1>Szkółka<br>Piech</h1>
<p class="d__lead">Drzewa i krzewy z Kurowa, od sadzonek w pojemnikach po duże drzewa alejowe o obwodach 10/12, 12/14 i 14/16.</p>
${search()}<div class="d__act"><a class="m-btn" href="#">Przejdź do oferty</a>${film}</div></div>
<div class="d__right"><figure class="d__fig"><img src="img/pinus.jpg" alt="Pinus nigra Ślizów w donicy na placu szkółki"></figure>
<p class="d__tag"><b>Pinus nigra Ślizów</b><span>125-150</span><span>Oferta 2027</span></p></div></div></section>`
},
});
