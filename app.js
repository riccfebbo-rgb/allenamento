{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app'),sheet=$('#sheet'),play=$('#play');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),num=v=>typeof v==='number'&&isFinite(v)?v:null,it=v=>String(v).replace('.',',').replace('-','−');
// date locali
const D=s=>{const[y,m,d]=s.split('-');return new Date(+y,m-1,+d)},K=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>K(new Date()),add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return K(d)},diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const fmt=(s,o={weekday:'long',day:'numeric',month:'long'})=>D(s).toLocaleDateString('it-IT',o),cap=s=>s[0].toUpperCase()+s.slice(1);
const week=s=>Math.max(1,Math.floor(diff(START,s)/7)+1),inPlan=s=>s>=FIRST&&s<=END,TESTS=[START,add(START,54)],DM={day:'numeric',month:'long'};
// dati
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let db=null,uid=null,ready=false,sync='load',data=LS.get('all-data')||{};
const dirty=new Set(LS.get('all-dirty')||[]),busy=new Set();
const rec=s=>data[s]||{},lvl=()=>Math.min(5,Math.max(1,num(rec('cfg').lvl)||1));
// profilo: sta nei dati (cfg), non nel programma. PROFILO esiste solo nella versione privata
const PR=window.PROFILO||{},WEB=!window.claude,alt=()=>num(rec('cfg').al)??PR.al??null,nome=()=>String(rec('cfg').no??PR.no??''),kg0=()=>num(rec('cfg').k0)??PR.k0??null,docUrl=()=>{const u=rec('cfg').dc??PR.dc;return /^https:\/\/claude\.ai\/[\w\/-]+$/.test(u||'')?u:null};
function save(id,patch){data[id]={...rec(id),...patch,t:Date.now()};dirty.add(id);keep();WEB?ghSoon():flush(id)}
function keep(){LS.set('all-data',data);LS.set('all-dirty',[...dirty])}
async function flush(id){if(!db||!ready||busy.has(id)||!dirty.has(id))return;busy.add(id);const v=data[id];
 try{await db.doc(`data/users/${uid}/${id}`).set(JSON.parse(JSON.stringify(v)));if(data[id]===v)dirty.delete(id);sync='ok';keep()}
 catch(e){sync='err'}busy.delete(id);showSync();if(dirty.has(id)&&data[id]!==v)flush(id);else if(sync==='err')setTimeout(()=>flush(id),15000+Math.random()*5000)}
async function connect(){
 if(WEB)return ghStart();
 try{const[d,u]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);uid=await u?.id();if(!d||!uid){sync='local';return showSync()}db=d;
  const timer=setTimeout(()=>{sync='err';showSync()},10000);
  db.collection('data/users/'+uid).limit(500).onSnapshot(s=>{let ch=false;
   for(const x of s.docs){const v=x.data();if(!v||busy.has(x.id))continue;const mine=data[x.id];if(!mine||(v.t||0)>(mine.t||0)){data[x.id]={...v};dirty.delete(x.id);ch=true}}
   if(!s.metadata.fromCache){clearTimeout(timer);if(!ready||sync==='err')sync='ok';ready=true;[...dirty].forEach(flush)}
   keep();if(ch&&!app.contains(document.activeElement?.closest('input')))render();showSync()},()=>{clearTimeout(timer);db=null;sync='local';showSync()});
 }catch{sync='local';showSync()}}
function showSync(){const q=$('#top');if(q){q.textContent={load:'Apro i tuoi dati…',ok:'Dati salvati',err:WEB?'Salvato qui, non ancora sincronizzato':'Senza connessione: salvo appena torna la rete',local:'Dati salvati solo su questo dispositivo'}[sync]+(WEB&&sync==='err'&&ghErr?': '+ghErr:'')}const e=$('#sync');if(e)e.textContent={load:'Apro i tuoi dati…',ok:WEB?'Dati salvati e sincronizzati con il tuo repository privato.':'Dati salvati. Li ritrovi su ogni dispositivo dove apri questa pagina con il tuo account.',err:'Quello che segni resta su questo telefono e viene sincronizzato appena possibile.',local:WEB?'I dati restano solo su questo dispositivo. Per ritrovarli anche sugli altri, collegali qui sopra.':'I dati restano solo su questo dispositivo, perché il salvataggio online non è disponibile qui.'}[sync]}
// sincronizzazione con un repository privato di GitHub: un solo file, unito giorno per giorno (vince la modifica più recente)
const GF='/contents/allenamento-dati.json';let GH=LS.get('all-gh'),ghErr=null,ghBusy=false,ghAgain=false,ghT=null,ghR=null,ghAt=null;
const b64e=t=>{const b=new TextEncoder().encode(t);let o='';for(let i=0;i<b.length;i+=32768)o+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(o)},b64d=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const ghFetch=(g,p,o={})=>fetch(`https://api.github.com/repos/${encodeURIComponent(g.u)}/${encodeURIComponent(g.r)}${p}`,{cache:'no-store',...o,headers:{Authorization:'Bearer '+g.k,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
// accetta solo giorni e campi conosciuti, solo numeri: quello che arriva dalla rete non diventa mai codice nella pagina
function clean(j){const out={};for(const[k,v]of Object.entries(j?.data||{})){if(!(k==='cfg'||/^\d{4}-\d\d-\d\d$/.test(k))||!v||typeof v!=='object')continue;const o={};
  for(const[f,x]of Object.entries(v)){if(!/^[a-z][a-z0-9]{0,7}$/.test(f))continue;if(x===null||num(x)!=null)o[f]=x;else if(typeof x==='boolean')o[f]=+x;else if(k==='cfg'&&(f==='no'||f==='dc')&&typeof x==='string')o[f]=x.slice(0,200);
   else if(f==='s'&&typeof x==='object'&&!Array.isArray(x)){o.s={};for(const[e,a]of Object.entries(x))if(Object.hasOwn(EX,e)&&Array.isArray(a))o.s[e]=a.slice(0,20).map(num)}}
  out[k]=o}return out}
function merge(rem){let ch=false;for(const[k,v]of Object.entries(rem)){const m=data[k];if(!m){data[k]=v;ch=true;continue}const n=(v.t||0)>(m.t||0)?{...m,...v}:{...v,...m};if(canon(n)!==canon(m)){data[k]=n;ch=true}}return ch}
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
async function ghSync(){if(!GH)return;if(ghBusy){ghAgain=true;return}ghBusy=true;const g=GH;clearTimeout(ghR);let ch=false;
 try{for(let i=0;;i++){const r=await ghFetch(g,GF+'?t='+Date.now());let sha=null,rem={};
   if(r.ok){const j=await r.json();sha=j.sha;rem=clean(JSON.parse(b64d(j.content)))}else if(r.status===401)throw'il codice GitHub non è valido o è scaduto';else if(r.status!==404)throw'GitHub ha risposto '+r.status;
   if(GH!==g)break;if(merge(rem)){ch=true;keep()}if(sha&&canon(rem)===canon(clean({data})))break;if(!sha&&!Object.keys(data).length)break;
   const w=await ghFetch(g,GF,{method:'PUT',body:JSON.stringify({message:'Aggiornamento dati',content:b64e(JSON.stringify({v:1,data},null,1)),...(sha?{sha}:{})})});
   if(w.ok)break;if(!(w.status===409||w.status===422)||i>3)throw w.status===403||w.status===404?'il codice non può scrivere nel repository dei dati':'GitHub ha risposto '+w.status}
  if(GH===g){sync='ok';ghErr=null;ghAt=new Date();dirty.clear();keep()}}
 catch(e){if(GH===g){sync='err';ghErr=typeof e==='string'?e:navigator.onLine===false?'manca la rete':'GitHub non raggiungibile';ghR=setTimeout(ghSync,30000)}}
 ghBusy=false;if(ch&&!P&&!sheet.open&&!app.contains(document.activeElement?.closest('input')))render();else{showSync();ghShow()}if(ghAgain){ghAgain=false;ghSoon()}}
function ghSoon(){if(!GH){sync='local';return showSync()}clearTimeout(ghT);ghT=setTimeout(ghSync,1200)}
function ghStart(){navigator.storage?.persist?.().catch(()=>{});if(!GH){sync='local';return showSync()}ghSync()}
function ghShow(){const e=$('#ghs');if(e)e.textContent=!GH?'':ghErr?'Non sincronizzato: '+ghErr+'.':ghAt?`Collegato a ${GH.u}/${GH.r}. Ultima sincronizzazione alle ${ghAt.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}.`:'Collegato, sincronizzo…'}
async function ghLink(){const v=i=>$(i).value.trim(),m=t=>{$('#ghs').textContent=t},g={u:v('#ghu'),r:v('#ghr'),k:v('#ghk')};if(!g.u||!g.r||!g.k)return m('Compila i tre campi.');m('Controllo…');
 try{const r=await ghFetch(g,'');if(!r.ok)return m(r.status===401?'Il codice non è valido o è scaduto.':r.status===404?'Non trovo questo repository, oppure il codice non può leggerlo.':'GitHub ha risposto '+r.status+'.');if((await r.json()).private!==true)return m('Questo repository è pubblico: le tue misure sarebbero visibili a tutti. Usane uno privato.')}catch{return m('GitHub non è raggiungibile. Riprova tra poco.')}
 GH=g;LS.set('all-gh',g);sync='load';ghErr=null;ghAt=null;render();ghSync()}
function ghView(){if(!WEB)return'';const u=/^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1]||'';return`<section id="collega"><h2>Dati su tutti i dispositivi</h2>${GH?`<p id="ghs" role="status"></p><div class="row" style="margin-top:12px"><button class="btn line" data-gh="now">Sincronizza ora</button><button class="btn line" data-gh="off">Scollega</button></div>`:`<p>I dati si salvano nel tuo repository <b>privato</b>. Si fa una volta per dispositivo. Il codice si crea <a href="https://github.com/settings/personal-access-tokens/new?name=allenamento&expires_in=366&contents=write${u?'&target_name='+encodeURIComponent(u):''}" target="_blank" rel="noopener">su GitHub</a>: in Repository access scegli “Only select repositories” e il repository dei dati, il resto è già compilato (Contents, Read and write, valido un anno).</p><form id="ghf" class="form" style="margin-top:12px"><label>Utente GitHub<input id="ghu" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(u)}"></label><label>Repository dei dati<input id="ghr" autocomplete="off" autocapitalize="none" spellcheck="false" value="allenamento-dati"></label><label style="grid-column:1/-1">Codice di accesso<input id="ghk" type="password" autocomplete="off" placeholder="github_pat_…"></label><button class="btn blue" style="grid-column:1/-1">Collega</button></form><p id="ghs" class="sm" role="status" style="margin-top:8px"></p>`}</section>`}
if(WEB){addEventListener('online',()=>ghSync());let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();if(GH&&dirty.size){clearTimeout(ghT);ghSync()}return}
  // dopo una pausa lunga ricarica, così prende anche la versione nuova del programma
  if(hid&&Date.now()-hid>18e5&&!P&&!sheet.open&&!Object.values(mdraft).some(Boolean)&&navigator.onLine)location.reload();else ghSync()})}
// seduta del giorno
const shortSel=LS.get('all-short')||{},isShort=s=>rec(s).sh!=null?!!rec(s).sh:!!shortSel[s];
const FB=['Facile','Giusta','Dura'];
// l'ultima valutazione della stessa seduta decide la prossima: -1 più leggera, 1 più impegnativa (solo nelle settimane in cui il piano non sale già da sé)
const easyNext=w=>w<2?'le prime due settimane restano tranquille, poi si sale.':w>=7?'l’ultima settimana resta leggera, come da piano.':w===3||w===5?'la prossima volta alzo un po’ gli obiettivi.':'dalla prossima settimana il piano sale già da solo.'
// settimana di carico: se una settimana passata è rimasta senza sedute, il carico riparte da lì. L'ultima resta di scarico
function load(s){const w=week(s);if(w===8||w<2)return w;if(WEB&&!GH&&!sessDates.some(isDone))return w;let miss=0;for(let k=1;k<w;k++){const m=add(START,(k-1)*7);if(add(m,6)<today()&&!sessDates.some(x=>x>=m&&x<=add(m,6)&&isDone(x)))miss++}return Math.max(1,w-miss)}
// serie registrate per un esercizio, dalla più vecchia
const logs=(id,s)=>Object.keys(data).filter(k=>/^\d/.test(k)&&k<s&&data[k].s?.[id]).sort().map(k=>({k,kl:data[k].kl,v:data[k].s[id].filter(v=>num(v)!=null)})).filter(x=>x.v.length);
// variante difficile: dalla settimana 5 per tutti; dalla 3 per gli esercizi in cui hai già completato tutte le serie al massimo. Si torna indietro se la volta prima eri molto sotto l'obiettivo
function tier(id,s,w,lo,hi){const on=w>=5&&w<=7;if(id==='kp'||!EX[id].h||w<3||w>7)return on;const L=logs(id,s);if(!L.length)return on;if(!on)return!['pike','rdl1','plank'].includes(id)&&L.some(x=>week(x.k)>1&&x.v.length>1&&x.v.every(v=>v>=hi));
 const v=L.at(-1).v;return v.reduce((p,q)=>p+q,0)/v.length>=lo*.75}
function adapt(s){if(!inPlan(s)||rec(s).nad)return 0;const p=sessDates.filter(x=>x<s&&D(x).getDay()===D(s).getDay()&&num(rec(x).fb)!=null).at(-1);if(!p)return 0;const v=rec(p).fb,w=load(s);return v===2?-1:v===0&&(w===4||w===6)?1:0}
// elastico: vale per i giorni in hotel della stessa settimana; a seduta fatta conta l'esercizio registrato
const noBand=LS.get('all-noband')||{},bandKey=s=>D(s).getDay()===6?s:add(START,(week(s)-1)*7),isNoBand=(s,d)=>{const q=rec(s).s||{};return d.alt?q.row?false:q[d.alt[0]]?true:!!noBand[bandKey(s)]:false};
function session(s){const zero=s===TESTS[0];if(!zero&&!inPlan(s)||s===TESTS[1])return null;const d=zero?DAY0:DAY[D(s).getDay()];if(!d)return null;const w=zero?1:load(s);
 const ad=adapt(s),sh=!zero&&isShort(s),o={...d,w8:w===8,week:w,back:zero?0:week(s)-w,place:where(s)===s?d.w:[5,6,0].includes(D(where(s)).getDay())?DAY[6].w:DAY[1].w,ad,sh};
 const nb=isNoBand(s,d);o.alt=d.alt?.[0];o.nb=nb;
 // burpee dalla settimana 3: prima si passa in plank camminando con le mani
 if(d.circ)o.circ=d.circ.map(id=>nb&&id==='row'?d.alt[0]:w<3&&id==='burpee'?'inch':id);
 o.ex=(d.ex||[]).map(q=>nb&&q[0]==='row'?d.alt:q).map(([id,n,lo,hi,rest,fin],i)=>{if(id==='neg'&&lvl()===5){id='push';lo=5;hi=8}const hard=tier(id,s,w,lo,hi),e=exo(id,hard);if(id==='kp'&&lvl()===5){lo=3;hi=5}if(id==='plank'&&hard){lo=45;hi=60}
  if(w===1&&!zero&&n>2)n--;if((w===3||w===4)&&i<(d.plus||2))n++;if(w===8)n=Math.ceil(n/2);if(w===7)rest-=15;if(ad<0&&i<2&&n>2)n--;if(ad>0){const q=EX[id].sec?5:2;lo+=q;hi+=q}if(sh){n=Math.min(n,i<2?3:2);rest=Math.min(rest,60)}return{id,...e,sets:n,lo,hi,rest,fin,up:hard&&!!EX[id].h}}).slice(0,sh?3:9);
 if(sh)o.fin=null;
 if(d.fin&&!sh)o.fin={...d.fin,r:w===8?3:w===1&&d.id!=='A'?d.fin.r-1:d.fin.r};
 if(d.circ){const[r,a,b]=CIRC[w];o.r=sh?2:ad<0?Math.max(2,r-1):r;o.a=a;o.b=ad>0&&!sh?b-5:b}return o}
function exo(id,hard){const e={...EX[id]};if(id==='kp')Object.assign(e,LV[lvl()]);if(hard&&e.h){e.t=e.h;if(e.hp)e.p=e.hp}return e}
// mobilità per i giorni di riposo: usa lo stesso allenamento guidato, facoltativa
const FIN={id:'T',ft:1,n:'Test finale',place:'A casa',ex:[],week:8};
const MOB={id:'M',mob:1,n:'Mobilità',place:'In stanza',ex:[],week:0};
// durata stimata dai passi veri: 3,5 s a ripetizione (5 se lenta), 8 s per mettersi in posizione
function mins(s){let t=0;for(const x of steps(s)){if(x.k==='reps')t+=x.n*3+5;else if(x.k==='set')t+=x.f?45:8+(x.x.lo+x.x.hi)/2*(x.x.id==='squatl'||x.x.id==='neg'||x.x.up?5:3.5)*(x.x.side?2:1);else if(x.k==='hold')t+=8+(x.x.lo+x.x.hi)/2;else if(x.k==='up')t+=45;else t+=x.s||0}return Math.round(t/60)}
const dur=s=>`circa ${mins(s)} minuti`;
const range=x=>`${x.sets} × ${x.lo===x.hi?x.lo:x.lo+'-'+x.hi}${x.sec?' s':''}`;
const isDone=s=>!!(rec(s).done||(s===TESTS[1]&&num(rec(s).kp)!=null));
const sessDates=[];for(let i=0;i<56;i++){const s=add(START,i);if(DAY[D(s).getDay()])sessDates.push(s)}
// spostamenti: ogni seduta resta registrata nel suo giorno previsto (la chiave dei dati); mv dice di quanti giorni è spostata, sempre nella stessa settimana
const base=x=>x===START?FIRST:x,wdays=w=>[...(w===1&&FIRST<START?[FIRST]:[]),...[0,1,2,3,4,5,6].map(i=>add(START,(w-1)*7+i))];
function layout(w){const m=add(START,(w-1)*7),S=sessDates.filter(x=>week(x)===w),to=x=>{const n=num(rec(x).mv);if(n==null)return base(x);const t=add(x,Math.round(n));return wdays(w).includes(t)?t:base(x)},at={},used=new Set();
 // due dispositivi possono scegliere lo stesso giorno: in quel caso il secondo torna al primo giorno libero
 for(const x of[...S].sort((a,b)=>(to(a)!==a)-(to(b)!==b)||(a<b?-1:1))){const d=[to(x),x,...wdays(w)].find(q=>!used.has(q));used.add(d);at[x]=d}return at}
const where=x=>sessDates.includes(x)?layout(week(x))[x]:x,slotOn=d=>inPlan(d)?Object.entries(layout(week(d))).find(q=>q[1]===d)?.[0]??null:null,byDay=()=>[...sessDates].sort((a,b)=>where(a)<where(b)?-1:1);
const slotName=x=>x===TESTS[1]?'Test finale':x===START?DAY0.n:DAY[D(x).getDay()].n;
const canMove=(x,d)=>{const o=slotOn(d);return d>=today()&&d!==where(x)&&(!o||!isDone(o)&&where(x)>=today())},moves=x=>isDone(x)?[]:wdays(week(x)).filter(d=>canMove(x,d));
function openMove(x){const cur=where(x),L=layout(week(x)),T=today();
 const li=wdays(week(x)).filter(d=>d>=T||d===cur).map(d=>{const o=slotOn(d),ok=canMove(x,d);let t=d===cur?'È qui adesso':o?ok?`Scambia con ${slotName(o)}`:isDone(o)?`${slotName(o)}, già fatto`:`C’è già ${slotName(o)}`:'Libero';if(d===base(x)&&d!==cur)t+=', giorno previsto';
  if(ok){const D7={...L,[x]:d};if(o)D7[o]=cur;const u=new Set(Object.values(D7));let n=1;for(let q=add(d,-1);u.has(q);q=add(q,-1))n++;for(let q=add(d,1);u.has(q);q=add(q,1))n++;if(n>2)t+=`. Così ti alleni ${n} giorni di fila`}
  return`<li><button data-to="${d}" data-slot="${x}" ${ok?'':'disabled'} ${d===cur?'aria-current="date"':''}><b>${cap(fmt(d,{weekday:'long',day:'numeric'}))}${d===T?', oggi':''}</b><span>${t}</span></button></li>`}).join('');
 sheet.innerHTML=`<div class="bd"><h2 style="margin:0">Sposta ${slotName(x)}</h2><p>${moves(x).length?'Scegli il giorno. Vale solo per questa settimana.':'In questa settimana non restano giorni liberi. Puoi farla oggi in versione da 20 minuti, oppure lasciarla.'}</p><ul class="mv">${li}</ul><button class="btn line" data-close>Annulla</button></div>`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
function doMove(x,d){if(!canMove(x,d))return;const cur=where(x),o=slotOn(d);save(x,{mv:diff(x,d)});if(o)save(o,{mv:diff(o,cur)});if([x,o].includes(P0()?.date)&&!P0().mob)LS.set('all-play',null);sel=d;sheet.close();toast(o?`Scambiate: ${slotName(x)} è ${fmt(d,{weekday:'long',day:'numeric'})}.`:`${slotName(x)} spostato a ${fmt(d,{weekday:'long',day:'numeric'})}.`)}
// stato della vista
const pick=t=>t<FIRST?where(START):t>END?END:t;
// seduta del giorno scelto (la sua chiave nei dati), oppure niente
const cs=()=>slotOn(sel);
let sel=pick(today()),ate=today();const TABS=['oggi','progressi','piano'];let part='sintesi';
const tab=()=>{const h=location.hash.slice(1);if(h==='corpo'){part='corpo';return'progressi'}return TABS.includes(h)||h==='impostazioni'?h:'oggi'};
const ICON={oggi:'M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8',progressi:'M4 19h16M6 15l4-5 4 3 5-8',piano:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4'};
function render(){const t=tab();$('#nav').innerHTML=TABS.map(x=>`<a href="#${x}" ${x===t?'aria-current="page"':''}><svg viewBox="0 0 24 24"><path d="${ICON[x]}"/></svg>${cap(x)}${x==='progressi'&&due()?.now?'<i role="img" aria-label="misure da segnare"></i>':''}</a>`).join('');
 app.innerHTML=`<div id="bar"><p id="top" role="status"></p>${t==='impostazioni'?'<a href="#oggi">Chiudi</a>':'<a href="#impostazioni" aria-label="Impostazioni"><svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg></a>'}</div>`+{oggi:vOggi,progressi:vProg,piano:vPiano,impostazioni:vImp}[t]();showSync();ghShow();chart();if(t==='piano')ghShow()}

function vOggi(){const T=today(),id=cs(),s=id?session(id):null,test=TESTS.includes(id),dow=D(sel).getDay(),w0=add(sel,-((dow+6)%7)),r=id?rec(id):{mob:rec(sel).mob},res=going(id||sel,!id);
 const days=[0,1,2,3,4,5,6].map(i=>{const x=add(w0,i),tr=slotOn(x),ok=!!(tr?isDone(tr):rec(x).mob);return`<button data-day="${x}" aria-pressed="${x===sel}" aria-label="${fmt(x)}${ok?', fatto':''}">${fmt(x,{weekday:'short'})}<b>${D(x).getDate()}</b><i class="${ok?'ok':tr?'':'no'}"></i></button>`}).join('');
 const when=sel===T?'Oggi, '+fmt(sel):cap(fmt(sel)),n=diff(T,START);
 let title,text,act,pose;
 if(id===TESTS[0]){title=s.n;pose='kp';text=`Prima vedi quanto fai oggi, poi una seduta leggera. ${s.place}, ${dur(s)}.`;act=`<button class="btn" data-play>${res?'Riprendi':sel>T?'Prova adesso':r.done?'Rifai':sel<T?'Fai ora':'Inizia'}</button>${res?'<button class="btn alt" data-again>Ricomincia da capo</button>':''}${sel<=T&&num(r.kp)!=null?'<button class="btn alt" data-go="misure">Rivedi il test</button>':''}`}
 else if(test){title='Test finale';const fatto=num(r.kp)!=null;text=`Le stesse tre prove dell’inizio, guidate: ${dur(FIN)} con il riscaldamento. Prima pesati e misura il girovita, a digiuno.`;act=`<button class="btn" data-play>${res?'Riprendi':sel>T?'Prova adesso':fatto?'Rifai il test':'Inizia il test'}</button>${sel<=T?`<button class="btn alt" data-go="misure">${fatto?'Rivedi i risultati':'Segna le misure'}</button>`:''}`;pose=EX.plank.p}
 else if(s){title=s.n;text=`${s.d}. ${s.place}, ${dur(s)}.`;pose=s.circ?'climb':s.ex[0].p;
  act=`<button class="btn" data-play>${res?'Riprendi':sel!==T?(sel<T?(r.done?'Rifai':'Fai ora'):'Prova adesso'):r.done?'Rifai':'Inizia'}</button>${res?'<button class="btn alt" data-again>Ricomincia da capo</button>':''}${sel<=T&&!r.done?'<button class="btn alt" data-done>Segna come fatto</button>':''}`}
 else{title=inPlan(sel)?'Giorno di riposo':sel>END?'Piano completato':sel<TESTS[0]?'Ancora in pausa':'Riposo';text=inPlan(sel)?'I muscoli crescono mentre recuperi. Se vuoi, sciogliti con un po’ di mobilità. Non devi segnare nulla.':sel>END?'Guarda i progressi delle 8 settimane e scegli da dove ripartire.':`Il piano parte ${fmt(FIRST)}. Fino ad allora non devi segnare nulla.`;pose=inPlan(sel)?'hip':'arms';act=inPlan(sel)&&sel<=T?`<button class="btn ${r.mob?'alt':''}" data-play>${res?'Riprendi la mobilità':r.mob?'Mobilità fatta':`Mobilità, ${mins(MOB)} minuti`}</button>`:''}
 const st=sel>T&&T<=FIRST&&id===TESTS[0]?(diff(T,sel)===1?`Si parte domani, ${fmt(sel)}`:`Si parte tra ${diff(T,sel)} giorni`):inPlan(sel)?`${when} · settimana ${week(sel)} di 8`:when;
 let h=`<div class="hero"><div class="in">${scene(pose)}<div class="tx"><p>${st}</p><h1>${title}</h1><p>${text}</p><div class="row">${act}</div>${id&&!isDone(id)?`<p class="mvl">${where(id)!==base(id)?`Spostato da ${fmt(base(id),{weekday:'long',day:'numeric'})}. `:''}<button class="lnk" data-mv="${id}">${where(id)!==base(id)?'Cambia giorno':'Sposta a un altro giorno'}</button></p>`:''}${s&&!test&&!r.done?`<div class="sw" role="group" aria-label="Durata"><button data-sh="0" aria-pressed="${!s.sh}">Completa</button><button data-sh="1" aria-pressed="${s.sh}">20 minuti</button></div>`:''}${s&&s.back>0?`<p class="sm">Riprendi con il carico della settimana ${s.week}, dopo la pausa.</p>`:''}${s&&s.ad&&!r.done?`<p class="sm">${s.ad<0?'Un po’ più leggera: l’ultima volta è stata dura.':'Un po’ più impegnativa: l’ultima volta è stata facile.'} <button class="lnk" data-nad>Torna al piano</button></p>`:''}${s&&sel>T?'<p class="sm">La prova non viene registrata.</p>':r.done?`<p>Fatto${num(r.min)>1?` in ${r.min} minuti`:''}. Ottimo lavoro.</p>`:''}</div></div></div>
 <div class="week"><div class="wrap"><button class="arr" data-wk="-7" aria-label="Settimana precedente" ${w0<=FIRST?'disabled':''}>‹</button><div class="days">${days}</div><button class="arr" data-wk="7" aria-label="Settimana successiva" ${add(w0,7)>END?'disabled':''}>›</button></div></div><div class="wrap">`;
 if(s&&!test&&r.done&&sel<=T)h+=`<section><div class="note">${rate(id)}</div></section>`;if(id===TESTS[0])h+=testSteps();if(WEB&&!GH&&!Object.keys(data).length)h+='<section><div class="note"><h3>Hai già dei dati?</h3><p>Collega il tuo repository privato e ritrovi misure e allenamenti.</p><p style="margin-top:10px"><button class="btn blue" data-gh="go">Collega</button></p></div></section>';if(!(test&&sel===T))h+=dueCard();if(sel===T)h+=skipCard();if(!id&&inPlan(sel))h+=nextCard();const up=levelUp();if(up)h+=`<section><div class="note"><h3>Sei pronto per il livello ${up}</h3><p>${testLvl()===up?'Lo dice il tuo test.':'Hai completato 3 serie da 12.'} Dalla prossima volta: ${LV[up].n.toLowerCase()}.</p><p style="margin-top:10px"><button class="btn blue" data-lvl="${up}">Passa al livello ${up}</button></p></div></section>`;
 if(s){h+=`<section><h2>${s.circ?`${s.r} giri, ${s.a} s di lavoro e ${s.b} di pausa`:(test?'La seduta, dopo il test':'Esercizi di oggi').replace('di oggi',sel===T?'di oggi':'della seduta')}</h2><p class="mut sm" style="margin:-8px 0 6px">Tocca un esercizio per vedere il video.</p><ul class="list">`;
  h+=(s.circ?s.circ.map(id=>({id,...exo(id,s.week>=5&&s.week<8)})):s.ex).map(x=>{const v=(r.s?.[x.id]||[]).filter(q=>num(q)!=null);return`<li><button class="ex" data-ex="${x.id}"><span class="pv">${fig(x.p,POSE[x.p].s)}</span><span><h3>${x.n}</h3><span class="mut sm">${s.circ?x.t:`${x.side?x.side+', ':''}recupero ${x.rest}\u00a0s${x.up?', variante più difficile':''}`}</span>${v.length?`<span class="chips">${v.map(q=>`<span>${q}</span>`).join('')}</span>`:''}</span><strong>${s.circ?'':range(x)}</strong></button></li>`}).join('');
  if(s.fin)h+=`<li><button class="ex" data-ex="${s.fin.e}"><span class="pv">${fig(EX[s.fin.e].p,.3)}</span><span><h3>Finale: ${EX[s.fin.e].n.toLowerCase()}</h3><span class="mut sm">${s.fin.w} s di lavoro e ${s.fin.p} di pausa.</span></span><strong>${s.fin.r} volte</strong></button></li>`;
  h+=`</ul>${s.alt&&!r.done&&!res?`<p class="sm" style="margin-top:12px">${s.nb?'Seduta senza elastico.':'Hai dimenticato l’elastico?'} <button class="lnk" data-nb="${s.nb?0:1}">${s.nb?'Ho l’elastico':'Fai la versione senza'}</button></p>`:''}<p class="mut sm" style="margin-top:12px">Fermati quando ne faresti ancora ${s.week>=5&&s.week<8?'1 o 2':'2 o 3'} con buona tecnica.</p><details><summary>Prima di iniziare</summary><p class="mut sm">Metti le scarpe se usi l’elastico. Imposta il blocco automatico del telefono ad almeno 5 minuti: a schermo spento il timer si ferma. Se il pavimento è duro, piega un asciugamano sotto le ginocchia. Durante la seduta “Troppo difficile?” ti mostra la versione più facile. Tieni alzato il volume dei contenuti multimediali: i suoni segnano gli ultimi 3 secondi, la partenza e la fine. Il riscaldamento e lo stretching finale sono già compresi.</p></details></section>`}
 return h+'</div>'}
function testSteps(){return`<section><h2>Come funziona</h2><ol class="ol"><li><b>Riscaldamento</b> guidato, 5 minuti.</li><li><b>Test:</b> flessioni sulle ginocchia, flessioni complete e plank, con 3 minuti di recupero. Il telefono cronometra il plank e salva i risultati.</li><li><b>Seduta leggera:</b> i quattro esercizi qui sotto, senza arrivare al limite.</li></ol><p style="margin-top:10px">Peso e girovita non servono per il test: ti pesi sabato ${fmt(SATS[0],DM)}.</p><p class="mut sm" style="margin-top:10px">Sei fermo da quasi un anno: se hai pressione alta, problemi cardiaci o prendi farmaci, senti prima il medico. Fermati e chiama il 112 per dolore al petto, svenimento o fiato corto che non passa.</p></section>`}
function rate(d){if(TESTS.includes(d)||!DAY[D(d).getDay()])return'';const v=num(rec(d).fb),w=week(d);return`<h3 style="margin:8px 0">Com’è andata?</h3><div class="rate">${FB.map((x,i)=>`<button data-fb="${i}" aria-pressed="${v===i}">${x}</button>`).join('')}</div><p class="sm" style="margin-top:8px">${v==null?'La risposta regola la stessa seduta della settimana dopo.':v===1?'Bene: la prossima volta segui il piano.':v===2?'La prossima volta sarà un po’ più leggera.':'Bene: '+easyNext(w)}</p>`}
// livello delle flessioni: dal test iniziale finché non ci sono altre sedute, poi da 3 serie da 12
function testLvl(){const q=rec(START);if(num(q.fp)==null&&num(q.kp)==null)return 0;if(Object.keys(data).some(k=>k>START&&data[k].s?.kp))return 0;return q.fp>=8?5:q.fp>=3?4:q.kp>=20?3:q.kp>=13?2:1}
function levelUp(){const l=lvl();if(l>4)return 0;const t=testLvl();if(t>l)return t;return Object.values(data).some(r=>r.kl===l&&(r.s?.kp||[]).filter(v=>v>=12).length>=3)?l+1:0}
// nei giorni di riposo: la seduta saltata di questa settimana, in versione corta, e cosa arriva dopo
function skipCard(){const T=today();if(slotOn(T)||!inPlan(T))return'';const L=byDay().filter(x=>week(x)===week(T)&&where(x)<T&&!isDone(x)&&x!==TESTS[1]);if(!L.length)return'';const d=L.includes(START)?START:L.at(-1),s=session(d);
 return`<section><div class="note"><h3>Hai saltato ${fmt(where(d),{weekday:'long'})}: ${s.n.toLowerCase()}</h3><p>${d===START?'Se oggi hai tempo falla adesso: il test serve a regolare il resto.':'Se oggi hai tempo, puoi farla in versione da 20 minuti, oppure spostarla per intero. Altrimenti va bene così.'}</p><p class="row" style="margin-top:10px"><button class="btn blue" data-rec="${d}">Recupera oggi</button>${moves(d).length?`<button class="btn line" data-mv="${d}">Sposta</button>`:''}</p></div></section>`}
function nextCard(){const k=byDay().find(x=>where(x)>sel&&!isDone(x));if(!k)return'';const s=session(k),n=where(k),t=diff(sel,n);return`<section><h2>Prossima seduta</h2><button class="ex go" data-day="${n}"><span class="pv no">${s?fig(s.circ?'climb':s.ex[0].p,.9):fig('plank',0)}</span><span><h3>${s?s.n:'Test finale'}</h3><span class="mut sm">${sel===today()&&t===1?'Domani':cap(fmt(n))}${s?', '+dur(s):''}</span></span><strong>›</strong></button></section>`}
// calendario delle misure: ogni sabato il peso, uno sì e uno no il girovita, l'ultimo le prove. Il test iniziale è nella prima seduta
const SATS=Array.from({length:8},(_,i)=>add(START,5+i*7)),what=i=>['kg',...(i%2?['cm']:[]),...(i===7?['kp']:[])],NAME={kg:'peso',cm:'girovita, collo',kp:'test di forza'};
const monthly=x=>SATS.indexOf(x)%4===3; // vita, torace, fianchi, coscia: facoltative, una volta al mese
const words=a=>a.map(x=>NAME[x]).join(', ').replace(/, ([^,]*)$/,' e $1');
function due(){const T=today(),i=SATS.findLastIndex(x=>x<=T);if(i>=0&&diff(SATS[i],T)<7){const miss=what(i).filter(f=>!(f==='kp'&&where(TESTS[1])>T)&&!Object.keys(data).some(k=>k>=SATS[i]&&k<=T&&num(data[k][f])!=null));if(miss.length)return{now:1,date:SATS[i],f:miss}}
 return i===7?null:{date:SATS[i+1],f:what(i+1)}}
// in Oggi solo quando c'è qualcosa da segnare; il calendario completo è in Progressi
function dueCard(){const d=due();if(!d?.now)return'';const n=diff(today(),d.date),w=cap(words(d.f));
 return`<section><div class="due"><div><h2>${n===0?'Oggi segna le misure':'Ti mancano le misure di sabato'}</h2><p>${w}. ${d.f.includes('kg')?'Pesati al mattino, a digiuno.':''}</p></div><button class="btn blue" data-mis>Segna ora</button></div></section>`}
// riepilogo della settimana, dal sabato
function recap(sat){const m=add(sat,-5),T=today(),days=[0,1,2,3,4,5,6].map(i=>add(m,i)).filter(x=>x<=T),w=week(sat);
 const ses=sessDates.filter(x=>x>=m&&x<=add(m,6)),done=ses.filter(isDone).length,openS=!isDone(sat)&&T<=add(sat,1);
 const kgIn=a=>{const k=Object.keys(data).filter(k=>k>=a&&k<add(a,7)&&num(data[k].kg)!=null).sort()[0];return k?data[k].kg:null},kg=kgIn(sat),k1=kgIn(add(sat,-7)),k2=kgIn(add(sat,-14)),dl=kg!=null&&k1!=null?Math.round((kg-k1)*10)/10:null;
 const fb=ses.map(x=>num(rec(x).fb)).filter(v=>v!=null),hard=fb.filter(v=>v===2).length,easy=fb.filter(v=>v===0).length;
 const tip=w>=8?'Piano completato. Confronta il test iniziale e quello finale e scegli l’obiettivo dei prossimi due mesi.':done<=1?'Nelle sere difficili scegli la versione da 20 minuti: conta esserci.':hard>=2?'Hai trovato dure più sedute. Le prossime sono già più leggere: dormi e recupera.':dl!=null&&dl<-1&&w>2?'Stai scendendo più in fretta del previsto. Se ti senti scarico, scegli la versione da 20 minuti e recupera.':kg!=null&&k1!=null&&k2!=null&&k1>=k2&&kg>=k1?'Il peso è fermo da due settimane: può capitare. Guarda anche il girovita e non saltare sedute.':kg==null?'Segna il peso: senza, non posso dirti se il piano funziona.':easy>=2&&w<7?'Hai trovato facili più sedute: '+easyNext(w):'Continua così, senza cambiare nulla.';
 return{m,done,openS,kg,dl,tip,w}}
function lastSat(){return SATS.findLast(x=>x<=today())}
function recapHtml(sat){const r=recap(sat);return`<h2>Riepilogo, settimana ${r.w}</h2><div class="rc"><div><b>${r.done}<small>/4</small></b>allenamenti</div><div><b>${r.dl!=null?(r.dl>0?'+':'')+it(r.dl):r.kg!=null?it(r.kg):'–'}</b>${r.dl!=null?'kg in una settimana':r.kg!=null?'kg':'peso da segnare'}</div></div><p style="margin-top:14px"><b>Per la prossima settimana.</b> ${r.tip}</p>${r.openS?'<p class="mut sm">Oggi o domani puoi ancora fare la seduta del sabato: il riepilogo si aggiorna.</p>':''}`}
// copia dei dati in un file per Excel
let dls=null;
function csv(){const q=v=>v==null?'':/[;"\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':String(v),n=v=>num(v)==null?'':String(v).replace('.',',');
 const H=['Data','Seduta','Fatta','Versione','Minuti','Com’è andata','Serie','Peso kg','Girovita (addome) cm','Collo cm','Massa grassa % (bilancia)','Massa muscolare kg (bilancia)','Vita cm','Torace cm','Fianchi cm','Coscia cm','Flessioni sulle ginocchia','Flessioni complete','Plank secondi','Mobilità','Spostata al'];
 return'\ufeff'+[H,...Object.keys(data).filter(k=>/^\d{4}-/.test(k)).sort().map(k=>{const r=data[k],y=v=>v?'sì':'',d=inPlan(k)?DAY[D(k).getDay()]:null;return[k,k===TESTS[0]?DAY0.n:k===TESTS[1]?'Test finale':d?d.n:'',y(r.done),r.done?(r.sh?'20 minuti':'completa'):'',n(r.min),num(r.fb)!=null?FB[r.fb]:'',Object.entries(r.s||{}).map(([e,v])=>`${EX[e]?.n||e}: ${v.map(z=>num(z)??'-').join(' ')}`).join(' | '),n(r.kg),n(r.cm),n(r.ne),n(r.gr),n(r.mu),n(r.vi),n(r.to),n(r.fi),n(r.co),n(r.kp),n(r.fp),n(r.pl),y(r.mob),where(k)!==k?where(k):'']})].map(a=>a.map(q).join(';')).join('\r\n')}
function pdf(){const n=k=>num(k)??null,D8=sessDates.filter(isDone).length;
 return creaScheda({nome:nome(),altezza:alt(),oggi:today(),righe:meas().map(k=>({d:k,...Object.fromEntries(MF.map(f=>[f,n(data[k][f])]))})),corpo:meas().map(k=>[k,comp(k)]).filter(x=>x[1]).map(([k,c])=>({d:k,...c})),riepilogo:[`Obiettivo: ${it(goal().kg)} kg con il ${it(goal().gf)}% di massa grassa (B.M.I. ${it2(bmi(goal().kg))})`,`Allenamenti completati: ${D8} su 32`,`Livello delle flessioni: ${lvl()} di 5, ${LV[lvl()].n.toLowerCase()}`]})}
async function copyData(b){const m=$('#cmsg');if(b.dataset.copy==='pdf'){if(!alt()||!goal().kg)return m.textContent='Completa prima i tuoi dati in Progressi, parte Corpo.';try{await dls.save({filename:`storico-misure-${today()}.pdf`,data:pdf()});m.textContent='PDF pronto.'}catch(e){m.textContent=e?.code==='declined'?'Download annullato.':'Il PDF non è stato scaricato. Riprova tra poco.'}return}const t=csv();if(b.dataset.copy==='save'&&dls){try{await dls.save({filename:`allenamento-${today()}.csv`,data:t});m.textContent='File pronto. Si apre con Excel o Fogli Google.'}catch{m.textContent='Il file non è stato scaricato. Riprova, oppure usa Copia.'}}
 else try{await navigator.clipboard.writeText(t);m.textContent='Dati copiati. Incollali in una nota o in una mail a te stesso.'}catch{m.textContent='Il browser non ha permesso la copia.'}}
// fuori da Claude: condivisione sul telefono, download normale sul computer
const webSave={async save({filename,data}){const f=new File([data],filename,{type:filename.endsWith('.pdf')?'application/pdf':'text/csv'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}};
Promise.resolve(WEB?webSave:window.claude?.use?.('downloads')).then(d=>{dls=d||null;$$('[data-copy=save],[data-copy=pdf]').forEach(b=>b.hidden=!dls)}).catch(()=>{});
const MF=['kg','cm','ne','vi','to','fi','co','gr','mu','kp','fp','pl'];
const meas=()=>Object.keys(data).filter(k=>/^\d{4}-/.test(k)&&MF.some(f=>num(data[k][f])!=null)).sort();
function dueLine(){const d=due();return d?d.now?`Da segnare adesso: <b>${words(d.f)}</b>.`:`La prossima volta è <b>${fmt(d.date)}</b>: ${words(d.f)}. Puoi segnare un valore anche prima.`:'Hai finito il calendario delle 8 settimane.'}
const fld=a=>a.map(f=>`<label>${f[1]}<input id="m${f[0]}" inputmode="decimal" autocomplete="off" value="${esc(mdraft['m'+f[0]]||'')}"></label>`).join('');
// le misure facoltative si aprono solo nel sabato del mese in cui servono, o se sono già compilate
const T0open=()=>(due()?.now&&monthly(due().date))||['vi','to','fi','co'].some(k=>mdraft['m'+k])?'open':'';
// finestra delle misure: in alto quello che serve adesso, il resto chiuso. mbase = giorno di cui il modulo mostra i valori già segnati
let mbase=null;
function openMis(date){const k=date||today(),q=rec(k);for(const f of MF)mdraft['m'+f]=num(q[f])!=null?it(q[f]):'';mdraft.mdate=k;mbase=k;const d=due(),want=!date&&d?.now?d.f:['kg','cm'],tst=want.includes('kp')||TESTS.includes(k)||['mkp','mfp','mpl'].some(x=>mdraft[x]);
 const main=[['kg','Peso (kg)'],...(want.includes('cm')||mdraft.mcm||mdraft.mne?[['cm','Girovita all’ombelico (cm)'],['ne','Collo (cm)']]:[])],rest=main.length>1?[]:[['cm','Girovita all’ombelico (cm)'],['ne','Collo (cm)']];
 sheet.innerHTML=`<div class="bd"><h2 style="margin:0">Segna le misure</h2><p>${date?'':dueLine()}</p><form id="mf" class="form" autocomplete="off">${tst?`<details id="mt" style="grid-column:1/-1" open><summary>Prove di forza</summary>${sub([['kp','Flessioni sulle ginocchia di fila'],['fp','Flessioni complete di fila'],['pl','Plank (secondi)']])}</details>`:''}${fld(main)}<label style="grid-column:1/-1">Giorno<input id="mdate" type="date" max="${k>today()?k:today()}" value="${k}"></label><details id="mx" style="grid-column:1/-1" ${T0open()}><summary>Altre misure in centimetri</summary>${sub([...rest,['vi','Vita, punto più stretto (cm)'],['to','Torace (cm)'],['fi','Fianchi (cm)'],['co','Coscia (cm)']])}</details><details id="mb" style="grid-column:1/-1" ${mdraft.mgr||mdraft.mmu?'open':''}><summary>Dalla bilancia impedenziometrica</summary>${sub([['gr','Massa grassa (%)'],['mu','Massa muscolare (kg)']])}</details>${tst?'':`<details id="mt" style="grid-column:1/-1"><summary>Prove di forza</summary>${sub([['kp','Flessioni sulle ginocchia di fila'],['fp','Flessioni complete di fila'],['pl','Plank (secondi)']])}</details>`}<button class="btn blue" style="grid-column:1/-1">Salva</button></form><p id="mmsg" class="sm" role="status"></p><details><summary>Come misurarti</summary><p class="mut sm">Sempre al mattino, a digiuno, con il metro aderente ma non stretto. <b>Girovita:</b> all’ombelico, a fine espirazione. <b>Collo:</b> subito sotto il pomo d’Adamo, spalle rilassate. <b>Vita:</b> nel punto più stretto, sopra l’ombelico. <b>Torace:</b> all’altezza dei capezzoli. <b>Fianchi:</b> nel punto più largo dei glutei. <b>Coscia:</b> a metà tra inguine e ginocchio, sempre la stessa gamba.</p></details><button class="btn line" data-close>Chiudi</button></div>`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const sub=a=>`<div class="form" style="margin-top:10px">${fld(a)}</div>`;
let toastT=0;function toast(t){let e=$('#toast');if(!e){e=document.createElement('p');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.className='on';clearTimeout(toastT);toastT=setTimeout(()=>{e.className=''},3500)}

// Progressi: tre parti in una scheda sola
const PARTS=[['sintesi','Sintesi'],['corpo','Corpo'],['forza','Forza']];
const kgs=()=>meas().filter(k=>num(data[k].kg)!=null);
const head=(cls,t,x)=>`<div class="head ${cls}"><div class="wrap">${t}</div>${x||''}</div>`;
const cityDays=()=>sessDates.map(s=>({s,ok:isDone(s),now:where(s)===today(),l:`${fmt(where(s))}: ${isDone(s)?'fatto':'da fare'}`}));
function vProg(){const done=sessDates.filter(isDone).length,K=kgs(),last=K.length?data[K.at(-1)].kg:null,first=K.length?data[K[0]].kg:null,T=today(),w=inPlan(T)?week(T)-1:-1;
 const tl=`<h1>Progressi</h1><div class="sw wide" role="group" aria-label="Parti">${PARTS.map(x=>`<button data-part="${x[0]}" aria-pressed="${part===x[0]}">${x[1]}</button>`).join('')}</div>`;
 let H;
 if(part==='sintesi')H=head('sky',tl,city(cityDays(),{tap:1,w})+`<div class="gnd"><div class="wrap"><p>${done?'Un palazzo a settimana, una finestra accesa per ogni seduta fatta.':'La città è ancora al buio. Ogni seduta che fai accende una finestra.'}</p><div class="stats"><div><b>${done}<small>/32</small></b>sedute</div><div><b>${last!=null&&K.length>1?it((last-first>0?'+':'')+r1(last-first)):last!=null?it(last):kg0()?it(kg0()):'–'}</b>${last!=null&&K.length>1?'kg dall’inizio':last!=null?'kg, primo peso':'kg di partenza'}</div><div><b>${lvl()}<small>/5</small></b>livello flessioni</div></div></div></div>`);
 else if(part==='corpo'&&ready4()){const Q=miles(),G=goal().kg,a=K.length?first:kg0(),now=last??kg0(),t=a-G,f=t>0?Math.max(0,Math.min(1,(a-now)/t)):now<=G?1:0;H=head('sky',tl,road(f,t>0?Q.L.filter(x=>x.kg).map(x=>[(a-x.kg)/t,it(x.kg),x.at]):[[1,it(G),now<=G]],`${Math.round(f*100)}% della strada verso ${it(G)} kg`))}
 else if(part==='forza')H=head('room',tl,`<div class="rm">${scene(LV[lvl()].p)}</div>`);
 else H=head('sky',tl);
 return H+`<div class="wrap">${{sintesi:pSintesi,corpo:pCorpo,forza:pForza}[part]()}</div>`}
function misBox(){const d=due();return`<section><div class="due${d?.now?'':' next'}"><div><h2>${d?.now?'Misure da segnare':'Misure'}</h2><p>${dueLine()}</p></div><button class="btn blue" data-mis>Segna${d?.now?' ora':''}</button></div></section>`}
function pSintesi(){return`${due()?.now?misBox():''}${lastSat()?`<section><div class="note">${recapHtml(lastSat())}</div></section>`:''}<section><h2>Peso</h2><svg id="chart" role="img" aria-label="Andamento del peso rispetto al ritmo previsto"></svg><p id="tip" class="sm mut">La fascia mostra un ritmo realistico: da 0,4 a 0,8 kg in meno a settimana.</p><details><summary>Come leggere il peso</summary><p>Conta l’andamento di più settimane, non il singolo giorno: da un giorno all’altro il peso può cambiare di 1-2 kg solo per l’acqua. Pesati sempre al mattino, a digiuno.</p></details></section>${due()?.now?'':misBox()}`}
function pForza(){const a=rec(START),z=rec(TESTS[1]),row=(n,f)=>`<tr><td>${n}</td><td>${num(a[f])??'–'}</td><td>${num(z[f])??'–'}</td></tr>`;
 // per ogni esercizio: totale della prima e dell'ultima seduta con lo stesso numero di serie confrontate
 const L=Object.keys(EX).map(id=>{const l=logs(id,'9999');if(!l.length)return null;const n=Math.min(l[0].v.length,l.at(-1).v.length),t=v=>r1(v.slice(0,n).reduce((p,q)=>p+q,0)/n);return{id,a:t(l[0].v),b:t(l.at(-1).v),c:l.length}}).filter(Boolean);
 const pu=sessDates.filter(s=>D(s).getDay()===1&&rec(s).s?.kp).map(s=>[s,rec(s).s.kp.reduce((p,q)=>p+(num(q)||0),0)]),mx=Math.max(1,...pu.map(x=>x[1]));
 return`<div class="two"><section><h2>Livello delle flessioni</h2><div class="lv">${LV.slice(1).map((l,i)=>`<button data-lvl="${i+1}" aria-pressed="${lvl()===i+1}"><span class="pv no">${fig(l.p,POSE[l.p].s)}</span><b>${i+1}</b><span>${l.n}</span></button>`).join('')}</div><p class="mut sm" style="margin-top:10px">Si parte dal risultato del test e si sale con 3 serie da 12 pulite. Vale per lunedì e giovedì, e puoi cambiarlo quando vuoi.</p></section>
 <section><h2>I due test</h2><table><tr><th></th><th>${fmt(where(START),{day:'numeric',month:'short'})}</th><th>${fmt(TESTS[1],{day:'numeric',month:'short'})}</th></tr>${row('Flessioni sulle ginocchia','kp')}${row('Flessioni complete','fp')}${row('Plank, secondi','pl')}</table></section>
 <section><h2>Esercizio per esercizio</h2>${L.length?`<p class="mut sm" style="margin:-8px 0 6px">Media per serie, dalla prima volta all’ultima.</p><ul class="sr">${L.map(x=>{const e=EX[x.id],u=e.sec?' s':'';return`<li><span class="pv no">${fig(e.p,POSE[e.p].s)}</span><span><h3>${e.n}</h3><span class="mut sm">${x.c>1?`da ${it(x.a)} a ${it(x.b)}${u}`:'prima volta'}</span></span><strong>${it(x.b)}${u}${x.c>1&&x.b>x.a?`<em>+${it(r1(x.b-x.a))}</em>`:''}</strong></li>`}).join('')}</ul><p class="mut sm" style="margin-top:8px">Quando passi a una variante più difficile è normale che i numeri scendano.</p>`:'<p class="mut">Dopo le prime sedute vedi qui quanto migliori in ogni esercizio.</p>'}</section>
 ${pu.length?`<section><h2>Flessioni del lunedì</h2><div class="bars">${pu.map(x=>`<div><span>${fmt(x[0],{day:'numeric',month:'short'})}</span><i style="width:${x[1]/mx*100}%"></i><b>${x[1]}</b></div>`).join('')}</div><p class="mut sm" style="margin-top:8px">Totale di tutte le serie.</p></section>`:''}</div>`}
const mdraft={};
// Corpo: obiettivo, BMI e composizione. it2 = due decimali fissi
const r1=v=>Math.round(v*10)/10,it2=v=>v.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1}),bmi=kg=>kg/(alt()/100)**2;
const goal=()=>({kg:num(rec('cfg').gk)??PR.gk??null,gf:num(rec('cfg').gf)??PR.gf??15});
const BMIC=[[18.5,'Sottopeso'],[25,'Normopeso'],[30,'Sovrappeso'],[35,'Obesità di primo grado'],[40,'Obesità di secondo grado'],[999,'Obesità di terzo grado']],bmiName=b=>BMIC.find(x=>b<x[0])[1];
// valore di f nel giorno k o nell'ultimo giorno prima di k, entro max giorni
const near=(f,k,max)=>{const d=meas().filter(x=>x<=k&&diff(x,k)<=max&&num(data[x][f])!=null).at(-1);return d?data[d][f]:null};
// massa grassa del giorno k: bilancia se c'è, altrimenti formula della US Navy per uomini (girovita, collo, altezza)
function comp(k){const R=rec(k),kg=near('kg',k,7);if(kg==null||!alt())return null;let g=num(R.gr),src='bilancia';
 if(g==null){const w=num(R.cm),n=num(R.ne)??near('ne',k,60)??num(rec(meas().find(x=>x>k&&diff(k,x)<=14&&num(data[x].ne)!=null)).ne);if(w==null||n==null||w-n<15)return null;src='stima';g=495/(1.0324-.19077*Math.log10(w-n)+.15456*Math.log10(alt()))-450;if(!(g>=3&&g<=60))return null}
 g=r1(g);const fat=r1(kg*g/100);return{g,fat,lean:r1(kg-fat),mu:num(R.mu)??null,src}}
// traguardi: ogni 4 kg sopra l'obiettivo, più la prima flessione completa. at = giorno in cui è stato raggiunto
function miles(){const G=goal().kg,M=meas(),K=M.filter(k=>num(data[k].kg)!=null),a=K.length?data[K[0]].kg:kg0(),L=[];for(let v=G;v<a-1||v===G;v=r1(v+4))L.unshift({kg:v,at:K.find(k=>data[k].kg<=v)});
 const D1=Object.keys(data).filter(k=>/^\d{4}-/.test(k)).sort(),pu={pu:1,at:D1.find(k=>num(data[k].fp)>=1||(data[k].kl>=4&&(data[k].s?.kp||[]).some(v=>v>=1)))};
 L.splice(1,0,pu);return{L,a,next:L.find(x=>x.kg&&!x.at)}}
function saveGoal(){const v=i=>+$(i).value.trim().replace(',','.'),kg=v('#gk'),gf=v('#gg'),m=()=>$('#gmsg');if(!(kg>=60&&kg<=150))return m().textContent='Scegli un peso tra 60 e 150 kg.';if(!(gf>=8&&gf<=35))return m().textContent='Scegli una massa grassa tra 8 e 35%.';
 save('cfg',{gk:r1(kg),gf:r1(gf)});document.activeElement?.blur();render();m().textContent='Obiettivo salvato.'}
const ready4=()=>alt()&&goal().kg&&(kg0()||meas().some(k=>num(data[k].kg)!=null));
function vSetup(){const g=goal();return`<section><h2>I tuoi dati</h2><p style="margin-bottom:12px">Servono quattro numeri per calcolare traguardi e andamento.</p><form id="sform" class="form"><label>Altezza (cm)<input id="sal" inputmode="numeric" autocomplete="off" value="${alt()??''}"></label><label>Peso di oggi (kg)<input id="skg" inputmode="decimal" autocomplete="off"></label><label>Peso obiettivo (kg)<input id="sgk" inputmode="decimal" autocomplete="off" value="${g.kg??''}"></label><label>Massa grassa obiettivo (%)<input id="sgf" inputmode="decimal" autocomplete="off" value="${g.gf}"></label><button class="btn blue" style="grid-column:1/-1">Salva</button></form><p id="smsg" class="sm" role="status" style="margin-top:8px"></p>${WEB&&!GH?'<p>Hai già i dati su un altro dispositivo? <button class="lnk" data-gh="go">Collegali</button></p>':''}</section>`}
function saveSetup(){const v=i=>+$(i).value.trim().replace(',','.'),a=v('#sal'),k=v('#skg'),gk=v('#sgk'),gf=v('#sgf'),m=t=>{$('#smsg').textContent=t};if(!(a>=130&&a<=220))return m('Controlla l’altezza.');if(!(k>=40&&k<=250))return m('Controlla il peso di oggi.');if(!(gk>=45&&gk<=150))return m('Controlla il peso obiettivo.');if(!(gf>=8&&gf<=35))return m('Scegli una massa grassa tra 8 e 35%.');save('cfg',{al:Math.round(a),gk:r1(gk),gf:r1(gf)});save(today(),{kg:r1(k)});document.activeElement?.blur();render()}
function pCorpo(){if(!ready4())return vSetup();const Q=miles(),nx=Q.next,M=meas(),K=kgs(),G=goal(),a=K.length?data[K[0]].kg:kg0(),now=K.length?data[K.at(-1)].kg:kg0(),left=r1(now-G.kg),tot=a-G.kg,pc=tot>0?Math.max(0,Math.min(100,(a-now)/tot*100)):left<=0?100:0;
 const b=bmi(now),X=v=>Math.max(0,Math.min(100,(v-16)/(38-16)*100)),cs=M.map(k=>[k,comp(k)]).filter(x=>x[1]),c=cs.at(-1)?.[1],lg=r1(G.kg*(1-G.gf/100)),dl=c?r1(lg-c.lean):0;
 const T=today(),from=T>START?T:START,when=(kg,v)=>fmt(add(from,Math.ceil(kg/v*7)),{month:'long',year:'numeric'}),span=kg=>{const x=when(kg,.8),y=when(kg,.4);return x===y?`verso ${x}`:`tra ${x.slice(-4)===y.slice(-4)?x.slice(0,-5):x} e ${y}`},nl=nx?Math.max(0,r1(now-nx.kg)):0,cmK=M.filter(k=>num(data[k].cm)!=null).at(-1),cm=cmK?data[cmK].cm:null,hasNe=M.some(k=>num(data[k].ne)!=null);
 return`<section><h2>${nx&&nl>0?`${it(nl)} kg al prossimo traguardo`:left<=0?'Obiettivo raggiunto':`${it(left)} kg all’obiettivo`}</h2><p>Adesso ${it(now)} kg. ${nx&&nl>0?`Con 0,4-0,8 kg in meno a settimana arrivi a ${it(nx.kg)} kg ${span(nl)}.`:left<=0?'Ora conta mantenerlo e conservare la massa magra.':`Hai già toccato ${it(G.kg)} kg.`}</p><ol class="mile">${Q.L.map(x=>`<li class="${x.at?'ok':x===nx?'now':''}"><b>${x.pu?'Prima flessione completa':it(x.kg)+' kg'}</b><span>${x.at?'Raggiunto, '+fmt(x.at,{day:'numeric',month:'short'}):x===nx?'Prossimo':x.kg===G.kg?'Obiettivo finale':''}</span></li>`).join('')}</ol></section>
 <div class="two"><section><h2>Massa grassa e massa magra</h2>${c?`<div class="stats"><div><b>${it2(c.g)}<small style="font-size:.5em">%</small></b>massa grassa</div><div><b>${it(c.fat)}</b>kg di grasso</div><div><b>${it(c.lean)}</b>kg di massa magra</div></div><div class="cmp" role="img" aria-label="${it(c.lean)} kg di massa magra e ${it(c.fat)} kg di grasso"><i style="flex:${c.lean}"></i><i class="f" style="flex:${c.fat}"></i></div>${c.mu!=null?`<p>Massa muscolare dalla bilancia: <b>${it(c.mu)} kg</b>.</p>`:''}<p>${Math.abs(dl)<=1.5?`Per il tuo obiettivo servono ${it(lg)} kg di massa magra, circa quella che hai già: devi perdere grasso e conservare il muscolo.`:dl>0?`Per il tuo obiettivo servono ${it(lg)} kg di massa magra, ${it(dl)} in più di adesso. Prima si conserva, poi si costruisce.`:`Per il tuo obiettivo bastano ${it(lg)} kg di massa magra, ${it(-dl)} in meno di adesso: più ne conservi, meglio arrivi.`}</p><p class="sm mut">${c.src==='stima'?'Stima da girovita, collo e altezza: può sbagliare di 3-4 punti. Guarda l’andamento.':'Valore della tua bilancia. Pesati sempre al mattino, a digiuno.'}</p>`:`<p>${cm!=null&&!hasNe?'Manca solo la circonferenza del <b>collo</b>, subito sotto il pomo d’Adamo: poi calcolo tutto.':'Segna peso, girovita all’ombelico e collo: calcolo massa grassa e massa magra.'}</p>`}</section>
 <section><h2>Girovita e BMI</h2>${cm!=null?`<p class="bigv"><b>${it(cm)}</b> cm di girovita</p><p>L’obiettivo è restare sotto metà dell’altezza, <b>${it(alt()/2)} cm</b>. È il segnale più semplice che perdi grasso dalla pancia.</p>`:''}<p class="bigv" style="margin-top:14px"><b>${it2(b)}</b> BMI, ${bmiName(b).toLowerCase()}</p><div class="bmi" role="img" aria-label="BMI ${it2(b)}, obiettivo ${it2(bmi(G.kg))}"><div>${[[16,18.5],[18.5,25],[25,30],[30,38]].map((q,i)=>`<i class="b${i}" style="flex:${q[1]-q[0]}"></i>`).join('')}</div>${[18.5,25,30].map(v=>`<span style="left:${X(v)}%">${it(v)}</span>`).join('')}<u style="left:${X(b)}%"></u><u class="g" style="left:${X(bmi(G.kg))}%"></u></div><p class="sm mut"><span class="k"></span>adesso <span class="k g"></span>obiettivo (${it2(bmi(G.kg))}). Non distingue muscolo e grasso.</p></section></div>
 ${misBox()}${M.length?`<section><h2>Tutte le misure</h2><ul class="log">${[...M].reverse().map(k=>{const q=data[k],e=comp(k);return`<li><button data-edit="${k}"><b>${fmt(num(q.kg)==null?where(k):k,{day:'numeric',month:'short'})}</b><span>${[['kg','','kg'],['cm','girovita ','cm'],['ne','collo ','cm'],['vi','vita ','cm'],['to','torace ','cm'],['fi','fianchi ','cm'],['co','coscia ','cm'],['mu','muscolo ','kg'],['kp','','flessioni sulle ginocchia'],['fp','','complete'],['pl','plank ','s']].filter(f=>num(q[f[0]])!=null).map(f=>f[1]+it(q[f[0]])+'\u00a0'+f[2]).join(', ')}${e?`, grasso ${it2(e.g)}%${e.src==='bilancia'?' (bilancia)':' (stima)'}`:''}</span><i>Modifica</i></button></li>`}).join('')}</ul></section>`:''}
 <section><details><summary>Quando misurarti</summary><table>${SATS.map((x,i)=>{const f=what(i),ok=f.every(q=>Object.keys(data).some(k=>k>=x&&k<add(x,7)&&num(data[k][q])!=null));return`<tr><td>${fmt(x,{day:'numeric',month:'short'})}</td><td>${cap(words(f))}${monthly(x)?'<br><span class="mut sm">Facoltative: vita, torace, fianchi, coscia</span>':''}</td><td>${ok?'Fatto':''}</td></tr>`}).join('')}</table></details></section>`}
// Impostazioni: collegamento dei dati, obiettivo, suoni, scarico
function vImp(){const G=goal();return`<div class="head plain"><div class="wrap"><h1>Impostazioni</h1></div></div><div class="wrap">${ghView()}<p id="sync" class="mut sm"></p><div class="two"><section><h2>Il tuo obiettivo</h2><form id="gform" class="form"><label>Peso (kg)<input id="gk" inputmode="decimal" autocomplete="off" value="${G.kg!=null?it(G.kg):''}"></label><label>Massa grassa (%)<input id="gg" inputmode="decimal" autocomplete="off" value="${it(G.gf)}"></label><button class="btn blue" style="grid-column:1/-1">Salva obiettivo</button></form><p id="gmsg" class="sm" role="status" style="margin-top:8px"></p></section>
 <section><h2>Durante la seduta</h2><div class="opt"><button class="tick" data-snd="vid" aria-pressed="${vids}">Video al posto della figura</button><button class="tick" data-snd="snd" aria-pressed="${snd}">Suoni del timer</button><button class="tick" data-snd="voice" aria-pressed="${voice}">Voce che annuncia l’esercizio</button></div><p class="mut sm" style="margin-top:8px">I video vengono da YouTube, sono muti e usano la rete: senza connessione vedi la figura. La voce è utile nel circuito, ma su alcuni telefoni può abbassare o fermare la musica.</p></section>
 <section><h2>Scarica i dati</h2><p>Il PDF è una scheda da stampare o mandare, con misure, grafico e prove di forza. Il file Excel contiene anche ogni allenamento.</p><div class="row" style="margin-top:12px"><button class="btn blue" data-copy="pdf" ${dls?'':'hidden'}>Scarica PDF</button><button class="btn line" data-copy="save" ${dls?'':'hidden'}>File Excel</button><button class="btn line" data-copy="clip">Copia dati</button></div><p id="cmsg" class="sm" role="status" style="margin-top:8px"></p></section></div></div>`}
function chart(){const c=$('#chart');if(!c)return;const W=c.clientWidth||340,H=250,a=TESTS[0],N=diff(a,TESTS[1]),pts=meas().filter(k=>num(data[k].kg)!=null).map(k=>[k,data[k].kg]),b=pts.length?pts[0][1]:kg0(),s0=pts.length?pts[0][0]:a;
 if(b==null){c.style.display='none';$('#tip').textContent='Il grafico compare dopo il primo peso.';return}
 const d0=Math.min(0,diff(a,s0)),d1=Math.max(N,...pts.map(p=>diff(a,p[0]))),wk=Math.max(1,(N-Math.max(0,diff(a,s0)))/7),lo=b-.8*wk,hi=b-.4*wk;
 const ys=[b,lo,...pts.map(p=>p[1])],y0=Math.floor(Math.min(...ys)-2),y1=Math.ceil(Math.max(...ys)+1),X=k=>36+(k-d0)/(d1-d0)*(W-52),Y=v=>12+(y1-v)/(y1-y0)*(H-42),st=Math.max(2,Math.ceil((y1-y0)/5));
 let o='';for(let v=Math.ceil(y0/st)*st;v<=y1;v+=st)o+=`<path d="M36 ${Y(v)}H${W-10}" stroke="var(--line)"/><text x="28" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
 for(const k of[START,SATS[3],SATS[7]])o+=`<text x="${X(diff(a,k))}" y="${H-8}" text-anchor="${k===a?'start':k===TESTS[1]?'end':'middle'}">${fmt(k,{day:'numeric',month:'short'})}</text>`;
 const s=Math.max(0,diff(a,s0));if(s<N)o+=`<path d="M${X(s)} ${Y(b)}L${X(N)} ${Y(hi)}V${Y(lo)}z" fill="var(--peach)" opacity=".55"/><text x="${X(N)}" y="${Y(lo)+18}" text-anchor="end" style="fill:var(--ink)">ritmo previsto: ${Math.round(lo)}-${Math.round(hi)} kg</text>`;
 if(!pts.length)o+=`<circle cx="${X(0)}" cy="${Y(b)}" r="5" fill="none" stroke="var(--link)" stroke-width="2"/><text x="${X(0)+10}" y="${Y(b)-6}" style="fill:var(--ink)">${it(b)} kg di partenza</text>`;
 else o+=`<polyline points="${pts.map(p=>X(diff(a,p[0]))+','+Y(p[1])).join(' ')}" fill="none" stroke="var(--link)" stroke-width="3" stroke-linejoin="round"/>`+pts.map((p,i)=>`<circle cx="${X(diff(a,p[0]))}" cy="${Y(p[1])}" r="5" fill="var(--link)" stroke="var(--bg)" stroke-width="2"/>`).join('')+(p=>`<text x="${X(diff(a,p[0]))+(diff(a,p[0])>d1*.8?-8:9)}" y="${Y(p[1])-9}" text-anchor="${diff(a,p[0])>d1*.8?'end':'start'}" style="fill:var(--ink);font-weight:700">${it(p[1])} kg</text>`)(pts.at(-1));
 c.innerHTML=o;c.onpointermove=c.onpointerdown=e=>{if(!pts.length)return;const x=e.clientX-c.getBoundingClientRect().left,p=pts.reduce((m,q)=>Math.abs(X(diff(a,q[0]))-x)<Math.abs(X(diff(a,m[0]))-x)?q:m);$('#tip').textContent=`${cap(fmt(p[0]))}: ${it(p[1])} kg`}}
addEventListener('resize',()=>chart());

function vPiano(){const T=today(),w=inPlan(T)?phase(load(T)):-1,W=byDay().filter(x=>week(x)===week(pick(T))),n=T<FIRST?0:T>END?9:week(T);
 return head('sky',`<h1>Otto settimane, un passo alla volta</h1><p>Dal ${fmt(FIRST,DM)} al ${fmt(END,DM)}, quattro sedute a settimana.</p>`,stairs(n,n<1?'Il piano non è ancora iniziato':n>8?'Piano completato':`Sei alla settimana ${n} di 8`))+`<div class="wrap"><div class="two">
 <section><h2>${inPlan(T)?'Questa settimana':'La prima settimana'}</h2><ul class="list one">${W.map(x=>{const s=session(x),ok=isDone(x),p=s?(s.circ?'climb':s.ex[0].p):'plank';return`<li><button class="ex go" data-open="${x}"><span class="pv no">${fig(p,POSE[p].s)}${ok?'<i class="done" aria-hidden="true"></i>':''}</span><span><span class="mut sm">${cap(fmt(where(x),{weekday:'long',day:'numeric'}))}${ok?', fatto':where(x)!==base(x)?', spostato':''}</span><h3>${s?s.n:'Test finale'}</h3><span class="mut sm">${s?cap(dur(s)):'Tre prove guidate'}</span></span><strong>›</strong></button></li>`}).join('')}</ul><p class="mut sm" style="margin-top:12px">Negli altri giorni riposi. Se un giorno non puoi, apri la seduta e premi “Sposta a un altro giorno”. Se vuoi, nei giorni liberi ci sono ${mins(MOB)} minuti di mobilità. Le quattro sedute bastano da sole.</p></section>
 <section><h2>Come cambia</h2><ol class="tl">${PHASE.map((p,i)=>`<li class="${i<w||n>8?'ok':i===w?'now':''}"><h3>${p[0].includes('-')?'Settimane':'Settimana'} ${p[0]}${i===w?'<span class="tag t1">Adesso</span>':''}</h3><span class="mut sm">${fmt(i?add(START,p[1][0]):FIRST,DM)} – ${fmt(add(START,p[1][1]),DM)}</span><p>${p[2]}</p></li>`).join('')}</ol></section>
 <section><h2>Si adatta a te</h2><ul class="fx"><li><b>Test iniziale:</b> decide da quale tipo di flessioni parti.</li><li><b>Esercizi troppo facili:</b> se completi tutte le serie al massimo, dalla settimana 3 passi alla variante più difficile di quell’esercizio.</li><li><b>“Com’è andata?”:</b> se rispondi Dura, la stessa seduta della settimana dopo è più leggera.</li><li><b>Seduta saltata:</b> nel giorno di riposo puoi recuperarla in 20 minuti, spostarla per intero oppure lasciarla.</li><li><b>Settimana saltata:</b> il carico riparte da dove eri rimasto, le date non cambiano.</li></ul></section>
 <section><details><summary>In hotel</summary><p>Allenati verso le 18:15, appena rientri. La domenica, prima di partire, metti in valigia l’elastico e le scarpe.</p></details><details><summary>Sicurezza</summary><ul class="ol">${SAFE.map(x=>`<li>${x}</li>`).join('')}</ul></details>${docUrl()?`<p style="margin-top:12px">Fonti e spiegazioni sono nel <a href="${docUrl()}">piano scritto</a>.</p>`:''}${WEB&&!GH?'<p style="margin-top:12px"><button class="btn line" data-gh="go">Collega questo dispositivo</button></p>':''}</section></div></div>`}
// scheda esercizio
function openEx(id,y){const k=cs(),s=k?session(k):null,x=y||s?.ex.find(e=>e.id===id)||{id,...exo(id,s&&s.week>=5&&s.week<8)},v=rec(k||sel).s?.[id]||[],can=!y&&x.sets&&sel<=today();
 sheet.innerHTML=`${videoTop(x.p)}<div class="bd"><h2 style="margin:0">${x.n}</h2>${videoNote(x.p)}${x.sets?`<div class="facts"><div><b>${range(x)}</b>${x.side||(x.sec?'serie × secondi':'serie × ripetizioni')}</div><div><b>${x.rest} s</b>recupero</div></div>`:''}<p>${x.t}</p><h3>Come si fa</h3>${tutorial(x.p)}${x.x?`<p><b>Errore comune.</b> ${x.x}</p>`:''}${x.e?`<p><b>Se è troppo.</b> ${x.e}</p>`:''}${x.s?`<p><b>Sicurezza.</b> ${x.s}</p>`:''}${can?`<div><h3 style="margin-bottom:8px">${x.sec?'Secondi':'Ripetizioni'} per serie</h3><div class="form" style="grid-template-columns:repeat(auto-fit,minmax(56px,1fr))">${Array.from({length:x.sets},(_,i)=>`<input inputmode="numeric" data-set="${i}" data-id="${id}" aria-label="Serie ${i+1}" value="${num(v[i])??''}">`).join('')}</div></div>`:''}<button class="btn blue" data-close>Chiudi</button></div>`;sheet.showModal();sheet.scrollTop=0}

// allenamento guidato
let P=null,wake=null,ac=null,iv=null,snd=LS.get('all-snd')!==false,voice=LS.get('all-voice')===true,vids=LS.get('all-vid')??!navigator.connection?.saveData;
const P0=()=>LS.get('all-play'),active=()=>{const p=P0();return p&&p.i>0&&Date.now()-p.at<6*36e5},going=(d,m)=>active()&&P0().date===d&&!!P0().mob===!!m;
// riscaldamento scelto in base alla seduta
const WARM={0:[['arms',10],['squat',10],['inch',5]],A:[['arms',10],['squat',10],['inch',5]],B:[['squat',10],['gbridge',10],['inch',5]]},WARMX=[['arms',10],['squat',10],['gbridge',10],['inch',5]];
const still=(o,L)=>{for(const[e,t]of L)o.push({k:'time',e,s:t,g:'Stretching',auto:o.at(-1)?.g==='Stretching'})};
function steps(s){const o=[{k:'time',e:'march',s:60,g:s.mob?'Mobilità':'Riscaldamento'}];
 if(s.mob){for(const[e,n]of[['arms',10],['gbridge',12],['dead',6]])o.push({k:'reps',e,n,g:'Mobilità'});still(o,[['hipL',45],['hipR',45],['calfL',45],['calfR',45],['chest',45]]);return o}
 const G=s.sh?1:2;for(let r=1;r<=G;r++)for(const[e,n]of WARM[s.id]||WARMX)o.push({k:'reps',e,n,g:G>1?`Riscaldamento, giro ${r} di 2`:'Riscaldamento'});
 if(s.id==='0'||s.ft){TEST.forEach(([f,n,p,t],i)=>{const x={n,p,t},g=`Test, prova ${i+1} di 3`;if(f==='pl')o.push({k:'up',x,g});o.push({k:'set',f,x:f==='pl'?{...x,t:'Correggi i secondi, se serve.'}:x,g},{k:'rest',s:i<2?180:120,g:i<2?'Recupero':'Recupero, poi la seduta'})});if(s.ft){o.pop();still(o,[['chest',45],['hipL',45],['hipR',45]]);return o}}
 for(const x of s.ex)for(let i=0;i<x.sets;i++){const b={e:x.id,x,i,g:`Serie ${i+1} di ${x.sets}`};
  if(x.two)o.push({...b,k:'hold',g:b.g+', primo lato'},{k:'rest',s:10,g:'Cambia lato'},{...b,k:'hold',g:b.g+', altro lato',log:1});else o.push({...b,k:x.sec?'hold':'set',log:1});o.push({k:'rest',s:x.rest,g:'Recupero'})}
 if(s.fin){for(let i=1;i<=s.fin.r;i++)o.push({k:'work',e:s.fin.e,s:s.fin.w,g:`Finale, ${i} di ${s.fin.r}`},{k:'rest',s:s.fin.p,g:'Pausa'})}
 if(s.circ){o.push({k:'rest',s:10,g:'Preparati'});for(let r=1;r<=s.r;r++)s.circ.forEach((e,i)=>{o.push({k:'work',e,s:s.a,g:`Giro ${r} di ${s.r}, esercizio ${i+1} di 6`,rd:i===5?r:0});o.push(i<5?{k:'rest',s:s.b,g:'Pausa'}:{k:'rest',s:90,g:'Recupero tra i giri'})});
  o.pop();still(o,s.sh?[['chest',45],['hipL',30],['hipR',30]]:[['chest',60],['hipL',45],['hipR',45],['calfL',45],['calfR',45]])}
 while(o.at(-1).k==='rest')o.pop();if(!s.sh&&s.id==='A')still(o,[['chest',45]]);if(!s.sh&&s.id==='B')still(o,[['hipL',45],['hipR',45]]);return o}
function startPlay(date,from,mob){const s=(mob||from?.mob?MOB:session(date))||(date===TESTS[1]?FIN:inPlan(date)?MOB:null);if(!s)return;P={date,s,st:steps(s),i:0,t0:Date.now(),try:(s.mob?date:where(date))>today(),run:false,left:null,end:0,val:null};
 if(!s.mob&&!s.ft&&from?.sh!=null&&from.sh!==isShort(date)){shortSel[date]=from.sh;return startPlay(date,{...from,sh:null})}const o=from||(going(date,s.mob)?P0():null);if(o){P.i=Math.min(o.i,P.st.length-1);P.t0=o.t0||P.t0;P.val=num(o.val)??null}
 audio();beep('go');lock();if(!play.open)play.showModal();clearInterval(iv);iv=setInterval(tick,150);enter(!!o,!!o)}
const cur=()=>P.st[P.i],hard=()=>P.s.week>=5&&P.s.week<8,info=st=>st.x||exo(st.e,hard()),prev=x=>logs(x.id,P.date).filter(l=>x.id!=='kp'||l.kl===lvl()).at(-1);
function lastVal(x,i){if(rec(P.date).s?.[x.id]?.[i]!=null&&!P.try)return rec(P.date).s[x.id][i];const td=i&&!P.try?rec(P.date).s?.[x.id]?.[i-1]:null;if(num(td)!=null)return td;
 const p=Object.keys(data).filter(k=>k<P.date&&data[k].s?.[x.id]&&(x.id!=='kp'||data[k].kl===lvl())).sort().at(-1);return p&&num(data[p].s[x.id][i])!=null?Math.max(x.lo,data[p].s[x.id][i]):x.lo}
function enter(paused,keepVal){const s=cur();P.left=null;P.run=false;P.beep=null;
 if(s.f){if(!keepVal||P.val==null)P.val=s.f==='pl'&&P.upv?P.upv:(P.try?null:num(rec(P.date)[s.f]))??{kp:10,fp:0,pl:30}[s.f]}
 else if(s.k==='up')P.upv=0;
 else if(s.x&&!keepVal)P.val=s.k==='hold'&&s.log&&P.val?P.val:lastVal(s.x,s.i);
 if(s.k==='rest'||s.k==='work'||s.auto){P.left=s.s*1000;if(!paused)go()}else if(s.k==='time')P.left=s.s*1000;
 mark();draw();say()}
// voce facoltativa: dice cosa arriva, all'inizio della pausa o del passo
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';speechSynthesis.speak(u)}catch{}}
function say(){if(!voice||!snd)return;const s=cur(),b=P.st[P.i-1];if(s.k==='rest')speak('Poi, '+info(P.st[P.i+1]).n);else if(b?.k!=='rest'&&info(b||{x:{}}).n!==info(s).n)speak(info(s).n)}
// salta tutte le serie che restano dell'esercizio
function skipEx(){const e=cur().e;let i=P.i;while(i<P.st.length&&(P.st[i].e===e||P.st[i].k==='rest'))i++;if(i>=P.st.length)return finish();P.i=i;enter()}
function mark(){LS.set('all-play',{date:P.date,i:P.i,t0:P.t0,val:P.val,sh:!!P.s.sh,mob:!!P.s.mob,at:Date.now(),open:play.open})}
function go(){P.run=true;P.end=Date.now()+P.left}
function pause(){if(P.run){P.left=Math.max(0,P.end-Date.now());P.run=false}}
function next(){if(P.i>=P.st.length-1)return finish();P.i++;enter()}
function log(){const s=cur();if(P.try)return;if(s.f)return save(P.date,{[s.f]:P.val});if(!s.log)return;const r=rec(P.date),a=[...(r.s?.[s.e]||[])];while(a.length<s.i)a.push(null);a[s.i]=P.val;save(P.date,{sh:P.s.sh?1:0,s:{...r.s,[s.e]:a},...(s.e==='kp'?{kl:lvl()}:{})})}
function tick(){if(!P||!P.run)return;if(cur().k==='up'){const b=$('.big',play),v=clock(Math.floor((Date.now()-P.t1)/1000));if(b&&b.textContent!==v)b.textContent=v;return}const l=P.end-Date.now(),s=cur();
 if(l<-4000&&s.k!=='rest'){P.left=0;P.run=false;P.susp=true;P.left=s.pre?P.val*1000:s.s*1000;return draw()}
 // schermo spento durante una pausa: si arriva all'esercizio dopo, ma fermo
 if(l<-4000&&s.k==='rest'&&P.i<P.st.length-1){P.run=false;P.i++;enter(true);P.susp=true;return draw()}
 if(l<=0){beep(P.prep||(s.k==='rest'&&P.st[P.i+1]?.k==='work')?'go':'end');navigator.vibrate?.(200);if(P.prep){P.prep=false;P.left=P.val*1000;go();return draw()}if(s.k==='hold')log();if(s.rd&&!P.try)save(P.date,{c:s.rd});return next()}
 const n=Math.ceil(l/1000);if(n<=3&&P.beep!==n){P.beep=n;beep('tick')}const b=$('.big',play);if(b&&b.textContent!==clock(n))b.textContent=clock(n);const g=$('.ring',play);if(g){fit(g);g.style.setProperty('--p',Math.max(0,Math.min(1,l/1000/g.dataset.tot)))}}
const clock=n=>n>=60?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):String(n);
// una tacca per ogni esercizio o giro, che si riempie passo dopo passo
function segs(){const G=[];P.st.forEach((q,i)=>{const k=q.k==='rest'?null:q.log?q.e:(q.g||'').replace(/, .*/,'');if(!G.length||k&&k!==G.at(-1).k)G.push({k:k||'',a:i,n:0});G.at(-1).n++});return G.map(g=>`<i style="flex:${Math.sqrt(g.n)}"><u style="width:${Math.max(0,Math.min(1,(P.i-g.a)/g.n))*100}%"></u></i>`).join('')}
// i minuti (1:00) sono più larghi dei secondi: numero più piccolo, dentro il cerchio
const fit=r=>r.classList.toggle('w',$('.big',r).textContent.length>2);
function draw(){const s=cur(),rest=s.k==='rest',nx=rest?P.st[P.i+1]:s,x=info(nx),T=P.run||P.left!=null&&s.k!=='hold'||P.prep||(s.k==='hold'&&P.left!=null),n=Math.ceil((P.run?P.end-Date.now():P.left||0)/1000);
 play.className=rest||P.prep?'rest':'';let mid,main,act;
 const tot=P.prep?5:s.s||P.val||1,big=`<div class="ring" style="--p:${Math.min(1,n/tot)}" data-tot="${tot}"><div class="big" role="timer">${clock(Math.max(0,n))}</div></div>`,V=vids&&stageVideo.has(x.p),hint=V?stageVideo.hint(x.p):'';
 if(rest){mid=`<p>Poi: ${nx.g[0].toLowerCase()+nx.g.slice(1)}</p><h2>${x.n}</h2>${big}<div class="lks"><button class="lnk" data-p="plus">Altri 15 secondi</button><button class="lnk" data-p="how">Video e passi</button></div>`;main=P.run?'Salta il recupero':'Riprendi';act=P.run?'next':'toggle'}
 else{mid=`<h2>${x.n}</h2><p>${x.t}</p>${hint?`<p class="vn">${hint}</p>`:''}<div class="lks">${s.k==='up'&&P.run||P.prep?'':'<button class="lnk" data-p="how">Video e passi</button>'}${x.e?'<button class="lnk" data-p="easy">Troppo difficile?</button>':''}${s.log&&!P.prep&&P.left==null?'<button class="lnk" data-p="skip">Salta esercizio</button>':''}</div>${x.e?`<p id="easy" hidden><b>Più facile:</b> ${x.e}</p>`:''}`;
  if(s.k==='reps'){mid+=`<div class="big">${s.n}</div><p>ripetizioni${s.e==='squat'?' lente':''}</p>`;main='Fatto';act='next'}
  if(s.k==='set'||s.k==='hold'&&P.left==null){mid+=`<div class="stp"><button data-p="minus" aria-label="Meno">−</button><div><b>${P.val}</b><span>${s.x.sec||s.f==='pl'?'secondi':'ripetizioni'}</span></div><button data-p="more" aria-label="Più">+</button></div>${s.f?'':`<p>Obiettivo ${s.x.lo===s.x.hi?s.x.lo:s.x.lo+'-'+s.x.hi}${s.x.side?' '+s.x.side:''}${prev(s.x)?`<br>L’ultima volta: ${prev(s.x).v.join(', ')}`:''}</p>`}`;main=s.f?'Salva il risultato':s.k==='set'?'Serie fatta':'Avvia';act=s.k==='set'?'log':'hold'}
  else if(s.k==='hold'){if(P.prep)mid+='<p><b>In posizione</b></p>';mid+=big;main=P.run?'Pausa':'Riprendi';act='toggle'}
  if(s.k==='up'){mid+=`<div class="big">${clock(P.run?Math.floor((Date.now()-P.t1)/1000):0)}</div><p>${P.run?'Premi Stop quando ti fermi.':'Mettiti vicino al telefono, premi Avvia e parti.'}</p>`;main=P.run?'Stop':'Avvia';act=P.run?'upstop':'upgo'}
  if(s.k==='time'||s.k==='work'){mid+=big;main=P.run?'Pausa':P.left===s.s*1000?'Avvia':'Riprendi';act='toggle'}}
 if(P.susp){mid='<p><b>Lo schermo si era spento: timer in pausa.</b></p>'+mid;P.susp=false}
 // la scena resta la stessa da un passo all'altro: ricrearla farebbe ripartire il video
 if(!$('.yt',play))play.innerHTML='<div class="top"></div><div class="bar"></div><div class="mid"><div class="stage"><div class="fg"></div><div class="yt"></div></div><div class="floor"></div></div><div class="ctl"></div>';
 const sg=$('.stage',play),fg=$('.fg',play);sg.classList.toggle('v',V);if(fg.dataset.f!==x.p){fg.dataset.f=x.p;fg.innerHTML=figBox(x.p,null,null,1)}if(V)stageVideo.show(sg,x.p);else stageVideo.stop();
 $('.bar',play).innerHTML=segs();$('.floor',play).innerHTML=mid;for(const r of $$('.ring',play))fit(r);if(play.dataset.i!==P.date+P.i){play.dataset.i=P.date+P.i;$('.mid',play).scrollTop=0}
 $('.top',play).innerHTML=`<button data-p="close">Esci</button><span>${s.g}</span><button data-p="snd">${snd?'Audio sì':'Audio no'}</button>`;$('.ctl',play).innerHTML=`<button class="btn alt" data-p="back" aria-label="Passo precedente"><svg viewBox="0 0 24 24"><path d="M18 5v14L8 12zM5 5h2.500v14H5z"/></svg></button><button class="btn" id="mainb" data-p="${act}">${main}</button><button class="btn alt" data-p="next" aria-label="Passo successivo"><svg viewBox="0 0 24 24"><path d="M6 5v14l10-7zM16.500 5H19v14h-2.500z"/></svg></button>`;$('#mainb').focus({preventScroll:true})}
function finish(){const min=Math.round((Date.now()-P.t0)/6e4),t=P.try,d=P.date;const M=P.s.mob,F=P.s.ft;if(!t&&M)save(d,{mob:1});else if(!t&&F)save(d,{done:1});else if(!t)save(d,{done:1,sh:P.s.sh?1:0,min:min<180?min:null});LS.set('all-play',null);clearInterval(iv);unlock();P=null;stageVideo.stop();
 const nx=byDay().find(s=>where(s)>(M?d:where(d))&&!isDone(s));play.className='fin';play.innerHTML=`<div></div><div></div><div class="mid"><div class="stage">${t||M?`<div class="cel">${fig('arms',0,1)}</div>`:city(cityDays().map(q=>({...q,now:q.s===d})),{w:week(d)-1})}</div><div class="floor"><h2>${t?'Prova finita':M?'Mobilità completata':F?'Test completato':'Allenamento completato'}</h2><p>${t?'Non ho registrato nulla. Ora sai come funziona.':`${min>1&&min<180?min+' minuti. ':''}Tutto salvato.${nx?` Il prossimo è ${fmt(where(nx))}: ${slotName(nx).toLowerCase()}.`:''}`}</p>${t||M?'':F?finRes():`${better(d)}<div data-date="${d}">${rate(d)}</div>`}</div></div><div class="ctl" style="grid-template-columns:1fr"><button class="btn" data-p="end">Chiudi</button></div>`}
// confronto con la volta prima, a parità di serie e di livello
function finRes(){const a=rec(START),z=rec(TESTS[1]);return`<p><b>Prima e adesso</b><br>${[['kp','Sulle ginocchia',''],['fp','Complete',''],['pl','Plank',' s']].filter(x=>num(z[x[0]])!=null).map(x=>`${x[1]}: ${num(a[x[0]])??'–'}${x[2]} → ${z[x[0]]}${x[2]}`).join('<br>')}</p>`}
function better(d){const q=rec(d),o=[];for(const id in q.s||{}){const v=q.s[id].filter(x=>num(x)!=null),p=logs(id,d).filter(l=>id!=='kp'||l.kl===q.kl).at(-1);if(!v.length||!p)continue;const n=Math.min(v.length,p.v.length),t=a=>a.slice(0,n).reduce((x,y)=>x+y,0),g=t(v)-t(p.v);if(g>0)o.push([EX[id].n,g,EX[id].sec])}
 return o.length?`<p><b>Meglio della volta scorsa</b><br>${o.sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>`${x[0]}: +${x[1]}${x[2]?' secondi':''}`).join('<br>')}</p>`:''}
function closePlay(){try{speechSynthesis.cancel()}catch{}clearInterval(iv);unlock();stageVideo.stop();if(P){pause();P.i>0?mark():LS.set('all-play',null);const p=P0();if(p)LS.set('all-play',{...p,open:false})}P=null;if(play.open)play.close();render()}
// suoni: "transient" li fa sentire sopra la musica di un'altra app, senza fermarla
function audio(){try{if(navigator.audioSession)navigator.audioSession.type='transient'}catch{}try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}}
function tone(f,d,at=0){const t=ac.currentTime+at+.02,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.015);g.gain.setValueAtTime(.9,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
// tick: ultimi 3 secondi, go: si comincia, end: fine, ok: conferma
const SND={tick:[[880,.16]],go:[[784,.16],[1175,.34,.18]],end:[[1175,.18],[784,.4,.2]],ok:[[988,.18]]};
function beep(k){if(!snd||!ac)return;try{for(const x of SND[k])tone(...x)}catch{}}
// schermo acceso: blocco nativo se permesso, altrimenti un piccolo video muto in riproduzione continua (da nosleep.js, MIT)
let vid=null;
async function lock(){if(!vid){vid=document.createElement('video');vid.muted=true;vid.loop=true;vid.playsInline=true;vid.src='sveglia.mp4';vid.style.cssText='position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none;bottom:0;left:0'}
 if(!vid.isConnected)document.body.append(vid);vid.play().catch(()=>{});
 try{wake=await navigator.wakeLock.request('screen')}catch{wake=null}}
function unlock(){vid?.pause();wake?.release?.().catch(()=>{});wake=null}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&P)lock()});
play.addEventListener('cancel',e=>{e.preventDefault();closePlay()});
play.addEventListener('click',e=>{const q=e.target.closest('[data-fb]');if(q){const h=q.closest('[data-date]'),d=h.dataset.date;save(d,{fb:+q.dataset.fb});h.innerHTML=rate(d);return}
 const a=e.target.closest('[data-p]')?.dataset.p;if(!a)return;audio();if(P&&vid?.paused)lock();if(a==='end'||a==='close')return closePlay();const s=cur();
 if(a==='how'){const r=s.k==='rest';if(P.run){pause();draw()}stageVideo.hold(true);return openEx('',info(r?P.st[P.i+1]:s))}
 if(a==='skip')return skipEx();
 if(a==='easy'){const q=$('#easy',play);q.hidden=!q.hidden;return}
 if(a==='upgo'){P.run=true;P.t1=Date.now();beep('go');return draw()}
 if(a==='upstop'){P.upv=Math.round((Date.now()-P.t1)/1000);beep('end');return next()}
 if(a==='minus'||a==='more'){const st=s.x.sec?5:1;P.val=Math.max(s.x.sec?5:0,P.val+(a==='more'?st:-st));mark();$('.stp b',play).textContent=P.val;return}
 if(a==='snd'){snd=!snd;LS.set('all-snd',snd);e.target.textContent=snd?'Audio sì':'Audio no';beep('go');return}
 if(a==='plus'){if(P.run)P.end+=15000;else P.left+=15000;P.beep=null;return tick()||draw()}
 if(a==='log'){beep('ok');log();return next()}if(a==='hold'){beep('ok');P.prep=true;P.left=5000;go();return draw()}
 if(a==='toggle'){beep('ok');P.run?pause():go();return draw()}
 P.prep=false;if(a==='next')return next();if(a==='back'){if(P.i>0){P.i--;if(cur().k==='rest'&&P.i>0)P.i--}enter(true)}});

// comandi
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b||play.contains(b))return;const d=b.dataset;
 if(d.mv)return openMove(d.mv);if(d.to)return doMove(d.slot,d.to);
 if(d.fb){save(cs()||sel,{fb:+d.fb});return render()}if(d.copy)return copyData(b);if(d.gh==='now')return ghSync();if(d.gh==='off'){GH=null;LS.set('all-gh',null);sync='local';ghErr=null;return render()}if(d.gh==='go'){location.hash='impostazioni';return}
 if(d.nb){noBand[bandKey(cs()||sel)]=d.nb==='1';LS.set('all-noband',noBand);return render()}
 if(d.sh){const k=cs()||sel;shortSel[k]=d.sh==='1';LS.set('all-short',shortSel);if(rec(k).sh!=null)save(k,{sh:+d.sh});if(P0()?.date===k)LS.set('all-play',null);return render()}
 if('nad'in d){const k=cs()||sel;save(k,{nad:1});if(P0()?.date===k)LS.set('all-play',null);return render()}
 if('mis'in d)return openMis();if(d.part){part=d.part;if(location.hash==='#corpo')history.replaceState(null,'','#progressi');return render()}
 if(d.rec){if(d.rec!==START){shortSel[d.rec]=true;LS.set('all-short',shortSel)}sel=where(d.rec);return startPlay(d.rec)}
 if(d.snd==='vid'){vids=!vids;LS.set('all-vid',vids);b.setAttribute('aria-pressed',vids);return}
 if(d.snd){audio();if(d.snd==='snd'){snd=!snd;LS.set('all-snd',snd);beep('go')}else{voice=!voice;LS.set('all-voice',voice);if(voice)speak('Poi, squat')}b.setAttribute('aria-pressed',d.snd==='snd'?snd:voice);return}
 if(d.day){e.preventDefault();sel=d.day;render();return scrollTo(0,0)}
 if(d.wk){const n=add(sel,+d.wk);sel=n<FIRST?FIRST:n>END?END:n;return render()}
 if('again'in d)LS.set('all-play',null);
 if('again'in d||'play'in d)return cs()?startPlay(cs()):startPlay(sel,null,true);if('done'in d){const k=cs();save(k,{done:1,sh:isShort(k)?1:0});return render()}
 
 if(d.vid)return playVideo(b);if(d.ex)return openEx(d.ex);if('close'in d)return sheet.close();
 if(d.lvl){save('cfg',{lvl:+d.lvl});return render()}
 if(d.open){sel=where(d.open);location.hash='oggi';return}
 
 if(d.go||d.edit)return openMis(d.edit||(TESTS.includes(cs())?cs():sel>today()?today():sel))});
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});sheet.addEventListener('close',()=>{$('iframe',sheet)?.remove();stageVideo.hold(false);render()});
document.addEventListener('input',e=>{const t=e.target;if(t.closest('#mf')){mdraft[t.id]=t.value;}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.set==null)return;const n=e.target.value.trim()===''?null:Math.min(999,Math.max(0,parseInt(e.target.value)||0));const k=cs()||sel,r=rec(k),a=[...(r.s?.[d.id]||[])];while(a.length<=+d.set)a.push(null);a[+d.set]=n;e.target.value=n??'';save(k,{s:{...r.s,[d.id]:a},...(d.id==='kp'?{kl:r.kl||lvl()}:{})})});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='gform')return saveGoal();if(e.target.id==='sform')return saveSetup();if(e.target.id==='ghf')return ghLink();const o={},lim={kg:[40,250],cm:[50,200],ne:[25,60],gr:[3,60],mu:[20,120],vi:[50,200],to:[60,200],fi:[50,200],co:[25,120],kp:[0,300],fp:[0,300],pl:[0,1800]};let bad='',date=$('#mdate').value;
 for(const f in lim){const v=$('#m'+f).value.trim().replace(',','.');if(!v){if(date===mbase&&num(rec(date)[f])!=null)o[f]=null;continue}const n=+v;if(!(n>=lim[f][0]&&n<=lim[f][1]))bad=$('#m'+f).closest('label').firstChild.textContent;else o[f]=Math.round(n*10)/10}
 if(!date||date>today()&&where(date)>today())return $('#mmsg').textContent='Scegli un giorno, fino a oggi.';if(bad)return $('#mmsg').textContent='Controlla questo valore: '+bad+'.';if(!Object.keys(o).length)return $('#mmsg').textContent='Scrivi almeno una misura.';
 save(date,o);for(const k in mdraft)delete mdraft[k];document.activeElement?.blur();sheet.close();toast(`Salvato per ${fmt(date)}.`)});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
// se la pagina resta aperta fino al giorno dopo, passa a oggi
setInterval(()=>{const t=today();if(t!==ate){if(sel===pick(ate))sel=pick(t);ate=t;if(!P&&!sheet.open&&!app.contains(document.activeElement?.closest('input')))render()}},30000);
window.claude?.hot?.snapshot?.(()=>({sel,mdraft,P:P&&{sh:!!P.s.sh,mob:!!P.s.mob,date:P.date,i:P.i,t0:P.t0,val:P.val}}));
const boot=h=>{if(h?.sel){sel=h.sel;Object.assign(mdraft,h.mdraft);}render();const p=h?.P||(P0()?.open&&active()?P0():null);if(p)startPlay(p.date,p);connect()};
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
}
