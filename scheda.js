// Scheda A4 in PDF con lo storico delle misure: tabella, grafico del peso, prove di forza.
// creaScheda({nome, altezza, oggi, righe:[{d,kg,to,vi,cm,fi,co,kp,fp,pl}], riepilogo:[testo]}) -> Uint8Array
{
 const W=595,H=842,L=36,R=559;
 // larghezze Helvetica (32-126), per allineare a destra e centrare
 const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
 const wd=(s,z,b)=>[...s].reduce((a,c)=>a+(HW[c.charCodeAt(0)-32]??556),0)/1000*z*(b?1.06:1);
 const map={'’':0x92,'–':0x96,'−':0x2d,'…':0x85,'€':0x80};
 const bytes=s=>[...s].map(c=>{const k=map[c]??c.codePointAt(0);return k<256?String.fromCharCode(k):'?'}).join('');
 const q=s=>bytes(s).replace(/[\\()]/g,'\\$&'),f=v=>(+v).toFixed(2);
 const it=(v,n)=>v==null?'':v.toLocaleString('it-IT',{minimumFractionDigits:n,maximumFractionDigits:n});
 window.creaScheda=({nome,altezza,oggi,righe,corpo,riepilogo})=>{
  const pages=[];let c='',y=0;
  const col=(r,g,b,k='rg')=>{c+=`${r} ${g} ${b} ${k}\n`};
  const text=(s,x,yy,{z=9,b=0,al='l',rot=0}={})=>{s=String(s);const w=wd(s,z,b);if(rot){const a=rot*Math.PI/180,C=Math.cos(a),S=Math.sin(a);c+=`BT /F${b?2:1} ${z} Tf ${f(C)} ${f(S)} ${f(-S)} ${f(C)} ${f(x-w*C)} ${f(H-yy-w*S)} Tm (${q(s)}) Tj ET\n`;return}
   c+=`BT /F${b?2:1} ${z} Tf ${f(al==='r'?x-w:al==='c'?x-w/2:x)} ${f(H-yy)} Td (${q(s)}) Tj ET\n`};
  const line=(x1,y1,x2,y2,w=.5,g=.6)=>{c+=`${w} w ${g} ${g} ${g} RG ${f(x1)} ${f(H-y1)} m ${f(x2)} ${f(H-y2)} l S\n`};
  const start=()=>{c='';col(.114,.247,.82);c+=`0 ${H-58} ${W} 58 re f\n`;col(1,1,1);text('Allenamento in stanza',L,36,{z:17,b:1});text('Storico valori antropometrici',R,36,{z:11,al:'r'});col(0,0,0);y=88};
  const end=()=>pages.push(c),need=h=>{if(y+h>H-60){end();start()}};
  const table=(cols,rows)=>{const head=()=>{cols.forEach((k,i)=>k[0].split('|').forEach((t,j)=>text(t,i?k[1]:L,y+j*11,{z:8,al:i?'r':'l'})));y+=27;line(L,y-3,R,y-3,1,.1)};need(60);head();
   for(const r of rows){if(y+18>H-60){end();start();head()}r.forEach((v,i)=>text(v,i?cols[i][1]:L,y+10,{z:9.5,b:1,al:i?'r':'l'}));y+=16;line(L,y,R,y,.4,.7)}y+=8};
  const gg=d=>{const[a,m,g]=d.split('-');return`${g}/${m}/${a}`},mm=d=>{const[a,m,g]=d.split('-');return`${g}-${['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'][m-1]}-${a}`};
  start();text('Nome',L,y,{z:8});text(nome,L+34,y,{z:11,b:1});text('Altezza',L+190,y,{z:8});text(altezza+' cm',L+226,y,{z:11,b:1});y+=10;line(L,y,R,y,1.2,.1);y+=20;
  const K=['kg','to','vi','cm','fi','co'],B=righe.filter(r=>K.some(k=>r[k]!=null)),new1=[...B].reverse();
  const xs=[0,152,208,276,344,412,480,R];
  const row=r=>[mm(r.d),it(r.kg,1),r.kg!=null?it(r.kg/(altezza/100)**2,2):'',...K.slice(1).map(k=>it(r[k],1))];
  if(B.length){table([['Data'],['Peso|(kg)',xs[1]],['B.M.I.',xs[2]],['Circonf.|Torace (cm)',xs[3]],['Circonf.|Vita (cm)',xs[4]],['Circonf.|Addome (cm)',xs[5]],['Circonf.|Fianchi (cm)',xs[6]],['Circonf.|Coscia (cm)',xs[7]]],new1.map(row));
   const df=k=>{const v=B.filter(r=>r[k]!=null);if(v.length<2)return'';const d=Math.round((v.at(-1)[k]-v[0][k])*10)/10;return(d>0?'+':'')+it(d,1)};
   if(B.length>1){y-=8;text('Differenza',L,y+11,{z:9.5});K.forEach((k,i)=>text(df(k),xs[i?i+2:1],y+11,{z:9.5,al:'r'}));y+=26}}
  else{text('Nessuna misura registrata.',L,y+10,{z:10});y+=30}
  const P=B.filter(r=>r.kg!=null);
  if(P.length){need(230);const top=y+6,h=205;c+=`.6 w .7 .7 .7 RG ${L} ${f(H-top-h)} ${R-L} ${h} re S\n`;
   text('Peso (kg)',W/2+6,top+18,{z:10,al:'c'});
   const a=Math.floor(Math.min(...P.map(p=>p.kg))-1),b=Math.ceil(Math.max(...P.map(p=>p.kg))+1),x0=L+42,x1=R-24,y0=top+h-48,y1=top+30,t=d=>{const[A,m,g]=d.split('-');return Date.UTC(A,m-1,g)},ta=t(P[0].d),tb=t(P.at(-1).d);
   const X=d=>tb===ta?(x0+x1)/2:x0+12+(t(d)-ta)/(tb-ta)*(x1-x0-24),Y=v=>y0-(v-a)/(b-a)*(y0-y1),st=Math.max(1,Math.ceil((b-a)/6));
   for(let v=a;v<=b;v+=st){line(x0,Y(v),x1,Y(v),.4,.85);text(v,x0-6,Y(v)+3,{z:8,al:'r'})}line(x0,y1,x0,y0,1,.3);line(x0,y0,x1,y0,1,.3);
   let lx=-99;P.forEach((p,i)=>{const x=X(p.d);line(x,y0,x,y0+3,.8,.3);if(x-lx>24){text(gg(p.d),x+3,y0+12,{z:7.5,rot:30});lx=x}});
   c+='1.2 w .114 .247 .82 RG '+P.map((p,i)=>`${f(X(p.d))} ${f(H-Y(p.kg))} ${i?'l':'m'}`).join(' ')+' S\n';col(.114,.247,.82);
   for(const p of P){const x=X(p.d),yy=H-Y(p.kg),r=2.8,k=r*.552;c+=`${f(x+r)} ${f(yy)} m ${f(x+r)} ${f(yy+k)} ${f(x+k)} ${f(yy+r)} ${f(x)} ${f(yy+r)} c ${f(x-k)} ${f(yy+r)} ${f(x-r)} ${f(yy+k)} ${f(x-r)} ${f(yy)} c ${f(x-r)} ${f(yy-k)} ${f(x-k)} ${f(yy-r)} ${f(x)} ${f(yy-r)} c ${f(x+k)} ${f(yy-r)} ${f(x+r)} ${f(yy-k)} ${f(x+r)} ${f(yy)} c f\n`}
   col(0,0,0);y=top+h+24}
  if(corpo?.length){need(90);text('Composizione corporea',L,y,{z:12,b:1});y+=18;table([['Data'],['Massa|grassa (%)',190],['Massa|grassa (kg)',275],['Massa|magra (kg)',360],['Massa|muscolare (kg)',455],['Metodo',R]],[...corpo].reverse().map(r=>[mm(r.d),it(r.g,1),it(r.fat,1),it(r.lean,1),it(r.mu,1),r.src]));text('Stima: da girovita, collo e altezza. Bilancia: valore della bilancia impedenziometrica.',L,y+2,{z:8});y+=26}
  const T=righe.filter(r=>['kp','fp','pl'].some(k=>r[k]!=null));
  if(T.length){need(80);text('Prove di forza',L,y,{z:12,b:1});y+=18;table([['Data'],['Flessioni di fila|sulle ginocchia',250],['Flessioni di fila|complete',390],['Plank|(secondi)',R]],[...T].reverse().map(r=>[mm(r.d),r.kp??'',r.fp??'',r.pl??'']))}
  if(riepilogo?.length){need(36+riepilogo.length*15);y+=14;text('Obiettivo e allenamento',L,y,{z:12,b:1});y+=17;for(const s of riepilogo){text(s,L,y,{z:10});y+=15}}
  end();
  const N=pages.length,o=['<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Count ${N} /Kids [${pages.map((_,i)=>`${5+i*2} 0 R`).join(' ')}] >>`,...['Helvetica','Helvetica-Bold'].map(n=>`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`)];
  pages.forEach((p,i)=>{c=p;text(gg(oggi),L,H-28,{z:9});text(`Pagina ${i+1} di ${N}`,R,H-28,{z:9,al:'r'});o.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+i*2} 0 R >>`,`<< /Length ${c.length} >>\nstream\n${c}\nendstream`)});
  let s='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const at=[];o.forEach((b,i)=>{at.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`});const xr=s.length;
  s+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${o.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  return Uint8Array.from(s,ch=>ch.charCodeAt(0))};
}
