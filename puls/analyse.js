/* Tiefe Analyse: Nacht, Bereitschaft, Einheiten. Eine Rechnung für App, Hintergrundabruf und Briefing.
   Jede Aussage kommt aus gemessenen Werten. Wo das Band nur schätzt oder nichts liefert, steht das dabei. */
(function(G){
const med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);const n=a.length;return n?n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2:null},mit=a=>{a=a.filter(v=>v!=null&&isFinite(v));return a.length?a.reduce((s,v)=>s+v,0)/a.length:null},sd=a=>{const m=mit(a);return m==null||a.length<3?null:Math.sqrt(mit(a.map(v=>(v-m)**2)))},r1=v=>Math.round(v*10)/10,de=(v,n=0)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:0,maximumFractionDigits:n});
const p2=n=>String(n).padStart(2,'0'),uhr=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(m/60|0)+':'+p2(m%60)},minv=t=>{const[a,b]=String(t).split(':').map(Number);return a*60+b},abend=m=>m<720?m+1440:m,std=m=>`${Math.floor(m/60)} h${Math.round(m%60)?' '+Math.round(m%60)+' min':''}`;

/* ---------- Nacht ---------- */
/* N: {d,von,bis,h,tief,leicht,rem,wach,mal,punkte,puls,atem,spo,stress,hrv:{v,hoch,woche,band},bb:{plus,auf},k:{p,h,b}}, V: frühere Nächte in derselben Form (nur Summen) */
const SOLL={tief:[16,33],rem:[21,31],leicht:[30,64]};
function nacht(N,V=[]){if(!N?.h)return null;V=V.filter(n=>n.d<N.d&&n.h).slice(-28);const m=k=>med(V.map(n=>n[k])),sch=N.h*60,bett=sch+(N.wach||0),eff=Math.round(sch/bett*100),ant={tief:Math.round(N.tief/sch*100),rem:Math.round(N.rem/sch*100),leicht:Math.round(N.leicht/sch*100)};
const L7=[...V.slice(-6),N],mitte=n=>(abend(minv(n.von))+abend(minv(n.bis))+(minv(n.bis)>720?0:0))/2,takt=L7.length>3?Math.round(sd(L7.map(mitte))):null,schuld=L7.length>3?Math.max(0,r1(L7.reduce((s,n)=>s+(8-n.h),0))):null;
const norm={h:m('h'),tief:m('tief'),rem:m('rem'),leicht:m('leicht'),wach:m('wach'),puls:m('puls'),ruhe:m('ruhe'),hrv:med(V.map(n=>n.hv)),von:med(V.map(n=>n.von&&abend(minv(n.von)))),punkte:m('punkte')};
/* Kurven: wo lag das Pulstief, wo sprang der Puls hoch, wie entwickelte sich die HRV */
const K=N.k||{},v0=abend(minv(N.von)),zeit=o=>uhr(v0+o),P=K.p||[],H=K.h||[];let tief=null,wellen=[];
if(P.length>20){const gl=P.map((q,i)=>[q[0],med(P.slice(Math.max(0,i-1),i+2).map(x=>x[1]))]),lo=gl.filter(q=>q[0]>=0&&q[0]<=bett).reduce((a,q)=>!a||q[1]<a[1]?q:a,null);if(lo)tief={um:zeit(lo[0]),v:lo[1],teil:lo[0]/bett};
let an=null;const zu=()=>{if(an&&(an.bis-an.o>=4||an.v-an.um>=9))wellen.push(an);an=null};for(const[o,v]of gl){if(o<20||o>bett-10){zu();continue}const um=med(gl.filter(q=>Math.abs(q[0]-o)<=50&&q[0]>=0).map(q=>q[1]));if(v>=um+4.5){if(!an)an={o,bis:o,v,um};else{an.bis=o;if(v>an.v)an.v=v}}else if(an&&o-an.bis>7)zu()}zu();wellen=wellen.sort((a,b)=>(b.v-b.um)*(b.bis-b.o+4)-(a.v-a.um)*(a.bis-a.o+4)).slice(0,3).sort((a,b)=>a.o-b.o).map(w=>({um:zeit(w.o),von:Math.round(w.um),auf:Math.round(w.v),min:Math.max(2,w.bis-w.o),o:w.o,k:(w.v-w.um)*(w.bis-w.o+4)}))}
let hv=null;if(H.length>20){const c=H.at(-1)[0]/2,a=mit(H.filter(q=>q[0]<c).map(q=>q[1])),b=mit(H.filter(q=>q[0]>=c).map(q=>q[1]));hv={erst:Math.round(a),dann:Math.round(b)}}
const gut=[],ach=[],was=[];
/* Dauer */if(N.h>=8)gut.push(`${std(sch)} geschlafen, mitten in den 8 bis 10 Stunden für dein Alter`);else if(N.h>=7)(N.h>=7.6?gut:ach).push(`${std(sch)} geschlafen, dein Minimum von 7 ist drin, zum Ziel von 8 fehlen ${Math.round((8-N.h)*60)} min`);else ach.push(`nur ${std(sch)} Schlaf, unter 7 Stunden bremst das Training und Lernen`);
/* Tiefschlaf */if(ant.tief>=SOLL.tief[0])gut.push(`${N.tief} min tief, das sind ${ant.tief} %${norm.tief&&Math.abs(N.tief-norm.tief)>=12?`, ${Math.abs(Math.round(N.tief-norm.tief))} min ${N.tief>norm.tief?'mehr':'weniger'} als sonst`:''}`);else ach.push(`${N.tief} min tief, nur ${ant.tief} % der Nacht`);
if(ant.rem<SOLL.rem[0])ach.push(`${N.rem} min REM, das sind ${ant.rem} %, gut wären ab ${SOLL.rem[0]} %`);else gut.push(`${N.rem} min REM, ${ant.rem} %`);
if(N.wach>=40||N.mal>=3)ach.push(`${N.wach} min wach${N.mal?`, ${N.mal}-mal länger`:''}${norm.wach!=null?`, sonst ${Math.round(norm.wach)}`:''}`);else gut.push(`nur ${N.wach} min wach, Effizienz ${eff} %`);
if(N.hrv?.v&&N.hrv.band)(N.hrv.v<N.hrv.band[0]?ach:gut).push(N.hrv.v<N.hrv.band[0]?`HRV ${N.hrv.v} ms, unter deinem Band ${N.hrv.band[0]} bis ${N.hrv.band[1]}`:N.hrv.v>N.hrv.band[1]?`HRV ${N.hrv.v} ms, über deinem Band`:`HRV ${N.hrv.v} ms, sauber in deinem Band ${N.hrv.band[0]} bis ${N.hrv.band[1]}`);
if(N.puls&&norm.puls&&N.puls>=norm.puls+4)ach.push(`Nachtpuls ${N.puls}, das sind ${Math.round(N.puls-norm.puls)} über normal`);
if(tief?.teil>.72)ach.push(`dein Puls war erst um ${tief.um} am tiefsten, oft ein Zeichen für spätes Essen, Wärme oder einen harten Tag`);
if(takt!=null&&takt>50)ach.push(`deine Schlafmitte schwankt um ${takt} min`);
/* Was tun: höchstens zwei Dinge, das Wichtigste zuerst */
const spaet=norm.von!=null&&abend(minv(N.von))-norm.von>45;
if(N.h<7)was.push('heute alles Harte streichen oder locker machen, Mittagsschlaf 45 bis 90 min ist erlaubt');
if(N.wach>=40)was.push('heute Abend Zimmer auf 18 Grad, nach 21 Uhr nur noch wenig trinken');
if(ant.rem<SOLL.rem[0])was.push('morgen ohne Wecker ausschlafen, REM liegt vor allem in den letzten Stunden der Nacht');
if(spaet)was.push(`eine Stunde früher ins Bett, sonst liegst du bei ${uhr(norm.von)}`);
if(!was.length)was.push('genau so weiter, gleiche Bettzeit heute Abend');
const note=N.punkte||null,ton=N.h<6.5||note&&note<60?2:N.wach>=45||N.h<7||note&&note<80?1:0;
return{ant,eff,norm,takt,schuld,tief,wellen,hv,gut,ach,was:was.slice(0,2),ton,titel:ton==2?'kurze nacht':ton?(N.wach>=40?'lang, aber unruhig':'geht so'):N.h>=8?'starke nacht':'gute nacht',n:V.length}}

/* ---------- Bereitschaft: fünf Bausteine, jeder 0 bis 100, nur aus dem, was da ist ---------- */
function bereit(N,A,V=[],E=[]){const T=[],kl=(x,a,b)=>Math.max(a,Math.min(b,x)),add=(n,p,t,g)=>T.push({n,p:Math.round(kl(p,0,100)),t,g});if(N?.h){add('schlaf',(N.h-4.5)/3.7*100,std(N.h*60),.30);const l3=[...V.slice(-2).map(n=>n.h),N.h];if(l3.length>2){const m=mit(l3);add('letzte 3 nächte',(m-5)/3*100,std(m*60)+' im schnitt',.15)}}
if(N?.hrv?.v&&N.hrv.band){const[a,b]=N.hrv.band,v=N.hrv.v;add('hrv',v<a?70-(a-v)*5:v>b?88:100-Math.abs(v-(a+b)/2)/(b-a)*24,`${v} ms, band ${a}–${b}`,.25)}
if(N?.puls&&A?.norm?.puls){const d=N.puls-A.norm.puls;add('nachtpuls',90-d*9,`${N.puls}, normal ${Math.round(A.norm.puls)}`,.12)}
const B=last(E,N?.d);if(B.q)add('belastung',B.q<=1.05?92:92-(B.q-1.05)*110,`7 tage ${Math.round(B.w)} zu ${Math.round(B.m)}`,.18);
if(!T.length)return null;const g=T.reduce((s,t)=>s+t.g,0),v=Math.round(T.reduce((s,t)=>s+t.p*t.g,0)/g);return{v,T,last:B,wort:v>=75?'bereit':v>=55?'mit gefühl':'schonen',schwach:[...T].sort((a,b)=>a.p-b.p)[0]}}
/* Belastung: Summe der letzten 7 Tage gegen den Wochenschnitt der letzten 28 */
function last(E,d){const h=d?new Date(d+'T12:00'):new Date,alt=e=>(h-new Date(e.d+'T12:00'))/864e5,L=E.filter(e=>e.tl&&alt(e)>=0&&alt(e)<28),w=L.filter(e=>alt(e)<7).reduce((s,e)=>s+e.tl,0),m=L.reduce((s,e)=>s+e.tl,0)/4;return{w,m,q:L.length>5&&m>0?r1(w/m*10)/10:null}}

/* ---------- Einheit: aus den Sekundenwerten ---------- */
/* S: [[sekunde, puls, meter|null], …] einmal pro Sekunde oder dünner, z: untere Grenzen der Zonen 1 bis 5 */
function sekunden(S,z=[102,122,142,162,183]){S=S.filter(s=>s[1]>30&&s[1]<235);if(S.length<120)return null;const t0=S[0][0],D=S.at(-1)[0]-t0,av=(a,b)=>mit(S.filter(s=>s[0]-t0>=a&&s[0]-t0<b).map(s=>s[1]));
/* Optische Sensoren hängen am Anfang manchmal minutenlang zu tief und springen dann. Das würde den Schnitt fälschen */
let sprung=0;for(let t=170;t<Math.min(D*.35,600);t+=5){const v=av(t-60,t-12),n=av(t+15,t+60),n5=av(t+60,t+300);if(v&&n&&n5&&n-v>=26&&n5>=n-7&&v<n5*.80){sprung=t;break}}if(sprung)while(sprung<D*.4&&av(sprung,sprung+10)<av(sprung+60,sprung+240)-6)sprung+=5;
const ein=Math.max(sprung,Math.min(300,D*.15)),G=S.filter(s=>s[0]-t0>=sprung),R=S.filter(s=>s[0]-t0>=ein),hz=(ein+D)/2,a=mit(R.filter(s=>s[0]-t0<hz).map(s=>s[1])),b=mit(R.filter(s=>s[0]-t0>=hz).map(s=>s[1]));
const Z=[0,0,0,0,0];for(let i=1;i<G.length;i++){const dt=Math.min(5,G[i][0]-G[i-1][0]),k=z.filter(q=>G[i][1]>=q).length;if(k)Z[k-1]+=dt}
const n=60,kurve=Array.from({length:n},(_,i)=>{const v=av(D*i/n,D*(i+1)/n);return v?Math.round(v):null});
/* Kilometer nur, wenn wirklich eine Strecke mitläuft */
const hatW=S.filter(s=>s[2]!=null),weg=hatW.length>60&&hatW.at(-1)[2]-hatW[0][2]>400,km=[];let ef=null;if(weg){let k=1,l=hatW[0];const m0=hatW[0][2];for(const s of hatW)if(s[2]-m0>=k*1000){km.push([Math.round(s[0]-l[0]),Math.round(mit(S.filter(q=>q[0]>=l[0]&&q[0]<s[0]).map(q=>q[1])))]);l=s;k++}
const tempo=(u,o)=>{const q=hatW.filter(s=>s[0]-t0>=u&&s[0]-t0<o);return q.length>9?(q.at(-1)[2]-q[0][2])/(q.at(-1)[0]-q[0][0]):null},v1=tempo(ein,hz),v2=tempo(hz,D);if(v1&&v2&&a&&b)ef=r1((v1/a-v2/b)/(v1/a)*100)}
return{dauer:Math.round(D),hf:Math.round(mit(S.map(s=>s[1]))),echt:Math.round(mit(G.map(s=>s[1]))),max:Math.max(...S.map(s=>s[1])),sprung:sprung?Math.round(sprung/60*10)/10:0,halb:[Math.round(a),Math.round(b)],drift:r1((b-a)/a*100),ef,z:Z.map(Math.round),kurve,km}}

/* X: Ergebnis von sekunden(), a: Einheit der App {t,km,min,hf,mx,te,tl,bb}, o: {max, plan, folge} */
function einheit(a,X,o={}){const max=o.max||203,hf=X?.echt||a.hf,pz=hf?Math.round(hf/max*100):null,S=[],gut=[],ach=[],was=[],lauf=a.t=='lauf',ruhig=lauf?150:140,Z=X?.z||a.zo,ges=Z?Z.reduce((s,v)=>s+v,0):0,hart=ges?(Z[3]+Z[4])/ges:0,mitte=ges?Z[2]/ges:0;
if(X?.sprung)S.push(`In den ersten ${Math.round(X.sprung)} min stand der Puls sehr tief und sprang dann in Sekunden hoch. Das war vermutlich der Sensor, nicht du. Danach lag er bei ${X.echt}, nicht bei ${a.hf||X.hf} wie im Schnitt angezeigt.`);
const art=pz==null?'':pz<70?'locker':pz<77?'zügig locker':pz<83?'im mittleren Bereich':pz<90?'an der Schwelle':'sehr hart';
if(pz!=null)S.push(`Mit ${pz} % deines Maximalpulses war das ${art}.`);
const lockerSoll=!o.plan||/locker|rekom|grundlage|ruhig|dauerlauf/i.test(o.plan);
if(pz!=null&&lockerSoll&&hf>ruhig+3){ach.push(`für locker war es ${hf-ruhig} Schläge zu hoch`);was.push(`${lauf?'beim nächsten lockeren Lauf':'bei der nächsten lockeren Einheit'} unter ${ruhig} bleiben, auch wenn es sich langsam anfühlt. So trainierst du die Grundlage und sparst dir die Frische für die harten Tage`)}else if(pz!=null&&lockerSoll)gut.push('wirklich locker geblieben, genau so wächst die Grundlage');
if(X&&X.dauer>1500){if(X.ef!=null){X.ef<5?gut.push(`Puls und Tempo blieben beisammen, nur ${de(Math.max(0,X.ef),1)} % auseinander, das zeigt gute Ausdauer`):ach.push(`Puls und Tempo liefen ${de(X.ef,1)} % auseinander, die Grundlage hat noch Luft`)}else if(X.drift>=5)ach.push(`der Puls stieg in der zweiten Hälfte von ${X.halb[0]} auf ${X.halb[1]}, das sind ${de(X.drift,1)} % mehr. Bei gleichem Tempo heißt das: Es wurde nach hinten raus anstrengender`);else if(X.drift>=3)S.push(`In der zweiten Hälfte stieg der Puls leicht von ${X.halb[0]} auf ${X.halb[1]}. Unter etwa 5 % ist das normal.`);else gut.push(`der Puls blieb stabil, ${X.halb[0]} und ${X.halb[1]} in den Hälften`)}
if(a.te?.[0]>=1)S.push(a.te[0]<2?'Trainingsreiz klein, das ist Erholung.':a.te[0]<3?`Trainingseffekt ${de(a.te[0],1)}: Das hält deine Ausdauer.`:a.te[0]<4?`Trainingseffekt ${de(a.te[0],1)}: Das verbessert deine Ausdauer.`:`Trainingseffekt ${de(a.te[0],1)}: ein starker Reiz, der zwei ruhige Tage danach braucht.`);
if(X?.km?.length>2){const s=X.km.map(k=>k[0]),f=Math.min(...s),l=Math.max(...s),t=v=>`${v/60|0}:${p2(Math.round(v%60))}`;S.push(`Schnellster Kilometer ${t(f)}, langsamster ${t(l)}.`)}
if(a.bb)S.push(`Gekostet hat es ${Math.abs(a.bb)} Punkte Body Battery.`);
/* Wirkung: die Nacht danach gegen das Übliche */
const F=o.folge;if(F?.n){const T=[];if(F.n.hrv?.v&&F.n.hrv.band)T.push(F.n.hrv.v<F.n.hrv.band[0]?`HRV danach ${F.n.hrv.v}, unter deinem Band`:`HRV danach ${F.n.hrv.v}, im Band`);if(F.n.puls&&F.norm?.puls)T.push(F.n.puls-F.norm.puls>=4?`Nachtpuls ${Math.round(F.n.puls-F.norm.puls)} höher`:'Nachtpuls normal');if(T.length){const ok=!/unter|höher/.test(T.join());S.push(`Die Nacht danach: ${T.join(', ')}. ${ok?'Dein Körper hat es gut verdaut.':'Er arbeitet noch daran, heute lieber ruhig.'}`)}}
return{pz,art,hart,mitte,S,gut,ach,was,titel:pz==null?'':lockerSoll&&hf>ruhig+3?'zu schnell für locker':art||'erledigt'}}

/* ---------- Gesprochen: kurze Sätze, erst die Aussage, dann die Zahl ---------- */
const uS=t=>{const[a,b]=t.split(':').map(Number);return b==0?`${a} Uhr`:b==30?`halb ${a%12+1}`:`${a} Uhr ${b}`},sS=m=>`${Math.floor(m/60)==1?'eine Stunde':Math.floor(m/60)+' Stunden'}${Math.round(m%60)?' '+Math.round(m%60):''}`;
function sprichNacht(N,A,B){if(!N||!A)return[];const S=[],s=N.h*60;S.push(A.ton==2?'Das war eine kurze Nacht.':A.ton?(N.wach>=40?'Du hast lange geschlafen, aber nicht ruhig.':'Die Nacht war mittelmäßig.'):'Das war eine richtig gute Nacht.');
S.push(`Eingeschlafen bist du um ${uS(N.von)}, wach um ${uS(N.bis)}. Das sind ${sS(s)} Schlaf.`);
S.push(`Tief geschlafen hast du ${N.tief} Minuten, das sind ${A.ant.tief} Prozent. ${A.ant.tief>=16?'In dieser Phase schüttet dein Körper am meisten Wachstumshormon aus, da werden die Muskeln repariert.':'Das ist wenig, die körperliche Reparatur kam zu kurz.'}`);
S.push(`Traumschlaf waren ${N.rem} Minuten, ${A.ant.rem} Prozent. ${A.ant.rem>=21?'Gut fürs Lernen, da sortiert dein Kopf, was gestern neu war.':'Das ist etwas wenig. Der meiste kommt in den letzten Stunden der Nacht, deshalb lohnt sich Ausschlafen.'}`);
if(N.wach>=25)S.push(`Wach warst du insgesamt ${N.wach} Minuten${A.norm.wach!=null&&N.wach>A.norm.wach+12?`, sonst sind es bei dir etwa ${Math.round(A.norm.wach)}`:''}.`);
const w=A.wellen?.[0]&&[...A.wellen].sort((a,b)=>b.k-a.k)[0];if(w)S.push(`Am unruhigsten war es gegen ${uS(w.um)}, da ging dein Puls von ${w.von} auf ${w.auf} hoch. Dort warst du vermutlich wach.`);
if(A.tief)S.push(`Dein ruhigster Moment war um ${uS(A.tief.um)}, mit ${A.tief.v} Schlägen. ${A.tief.teil<.6?'In der Mitte oder davor, das ist ein gutes Zeichen.':'Das kam spät. Oft liegt es an spätem Essen oder an einem harten Tag.'}`);
if(N.hrv?.v&&N.hrv.band)S.push(`Deine Herzfrequenzvariabilität lag bei ${N.hrv.v}, ${N.hrv.v<N.hrv.band[0]?`dein Normalbereich beginnt bei ${N.hrv.band[0]}. Dein Nervensystem ist noch angespannt.`:'im normalen Bereich. Dein Nervensystem hat sich erholt.'}`);
if(A.schuld>=3)S.push(`Über sieben Nächte fehlen dir ${de(A.schuld,1)} Stunden zu acht pro Nacht.`);
if(B)S.push(`Aus allem zusammen rechne ich dir ${B.v} von 100 Bereitschaft aus. ${B.v>=75?'Du kannst heute angreifen.':B.v>=55?'Fang an, und entscheide nach dem Einlaufen.':'Heute nichts Hartes.'}`);
S.push(`Mein Rat: ${A.was[0][0].toUpperCase()+A.was[0].slice(1)}.`);return S}
function sprichEinheit(a,E){return[...E.S,...E.gut.map(t=>t[0].toUpperCase()+t.slice(1)+'.'),...E.ach.map(t=>t[0].toUpperCase()+t.slice(1)+'.'),...E.was.slice(0,1).map(t=>'Mein Rat: '+t[0].toUpperCase()+t.slice(1)+'.')]}
const O={nacht,bereit,last,sekunden,einheit,sprichNacht,sprichEinheit,std,uhr,SOLL,med};if(typeof module!='undefined'&&module.exports)module.exports=O;else G.Analyse=O})(typeof globalThis!='undefined'?globalThis:this);
