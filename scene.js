// Illustrazioni delle schede: la città che si accende, la strada verso l'obiettivo, la scala delle settimane.
{
 const wide=()=>Math.round(Math.max(320,Math.min(innerWidth,1040)));
 // palazzi sullo sfondo, dietro alle scene
 const far=(W,H)=>{let d='',x=-800,i=0;const h=[34,58,42,72,50,64,38,80,46,60];while(x<W+800){const w=26+(i*13)%22;d+=`M${x} ${H}v-${h[i%10]}h${w}v${h[i%10]}z`;x+=w+4;i++}return`<path d="${d}" fill="var(--far)"/>`};
 const sun=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff0c2"/>`;
 const man=(id,x,y,k)=>`<g transform="translate(${x-96*k} ${y-121*k}) scale(${k})"><g data-live="${id}">${person(id,.3)}</g></g>`;

 // otto palazzi, quattro finestre ciascuno, dal basso: lunedì, martedì, giovedì, sabato
 const ROOF=[10,22,30,38,46,54,62,16];
 window.city=(days,o={})=>`<div class="city ${o.tap?'':'mini'}" ${o.tap?'':'aria-hidden="true"'}><svg class="cbg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sun(94,30,17)}${far(400,200)}</svg><div class="blds">${Array.from({length:8},(_,w)=>`<div class="bl ${w===o.w?'now':''}"><div class="tw" style="padding-top:${ROOF[w]}px">${days.slice(w*4,w*4+4).reverse().map(d=>o.tap?`<button data-open="${d.s}" class="${d.ok?'ok':''} ${d.now?'on':''}" aria-label="${d.l}"></button>`:`<i class="${d.ok?'ok':''} ${d.now?'on':''}"></i>`).join('')}</div><span>${w+1}</span></div>`).join('')}</div></div>`;

 // strada con le bandiere dei traguardi. f: quota di strada fatta (0-1), flags: [quota, testo, raggiunta]
 window.road=(f,flags,label)=>{const W=wide(),H=190,g=150,a=46,b=W-40,X=q=>a+q*(b-a);
  return`<svg class="ill" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${sun(W*.74,62,22)}${far(W,g)}<rect x="-2000" y="${g}" width="5000" height="${H-g}" fill="var(--deep)"/><rect x="${a-26}" y="${g+8}" width="${b-a+52}" height="8" rx="4" fill="#ffffff30"/><rect x="${a-26}" y="${g+8}" width="${X(f)-a+26}" height="8" rx="4" fill="#ffd02e"/>${flags.map(([q,t,ok])=>{const x=X(q);return`<path d="M${x} ${g+10}V${g-58}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${x+(q>.9?-1:1)} ${g-58}h${q>.9?-34:34}v20h${q>.9?34:-34}z" fill="${ok?'#ffd02e':'#fff'}"/><text x="${x+(q>.9?-18:18)}" y="${g-43.500}" text-anchor="middle" font-size="14" font-weight="750" fill="#0c1238">${t}</text>`}).join('')}${man('march',X(f)-(f>.04?8:14),g+9,.56)}</svg>`};

 // scala: un gradino a settimana, l'ultimo è più basso perché è di scarico. w: 0 prima dell'inizio, 9 a piano finito
 const UP=[18,32,46,54,68,76,90,40];
 window.stairs=(w,label)=>{const W=wide(),H=200,g=182,l=W<600?46:90,sw=(W-l-(W<600?14:60))/8,at=w<1?l-22:w>8?l+7.500*sw:l+(w-.5)*sw,y=w<1?g:g-UP[Math.min(8,w)-1];
  return`<svg class="ill" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${sun(W*.2,58,22)}${far(W,g)}<rect x="-2000" y="${g}" width="5000" height="20" fill="var(--deep)"/>${UP.map((h,i)=>{const x=l+i*sw,on=i+1===w;return`<rect x="${x}" y="${g-h}" width="${sw+.5}" height="${h+20}" fill="${i+1<w?'#1d3fd1':on?'#3558ea':'#12268c'}"/><rect x="${x}" y="${g-h}" width="${sw-1}" height="5" rx="2" fill="${i+1<=w?'#ffd02e':'#ffffff55'}"/><text x="${x+sw/2}" y="${g+8}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" opacity="${on?1:.75}">${i+1}</text>`}).join('')}<path d="M${l+7.850*sw} ${g-40}v-46" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${l+7.850*sw} ${g-86}h-24l6 8-6 8h24z" fill="#ffd02e"/>${man('march',at,y+1,.5)}</svg>`};

}
