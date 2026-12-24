/* Gemeinsam für Seite und Hintergrund: Schlüssel des Geräts, Pakete entschlüsseln.
   Der private Schlüssel entsteht auf dem Gerät, ist nicht auslesbar und verlässt es nie. */
const Kern=(()=>{const te=new TextEncoder,b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const db=()=>new Promise((ja,nein)=>{const r=indexedDB.open('jarvis',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ja(r.result);r.onerror=()=>nein(r.error)});
const lies=async k=>{const d=await db();return new Promise((ja,nein)=>{const r=d.transaction('s').objectStore('s').get(k);r.onsuccess=()=>{ja(r.result);d.close()};r.onerror=()=>nein(r.error)})};
const merk=async(k,v)=>{const d=await db();return new Promise((ja,nein)=>{const t=d.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=()=>{ja();d.close()};t.onerror=()=>nein(t.error)})};
const paar=async neu=>{let p=await lies('paar');if(!p&&neu){const k=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey','deriveBits']);p={privat:k.privateKey,code:b64(await crypto.subtle.exportKey('raw',k.publicKey))};await merk('paar',p)}return p};
const kennung=async code=>b64((await crypto.subtle.digest('SHA-256',un(code))).slice(0,6));
/* kopf: {v, e: Einmalschlüssel, s: Salz, i: iv, k: verpackter Paketschlüssel, l: Name der Liste, w: dasselbe für weitere Geräte} */
const einer=async(kopf,p)=>{const e=await crypto.subtle.importKey('raw',un(kopf.e),{name:'ECDH',namedCurve:'P-256'},false,[]),g=await crypto.subtle.deriveBits({name:'ECDH',public:e},p.privat,256),h=await crypto.subtle.importKey('raw',g,'HKDF',false,['deriveKey']),w=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:un(kopf.s),info:te.encode('jarvis-paket')},h,{name:'AES-GCM',length:256},false,['decrypt']);const roh=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(kopf.i)},w,un(kopf.k));return crypto.subtle.importKey('raw',roh,'AES-GCM',false,['decrypt'])};
const auf=(s,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},s,b.slice(12));
const oeffnen=async(kopf,p)=>{let f;for(const q of[kopf,...(kopf.w||[])])try{return await einer(q,p)}catch(e){f=e}throw f};
return{paar,kennung,oeffnen,auf,un,lies,merk}})();
