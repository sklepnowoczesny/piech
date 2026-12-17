const fs=require('fs');
const H=fs.readFileSync('a-wyszukiwarka.html','utf8');
const headEnd=H.indexOf('<style>');const hdrStart=H.indexOf('</style></head><body>')+'</style></head><body>'.length;const hdrEnd=H.indexOf('</header>')+9;
const pre=H.slice(0,headEnd), header=H.slice(hdrStart,hdrEnd);
const film=`<a class="m-film" href="#"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>Film o szkółce</a>`;
const base=`.m-film{display:inline-flex;align-items:center;gap:.55rem;min-height:48px;color:inherit;font-weight:600;text-decoration:none}
.m-btn{display:inline-flex;align-items:center;min-height:54px;padding:0 1.6rem;background:var(--p-leaf);color:#14200d;font-weight:600;text-decoration:none}`;
const pages={
'e-dyptyk':{css:`
.e{position:relative;display:grid;grid-template-columns:1fr 1fr;height:calc(100svh - 76px);min-height:560px;overflow:hidden;background:#111}
.e figure{margin:0;position:relative;overflow:hidden}
.e img{width:100%;height:100%;object-fit:cover;display:block;animation:kb 9s ease-out both}
.e figure:first-child img{object-position:40% 35%}.e figure:nth-child(2) img{object-position:50% 45%}
@keyframes kb{from{transform:scale(1.08)}}
.e::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(10,20,14,.82) 0%,rgba(10,20,14,.35) 38%,rgba(10,20,14,0) 60%),linear-gradient(to bottom,rgba(10,20,14,.45),transparent 22%);pointer-events:none}
.e__txt{position:absolute;inset:auto 0 0 0;z-index:2;padding:0 var(--p-gutter) clamp(1.5rem,4vh,2.75rem);color:#f2f4ec;max-width:var(--p-max);margin:auto}
.e__kind{position:absolute;z-index:2;top:1.5rem;left:var(--p-gutter);margin:0;color:#f2f4ec;font-weight:600;font-size:1.0625rem}
.e h1{margin:0;font:300 clamp(64px,13.4vw,250px)/.82 var(--p-serif);letter-spacing:-.045em;white-space:nowrap}
.e__row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem 2rem;margin-top:1.5rem}
.e__act{display:flex;flex-wrap:wrap;gap:.5rem 1.75rem;align-items:center}
.e__caps{display:flex;gap:2rem;font-size:.875rem;color:rgba(242,244,236,.82)}
.e__caps a{color:inherit;text-decoration:none;border-bottom:1px solid rgba(242,244,236,.4);padding-bottom:2px}
.e__caps b{color:#fff;font-weight:600}
@media(max-width:767px){.e{grid-template-columns:1fr;grid-template-rows:1fr;height:calc(100svh - 76px)}.e figure:first-child{display:none}.e h1{white-space:normal;font-size:23vw}.e__caps{display:none}}
`,body:`<section class="e"><figure><img src="img/hort.jpg" alt=""></figure><figure><img src="img/pinus.jpg" alt=""></figure>
<p class="e__kind">Sprzedaż detaliczna i hurtowa · Kurów</p>
<div class="e__txt"><h1>Szkółka Piech</h1><div class="e__row"><div class="e__act"><a class="m-btn" href="#">Przejdź do oferty</a>${film}</div>
<p class="e__caps"><a href="#"><b>Hydrangea quercifolia Jetstream®</b> · srebrny medal 2022</a><a href="#"><b>Pinus nigra Ślizów</b> · C285 · 125-150</a></p></div></div></section>`},
'f-kolaz':{css:`
.f{background:var(--p-forest);color:#eef0e6;overflow:hidden}
.f__in{max-width:var(--p-max);margin:auto;padding:clamp(1.25rem,3vh,2rem) var(--p-gutter) clamp(1.5rem,4vh,2.5rem);display:grid;gap:12px;height:calc(100svh - 76px);min-height:600px;
grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(6,minmax(0,1fr))}
.f figure{margin:0;overflow:hidden;position:relative}.f img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s}
.f figure:hover img{transform:scale(1.04)}
.f__t{grid-column:1/8;grid-row:1/4;display:flex;flex-direction:column;justify-content:flex-end}
.f__kind{margin:0 0 .5rem;color:var(--p-leaf);font-weight:600}
.f h1{margin:0;font:300 clamp(60px,8.6vw,170px)/.84 var(--p-serif);letter-spacing:-.04em}
.f__a{grid-column:8/13;grid-row:1/5}.f__b{grid-column:1/4;grid-row:4/7}.f__c{grid-column:4/8;grid-row:4/6}.f__d{grid-column:8/11;grid-row:5/7}.f__e{grid-column:11/13;grid-row:5/7}
.f__act{grid-column:4/8;grid-row:6/7;display:flex;flex-wrap:wrap;gap:.5rem 1.5rem;align-items:center;align-self:end}
.f figcaption{position:absolute;left:0;bottom:0;padding:.35rem .6rem;background:rgba(20,32,25,.8);font-size:.8125rem}
@media(max-width:767px){.f__in{height:auto;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:auto 150px 150px 110px auto}
.f__t{grid-column:1/7;grid-row:1}.f h1{font-size:22vw}.f__a{grid-column:1/5;grid-row:2/4}.f__b{grid-column:5/7;grid-row:2}.f__d{grid-column:5/7;grid-row:3}.f__c{grid-column:1/4;grid-row:4}.f__e{grid-column:4/7;grid-row:4}.f__act{grid-column:1/7;grid-row:5}}
`,body:`<section class="f"><div class="f__in"><div class="f__t"><p class="f__kind">Sprzedaż detaliczna i hurtowa · Kurów</p><h1>Szkółka<br>Piech</h1></div>
<figure class="f__a"><img src="img/pinus.jpg" alt=""><figcaption>Pinus nigra Ślizów</figcaption></figure>
<figure class="f__b"><img src="img/hort.jpg" alt=""><figcaption>Hydrangea quercifolia Jetstream®</figcaption></figure>
<figure class="f__c"><img src="../public/media/szkolka-lot-1000.jpg" alt="" style="object-position:50% 20%"></figure>
<figure class="f__d"><img src="../public/media/rosliny-800.jpg" alt=""></figure>
<figure class="f__e"><img src="../public/media/instagram-760.jpg" alt=""></figure>
<div class="f__act"><a class="m-btn" href="#">Przejdź do oferty</a>${film}</div></div></section>`}};
for(const [n,v] of Object.entries(pages)) fs.writeFileSync(n+'.html',pre+'<style>'+base+v.css+'</style></head><body>'+header+v.body+'</body></html>');
