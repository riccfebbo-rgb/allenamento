// Figure animate: ogni esercizio è una lista di pose; gomiti e ginocchia sono calcolati.
// Posa: h bacino, a angolo del busto, n/f mano vicina/lontana, l/r piede vicino/lontano, ft angolo dei piedi, ha angolo della testa.
const ST={h:[96,63.6],a:88,n:[101,58],f:[95,59],l:[95,117],r:[99,116]};
const POSE={
 march:{k:[{...ST,l:[112,86],r:[96,117],n:[84,52],f:[122,38]},{...ST,r:[112,86],l:[96,117],f:[84,52],n:[122,38]}],s:.55},
 arms:{k:[{...ST,n:[136,26],f:[134,30]},{...ST,n:[118,-9],f:[114,-6]},{...ST,n:[74,-6],f:[78,-4]},{...ST,n:[62,34],f:[66,38]},{...ST,n:[100,61],f:[104,60]}],loop:1,s:.4},
 squat:{k:[{...ST,n:[120,40],f:[122,38]},{h:[78,98],a:56,n:[140,64],f:[142,61],l:[96,117],r:[101,116]}],s:1.5},
 gbridge:{k:[{h:[104,113],a:178,n:[97,117],f:[96,116],l:[136,117],r:[139,116]},{h:[99.7,93],a:205.6,ha:184,n:[97,117],f:[96,116],l:[136,117],r:[139,116]}],s:1},
 sbridge:{k:[{h:[104,113],a:178,n:[97,117],f:[96,116],l:[136,117],r:[154,95],ft:[0,-70]},{h:[99.7,93],a:205.6,ha:184,n:[97,117],f:[96,116],l:[136,117],r:[148,68],ft:[0,-50]}],s:1},
 inch:{k:[{h:[50,63.6],a:88,n:[55,60],f:[52,60],l:[50,117],r:[53,116]},{h:[46,64],a:-45,ha:-62,n:[92,117],f:[95,116],l:[50,117],r:[53,116]},{h:[74,72],a:-14,n:[118,117],f:[121,116],l:[48,115],r:[51,115],ft:[30,30]},{h:[99,93.8],a:21,n:[142,117],f:[145,116],l:[49,112],r:[52,112],ft:[60,60]}],s:.9},
 kp:{k:[{h:[84.9,101.7],a:32,n:[124,117],f:[127,116],l:[62,116,38,106],r:[65,115,41,104],ft:[200,200]},{h:[88.5,111.5],a:9,n:[124,117],f:[127,116],l:[62,116,38,106],r:[65,115,41,104],ft:[200,200]}],s:1.2},
 push:{k:[{h:[91,93.8],a:21,n:[134,117],f:[137,116],l:[41,112],r:[44,112],ft:[60,60]},{h:[94,108.5],a:5,n:[134,117],f:[137,116],l:[41,112],r:[44,112],ft:[60,60]}],s:1.2},
 pike:{k:[{h:[92,64],a:-36,ha:-48,n:[153,117],f:[156,116],l:[72,113],r:[75,113],ft:[45,45]},{h:[102,67],a:-44,ha:-62,n:[153,117],f:[156,116],l:[72,113],r:[75,113],ft:[55,55]}],s:1.3},
 swim:{k:[{h:[84,114],a:9,ha:14,n:[147,102,166,100],f:[149,100,168,98],l:[31,113],r:[33,111],ft:[180,180]},{h:[84,114],a:12,ha:16,n:[131,109,134,114],f:[130,99,133,93],l:[31,113],r:[33,111],ft:[180,180]},{h:[84,114],a:12,ha:16,n:[110,96,92,96],f:[113,94,95,93],l:[31,113],r:[33,111],ft:[180,180]}],s:1.1},
 plank:{k:[{h:[84.6,104.2],a:9.4,n:[128,117,148,117],f:[131,116,151,116],l:[31.3,112],r:[34,112],ft:[60,60]},{h:[84.6,103],a:8.6,n:[128,117,148,117],f:[131,116,151,116],l:[31.3,112],r:[34,112],ft:[60,60]}],s:1.8},
 climb:{k:[{h:[90,90],a:16,n:[134,117],f:[137,116],l:[98,110],r:[41,112],ft:[60,60]},{h:[90,90],a:16,n:[134,117],f:[137,116],r:[98,110],l:[41,112],ft:[60,60]}],s:.9},
 lunge:{k:[{...ST,h:[91,63.6],l:[90,117],r:[96,116],n:[106,42],f:[108,44]},{h:[86,89],a:86,l:[48,111],r:[110,116],ft:[60,0],n:[103,64],f:[105,66]}],s:1.3},
 split:{k:[{h:[88,75],a:88,l:[62,111],r:[116,116],ft:[60,0],n:[104,50],f:[106,52]},{h:[88,91],a:87,l:[52,111],r:[112,116],ft:[60,0],n:[104,66],f:[106,68]}],s:1.3},
 dead:{k:[{h:[104,112],a:180,n:[60,73],f:[63,73],l:[131,85],r:[133,84],ft:[-60,-60]},{h:[104,112],a:180,n:[25,97],f:[63,73],l:[131,85],r:[157,106],ft:[-60,-60]},{h:[104,112],a:180,n:[60,73],f:[63,73],l:[131,85],r:[133,84],ft:[-60,-60]},{h:[104,112],a:180,n:[60,73],f:[26,97],l:[157,106],r:[133,84],ft:[-60,-60]}],loop:1,s:1.1},
 taps:{k:[{h:[91,93.8],a:21,n:[134,117],f:[137,116],l:[41,112],r:[44,112],ft:[60,60]},{h:[91,93.8],a:21,n:[142,88],f:[137,116],l:[41,112],r:[44,112],ft:[60,60]},{h:[91,93.8],a:21,n:[134,117],f:[137,116],l:[41,112],r:[44,112],ft:[60,60]},{h:[91,93.8],a:21,n:[134,117],f:[143,88],l:[41,112],r:[44,112],ft:[60,60]}],loop:1,s:.6},
 side:{k:[{h:[82,102],a:14,n:[128,51],f:[125,117,141,117],l:[30,114],r:[32,115],ft:[10,10]},{h:[82,100],a:12,n:[128,49],f:[125,117,141,117],l:[30,114],r:[32,115],ft:[10,10]}],s:1.7},
 side0:{k:[{h:[80,114],a:21,n:[120,58],f:[123,117,139,117],l:[27,116],r:[29,117],ft:[10,10]}],s:1},
 walk:{out:1,k:[{...ST,a:85,l:[118,115],r:[76,112],ft:[-15,40],n:[78,54],f:[124,46]},{...ST,h:[96,63.4],a:85,l:[96,117],r:[88,104],ft:[0,30],n:[96,60],f:[102,60]},{...ST,a:85,l:[76,112],r:[118,115],ft:[40,-15],n:[124,46],f:[78,54]},{...ST,h:[96,63.4],a:85,l:[88,104],r:[96,117],ft:[30,0],n:[102,60],f:[96,60]}],loop:1,s:.36},
 elb:{k:[{h:[104,114],a:178,n:[76,118,79,98],f:[79,117,82,97],l:[136,117],r:[139,116]},{h:[104,114],a:161,ha:166,n:[76,117,79,97],f:[79,116,82,96],l:[136,117],r:[139,116]}],s:1.1},
 row:{band:1,k:[{h:[84,66],a:35,ha:48,l:[95,117],r:[100,116],n:[118,60.700,116,79],f:[121,60,119,78]},{h:[84,66],a:37,ha:50,l:[95,117],r:[100,116],n:[101,42,103,62],f:[104,41,106,61]}],s:1.2},
 wlift:{k:[{h:[84,114],a:9,ha:14,n:[146,103,166,100],f:[148,101,168,98],l:[31,113],r:[33,111],ft:[180,180]},{h:[84,114],a:13,ha:17,n:[108,97,127,91],f:[111,95,130,89],l:[31,113],r:[33,111],ft:[180,180]}],s:1.2},
 rdl1:{k:[{...ST,l:[96,117],r:[99,116],n:[104,58],f:[100,58]},{h:[90,68],a:14,n:[130,95],f:[133,94],l:[95,117],r:[38,64],ft:[0,120]}],s:1.5},
 rdlk:{k:[{...ST,l:[96,117],r:[80,113],ft:[0,50],n:[104,58],f:[100,58]},{h:[82,70],a:16,ha:22,l:[95,117],r:[73,113],ft:[0,55],n:[122,94],f:[125,93]}],s:1.5},
 sqh:{k:[{h:[80,88],a:60,n:[140,54],f:[142,52],l:[96,117],r:[101,116]},{h:[80,89],a:59,n:[140,55],f:[142,53],l:[96,117],r:[101,116]}],s:1.6},
 neg:{k:[{h:[91,93.8],a:21,n:[134,117],f:[137,116],l:[66,103,41,112],r:[69,103,44,112],ft:[60,60]},{h:[94,108.5],a:5,n:[134,117],f:[137,116],l:[67.5,111,41,112],r:[70,110,44,112],ft:[60,60]},{h:[94,110.5],a:7,n:[134,117],f:[137,116],l:[68,116,44,106],r:[71,115,47,104],ft:[200,200]},{h:[91,101.7],a:32,n:[134,117],f:[137,116],l:[68,116,44,106],r:[71,115,47,104],ft:[200,200]}],loop:1,s:1.1},
 burpee:{k:[{...ST,h:[90,63.6],l:[90,117],r:[94,116],n:[96,58],f:[92,58]},{h:[76,88],a:3,n:[131,117],f:[134,116],l:[90,117],r:[94,116]},{h:[88,93.8],a:21,n:[131,117],f:[134,116],l:[38,112],r:[41,112],ft:[60,60]}],s:.8},
 chest:{k:[{...ST,a:90,n:[76,60],f:[78,61]},{...ST,a:94,ha:98,n:[66,52],f:[68,53]}],s:1.8},
 calf:{k:[{h:[92,65],a:-38,ha:-50,n:[152,117],f:[155,116],l:[65,116],r:[76,111],ft:[0,55]},{h:[93,63.500],a:-39,ha:-52,n:[152,117],f:[155,116],l:[65,116],r:[78,110],ft:[0,55]}],s:1.8},
 hip:{k:[{h:[84,90],a:88,l:[46,116],r:[112,116],ft:[180,0],n:[104,78],f:[108,80]},{h:[90,93],a:90,l:[46,116],r:[112,116],ft:[180,0],n:[110,80],f:[112,80]}],s:1.8},
};
{
 const rad=Math.PI/180;
 const ik=(p,t,l1,l2,s)=>{ if(t.length===4)return[[t[0],t[1]],[t[2],t[3]]];
  const dx=t[0]-p[0],dy=t[1]-p[1],d=Math.hypot(dx,dy)||.1,D=Math.max(1,Math.min(d,l1+l2-.05)),ux=dx/d,uy=dy/d,x=(D*D+l1*l1-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  return[[p[0]+ux*x+uy*h*s,p[1]+uy*x-ux*h*s],[p[0]+ux*D,p[1]+uy*D]]};
 // esercizi a gambe tese: quando la gamba è quasi distesa il ginocchio va in linea, senza scatti
 const TESE=new Set(['push','taps','plank','side','side0','swim','wlift','inch','climb','pike','burpee']);
 const tesa=(p,t,...r)=>{const[k,q]=ik(p,t,...r);if(t.length===4)return[k,q];const w=Math.max(0,Math.min(1,(Math.hypot(t[0]-p[0],t[1]-p[1])-43)/7)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];return[mix(k,m,w),q]};
 const full=p=>({ha:p.a,ft:[0,0],...p});
 const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
 const n=v=>v.toFixed(1),L=(c,w,...p)=>`<polyline points="${p.map(q=>n(q[0])+','+n(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 window.poseAt=(id,sec)=>{const e=POSE[id],K=e.k.map(full),N=K.length;let q=K.map((_,i)=>i);if(!e.loop&&N>2)q=q.concat(q.slice(1,-1).reverse());
  const T=sec/e.s,i=Math.floor(T)%q.length,u=T-Math.floor(T),v=e.loop&&id!=='dead'&&id!=='taps'?u:Math.min(1,u*1.2),t=e.loop&&(id==='walk'||id==='arms')?v:(1-Math.cos(Math.PI*v))/2,A=K[q[i]],B=K[q[(i+1)%q.length]],r={};
  for(const k of['h','a','ha','n','f','l','r','ft'])r[k]=mix(A[k],B[k],t);return r};
 // persona, terreno a y=122
 window.person=(id,sec=0)=>{const e=POSE[id],p=poseAt(id,sec),c=Math.cos(p.a*rad),s=-Math.sin(p.a*rad),S=[p.h[0]+44*c,p.h[1]+44*s];
  const el=-1,an=ik(S,p.n,20,20,el),af=ik(S,p.f,20,20,el),kn=TESE.has(id)?tesa:ik,ln=kn(p.h,p.l,27,27,1),lf=kn(p.h,p.r,27,27,1);
  const hx=S[0]+15.5*Math.cos(p.ha*rad),hy=S[1]-15.5*Math.sin(p.ha*rad),fa=(p.ha-90)*rad,fx=Math.cos(fa),fy=-Math.sin(fa);
  const foot=(q,a,col)=>L(col,6.5,q,[q[0]+8*Math.cos(a*rad),q[1]+8*Math.sin(a*rad)]);
  const leg=(j,a,sk,sh,so)=>L(sk,9,p.h,j[0],j[1])+L(sh,12.5,p.h,lerp(p.h,j[0],.62))+foot(j[1],a,so);
  const arm=(o,j,sk,w)=>L(sk,7.5,o,j[0],j[1])+L(w,9.5,o,lerp(o,j[0],.5));
  let o='',b='';
  b+=`<ellipse cx="${n((p.h[0]+S[0])/2)}" cy="122.5" rx="52" ry="3" fill="#081452" opacity=".35"/>`;
  o+=arm(S,af,'#cf7f5e','#c3cdf5')+leg(lf,p.ft[1],'#cf7f5e','#070c2b','#c3cdf5');
  o+=L('#fff',16,p.h,S)+L('#0c1238',14,p.h,lerp(p.h,S,.1));
  o+=L('#f0a07c',7,S,[hx,hy])+`<circle cx="${n(hx-fx*1.6)}" cy="${n(hy-fy*1.6)}" r="9.2" fill="#3a1d16"/><circle cx="${n(hx+fx*1.9)}" cy="${n(hy+fy*1.9)}" r="7.7" fill="#f0a07c"/>`;
  o+=leg(ln,p.ft[0],'#f0a07c','#0c1238','#fff');
  if(e.band)o+=L('#ffd02e',3,[101,120],af[1])+L('#ffd02e',3.5,[98,121],an[1]);
  o+=arm(S,an,'#f0a07c','#e9edff');return b+o};
 // le pose basse stanno più in alto nel riquadro, così si vede il pavimento
 const lift=id=>Math.max(-22,Math.min(18,Math.min(...POSE[id].k.map(q=>Math.min(q.h[1]-12,q.h[1]-44*Math.sin(q.a*rad)-26,q.n.at(-1)-8)))-16));
 window.fig=(id,sec,live)=>`<svg class="fig" viewBox="0 ${lift(id).toFixed(0)} 200 156" aria-hidden="true"><rect x="-1500" y="122" width="3200" height="200" fill="var(--deep)"/><rect x="14" y="122" width="172" height="5" rx="2.5" fill="#ffd02e"/><g ${live?`data-live="${id}"`:''}>${person(id,sec)}</g></svg>`;
 // scena della testata
 window.scene=id=>{const out=POSE[id].out,sky=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--k1)"/><stop offset=".55" style="stop-color:var(--k2)"/><stop offset="1" style="stop-color:var(--k3)"/></linearGradient></defs>`;
  const town=(o,c)=>`<path transform="translate(${o})" fill="${c}" d="M0 90V52h16V38h20v20h14V22l12-10 12 10v40h18V44h26v24h12V30h22v30h16V46h24v44z"/>`;
  const wins=o=>`<g transform="translate(${o})" fill="#ffd02e">${[[21,46],[28,46],[56,34],[66,34],[56,46],[98,52],[108,52],[134,40],[134,50],[142,64],[60,62],[5,62],[166,56]].map(q=>`<rect x="${q[0]}" y="${q[1]}" width="4" height="5"/>`).join('')}</g>`;
  const up=POSE[id].k.some(q=>q.a>55),P=`<g transform="${up?'translate(126 50) scale(1.2)':'translate(86 -4) scale(1.62)'}"><rect x="6" y="122" width="188" height="6" rx="3" fill="#ffd02e"/><g data-live="${id}">${person(id,.6)}</g></g>`;
  return out?`<svg class="scene" viewBox="20 0 420 262" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Camminata al tramonto">${sky}<rect x="-2000" width="5000" height="200" fill="url(#sk)"/><circle cx="110" cy="112" r="30" fill="#fff0c2"/><g>${town('-20 74) scale(1.25','#7a63cf')}${town('190 74) scale(1.25','#7a63cf')}${town('-120 74) scale(1.25','#7a63cf')}${town('330 74) scale(1.25','#7a63cf')}${wins('190 74) scale(1.25')}</g><rect x="-2000" y="184" width="5000" height="90" fill="#1d3fd1"/><rect x="-2000" y="194" width="5000" height="80" fill="var(--deep)"/>${P.replace(/<rect x="6"[^>]*>/,'')}</svg>`
  :`<svg class="scene" viewBox="20 0 420 262" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Stanza d'hotel al tramonto con una persona che si allena">${sky}<rect x="-2000" width="5000" height="262" fill="var(--blue)"/><rect x="-2000" y="194" width="5000" height="80" fill="var(--deep)"/><rect x="-2000" y="188" width="5000" height="6" fill="#3558ea"/>
  <g><rect x="172" y="14" width="196" height="112" rx="4" fill="#0f2486"/><svg x="178" y="20" width="184" height="100" viewBox="0 0 184 100"><rect width="184" height="100" fill="url(#sk)"/><circle cx="128" cy="50" r="15" fill="#fff0c2"/>${town('0 22','#5b49b8')}${wins('0 22')}</svg><path d="M270 20v100" stroke="#0f2486" stroke-width="5"/><path d="M156 8h26c4 40-6 90-12 130h-14zM384 8h-26c-4 40 6 90 12 130h14z" fill="#3558ea"/><rect x="148" y="4" width="244" height="6" rx="3" fill="#0f2486"/></g>
  <g><path d="M46 96L18 194h84L74 96z" fill="#ffcf8a" opacity=".16"/><rect x="57" y="96" width="5" height="54" fill="#0f2486"/><path d="M44 66h31l10 32H34z" fill="#ffcf8a"/><rect x="34" y="148" width="52" height="46" rx="4" fill="#0f2486"/><rect x="40" y="156" width="40" height="13" rx="2" fill="#2546c9"/><circle cx="60" cy="162" r="2" fill="#ffd02e"/></g>${P}</svg>`};
 const still=matchMedia('(prefers-reduced-motion:reduce)');let last=0;
 const loop=ts=>{if(ts-last>32&&!document.hidden){last=ts;const dlg=document.querySelector('#sheet[open]')||document.querySelector('dialog[open]');for(const g of(dlg||document).querySelectorAll('[data-live]'))g.innerHTML=person(g.dataset.live,still.matches?POSE[g.dataset.live].s:ts/1000)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
