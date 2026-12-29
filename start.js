/* Türsteher. Mit dem persönlichen Link (#k=…) geht es überall sofort auf, ohne Anmeldung und ohne Claude.
   Der Schlüssel steht nur im Teil hinter dem #, den kein Server zu sehen bekommt. Danach merkt ihn sich das Gerät. */
/* Beim Öffnen setzt sich Chirons Bogen aus Glas zusammen, bei Asklepios der Stab mit der Schlange (himmel.js). Die App führt dasselbe Bild nahtlos weiter, darum merkt sich die Tür, wie weit es ist. Braucht die Tür dich, rückt es nach oben und macht Platz. */
const Scherben=(()=>{const cv=document.getElementById('hi');if(!cv||!window.Himmel)return{platz(){},merk(){}};const H=Himmel(cv);let soll=0,k=0,t=0,vor=0,gemerkt=0;const bild=n=>{if(!cv.isConnected||document.getElementById('hi')!=cv)return;requestAnimationFrame(bild);k+=(soll-k)*.08;if(vor)t+=Math.min(.034,(n-vor)/1000);vor=n;const W=H.W,Y=H.H,s=Math.min(W*.36,Y*.21);H.zeich({t,y:Y*(.44-.22*k),s:s*(1-.34*k),h:1-.15*k,wort:1-k})};requestAnimationFrame(bild);const merk=()=>{try{sessionStorage.setItem('himmel',String(Math.max(1,Math.round(Math.min(t,6)*1000))))}catch(e){}};addEventListener('pagehide',()=>{if(gemerkt)merk()});
return{platz(n){soll=n?1:0;document.body.classList.toggle('still',!n)},merk(){gemerkt=1;merk()}}})();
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
let bereit=null;const HIER=new URL('./',location.href).href,uhr=(p,ms)=>Promise.race([p,new Promise((j,n)=>setTimeout(()=>n(Error('zeit')),ms))]);
/* Nur der eigene Hintergrunddienst zählt: Unter derselben Adresse wohnt auch der von der anderen App */
const dienst=()=>bereit||(bereit=uhr((async()=>{const r=await N.serviceWorker.register('sw.js',{updateViaCache:'none'}),w=r.active||r.waiting||r.installing;if(!w)throw Error('dienst');if(!r.active)await new Promise((j,n)=>{const s=()=>{if(w.state=='activated')j();if(w.state=='redundant')n(Error('dienst'))};w.addEventListener('statechange',s);s()});r.update().catch(()=>{});return r})(),12000).catch(e=>{bereit=null;throw e}));
const frage=async()=>{const r=await dienst();return new Promise(j=>{const s=r.active,h=e=>{if(e.data?.ort&&e.data.ort!=HIER)return;N.serviceWorker.removeEventListener('message',h);j(e.data)};N.serviceWorker.addEventListener('message',h);N.serviceWorker.startMessages?.();s.postMessage('pruefe');setTimeout(()=>j({ok:false,w:'zeit'}),20000)})};
/* Kommt wirklich nichts durch, oder liegt es an mir? */
const netzDa=async()=>{try{return(await uhr(fetch(((TU.pakete||{}).fest||'fest/')+'kopf.json?'+Date.now(),{cache:'no-store'}),9000)).ok}catch(e){return false}};
/* Alles Gespeicherte dieser App wegwerfen, den Schlüssel behalten */
const frischAnfang=async()=>{zeig('Einen Moment.');try{const r=await N.serviceWorker?.getRegistration('./');if(r?.scope==HIER)await uhr(r.unregister(),4000)}catch(e){}try{await uhr(caches.delete(TU.lager||'jarvis-1'),4000)}catch(e){}const k=await Kern.lies('link').catch(()=>null);if(k&&ios&&!app)history.replaceState(null,'','./#k='+k);location.reload()};
let ziel=/k=/.test(location.hash)?'':location.hash;if(!/^#[^=&]{1,80}$/.test(ziel))ziel='';
let mal=0;const los=async()=>{zeig(NAME+' öffnet sich.','',{still:1});const e=dienstDa?await frage().catch(x=>({ok:false,w:'dienst '+(x?.message||x)})):{ok:false,w:'dienst fehlt'};
if(e.ok){Scherben.merk();return location.replace('j/'+ziel)}
/* Der Hintergrunddienst will nicht: Die Seite entschlüsselt selbst */
let f='';try{Scherben.merk();if(await selbst())return}catch(x){f=/operation|decrypt/i.test(String(x?.name)+x?.message)?'schluessel':String(x?.message||x)}
if(f=='schluessel')return sperre('Dieser Code passt nicht mehr.');mal++;
if(!await netzDa())return zeig('Keine Verbindung.','Beim ersten Mal brauche ich Internet.',{ja:los,jaT:'Nochmal'});
zeig('Dein Netz ist gut, der Fehler liegt bei mir.','Ich räume auf und öffne neu.',{ja:frischAnfang,jaT:'Neu öffnen',feld:mal>0?'Für Claude: '+(e.w+' / '+f).slice(0,150):''})};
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
