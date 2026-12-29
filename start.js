/* Türsteher. Mit dem persönlichen Link (#k=…) geht es überall sofort auf, ohne Anmeldung und ohne Claude.
   Der Schlüssel steht nur im Teil hinter dem #, den kein Server zu sehen bekommt. Danach merkt ihn sich das Gerät. */
/* Beim Öffnen fliegen Glasscherben zum Bild des Schützen zusammen (himmel.js). Die App führt dasselbe Bild nahtlos weiter, darum merkt sich die Tür, wie weit es ist. Braucht die Tür dich, rückt es nach oben und macht Platz. */
const Scherben=(()=>{const cv=document.getElementById('hi');if(!cv||!window.Himmel)return{platz(){},merk(){}};const H=Himmel(cv),t0=Date.now(),zeit=()=>(Date.now()-t0)/1000;let soll=0,k=0;const bild=()=>{if(!cv.isConnected||document.getElementById('hi')!=cv)return;requestAnimationFrame(bild);k+=(soll-k)*.08;const t=zeit(),W=H.W,Y=H.H,s=Math.min(W*.418,Y*.30);H.zeich({t,w:himmelW(t),y:Y*(.44-.20*k),s:s*(1-.30*k),h:1-.15*k})};bild();
return{platz(n){soll=n?1:0;document.body.classList.toggle('still',!n)},merk(){try{sessionStorage.setItem('himmel',String(Math.round(Math.max(t0,Date.now()-6000))))}catch(e){}}}})();
/* Zweite App im Unterordner: window.TUER={name,oben} sagt, wie sie heißt und wo die gemeinsamen Dateien liegen */
(async()=>{const TU=window.TUER||{},NAME=TU.name||'Chiron',OBEN=TU.oben||'',$=i=>document.getElementById(i),N=navigator,zeig=(t,p='',{ja,jaT,nein,neinT,wege,feld,ein,still}={})=>{Scherben.platz(!still);$('kf').hidden=!ein;$('t').textContent=t;$('p').textContent=p;$('p').hidden=!p;$('w').hidden=!wege;$('f').hidden=!feld;if(feld)$('f').textContent=feld;for(const[e,f,x]of[[$('b'),ja,jaT],[$('c'),nein,neinT]]){e.hidden=!f;e.textContent=x||'';e.onclick=f||null}};
const ios=/iP(hone|ad|od)/.test(N.userAgent),app=window.__nativ||N.standalone||matchMedia('(display-mode: standalone)').matches,aus=t=>/(?:^|[#&?]k=|\s)([\w-]{128})(?![\w-])/.exec(String(t).trim())?.[1];
if(!window.crypto?.subtle||!window.indexedDB)return zeig('Dieser Browser kann das nicht.','Öffne die Adresse in Safari.');
const dienstDa='serviceWorker'in N,inApp=ios&&!window.__nativ&&!app&&!/Safari\//.test(N.userAgent);
/* Ohne Hintergrunddienst entschlüsselt die Seite selbst */
const selbst=async()=>{if(!window.Direkt)await new Promise((j,n)=>{const e=document.createElement('script');e.src=OBEN+'direkt.js';e.onload=()=>{window.Direkt=Direkt;j()};e.onerror=()=>n(Error('netz'));document.head.append(e)});return window.Direkt(await Kern.paar())};
/* Der Schlüssel muss in der Adresse stehen, wenn das iPhone das Symbol anlegt: Dort merkt es sich genau diese Adresse */
const adresse=k=>{document.querySelector('link[rel=manifest]')?.remove();history.replaceState(null,'','./#k='+k)};
addEventListener('hashchange',()=>{if(aus(location.hash))location.reload()});
let bereit=null;const dienst=()=>bereit||(bereit=(async()=>{const r=await N.serviceWorker.register('sw.js');await N.serviceWorker.ready;if(!N.serviceWorker.controller)await new Promise(j=>{N.serviceWorker.addEventListener('controllerchange',j,{once:true});setTimeout(j,3000)});r.update().catch(()=>{});return r})());
const frage=async()=>{const r=await dienst();return new Promise(j=>{const s=r.active||N.serviceWorker.controller,h=e=>{N.serviceWorker.removeEventListener('message',h);j(e.data)};N.serviceWorker.addEventListener('message',h);s.postMessage('pruefe');setTimeout(()=>j({ok:false,w:'zeit'}),20000)})};
let ziel=/k=/.test(location.hash)?'':location.hash;if(!/^#[^=&]{1,80}$/.test(ziel))ziel='';
const los=async()=>{zeig(NAME+' öffnet sich.','',{still:1});const e=dienstDa?await frage().catch(()=>({ok:false,w:'dienst'})):{ok:false,w:'dienst'};
if(!e.ok&&/dienst|zeit/.test(e.w||''))try{Scherben.merk();if(await selbst())return}catch(x){e.w=/operation|decrypt/i.test(String(x?.name)+x?.message)?'schluessel':'fetch'}
if(e.ok){Scherben.merk();return location.replace('j/'+ziel)}if(N.onLine===false||/zeit|fetch|load|netz|kein paket|fehlt/i.test(e.w||''))return zeig('Keine Verbindung.','Beim ersten Mal brauche ich Internet.',{ja:los,jaT:'Nochmal'});sperre('Dieser Code passt nicht mehr.')};
const nimm=async t=>{let k=aus(t);if(!k){const c=String(t).toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length!=10)return sperre('Das sind nicht zehn Zeichen.');zeig('Einen Moment.');try{k=await Kern.kurz(c)}catch(e){return sperre(/fetch|load|netz/i.test(e?.message||'')?'Keine Verbindung.':'Der Code stimmt nicht.')}}await Kern.nimm(k);if(ios)adresse(k);ziel='';if(ios&&!app&&!inApp)return heim();los()};
/* Kurzer Code zum Abtippen. Er steht nur in der privaten Seite in Claude */
function sperre(t='Dein Code?'){zeig(t,'Zehn Zeichen. Er steht in Claude unter „auf den Home-Bildschirm“.',{ja:()=>nimm($('kc').value),jaT:'Aufschließen',nein:code,neinT:'Ich habe keinen Code',ein:1})}
/* Ohne Link: Das Gerät macht sich einen eigenen Schlüssel und zeigt nur den öffentlichen Code */
async function code(){const p=await Kern.paar(true);const k=async()=>{try{await N.clipboard.writeText(p.code)}catch(e){getSelection().selectAllChildren($('f'))}$('b').textContent='Kopiert. Nochmal prüfen';$('b').onclick=los};zeig('Das ist dein Gerätecode.','Schick ihn Chiron im Chat. Er ist kein Geheimnis.',{feld:p.code,ja:k,jaT:'Code kopieren',nein:()=>sperre(),neinT:'Zurück'})}
$('kf').onsubmit=e=>{e.preventDefault();nimm($('kc').value)};$('kc').oninput=()=>{const e=$('kc');if(aus(e.value))return nimm(e.value);const c=e.value.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,10);e.value=c.length>5?c.slice(0,5)+' '+c.slice(5):c;if(c.length==10)nimm(c)};
const heim=()=>{zeig('Leg mich auf deinen Home-Bildschirm.','',{wege:1,ja:los,jaT:'Erst mal hier öffnen'});if(dienstDa)frage().catch(()=>{})};
try{N.storage?.persist?.();const k=aus(location.hash);if(k)await Kern.nimm(k);const link=k||await Kern.lies('link').catch(()=>null);
if(ios&&!app&&!inApp&&link&&(k||/[?&]heim\b/.test(location.search))){adresse(link);return heim()}
const p=await Kern.paar();if(!p)return sperre();los()}catch(e){zeig('Das hat nicht geklappt.',String(e?.message||e),{ja:()=>location.reload(),jaT:'Nochmal'})}})();
