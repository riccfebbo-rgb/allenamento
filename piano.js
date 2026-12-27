// Contenuto del piano: esercizi e sedute.
// START è un lunedì. Per spostare il piano basta cambiare queste due date: test e misure seguono.
// FIRST è il giorno in cui si fa la prima seduta (test): di solito START, qui la domenica prima.
const START='2026-12-28',END='2027-02-21',FIRST='2026-12-27';
const EX={
 march:{n:'Marcia a ginocchia alte',p:'march',t:'Ginocchia all’altezza del bacino, braccia che accompagnano.'},
 arms:{n:'Cerchi con le braccia',p:'arms',t:'Ampi e lenti, 5 in avanti e 5 indietro.'},
 squat:{n:'Squat',p:'squat',t:'Talloni a terra, ginocchia nella direzione dei piedi.',e:'Scendi solo a metà.',x:'Talloni che si staccano: scendi un po’ meno.'},
 squatl:{n:'Squat lento',p:'squat',t:'Scendi in 3 secondi, fermati 1 secondo in basso, talloni a terra.',h:'Scendi in 4 secondi e resta 2 secondi in basso.',e:'Scendi solo a metà.',x:'Rimbalzo in basso: fermati davvero, poi risali.'},
 gbridge:{n:'Ponte per i glutei',p:'gbridge',t:'Spingi con i talloni e stringi i glutei in alto.'},
 inch:{n:'Da in piedi a plank',p:'inch',t:'Cammina con le mani fino al plank e torna su.',e:'Piega di più le ginocchia e fermati prima del plank.'},
 kp:{n:'Flessioni sulle ginocchia',p:'kp',t:'Corpo dritto dalle ginocchia alla testa, petto vicino a terra.',e:'Fermati a metà discesa.',x:'Bacino che resta in alto: porta giù petto e bacino insieme.'},
 elb:{n:'Spinte dei gomiti da supino',p:'elb',t:'Sdraiato sulla schiena, gomiti vicini ai fianchi. Premi i gomiti a terra e solleva la parte alta della schiena.',h:'Resta 3 secondi in alto.',e:'Solleva solo le scapole.',x:'Collo che tira: guarda il soffitto e spingi solo con i gomiti.'},
 row:{n:'Rematore con l’elastico',p:'row',t:'Elastico sotto i piedi, un capo per mano. Busto inclinato in avanti e schiena piatta: tira i gomiti indietro verso i fianchi, poi torna lento.',h:'Busto inclinato, schiena piatta. Resta 2 secondi con i gomiti ai fianchi e torna in 3 secondi.',e:'Tieni i piedi più vicini: l’elastico tira meno. Se invece superi 15 ripetizioni facili, allargali.',x:'Schiena curva o strappi: tieni il petto aperto e muovi solo le braccia.',s:'Con le scarpe, elastico sotto la metà del piede. Prima controlla che non abbia tagli, e non alzare i piedi mentre è teso.'},
 pike:{n:'Pike push-up',p:'pike',t:'Ginocchia piegate, bacino in alto. Scendi solo a metà e risali.',h:'Scendi finché la testa è vicina a terra, tra le mani.',e:'Resta fermo in alto 15 secondi, braccia tese. Se ti gira la testa, siediti e passa al prossimo.',x:'Gomiti larghi: puntali indietro, a circa 45 gradi.'},
 swim:{n:'Nuotatore a pancia in giù',p:'swim',t:'Petto poco sollevato, braccia da avanti ai fianchi, lentamente.',e:'Tieni la fronte a terra e muovi solo le braccia.',x:'Collo piegato indietro: guarda il pavimento.'},
 plank:{n:'Plank sui gomiti',p:'plank',sec:1,t:'Glutei stretti, bacino in linea.',h:'Resta 45-60 secondi, oppure solleva un piede alla volta.',e:'Appoggia le ginocchia.',x:'Zona lombare che cede: chiudi la serie lì.'},
 climb:{n:'Mountain climber lenti',p:'climb',t:'Un ginocchio alla volta verso il petto, senza saltare.',e:'Porta il ginocchio solo a metà strada.',x:'Bacino che sale: tieni le spalle sopra le mani.'},
 lunge:{n:'Affondi indietro',p:'lunge',side:'per gamba',t:'Passo lungo, busto alto, ginocchio dietro vicino a terra.',h:'Scendi in 3 secondi e resta 2 secondi in basso.',e:'Scendi solo a metà.',x:'Passo corto: allungalo finché il tallone davanti resta a terra.'},
 rdl1:{n:'Stacco su una gamba',p:'rdlk',hp:'rdl1',side:'per gamba',t:'Peso sul piede davanti, punta dell’altro appoggiata dietro. Busto in avanti con la schiena piatta, poi risali.',h:'Stacca il piede dietro e portalo indietro, in linea con il busto. Scendi in 3 secondi.',e:'Scendi solo a metà con il busto.',x:'Bacino che ruota: tieni i fianchi rivolti al pavimento.'},
 sbridge:{n:'Ponte su una gamba',p:'sbridge',side:'per gamba',t:'Pausa di 1 secondo in alto.',e:'Tieni a terra tutti e due i piedi.',x:'Bacino storto: tieni i fianchi alla stessa altezza.'},
 dead:{n:'Dead bug',p:'dead',side:'per lato',t:'Braccio e gamba opposti, zona lombare sempre a terra.',e:'Muovi solo le gambe.',x:'Schiena che si inarca: allunga meno la gamba.'},
 sqh:{n:'Squat fermo a metà',p:'sqh',sec:1,t:'Scendi a metà squat e resta fermo, peso sui talloni.',h:'Scendi finché le cosce sono quasi parallele al pavimento.',e:'Resta un po’ più in alto.',x:'Schiena curva: tieni il petto alto.'},
 lungec:{n:'Affondi indietro alternati',p:'lunge',t:'Una gamba per volta, busto alto.',e:'Scendi solo a metà.'},
 wlift:{n:'Superman con tirata',p:'wlift',t:'A pancia in giù, petto poco sollevato. Tira i gomiti verso i fianchi e stringi le scapole.',h:'Resta 3 secondi con i gomiti ai fianchi.',e:'Tieni il petto a terra e muovi solo le braccia.',x:'Collo piegato indietro: guarda il pavimento.'},
 burpee:{n:'Burpee senza salto',p:'burpee',t:'Mani a terra, un piede indietro alla volta fino al plank, poi torna in piedi.',e:'Fermati con le mani a terra e rialzati, senza plank.'},
 taps:{n:'Plank toccando le spalle',p:'taps',t:'Una mano alla spalla opposta, bacino fermo.',e:'Appoggia le ginocchia.'},
 push:{n:'Flessioni complete',p:'push',t:'Gambe tese, corpo in linea, petto vicino a terra.',h:'Scendi in 3 secondi e resta 1 secondo in basso.',e:'Quando non ne fai più, finisci sulle ginocchia.',x:'Bacino che cede: stringi i glutei.'},
 neg:{n:'Flessioni, discesa a gambe tese',p:'neg',t:'Scendi in 4 secondi a gambe tese, appoggia le ginocchia e risali da lì.',h:'Scendi in 5-6 secondi.',e:'Fai anche la discesa sulle ginocchia.',x:'Bacino che cede: se succede, chiudi la serie.'},
 split:{n:'Split squat',p:'split',side:'per gamba',t:'Piedi fermi, scendi in verticale.',h:'Scendi in 3 secondi e resta 2 secondi in basso.',e:'Scendi solo a metà.',x:'Busto in avanti: guarda dritto davanti a te.'},
 side:{n:'Plank laterale',p:'side',sec:1,side:'per lato',two:1,t:'Anche alte, ginocchio a terra se serve.',e:'Appoggia il ginocchio in basso.',x:'Spalla davanti al gomito: tienila sopra.'},
 chest:{n:'Stretching per il petto',p:'chest',t:'Intreccia le mani dietro la schiena, apri il petto e allontana le mani.'},
 hipL:{n:'Stretching per l’anca, primo lato',p:'hip',t:'Ginocchio dietro a terra, porta avanti il bacino.'},
 hipR:{n:'Stretching per l’anca, altro lato',p:'hip',t:'Ginocchio dietro a terra, porta avanti il bacino.'},
 calfL:{n:'Stretching per il polpaccio, primo lato',p:'calf',t:'Mani e piedi a terra, bacino in alto. Un tallone giù, l’altro ginocchio piegato.'},
 calfR:{n:'Stretching per il polpaccio, altro lato',p:'calf',t:'Mani e piedi a terra, bacino in alto. Un tallone giù, l’altro ginocchio piegato.'}
};
const LV=[0,{n:'Flessioni sulle ginocchia',p:'kp',t:EX.kp.t},{n:'Flessioni sulle ginocchia, lente',p:'kp',t:'Scendi in 4 secondi, corpo dritto.'},{n:'Discesa a gambe tese, risalita sulle ginocchia',p:'neg',t:'Scendi in 4 secondi a gambe tese, appoggia le ginocchia e risali.'},{n:'Prime 2-3 complete, poi sulle ginocchia',p:'push',t:'In ogni serie inizia con 2-3 flessioni complete, poi finisci sulle ginocchia.'},{n:'Flessioni complete',p:'push',t:'A terra, anche solo 3-5 per serie.'}];
// alt = esercizio a corpo libero al posto del rematore, se manca l'elastico
const DAY={
 1:{id:'A',n:'Parte alta',d:'Petto, schiena, spalle e addome',w:'In stanza',alt:['elb',4,15,20,45],ex:[['kp',4,8,12,75],['row',4,12,15,60],['pike',3,6,8,75],['swim',3,12,12,45],['plank',3,30,30,45]],fin:{e:'climb',r:6,w:30,p:30}},
 2:{id:'B',n:'Gambe e addome',d:'Gambe, glutei e addome',w:'In stanza',plus:1,ex:[['squatl',4,12,15,60],['lunge',3,8,12,60],['rdl1',3,8,12,45],['sbridge',2,12,15,30],['dead',2,8,10,30]],fin:{e:'march',r:5,w:40,p:20}},
 4:{id:'C',n:'Circuito',d:'Tutto il corpo, a ritmo continuo',w:'In stanza',alt:['wlift'],circ:['squat','kp','lungec','row','burpee','taps']},
 6:{id:'D',n:'Forza completa',d:'Tutto il corpo, con un finale a ritmo vivo',w:'A casa',alt:['wlift',4,15,20,45],ex:[['neg',4,4,6,90],['split',4,10,12,75],['row',4,12,15,60],['side',3,20,30,30]],fin:{e:'march',r:4,w:40,p:20}}
};
// primo lunedì: test di forza guidato, poi parte alta leggera con poche flessioni, perché il test ne ha già chieste tante
const DAY0={id:'0',n:'Test e prima seduta',d:'Petto, schiena e addome',w:'In stanza',alt:['elb',4,15,20,45],ex:[['row',3,12,15,60],['kp',2,6,8,75],['swim',3,12,12,45],['dead',2,10,10,45]]};
const TEST=[['kp','Flessioni sulle ginocchia','kp','Quante ne fai di fila con buona tecnica. Fermati quando il corpo non resta dritto.'],['fp','Flessioni complete','push','Quante ne fai di fila a gambe tese. Anche zero va bene.'],['pl','Plank sui gomiti','plank','Quanti secondi resti in linea. Fermati appena il bacino cede.']];
const CIRC=[0,[3,40,20],[4,40,20],[4,45,15],[4,45,15],[5,40,20],[5,40,20],[5,45,15],[3,40,20]];
const PHASE=[['1-2',[0,13],'Settimana 1 più leggera, con circuito da 3 giri. Dalla 2 schede complete. Sempre 2-3 ripetizioni di margine.'],['3-4',[14,27],'Una serie in più nei primi esercizi, e nel circuito arrivano i burpee senza salto. Circuito 45 s di lavoro e 15 di pausa.'],['5-6',[28,41],'Serie come all’inizio, ma varianti più difficili e 1-2 ripetizioni di margine. Circuito da 5 giri.'],['7',[42,48],'Come 5-6, con 15 secondi di recupero in meno.'],['8',[49,55],'Metà delle serie, poi test finale sabato.']];
const phase=w=>w<3?0:w<5?1:w<7?2:w<8?3:4;
const SAFE=['Dopo una lunga pausa, una visita dal medico prima di iniziare è una buona idea. È necessaria se hai pressione alta, problemi cardiaci o prendi farmaci.','Fermati e chiama subito il 112 per dolore al petto, svenimento o fiato corto che non passa a riposo.','L’indolenzimento per 2-3 giorni è normale. Con un dolore acuto a un’articolazione, salta l’esercizio.','Allenati su un pavimento che non scivola, a piedi nudi o con le scarpe, mai con i soli calzini.','Con l’elastico usa sempre le scarpe. Controllalo prima di ogni seduta: se ha tagli o crepe, non usarlo. Tienilo sotto la metà del piede e non fissarlo a porte o mobili.'];
