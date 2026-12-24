/* Türsteher. Mit dem persönlichen Link (#k=…) geht es überall sofort auf, ohne Anmeldung und ohne Claude.
   Der Schlüssel steht nur im Teil hinter dem #, den kein Server zu sehen bekommt. Danach merkt ihn sich das Gerät. */
(async()=>{const $=i=>document.getElementById(i),N=navigator,zeig=(t,p='',{ja,jaT,nein,neinT,wege,feld}={})=>{$('t').textContent=t;$('p').textContent=p;$('p').hidden=!p;$('w').hidden=!wege;$('f').hidden=!feld;if(feld)$('f').textContent=feld;for(const[e,f,x]of[[$('b'),ja,jaT],[$('c'),nein,neinT]]){e.hidden=!f;e.textContent=x||'';e.onclick=f||null}};
const ios=/iP(hone|ad|od)/.test(N.userAgent),app=window.__nativ||N.standalone||matchMedia('(display-mode: standalone)').matches,aus=t=>/(?:^|[#&?]k=|\s)([\w-]{128})(?![\w-])/.exec(String(t).trim())?.[1];
if(!('serviceWorker'in N)||!window.crypto?.subtle)return zeig('Dieser Browser kann das nicht.','Öffne den Link in Safari.');
/* Der Schlüssel muss in der Adresse stehen, wenn das iPhone das Symbol anlegt: Dort merkt es sich genau diese Adresse */
const adresse=k=>{document.querySelector('link[rel=manifest]')?.remove();history.replaceState(null,'','./#k='+k)};
addEventListener('hashchange',()=>{if(aus(location.hash))location.reload()});
let bereit=null;const dienst=()=>bereit||(bereit=(async()=>{const r=await N.serviceWorker.register('sw.js');await N.serviceWorker.ready;if(!N.serviceWorker.controller)await new Promise(j=>{N.serviceWorker.addEventListener('controllerchange',j,{once:true});setTimeout(j,3000)});r.update().catch(()=>{});return r})());
const frage=async()=>{const r=await dienst();return new Promise(j=>{const s=r.active||N.serviceWorker.controller,h=e=>{N.serviceWorker.removeEventListener('message',h);j(e.data)};N.serviceWorker.addEventListener('message',h);s.postMessage('pruefe');setTimeout(()=>j({ok:false,w:'zeit'}),20000)})};
let ziel=/k=/.test(location.hash)?'':location.hash;
const los=async()=>{zeig('Ich wache auf.');const e=await frage();if(e.ok)return location.replace('j/'+ziel);if(N.onLine===false||/zeit|fetch|load|netz|kein paket|fehlt/i.test(e.w||''))return zeig('Keine Verbindung.','Beim ersten Mal brauche ich Internet.',{ja:los,jaT:'Nochmal'});sperre('Dieser Schlüssel passt nicht mehr.')};
const nimm=async t=>{const k=aus(t);if(!k)return zeig('Das war kein Schlüssel.','Kopiere ihn in Claude noch einmal.',{ja:einfuegen,jaT:'Schlüssel einfügen',nein:code,neinT:'Anderer Weg'});await Kern.nimm(k);if(ios)adresse(k);ziel='';los()};
async function einfuegen(){let t='';try{t=await N.clipboard.readText()}catch(e){t=prompt('Schlüssel hier einfügen')||''}if(t)nimm(t)}
function sperre(t='Einmal aufschließen.'){zeig(t,'Öffne Jarvis in Claude, tipp auf „ohne claude“ und dort auf „schlüssel kopieren“. Dann komm hierher zurück.',{ja:einfuegen,jaT:'Schlüssel einfügen',nein:code,neinT:'Anderer Weg'})}
/* Ohne Link: Das Gerät macht sich einen eigenen Schlüssel und zeigt nur den öffentlichen Code */
async function code(){const p=await Kern.paar(true);const k=async()=>{try{await N.clipboard.writeText(p.code)}catch(e){getSelection().selectAllChildren($('f'))}$('b').textContent='Kopiert. Nochmal prüfen';$('b').onclick=los};zeig('Das ist dein Gerätecode.','Schick ihn Jarvis im Chat. Er ist kein Geheimnis.',{feld:p.code,ja:k,jaT:'Code kopieren',nein:()=>sperre(),neinT:'Zurück'})}
const heim=()=>{zeig('Leg mich auf deinen Home-Bildschirm.','',{wege:1,ja:los,jaT:'Erst mal hier öffnen'});frage()};
try{N.storage?.persist?.();const k=aus(location.hash);if(k)await Kern.nimm(k);const link=k||await Kern.lies('link').catch(()=>null);
if(ios&&!app&&link&&(k||/[?&]heim\b/.test(location.search))){adresse(link);return heim()}
const p=await Kern.paar();if(!p)return window.__nativ?code():sperre();los()}catch(e){zeig('Das hat nicht geklappt.',String(e?.message||e),{ja:()=>location.reload(),jaT:'Nochmal'})}})();
