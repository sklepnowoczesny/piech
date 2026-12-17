'use strict';
const el=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const q=el('q'), cat=el('cat'), list=el('list'), rows=el('rows');
q.value=query.get('s')||'';
cat.value=/^[1-6]$/.test(query.get('dzial'))?query.get('dzial'):'6';
let plants=[], selected={}, limit=40, only=false;
const key='piech.demo.20261217';
try {selected=JSON.parse(sessionStorage.getItem(key))||{}} catch {}
const fmt=new Intl.NumberFormat('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=g=>fmt.format(g/100);
function update(){
 let total=0,n=0;
 for(const p of plants){
  const k=Number(selected[p.id])||0;
  n+=k;total+=k*p.netto_gr;
 }
 el('suma').textContent=money(total);
 list.textContent='Moja lista ('+n+') · '+money(total)+' PLN';
 list.setAttribute('aria-pressed',String(only));
 try {sessionStorage.setItem(key,JSON.stringify(selected))}catch{}
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').trim();
function show(){
 const words=normalize(q.value).split(/\s+/);
 const items=plants.filter(p=>only?selected[p.id]:(cat.value==='6'||+cat.value===p.dzial)&&words.every(w=>normalize([p.nazwa,p.pojemnik,p.wysokosc].join(' ')).includes(w)));
 q.disabled=cat.disabled=only;
 rows.replaceChildren();
 el('count').textContent=items.length?'Liczba pozycji: '+items.length:only?'Lista jest pusta.':q.value?'Brak wyników.':'Brak pozycji w tym dziale.';
 el('next').hidden=items.length<=limit;
 for(const p of items.slice(0,limit)){
  const row=document.createElement('article');
  const label=p.nazwa+' '+p.pojemnik+' '+p.wysokosc;
  for(const [k,v] of [['Gatunek, odmiana',p.nazwa],['Pojemnik [L]',p.pojemnik],['Wysokość [CM]',p.wysokosc],['Cena',money(p.netto_gr)+' PLN']]){
   const field=document.createElement('div'),small=document.createElement('small');
   small.textContent=k;field.append(small,document.createTextNode(v));row.append(field);
  }
  const box=document.createElement('label'), input=document.createElement('input');
  box.textContent='Ilość';input.type='number'; input.min='0';input.max='9999'; input.inputMode='numeric';
  input.setAttribute('aria-label','Ilość '+label);input.value=selected[p.id]||'';
  input.addEventListener('input',()=>{
   const k=Math.min(9999,Math.max(0,Math.floor(+input.value||0)));
   if(+input.value!==k)input.value=k;
   if(k)selected[p.id]=k;else delete selected[p.id];update();
  });
  input.onchange=()=>{if(only&&!selected[p.id])show()};
  box.append(input);row.append(box);rows.append(row);
 }
 update();
}
el('next').onclick=()=>{limit+=40;show()};
list.onclick=()=>{only=!only;limit=40;show()};
q.oninput=cat.onchange=()=>{limit=40;show()};
fetch('rosliny.json').then(r=>r.json()).then(data=>{plants=data;show()}).catch(()=>{el('count').textContent='Nie udało się wczytać katalogu. Otwórz stronę przez serwer HTTP.'});
