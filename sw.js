/* Hintergrund der App: hält die verschlüsselten Pakete auf dem Gerät und gibt sie der Seite entschlüsselt weiter. Läuft ohne Netz. */
importScripts('kern.js');
const HUELLE=['./','index.html','start.js','himmel.js','kern.js','manifest.webmanifest','symbol-180.png','symbol-512.png'],LAGER='jarvis-1',ORT=new URL('./',self.registration?.scope||location.href).href;
/* Frische Werte von der Uhr legt der Speicherplatz selbst alle paar Minuten verschlüsselt in den Zweig „live“ */
const LIVE=(()=>{const u=new URL(ORT),m=/^(.+)\.github\.io$/.exec(u.hostname);return m?`https://raw.githubusercontent.com/${m[1]}/${u.pathname.split('/')[1]||u.hostname}/live/puls.json`:ORT+'live/puls.json'})();
let P={},stand=0,laeuft=null;
self.addEventListener('install',e=>e.waitUntil(caches.open(LAGER).then(c=>c.addAll(HUELLE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* erst das Netz (höchstens 4 Sekunden), sonst das Lager */
async function frisch(u,ms=4000){const c=await caches.open(LAGER);try{const a=new AbortController,t=setTimeout(()=>a.abort(),ms),r=await fetch(u,{cache:'no-store',signal:a.signal});clearTimeout(t);if(r.ok){await c.put(u,r.clone());return r}if(r.status==404){await c.delete(u);return null}}catch(e){}return await c.match(u)||null}
async function fest(u){const c=await caches.open(LAGER),da=await c.match(u);if(da)return da;const r=await fetch(u);if(!r.ok)throw Error('fehlt '+r.status);await c.put(u,r.clone());return r}
async function paket(n){const r=await frisch(ORT+n+'/kopf.json');if(!r){delete P[n];return}const k=await r.json();if(P[n]?.v===k.v)return;const p=await Kern.paar();if(!p)return;const s=await Kern.oeffnen(k,p),l=JSON.parse(new TextDecoder().decode(await Kern.auf(s,await(await fest(ORT+n+'/'+k.l)).arrayBuffer())));P[n]={v:k.v,s,l};
/* Altes wegräumen */const c=await caches.open(LAGER),gut=new Set([k.l,...Object.values(l).map(x=>x.f),'kopf.json']);for(const q of await c.keys())if(q.url.startsWith(ORT+n+'/')&&!gut.has(q.url.slice((ORT+n+'/').length)))await c.delete(q)}
const holen=hart=>{if(laeuft)return laeuft;if(!hart&&P.fest&&Date.now()-stand<3e5)return Promise.resolve();return laeuft=(async()=>{const e=await Promise.allSettled([paket('fest'),paket('tag'),paket('bild')]);stand=Date.now();if(!P.fest)throw e[0].reason||Error('kein Paket')})().finally(()=>laeuft=null)};
/* Über die Programmierschnittstelle ist die Datei höchstens eine Minute alt, der einfache Weg hält sie bis zu fünf Minuten fest */
const DIREKT=(()=>{const m=/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/live\/puls\.json$/.exec(LIVE);return m?`https://api.github.com/repos/${m[1]}/${m[2]}/contents/puls.json?ref=live`:''})();
async function neueste(){if(DIREKT)try{const a=new AbortController,t=setTimeout(()=>a.abort(),6000),r=await fetch(DIREKT,{cache:'no-store',headers:{accept:'application/vnd.github.raw+json'},signal:a.signal});clearTimeout(t);if(r.ok){await(await caches.open(LAGER)).put(LIVE,r.clone());return r}}catch(e){}return frisch(LIVE,8000)}
async function puls(){const r=await neueste();if(!r)return new Response('fehlt',{status:404});const k=await r.json(),p=await Kern.paar();if(!p)return new Response('fehlt',{status:404});return new Response(await Kern.auf(await Kern.oeffnen(k,p),Kern.un(k.d)),{headers:{'content-type':'application/json','cache-control':'no-store'}})}
async function datei(pfad,rq){if(pfad=='live.json')return puls();await holen(rq.mode=='navigate'||/heute\.json|daten\.json/.test(pfad)&&Date.now()-stand>15e3);for(const n of['tag','fest','bild']){const x=P[n]?.l[pfad];if(!x)continue;const b=await Kern.auf(P[n].s,await(await fest(ORT+n+'/'+x.f)).arrayBuffer()),H={'content-type':x.t,'accept-ranges':'bytes','cache-control':'no-store'},m=/^bytes=(\d*)-(\d*)$/.exec(rq.headers.get('range')||'');
if(m&&(m[1]||m[2])){let a=m[1]?+m[1]:Math.max(0,b.byteLength-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;if(a>z)return new Response(null,{status:416,headers:{'content-range':'bytes */'+b.byteLength}});return new Response(b.slice(a,z+1),{status:206,headers:{...H,'content-range':`bytes ${a}-${z}/${b.byteLength}`}})}
return new Response(b,{headers:H})}return new Response('fehlt',{status:404})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);u.hash=u.search='';if(e.request.method!='GET'||!u.href.startsWith(ORT))return;const p=u.href.slice(ORT.length);
if(p.startsWith('j/')){e.respondWith(datei(decodeURIComponent(p.slice(2))||'index.html',e.request).catch(()=>e.request.mode=='navigate'?Response.redirect(ORT+'?neu',302):new Response('fehlt',{status:503})));return}
if(HUELLE.includes(p||'./'))e.respondWith(frisch(p?ORT+p:ORT).then(r=>r||new Response('offline',{status:503})))});
self.addEventListener('message',e=>{if(e.data=='pruefe')holen(true).then(()=>e.source.postMessage({ok:!!P.fest}),x=>e.source.postMessage({ok:false,w:String(x?.message||x)}))});
