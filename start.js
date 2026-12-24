/* Türsteher: Ist das Gerät bekannt, geht es direkt in die App. Sonst zeigt er einmal den Gerätecode. */
(async()=>{const $=i=>document.getElementById(i),zeig=(t,p,k,f)=>{$('t').textContent=t;$('p').textContent=p||'';$('b').hidden=!k;$('b').textContent=k||'';$('b').onclick=f||null};
const ios=/iP(hone|ad|od)/.test(navigator.userAgent),app=window.__nativ||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(!('serviceWorker'in navigator)||!window.crypto?.subtle)return zeig('Dieser Browser kann das nicht.','Öffne die Seite in Safari.');
if(ios&&!app)return zeig('Leg mich auf den Home-Bildschirm.','Teilen antippen, „Zum Home-Bildschirm“, dann von dort öffnen.');
try{navigator.storage?.persist?.();const r=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(j=>{navigator.serviceWorker.addEventListener('controllerchange',j,{once:true});setTimeout(j,3000)});r.update().catch(()=>{});
const p=await Kern.paar(true),frage=()=>new Promise(j=>{const s=r.active||navigator.serviceWorker.controller,h=e=>{navigator.serviceWorker.removeEventListener('message',h);j(e.data)};navigator.serviceWorker.addEventListener('message',h);s.postMessage('pruefe');setTimeout(()=>j({ok:false}),15000)});
const los=async()=>{zeig('Ich wache auf.');const e=await frage();if(e.ok){location.replace('j/'+(location.hash||''));return}
$('f').hidden=false;$('f').textContent=p.code;zeig('Das ist dein Gerätecode.','Kopiere ihn und schick ihn Jarvis im Chat. Der passende Schlüssel bleibt nur auf diesem Gerät.','Code kopieren',async()=>{try{await navigator.clipboard.writeText(p.code)}catch(e){const s=getSelection();s.selectAllChildren($('f'))}$('b').textContent='Kopiert. Nochmal prüfen';$('b').onclick=()=>{$('f').hidden=true;los()}})};
los()}catch(e){zeig('Das hat nicht geklappt.',String(e?.message||e),'Nochmal',()=>location.reload())}})();
