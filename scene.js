// Illustrazioni delle schede: la città che si accende, la strada verso l'obiettivo, la scala delle settimane, il piatto.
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

 // cibi, riquadro 48 x 48
 const G='#4fc28a',GD='#2b9465',Y='#ffd02e',W_='#fff',P='#ffab84',R='#ff7d78',B='#a9582f',C='#ffcf8a',D='#3a1d16';
 const dishp=x=>`<ellipse cx="24" cy="26" rx="20" ry="18" fill="#dfe5ff"/><ellipse cx="24" cy="25" rx="20" ry="18" fill="${W_}"/>${x}`;
 const bowl=(top,c='#dfe5ff')=>`<ellipse cx="24" cy="21" rx="19" ry="8" fill="${W_}"/>${top}<path d="M5 21c0 12 8 19 19 19s19-7 19-19c-3 5-10 7-19 7S8 26 5 21z" fill="${c}"/>`;
 const FOOD={
  carne:`<path d="M9 27C6 16 15 8 26 9s18 9 15 19-13 12-19 11S11 35 9 27z" fill="${B}"/><path d="M13 26c-2-8 5-14 13-13s13 7 11 14-9 9-14 8-8-3-10-9z" fill="${R}"/><path d="M19 17c4-2 6 2 10 1M18 24c4-2 7 3 13 0" stroke="${C}" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="19" cy="30" r="3" fill="${W_}"/>`,
  pollo:`<path d="M31 29l8 8" stroke="${W_}" stroke-width="6" stroke-linecap="round"/><circle cx="41" cy="35" r="3.500" fill="${W_}"/><circle cx="37" cy="40" r="3.500" fill="${W_}"/><path d="M8 20C8 11 17 6 25 9s12 13 9 20-14 7-19 3S8 26 8 20z" fill="#d98243"/><path d="M14 17c3-4 8-5 12-3" stroke="${C}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  pesce:`<path d="M34 24l10-9v18z" fill="${R}"/><path d="M4 24c6-11 24-13 33 0-9 13-27 11-33 0z" fill="${P}"/><path d="M15 16c4 5 4 11 0 16" stroke="${R}" stroke-width="2.500" fill="none"/><circle cx="11" cy="22" r="2" fill="${D}"/><path d="M22 20c2 2 2 6 0 8M28 20c2 2 2 6 0 8" stroke="${W_}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  uova:`<path d="M6 26c-2-8 6-10 10-15s14-5 18 1 10 8 8 16-9 6-13 10-20 2-23-12z" fill="${W_}"/><circle cx="24" cy="24" r="8" fill="${Y}"/><path d="M20 22c1-2 2-3 4-3" stroke="${W_}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  zuppa:bowl(`<ellipse cx="24" cy="21" rx="16" ry="6" fill="#e0883f"/><circle cx="18" cy="20" r="2.500" fill="${C}"/><circle cx="26" cy="22" r="2.500" fill="${GD}"/><circle cx="31" cy="19" r="2.500" fill="${C}"/>`),
  riso:bowl(`<path d="M8 21c3-12 29-12 32 0-6 6-26 6-32 0z" fill="${W_}"/><path d="M16 17l3 1M23 14l3 1M30 17l2 1M22 19l3 0" stroke="${C}" stroke-width="2" stroke-linecap="round"/>`,'#8fa4ff'),
  verdura:bowl(`<circle cx="14" cy="17" r="7" fill="${GD}"/><circle cx="24" cy="13" r="8" fill="${G}"/><circle cx="34" cy="17" r="7" fill="${GD}"/><circle cx="19" cy="19" r="4" fill="${R}"/><circle cx="30" cy="20" r="4" fill="${R}"/><path d="M8 22c6 4 26 4 32 0" stroke="${G}" stroke-width="4" fill="none"/>`,'#8fa4ff'),
  pasta:dishp(`<path d="M13 25c0-8 22-8 22 0s-22 8-22 0zM17 25c0-5 14-5 14 0s-14 5-14 0z" fill="none" stroke="${Y}" stroke-width="3.500"/><circle cx="24" cy="22" r="5" fill="${R}"/><path d="M24 20c1-4 5-4 6-4-1 4-3 5-6 4z" fill="${GD}"/>`),
  pane:`<path d="M5 24c0-9 8-13 19-13s19 4 19 13c0 4-2 5-4 5v8H9v-8c-2 0-4-1-4-5z" fill="${B}"/><path d="M9 24c0-6 6-9 15-9s15 3 15 9c0 2-2 2-3 2v8H12v-8c-1 0-3 0-3-2z" fill="${C}"/>`,
  panino:`<path d="M7 21C7 12 15 8 24 8s17 4 17 13z" fill="#d98243"/><path d="M5 25c4-4 6 2 10-1s6 3 10 0 6 3 10 0 5 1 8 1v3H5z" fill="${G}"/><rect x="7" y="27" width="34" height="5" rx="2.500" fill="${B}"/><path d="M7 34h34c0 5-3 7-7 7H14c-4 0-7-2-7-7z" fill="#d98243"/><path d="M18 14h2M26 12h2M32 16h2" stroke="${W_}" stroke-width="2" stroke-linecap="round"/>`,
  pizza:`<path d="M6 13c11-7 25-7 36 0L24 43z" fill="${Y}"/><path d="M6 13c11-7 25-7 36 0" stroke="#d98243" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="19" cy="20" r="4" fill="${R}"/><circle cx="29" cy="19" r="4" fill="${R}"/><circle cx="24" cy="30" r="3.500" fill="${R}"/>`,
  dolce:`<path d="M6 24L38 12c4 3 5 8 4 12z" fill="${W_}"/><path d="M6 24h36v14H6z" fill="${C}"/><path d="M6 29h36v4H6z" fill="${B}"/><circle cx="31" cy="11" r="4.500" fill="${R}"/>`,
  vino:`<path d="M14 6h20c1 12-2 20-10 20S13 18 14 6z" fill="${W_}" opacity=".55"/><path d="M14.500 13h19c0 8-3 12-9.500 12s-9.500-4-9.500-12z" fill="#c2375c"/><path d="M24 26v13M15 41h18" stroke="${W_}" stroke-width="3.500" stroke-linecap="round"/>`,
  frutta:`<path d="M24 15c-5-4-16-2-16 10 0 9 7 16 12 16 2 0 2-1 4-1s2 1 4 1c5 0 12-7 12-16 0-12-11-14-16-10z" fill="${R}"/><path d="M24 15c0-4 1-7 3-9" stroke="${B}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27 10c2-5 7-5 10-4-1 5-6 7-10 4z" fill="${G}"/><path d="M13 23c0-3 2-5 4-5" stroke="${W_}" stroke-width="2.500" fill="none" stroke-linecap="round"/>`,
  yogurt:`<path d="M10 16h28l-4 25H14z" fill="${W_}"/><path d="M11.500 25h25l-1.500 9H13z" fill="#8fa4ff"/><ellipse cx="24" cy="15" rx="15" ry="4.500" fill="#dfe5ff"/><path d="M30 13l9-9" stroke="${C}" stroke-width="3.500" stroke-linecap="round"/>`,
  fritto:`<path d="M10 22h28l-4 19H14z" fill="${R}"/><path d="M14 22L12 8M20 22V6M26 22l1-15M32 22l3-13" stroke="${Y}" stroke-width="5" stroke-linecap="round"/><path d="M10 22h28l-1 5H11z" fill="${W_}"/>`,
  patate:dishp(`<ellipse cx="17" cy="22" rx="7" ry="5" fill="${Y}"/><ellipse cx="30" cy="21" rx="7" ry="5" fill="${C}"/><ellipse cx="24" cy="31" rx="8" ry="5" fill="${Y}"/><path d="M20 26l3-2M28 27l3 1" stroke="${GD}" stroke-width="2" stroke-linecap="round"/>`)
 };
 const KIND=[[/hamburger|panino|piadina/i,'panino'],[/tagliata|costata|bresaola/i,'carne'],[/pollo/i,'pollo'],[/orata|salmone|polpo|sushi/i,'pesce'],[/uova/i,'uova'],[/zuppa/i,'zuppa'],[/poke|risotto/i,'riso'],[/fritto/i,'fritto'],[/verdure|insalat|caprese/i,'verdura'],[/pasta|lasagne/i,'pasta'],[/pizza/i,'pizza'],[/tagliere/i,'pane'],[/dolce/i,'dolce'],[/vino/i,'vino']];
 window.foodIcon=n=>`<svg class="fd" viewBox="-4 -4 56 56" aria-hidden="true">${FOOD[(KIND.find(k=>k[0].test(n))||[0,'verdura'])[1]]}</svg>`;
 // tavola vista dall'alto con le cose da mettere nel piatto
 const PLATE={c:['uova','pane','frutta'],p:['pollo','verdura','riso'],s:['yogurt','frutta'],k:['pesce','verdura','patate']};
 window.table=m=>{const L=PLATE[m],n=L.length,pos=n===2?[[158,112],[242,112]]:[[200,72],[156,142],[244,142]],k=n===2?1.500:1.350;
  return`<svg class="scene" viewBox="20 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-2000" y="-400" width="5000" height="1200" fill="var(--blue)"/><path d="M-2000 178H3000M-2000 38H3000" stroke="#3558ea" stroke-width="10"/><path d="M60 -400V900M340 -400V900" stroke="#3558ea" stroke-width="10"/><ellipse cx="200" cy="117" rx="106" ry="103" fill="#0c1c78" opacity=".45"/><circle cx="200" cy="110" r="102" fill="#fff"/><circle cx="200" cy="110" r="86" fill="#e6ebff"/>
  <g stroke="#dfe5ff" stroke-linecap="round" fill="none"><path d="M74 108v72" stroke-width="7"/><path d="M64 44v26c0 14 20 14 20 0V44M74 44v40" stroke-width="5"/><path d="M326 112v68" stroke-width="7"/></g><path d="M322 116V44c12 4 15 40 10 72z" fill="#dfe5ff"/>${L.map((f,i)=>`<g transform="translate(${pos[i][0]-24*k} ${pos[i][1]-24*k}) scale(${k})">${FOOD[f]}</g>`).join('')}</svg>`};
}
